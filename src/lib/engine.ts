// The team engine. Everything here is plain data in, data out, so it runs in the browser and in tests.
//
// A candidate is scored on five things, all from the month's high-ladder statistics:
//   synergy  - how much more often top players pair it with the current team than chance (teammate lift)
//   threats  - how much it raises the team's chance of answering the most-used Pokemon (checks & counters)
//   defense  - whether it stops type weaknesses from stacking, weighted by how common each attacking type is
//   roles    - whether it brings a job the team lacks (hazards, removal, pivoting, speed, ...)
//   usage    - how established it is in the tier
// plus whatever the user asked for (archetype, types, must-beat threats).

import type {
  Dex, Meta, MonStats, Intent, Role, Reason, Suggestion, TeamReport, ThreatRow, Archetype,
} from "./types";

// --- move and ability knowledge -------------------------------------------------------------

const ROLE_MOVES: Partial<Record<Role, string[]>> = {
  hazards: ["stealthrock", "spikes", "toxicspikes", "stickyweb", "ceaselessedge", "stoneaxe"],
  removal: ["defog", "rapidspin", "mortalspin", "tidyup", "courtchange"],
  pivot: ["uturn", "voltswitch", "flipturn", "partingshot", "teleport", "chillyreception", "shedtail"],
  setup: ["swordsdance", "dragondance", "nastyplot", "calmmind", "bulkup", "quiverdance", "shellsmash", "curse",
    "agility", "shiftgear", "victorydance", "bellydrum", "coil", "tailglow", "geomancy", "filletaway", "tidyup"],
  recovery: ["recover", "roost", "slackoff", "softboiled", "moonlight", "synthesis", "morningsun", "shoreup", "wish",
    "strengthsap", "milkdrink", "rest", "lifedew", "junglehealing", "lunarblessing"],
  status: ["willowisp", "toxic", "thunderwave", "spore", "glare", "yawn", "nuzzle", "sleeppowder", "stunspore"],
  trickroom: ["trickroom"],
};
const ROLE_LABEL: Record<Role, string> = {
  hazards: "Hazards", removal: "Hazard removal", pivot: "Pivoting", speed: "Speed", priority: "Priority",
  setup: "Setup sweeper", recovery: "Reliable recovery", status: "Status spreading", weather: "Weather", trickroom: "Trick Room",
};
/** Roles every team should cover, in order of importance. */
const CORE_ROLES: Role[] = ["hazards", "removal", "pivot", "speed", "priority"];

export const WEATHER_SETTERS: Record<string, Archetype> = {
  drizzle: "rain", primordialsea: "rain", drought: "sun", desolateland: "sun", orichalcumpulse: "sun",
  sandstream: "sand", snowwarning: "snow",
};
export const WEATHER_ABUSERS: Record<string, Archetype> = {
  swiftswim: "rain", raindish: "rain", hydration: "rain", dryskin: "rain",
  chlorophyll: "sun", solarpower: "sun", protosynthesis: "sun", flowergift: "sun", harvest: "sun",
  sandrush: "sand", sandforce: "sand", sandveil: "sand",
  slushrush: "snow", icebody: "snow", snowcloak: "snow", iceface: "snow",
};
/** Rain and sun also reward the matching move types. */
const WEATHER_TYPES: Partial<Record<Archetype, string>> = { rain: "Water", sun: "Fire" };

/** Defensive abilities that change type matchups: ability -> attacking type -> multiplier. */
const ABILITY_DEFENSE: Record<string, Record<string, number>> = {
  levitate: { Ground: 0 }, eartheater: { Ground: 0 },
  flashfire: { Fire: 0 }, wellbakedbody: { Fire: 0 },
  waterabsorb: { Water: 0 }, stormdrain: { Water: 0 }, dryskin: { Water: 0, Fire: 1.25 },
  voltabsorb: { Electric: 0 }, lightningrod: { Electric: 0 }, motordrive: { Electric: 0 },
  sapsipper: { Grass: 0 }, thickfat: { Fire: 0.5, Ice: 0.5 }, heatproof: { Fire: 0.5 },
  purifyingsalt: { Ghost: 0.5 }, waterbubble: { Fire: 0.5 }, windrider: {}, fluffy: { Fire: 2 },
};

