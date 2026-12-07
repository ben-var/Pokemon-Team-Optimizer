// Turns a plain-English request into an Intent without any AI: a fast fallback when there's no API key,
// and the safety net when the AI is unavailable.

import type { Archetype, Dex, Intent, Meta } from "./types";
import { EMPTY_INTENT } from "./types";

const ARCHETYPE_WORDS: [RegExp, Archetype][] = [
  [/\brain\b/i, "rain"],
  [/\b(sun|harsh sunlight)\b/i, "sun"],
  [/\b(sand|sandstorm)\b/i, "sand"],
  [/\b(snow|hail)\b/i, "snow"],
  [/\btrick\s*room\b|\btr\b/i, "trickroom"],
  [/\bhyper\s*offen[cs]e\b|\bho\b/i, "hyperoffense"],
  [/\bstall\b/i, "stall"],
  [/\bbalance[d]?\b|\bbulky offen[cs]e\b/i, "balance"],
];

const NEGATION = /\b(no|not|never|without|exclude|except|avoid|ban|skip|hate)\b|\b(don['’]?t|do not)\b/i;
const BEAT = /\b(beat|beats|counter|counters|check|checks|handle|handles|stop|stops|vs\.?|versus|against|deal with|answer)\b/i;

const toID = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Names the parser can recognise: full names, base names when unambiguous, and common nicknames. */
function nameTable(dex: Dex, meta: Meta): [string, string][] {
  const table: [string, string][] = [];
  const baseCount = new Map<string, number>();
  for (const m of meta.mons) {
    const b = dex.pokemon[m.id].base;
    baseCount.set(b, (baseCount.get(b) ?? 0) + 1);
  }
  for (const m of meta.mons) {
    const sp = dex.pokemon[m.id];
    table.push([sp.name.toLowerCase(), m.id]);
    // "Landorus" alone means the most-used Landorus form.
    if (sp.forme && !table.some(([n]) => n === sp.base)) {
      const best = meta.mons.find((x) => dex.pokemon[x.id].base === sp.base);
      if (best && (baseCount.get(sp.base) ?? 0) >= 1) table.push([dex.pokemon[best.id].name.split("-")[0].toLowerCase(), best.id]);
    }
    if (sp.forme) table.push([`${sp.forme} ${sp.name.split("-")[0]}`.toLowerCase(), m.id]); // "therian landorus"
  }
  // Longest names first, so "iron valiant" wins over a shorter overlap.
  return table.sort((a, b) => b[0].length - a[0].length);
}

export function parseIntent(text: string, dex: Dex, meta: Meta): Intent {
  const intent: Intent = { ...EMPTY_INTENT, include: [], exclude: [], preferTypes: [], avoidTypes: [], beat: [], summary: text.trim() };
  if (!text.trim()) return intent;

  for (const [re, a] of ARCHETYPE_WORDS) {
    if (re.test(text)) {
      intent.archetype = a;
      break;
    }
  }

  // Split into clauses so "rain team, no Pelipper, beats Kingambit" assigns each part correctly.
  const clauses = text.split(/[,;.!?]|\bbut\b|\bwith\b/i).map((c) => c.trim()).filter(Boolean);
  const names = nameTable(dex, meta);
  const lowerTypes = dex.types.map((t) => [t.toLowerCase(), t] as const);
  const mono = /\bmono\s*-?\s*(\w+)/i.exec(text);
  if (mono) {
    const t = lowerTypes.find(([l]) => l === mono[1].toLowerCase());
    if (t) intent.monotype = t[1];
  }

  for (const clause of clauses) {
    const c = ` ${clause.toLowerCase()} `;
    const negated = NEGATION.test(clause);
    const beat = BEAT.test(clause);
    const seen = new Set<string>();
    let rest = c;
    for (const [n, id] of names) {
      const at = rest.indexOf(n);
      if (at < 0 || seen.has(id)) continue;
      const before = rest[at - 1];
      const after = rest[at + n.length];
      if (/[a-z0-9]/.test(before ?? " ") || /[a-z0-9]/.test(after ?? " ")) continue;
      seen.add(id);
      rest = rest.slice(0, at) + " ".repeat(n.length) + rest.slice(at + n.length);
      if (beat) intent.beat.push(id);
      else if (negated) intent.exclude.push(id);
      else intent.include.push(id);
    }
    for (const [l, t] of lowerTypes) {
      if (!new RegExp(`\\b${l}\\b`).test(c) || t === intent.monotype) continue;
      if (negated) intent.avoidTypes.push(t);
      else if (!beat) intent.preferTypes.push(t);
    }
  }
  // Weather words double as type words ("rain" isn't a type, but "fire" for sun is not implied).
  intent.include = [...new Set(intent.include)].slice(0, 6);
  intent.exclude = [...new Set(intent.exclude)];
  intent.beat = [...new Set(intent.beat)];
  intent.preferTypes = [...new Set(intent.preferTypes)];
  intent.avoidTypes = [...new Set(intent.avoidTypes)];
  void toID;
  return intent;
}
