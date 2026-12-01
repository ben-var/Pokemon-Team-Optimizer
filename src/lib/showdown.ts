// Showdown team export ("paste" format) and shareable links.

import type { Dex, Meta, MonStats, StatId } from "./types";

const STAT_LABEL: Record<StatId, string> = { hp: "HP", atk: "Atk", def: "Def", spa: "SpA", spd: "SpD", spe: "Spe" };
const STAT_ORDER: StatId[] = ["hp", "atk", "def", "spa", "spd", "spe"];

function evLine(evs: Partial<Record<StatId, number>>): string {
  return STAT_ORDER.filter((s) => evs[s]).map((s) => `${evs[s]} ${STAT_LABEL[s]}`).join(" / ");
}

/** "Jolly:252/4/0/0/0/252" -> nature and EVs */
function parseSpread(spread?: string): { nature?: string; evs?: Partial<Record<StatId, number>> } {
  if (!spread) return {};
  const [nature, nums] = spread.split(":");
  const vals = nums?.split("/").map(Number) ?? [];
  return { nature, evs: Object.fromEntries(STAT_ORDER.map((s, i) => [s, vals[i] ?? 0])) };
}

export function exportMon(dex: Dex, m: MonStats): string {
  const sp = dex.pokemon[m.id];
  const set = m.set;
  const item = set?.item ?? (m.items[0] && dex.items[m.items[0][0]]);
  const ability = set?.ability ?? (m.abilities[0] && dex.abilities[m.abilities[0][0]]);
  const tera = set?.tera ?? m.tera[0]?.[0];
  const spread = parseSpread(m.spread);
  const nature = set?.nature ?? spread.nature;
  const evs = set?.evs ?? spread.evs;
  const moves = set?.moves?.length ? set.moves : m.moves.slice(0, 4).map(([id]) => dex.moves[id]?.name ?? id);
  const lines = [`${sp.name}${item ? ` @ ${item}` : ""}`];
  if (ability) lines.push(`Ability: ${ability}`);
  if (tera) lines.push(`Tera Type: ${tera[0].toUpperCase()}${tera.slice(1)}`);
  if (evs && evLine(evs)) lines.push(`EVs: ${evLine(evs)}`);
  if (nature) lines.push(`${nature} Nature`);
  for (const mv of moves.slice(0, 4)) lines.push(`- ${mv}`);
  return lines.join("\n");
}

export function exportTeam(dex: Dex, meta: Meta, team: string[]): string {
  const by = new Map(meta.mons.map((m) => [m.id, m]));
  return team.map((id) => by.get(id)).filter((m): m is MonStats => !!m).map((m) => exportMon(dex, m)).join("\n\n");
}

// Shareable state lives in the URL hash: #f=gen9ou&t=greattusk,gholdengo&q=rain%20team
export interface Shared {
  format?: string;
  team?: string[];
  query?: string;
}

export function readHash(): Shared {
  const p = new URLSearchParams(location.hash.slice(1));
  return {
    format: p.get("f") ?? undefined,
    team: p.get("t")?.split(",").filter(Boolean),
    query: p.get("q") ?? undefined,
  };
}

export function writeHash(s: Shared) {
  const p = new URLSearchParams();
  if (s.format) p.set("f", s.format);
  if (s.team?.length) p.set("t", s.team.join(","));
  if (s.query) p.set("q", s.query);
  history.replaceState(null, "", `#${p.toString()}`);
}

export function spriteUrl(dex: Dex, id: string, style: "home" | "gen5" = "home"): string {
  const sp = dex.pokemon[id];
  const base = sp?.base ?? id;
  const forme = sp?.forme ? `-${sp.forme.toLowerCase().replace(/[^a-z0-9]/g, "")}` : "";
  const dir = style === "home" ? "home-centered" : "gen5";
  return `https://play.pokemonshowdown.com/sprites/${dir}/${base}${forme}.png`;
}