// --- indexing ---------------------------------------------------------------------------------

export interface Index {
  dex: Dex;
  meta: Meta;
  byId: Map<string, MonStats>;
  mates: Map<string, Map<string, number>>;
  answers: Map<string, Map<string, number>>;
  threats: MonStats[];
  /** how much of the meta's damage comes from each attacking type (0..1, sums to 1) */
  typePressure: Record<string, number>;
  rolesOf: Map<string, Set<Role>>;
}

const MOVE_SHARE_FOR_ROLE = 0.25;

export function buildIndex(dex: Dex, meta: Meta): Index {
  const byId = new Map(meta.mons.map((m) => [m.id, m]));
  const mates = new Map(meta.mons.map((m) => [m.id, new Map(m.mates)]));
  const answers = new Map(meta.mons.map((m) => [m.id, new Map(m.answers)]));
  const threats = meta.mons.slice(0, meta.threats);

  // Attacking-type pressure: usage-weighted share of attacking moves across the threat list.
  const pressure: Record<string, number> = Object.fromEntries(dex.types.map((t) => [t, 0]));
  for (const t of threats) {
    for (const [mv, share] of t.moves) {
      const m = dex.moves[mv];
      if (m && m.cat !== "Status" && m.bp > 0) pressure[m.type] += t.usage * share * (m.bp >= 80 ? 1 : 0.6);
    }
  }
  const total = Object.values(pressure).reduce((a, b) => a + b, 0) || 1;
  for (const k of Object.keys(pressure)) pressure[k] /= total;

  const rolesOf = new Map<string, Set<Role>>();
  for (const m of meta.mons) rolesOf.set(m.id, computeRoles(dex, m));

  return { dex, meta, byId, mates, answers, threats, typePressure: pressure, rolesOf };
}

function computeRoles(dex: Dex, m: MonStats): Set<Role> {
  const roles = new Set<Role>();
  const common = new Set(m.moves.filter(([, s]) => s >= MOVE_SHARE_FOR_ROLE).map(([id]) => id));
  for (const [role, list] of Object.entries(ROLE_MOVES) as [Role, string[]][]) {
    if (list.some((mv) => common.has(mv))) roles.add(role);
  }
  for (const id of common) {
    const mv = dex.moves[id];
    if (mv && mv.pri > 0 && mv.bp > 0) roles.add("priority");
  }
  const sp = dex.pokemon[m.id];
  const scarf = m.items.find(([i]) => i === "choicescarf")?.[1] ?? 0;
  if ((sp && sp.stats.spe >= 100) || scarf >= 0.3) roles.add("speed");
  if (m.abilities.some(([a, s]) => WEATHER_SETTERS[a] && s >= 0.3)) roles.add("weather");
  return roles;
}

// --- matchup helpers ------------------------------------------------------------------------

export function topAbility(m: MonStats | undefined): string | undefined {
  return m?.abilities[0]?.[0];
}

/** Damage multiplier of an attacking type against a Pokemon (types + its most common ability). */
export function defMult(ix: Index, id: string, atk: string): number {
  const sp = ix.dex.pokemon[id];
  if (!sp) return 1;
  let m = 1;
  for (const t of sp.types) m *= ix.dex.chart[atk]?.[t] ?? 1;
  const ab = topAbility(ix.byId.get(id));
  const mod = ab ? ABILITY_DEFENSE[ab]?.[atk] : undefined;
  if (mod !== undefined) m = mod === 0 ? 0 : m * mod;
  return m;
}

function lift(ix: Index, a: string, b: string): number {
  const ab = ix.mates.get(a)?.get(b);
  const ba = ix.mates.get(b)?.get(a);
  const vals = [ab, ba].filter((v): v is number => v !== undefined);
  // Not in either top-40 list: they are paired less than the usual partners, treat as mildly negative.
  if (!vals.length) return 0.8;
  const raw = vals.reduce((x, y) => x + y, 0) / vals.length;
  // Niche cores (rain partners, say) show huge lifts because they only appear together. Shrink the lift
  // toward 1 when either Pokemon is rare, so a niche core wins only when the user asks for it.
  const rarer = Math.min(ix.byId.get(a)?.usage ?? 0, ix.byId.get(b)?.usage ?? 0);
  const trust = Math.sqrt(Math.min(1, rarer / 0.06));
  return 1 + (raw - 1) * trust;
}

