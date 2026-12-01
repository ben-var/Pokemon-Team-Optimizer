// Claude in the browser, with the user's own API key (kept in localStorage, sent only to api.anthropic.com).
//   - understand(): plain-English request -> Intent, via structured outputs
//   - coach():      streamed game plan for the finished team
// Both use Claude Opus 5.5 with server-side refusal fallbacks enabled.

import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { Dex, Intent, Meta, TeamReport, Suggestion } from "./types";
import { roleLabel } from "./engine";

const MODEL = "claude-opus-5-5";
const FALLBACK_BETA = "server-side-fallback-2026-07-01";

function client(key: string) {
  // The key belongs to the person using the page and never leaves their browser except to Anthropic.
  return new Anthropic({ apiKey: key, dangerouslyAllowBrowser: true });
}

export function explainError(e: unknown): string {
  if (e instanceof Anthropic.AuthenticationError) return "That API key was rejected. Check it in Settings.";
  if (e instanceof Anthropic.PermissionDeniedError) return "This API key can't use Claude Opus 5.5.";
  if (e instanceof Anthropic.RateLimitError) return "Rate limited by the API. Try again in a moment.";
  if (e instanceof Anthropic.APIConnectionError) return "Couldn't reach the Anthropic API.";
  if (e instanceof Anthropic.APIError) return `API error ${e.status}: ${e.message}`;
  return e instanceof Error ? e.message : String(e);
}

const ARCHETYPES = ["rain", "sun", "sand", "snow", "trickroom", "hyperoffense", "balance", "stall", "none"] as const;

function intentSchema(types: string[]) {
  const Type = z.enum(types as [string, ...string[]]);
  return z.object({
    archetype: z.enum(ARCHETYPES).describe("Team style. 'none' if the request doesn't imply one."),
    include: z.array(z.string()).describe("Pokemon ids the team must contain"),
    exclude: z.array(z.string()).describe("Pokemon ids the team must not contain"),
    preferTypes: z.array(Type).describe("Types the user wants on the team"),
    avoidTypes: z.array(Type).describe("Types the user does not want"),
    beat: z.array(z.string()).describe("Pokemon ids the team must handle well"),
    monotype: Type.nullable().describe("For monotype requests, the single type every member shares"),
    summary: z.string().describe("One short sentence restating the request, in the user's terms"),
  });
}

export async function understand(key: string, text: string, dex: Dex, meta: Meta): Promise<Intent> {
  const roster = meta.mons.map((m) => `${m.id}: ${dex.pokemon[m.id].name}`).join("\n");
  const res = await client(key).beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: [FALLBACK_BETA],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "low", format: zodOutputFormat(intentSchema(dex.types)) },
    system:
      `You translate a Pokemon team request for the ${meta.label} format (Smogon singles, ${meta.month} metagame) into constraints for a team-building engine. ` +
      `Use only ids from this roster; map nicknames and partial names to the closest id, and leave out Pokemon that aren't on it.\n\n${roster}`,
    messages: [{ role: "user", content: text }],
  });
  if (res.stop_reason === "refusal") throw new Error("Claude declined this request.");
  const out = res.parsed_output;
  if (!out) throw new Error("Claude's answer couldn't be read. Try rephrasing.");
  const known = (ids: string[]) => ids.map((s) => s.toLowerCase().replace(/[^a-z0-9]/g, "")).filter((id) => meta.mons.some((m) => m.id === id));
  return {
    archetype: out.archetype,
    include: known(out.include).slice(0, 6),
    exclude: known(out.exclude),
    preferTypes: out.preferTypes,
    avoidTypes: out.avoidTypes,
    beat: known(out.beat),
    monotype: out.monotype,
    summary: out.summary,
  };
}

/** Compact facts about the team for the coach, so its advice rests on the same numbers the user sees. */
function briefing(dex: Dex, meta: Meta, team: string[], report: TeamReport, alternatives: Suggestion[], request: string) {
  const by = new Map(meta.mons.map((m) => [m.id, m]));
  const n = (id: string) => dex.pokemon[id]?.name ?? id;
  const members = team.map((id) => {
    const m = by.get(id)!;
    const sp = dex.pokemon[id];
    return {
      name: sp.name,
      types: sp.types,
      baseStats: sp.stats,
      commonSet: {
        moves: m.moves.slice(0, 6).map(([mv, s]) => `${dex.moves[mv]?.name} ${Math.round(s * 100)}%`),
        items: m.items.slice(0, 2).map(([i, s]) => `${dex.items[i]} ${Math.round(s * 100)}%`),
        ability: m.abilities[0] && dex.abilities[m.abilities[0][0]],
        tera: m.tera.slice(0, 2).map(([t]) => t),
      },
    };
  });
  return {
    format: `${meta.label}, ${meta.month} ladder at ${meta.cutoff}+ rating (${meta.battles.toLocaleString()} battles)`,
    request: request || null,
    team: members,
    rating: report.rating,
    threatsAnsweredShare: Math.round(report.threat * 100),
    weakSpots: report.threats.filter((t) => t.coverage < 0.5).slice(0, 6).map((t) => ({ threat: n(t.id), usage: `${Math.round(t.usage * 100)}%`, bestAnswer: t.by ? n(t.by[0]) : null })),
    stackedWeaknesses: report.weakness.filter((w) => w.weak >= 3 && w.weak > w.resist).map((w) => w.type),
    missingRoles: report.missingRoles.map(roleLabel),
    alternativesForAnOpenSlot: alternatives.slice(0, 4).map((s) => ({ name: n(s.id), why: s.reasons.slice(0, 2).map((r) => r.text) })),
  };
}

export async function coach(
  key: string,
  dex: Dex,
  meta: Meta,
  team: string[],
  report: TeamReport,
  alternatives: Suggestion[],
  request: string,
  onText: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const stream = client(key).beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 16000,
      betas: [FALLBACK_BETA],
      fallbacks: "default",
      thinking: { type: "adaptive" },
      output_config: { effort: "medium" },
      system:
        "You are a top-ladder Smogon singles coach. Using only the facts in the briefing, write a game plan for this team: " +
        "its win condition, a good lead, how each member earns its slot, the two matchups to fear and how to play them, and one concrete change worth trying. " +
        "Be specific and confident, use Pokemon and move names, and keep it under 250 words. Plain text: short paragraphs, '- ' bullets allowed, no headings, no tables.",
      messages: [{ role: "user", content: JSON.stringify(briefing(dex, meta, team, report, alternatives, request)) }],
    },
    { signal },
  );
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") onText(event.delta.text);
  }
  const final = await stream.finalMessage();
  if (final.stop_reason === "refusal") throw new Error("Claude declined to coach this team.");
}