/** Score in 0..1 for how reliably `answer` beats `threat` (0 if the data has no answer). */
function answerScore(ix: Index, threat: string, answer: string): number {
  return ix.answers.get(threat)?.get(answer) ?? 0;
}

// --- team-level measurements ----------------------------------------------------------------

interface TeamState {
  ids: string[];
  /** threat id -> product of (1 - answer score) over the team */
  miss: Map<string, number>;
  defensePenalty: number;
  roles: Set<Role>;
}

function threatWeights(ix: Index, intent: Intent): Map<string, number> {
  const w = new Map<string, number>();
  for (const t of ix.threats) w.set(t.id, t.usage);
  for (const id of intent.beat) w.set(id, (w.get(id) ?? ix.byId.get(id)?.usage ?? 0.05) * 5 + 0.2);
  return w;
}

function defensePenalty(ix: Index, ids: string[]): number {
  let pen = 0;
  for (const type of ix.dex.types) {
    let weak = 0;
    let resist = 0;
    for (const id of ids) {
      const m = defMult(ix, id, type);
      if (m > 1) weak += m >= 4 ? 1.5 : 1;
      else if (m < 1) resist += 1;
    }
    const stack = Math.max(0, weak - resist - 0.5);
    pen += Math.pow(stack, 1.6) * (0.3 + 6 * ix.typePressure[type]);
  }
  return pen;
}

function stateOf(ix: Index, ids: string[], weights: Map<string, number>): TeamState {
  const miss = new Map<string, number>();
  for (const t of weights.keys()) {
    let p = 1;
    for (const id of ids) p *= 1 - answerScore(ix, t, id);
    miss.set(t, p);
  }
  const roles = new Set<Role>();
  for (const id of ids) ix.rolesOf.get(id)?.forEach((r) => roles.add(r));
  return { ids, miss, defensePenalty: defensePenalty(ix, ids), roles };
}

// --- eligibility ------------------------------------------------------------------------------

export function eligible(ix: Index, id: string, team: string[], intent: Intent): boolean {
  const sp = ix.dex.pokemon[id];
  if (!sp || team.includes(id) || intent.exclude.includes(id)) return false;
  // Species clause: one of each base species (e.g. only one Ogerpon form).
  if (team.some((t) => ix.dex.pokemon[t]?.base === sp.base)) return false;
  if (intent.monotype && !sp.types.includes(intent.monotype)) return false;
  return true;
}

// --- scoring a candidate ----------------------------------------------------------------------

const W = { synergy: 0.9, threats: 4.5, defense: 0.6, role: 0.22, usage: 0.35 };

function name(ix: Index, id: string) {
  return ix.dex.pokemon[id]?.name ?? id;
}
const pct = (x: number) => `${Math.round(x * 100)}%`;

function archetypeFit(ix: Index, id: string, team: TeamState, a: Archetype): { score: number; why?: string } {
  if (a === "none" || a === "balance") return { score: 0 };
  const m = ix.byId.get(id)!;
  const sp = ix.dex.pokemon[id];
  const abil = topAbility(m) ?? "";
  if (a === "rain" || a === "sun" || a === "sand" || a === "snow") {
    const hasSetter = team.ids.some((t) => WEATHER_SETTERS[topAbility(ix.byId.get(t)) ?? ""] === a);
    if (WEATHER_SETTERS[abil] === a) {
      return { score: hasSetter ? 0.1 : 3, why: `${hasSetter ? "Second" : "Sets"} ${a} with ${ix.dex.abilities[abil] ?? abil}` };
    }
    if (WEATHER_ABUSERS[abil] === a) return { score: 0.6, why: `${ix.dex.abilities[abil] ?? abil} thrives in ${a}` };
    const wt = WEATHER_TYPES[a];
    if (wt && sp.types.includes(wt)) return { score: 0.3, why: `${wt} attacks are boosted in ${a}` };
    if (wt && m.moves.some(([mv, s]) => s > 0.4 && ix.dex.moves[mv]?.type === wt && ix.dex.moves[mv]?.bp > 0)) {
      return { score: 0.15 };
    }
    // Weathers fight each other: penalise other setters.
    if (WEATHER_SETTERS[abil]) return { score: -1.2, why: `Its ${ix.dex.abilities[abil]} would overwrite your ${a}` };
    return { score: -0.1 };
  }
  const roles = ix.rolesOf.get(id)!;
  if (a === "trickroom") {
    const hasSetter = team.ids.some((t) => ix.rolesOf.get(t)?.has("trickroom"));
    if (roles.has("trickroom")) return { score: hasSetter ? 0.3 : 3, why: "Sets Trick Room" };
    if (sp.stats.spe <= 50) return { score: 0.6, why: `Base ${sp.stats.spe} Speed moves first under Trick Room` };
    if (sp.stats.spe >= 95) return { score: -0.6 };
    return { score: 0 };
  }
  if (a === "hyperoffense") {
    let s = 0;
    if (roles.has("setup")) s += 0.4;
    if (sp.stats.spe >= 100) s += 0.3;
    if (roles.has("hazards") && !team.roles.has("hazards")) s += 0.4;
    if (roles.has("recovery") && !roles.has("setup")) s -= 0.2;
    return { score: s, why: s > 0.3 ? "Fast and aggressive, built for hyper offense" : undefined };
  }
  if (a === "stall") {
    let s = 0;
    if (roles.has("recovery")) s += 0.6;
    if (roles.has("status")) s += 0.2;
    if (roles.has("hazards")) s += 0.2;
    const bulk = sp.stats.hp + sp.stats.def + sp.stats.spd;
    if (bulk >= 300) s += 0.3;
    if (!roles.has("recovery")) s -= 0.4;
    return { score: s, why: s > 0.4 ? "Bulky with reliable recovery, fits stall" : undefined };
  }
  return { score: 0 };
}

export function scoreCandidate(ix: Index, team: TeamState, id: string, intent: Intent, weights: Map<string, number>): Suggestion {
  const m = ix.byId.get(id)!;
  const sp = ix.dex.pokemon[id];
  const reasons: Reason[] = [];

  // Synergy: average log-lift with current members.
  let synergy = 0;
  if (team.ids.length) {
    const lifts = team.ids.map((t) => [t, lift(ix, id, t)] as const);
    synergy = lifts.reduce((a, [, l]) => a + Math.log(l), 0) / lifts.length;
    synergy = Math.max(-1, Math.min(1.2, synergy));
    const best = [...lifts].sort((a, b) => b[1] - a[1])[0];
    if (best[1] >= 1.3) {
      reasons.push({ kind: "synergy", text: `Top players pair it with ${name(ix, best[0])} ${best[1].toFixed(1)}× more than chance`, weight: W.synergy * Math.log(best[1]) });
    }
  }

  // Threat coverage gain.
  let gain = 0;
  let totalW = 0;
  const newlyAnswered: [string, number][] = [];
  for (const [t, w] of weights) {
    totalW += w;
    if (t === id) continue;
    const before = team.miss.get(t) ?? 1;
    const s = answerScore(ix, t, id);
    if (!s) continue;
    const after = before * (1 - s);
    gain += w * (before - after);
    if (before > 0.45 && s >= 0.55) newlyAnswered.push([t, w * (before - after)]);
  }
  const threats = totalW ? gain / totalW : 0;
  if (newlyAnswered.length) {
    newlyAnswered.sort((a, b) => b[1] - a[1]);
    const names = newlyAnswered.slice(0, 3).map(([t]) => name(ix, t));
    const targeted = newlyAnswered.filter(([t]) => intent.beat.includes(t)).map(([t]) => name(ix, t));
    reasons.push({
      kind: "threat",
      text: targeted.length
        ? `Answers ${targeted.join(" and ")}, which you asked to beat`
        : `Answers ${names.join(", ")}, which your team struggles with`,
      weight: W.threats * threats,
    });
  }

  // Defensive delta.
  const after = defensePenalty(ix, [...team.ids, id]);
  const defense = team.ids.length ? (team.defensePenalty - after) / (1 + team.defensePenalty) : 0;
  if (team.ids.length) {
    const patched = ix.dex.types
      .filter((ty) => {
        const weak = team.ids.filter((t) => defMult(ix, t, ty) > 1).length;
        const res = team.ids.filter((t) => defMult(ix, t, ty) < 1).length;
        return weak >= 2 && weak > res && defMult(ix, id, ty) < 1;
      })
      .sort((a, b) => ix.typePressure[b] - ix.typePressure[a]);
    if (patched.length) {
      reasons.push({ kind: "defense", text: `Covers your ${patched.slice(0, 3).join(", ")} weakness${patched.length > 1 ? "es" : ""}`, weight: W.defense * Math.max(defense, 0.1) });
    }
    const stacked = ix.dex.types.filter((ty) => {
      const weak = team.ids.filter((t) => defMult(ix, t, ty) > 1).length;
      return weak >= 2 && defMult(ix, id, ty) > 1 && ix.typePressure[ty] > 0.04;
    });
    if (stacked.length) reasons.push({ kind: "warning", text: `Adds to your ${stacked.slice(0, 2).join(" and ")} weakness`, weight: -0.1 });
  }

  // Roles filled.
  const myRoles = ix.rolesOf.get(id)!;
  const filled = CORE_ROLES.filter((r) => myRoles.has(r) && !team.roles.has(r));
  const roles = filled.length * (team.ids.length >= 2 ? 1 : 0.5);
  if (filled.length) {
    const detail = filled.map((r) => {
      const list = ROLE_MOVES[r];
      const mv = list && m.moves.find(([mv, s]) => list.includes(mv) && s >= MOVE_SHARE_FOR_ROLE);
      return mv ? `${ix.dex.moves[mv[0]].name} (${pct(mv[1])} of sets)` : ROLE_LABEL[r].toLowerCase();
    });
    reasons.push({ kind: "role", text: `Brings ${detail.join(", ")}`, weight: W.role * filled.length });
  }

  // Usage / viability.
  const usage = Math.max(0, Math.log(m.usage / 0.004) / Math.log(0.35 / 0.004));
  if (m.usage >= 0.08) reasons.push({ kind: "usage", text: `On ${pct(m.usage)} of ${ix.meta.label} teams`, weight: W.usage * usage * 0.5 });

  // What the user asked for.
  let intentScore = 0;
  const fit = archetypeFit(ix, id, team, intent.archetype);
  intentScore += fit.score;
  if (fit.why) reasons.push({ kind: fit.score >= 0 ? "intent" : "warning", text: fit.why, weight: Math.abs(fit.score) });
  const preferred = sp.types.filter((t) => intent.preferTypes.includes(t));
  if (preferred.length) {
    intentScore += 0.5;
    reasons.push({ kind: "intent", text: `${preferred.join("/")} type, as you asked`, weight: 0.5 });
  }
  if (sp.types.some((t) => intent.avoidTypes.includes(t))) intentScore -= 1;

  const parts = {
    synergy: W.synergy * synergy,
    threats: W.threats * threats,
    defense: W.defense * defense,
    roles: W.role * roles,
    usage: W.usage * usage,
    intent: intentScore,
  };
  const score = Object.values(parts).reduce((a, b) => a + b, 0);
  reasons.sort((a, b) => b.weight - a.weight);
  return { id, score, parts, reasons };
}

// --- public API ----------------------------------------------------------------------------

export function suggest(ix: Index, team: string[], intent: Intent, limit = 10): Suggestion[] {
  const weights = threatWeights(ix, intent);
  const state = stateOf(ix, team, weights);
  return ix.meta.mons
    .filter((m) => eligible(ix, m.id, team, intent))
    .map((m) => scoreCandidate(ix, state, m.id, intent, weights))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/**
 * Fill the team to six with a beam search: at each step keep the best few partial teams,
 * extend each with its best candidates, and keep the teams whose final report rates highest.
 */
export function complete(ix: Index, team: string[], intent: Intent, beam = 6, branch = 8): string[] {
  const seed = [...team];
  for (const id of intent.include) if (!seed.includes(id) && seed.length < 6 && eligible(ix, id, seed, { ...intent, exclude: [] })) seed.push(id);
  let frontier: { ids: string[]; score: number }[] = [{ ids: seed, score: 0 }];
  while (frontier[0].ids.length < 6) {
    const next = new Map<string, { ids: string[]; score: number }>();
    for (const node of frontier) {
      for (const s of suggest(ix, node.ids, intent, branch)) {
        const ids = [...node.ids, s.id];
        const key = [...ids].sort().join(",");
        const score = node.score + s.score;
        if (!next.has(key) || next.get(key)!.score < score) next.set(key, { ids, score });
      }
    }
    if (!next.size) break;
    frontier = [...next.values()].sort((a, b) => b.score - a.score).slice(0, beam);
  }
  // Pick the finished team that the full report rates best (not just the greedy sum).
  const ranked = frontier
    .map((f) => ({ ids: f.ids, rating: analyze(ix, f.ids, intent).rating + f.score * 0.5 }))
    .sort((a, b) => b.rating - a.rating);
  return ranked[0]?.ids ?? seed;
}

export function analyze(ix: Index, team: string[], intent: Intent): TeamReport {
  const weights = threatWeights(ix, intent);
  const state = stateOf(ix, team, weights);

  const threats: ThreatRow[] = [...weights.keys()].map((t) => {
    let by: [string, number] | null = null;
    for (const id of team) {
      const s = answerScore(ix, t, id);
      if (s > 0 && (!by || s > by[1])) by = [id, s];
    }
    return { id: t, usage: ix.byId.get(t)?.usage ?? 0, coverage: 1 - (state.miss.get(t) ?? 1), by, targeted: intent.beat.includes(t) };
  });
  const totalW = [...weights.values()].reduce((a, b) => a + b, 0) || 1;
  const threat = threats.reduce((a, r) => a + (weights.get(r.id) ?? 0) * r.coverage, 0) / totalW;

  const weakness = ix.dex.types.map((type) => {
    const mults = team.map((id) => defMult(ix, id, type));
    return { type, mults, weak: mults.filter((m) => m > 1).length, resist: mults.filter((m) => m < 1).length, pressure: ix.typePressure[type] };
  });
  const worst = defensePenalty(ix, []) + 8;
  const defense = team.length ? Math.max(0, 1 - state.defensePenalty / worst) : 0;

  const roleMap = Object.fromEntries((Object.keys(ROLE_LABEL) as Role[]).map((r) => [r, team.filter((id) => ix.rolesOf.get(id)?.has(r))])) as Record<Role, string[]>;
  const missingRoles = CORE_ROLES.filter((r) => !roleMap[r].length);
  const roles = team.length ? 1 - missingRoles.length / CORE_ROLES.length : 0;

  let synergy = 0;
  let pairs = 0;
  for (let i = 0; i < team.length; i++) for (let j = i + 1; j < team.length; j++) {
    synergy += Math.log(lift(ix, team[i], team[j]));
    pairs++;
  }
  synergy = pairs ? synergy / pairs : 0;
  const synergyN = 1 / (1 + Math.exp(-3 * synergy));

  let physical = 0;
  let special = 0;
  for (const id of team) {
    const m = ix.byId.get(id);
    if (!m) continue;
    for (const [mv, s] of m.moves) {
      const info = ix.dex.moves[mv];
      if (!info || info.bp === 0) continue;
      if (info.cat === "Physical") physical += s;
      if (info.cat === "Special") special += s;
    }
  }

  const fill = team.length / 6;
  const rating = Math.round(100 * fill * (0.42 * threat + 0.25 * defense + 0.18 * roles + 0.15 * synergyN));
  return { rating, threat, defense, roles, synergy: synergyN, threats: threats.sort((a, b) => b.usage - a.usage), weakness, roleMap, missingRoles, physical, special };
}

export const roleLabel = (r: Role) => ROLE_LABEL[r];
export const CORE = CORE_ROLES;
