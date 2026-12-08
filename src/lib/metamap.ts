// The meta map: the whole tier as a graph. Pokémon that top players pair more often than chance are
// joined, a force layout pulls those pairs together, and label propagation names the cores that emerge.
// Pure and deterministic so it can be tested; the component only animates it.

import { WEATHER_ABUSERS, WEATHER_SETTERS, type Index } from "./engine";

export interface MapNode {
  id: string;
  usage: number;
  r: number;
  cluster: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface MapEdge {
  a: number;
  b: number;
  lift: number;
  /** 0..1 spring strength */
  w: number;
}

export interface Core {
  id: number;
  label: string;
  members: string[];
  color: string;
}

export interface MetaGraph {
  nodes: MapNode[];
  edges: MapEdge[];
  cores: Core[];
  /** node index -> [neighbour index, lift] sorted by lift */
  adj: [number, number][][];
  byId: Map<string, number>;
}

/** Each Pokémon keeps its strongest partnerships only; the rest is noise for a picture. */
const MATES_PER_MON = 4;
/** Paired at least this many times more often than chance. */
const MIN_LIFT = 1.4;
const CORE_COLORS = ["#3ee6ff", "#8b6cff", "#ff7a3d", "#35e08a", "#ff5c9a", "#ffc84a", "#4d9bff", "#d9b05c", "#b35ccf", "#7fe3e0"];

export function buildGraph(ix: Index): MetaGraph {
  const mons = ix.meta.mons;
  const byId = new Map(mons.map((m, i) => [m.id, i]));
  const maxUsage = mons[0]?.usage ?? 1;

  // Edges: each Pokémon's top partners by lift, merged both ways. Lift alone favours rare pairs, so a
  // partner must also be a real part of the tier (in the top half of usage, or the pair is mutual).
  const pairs = new Map<string, number>();
  for (const m of mons) {
    const top = m.mates
      .filter(([id, l]) => byId.has(id) && id !== m.id && l >= MIN_LIFT)
      .sort((p, q) => q[1] - p[1])
      .slice(0, MATES_PER_MON);
    for (const [id, l] of top) {
      const key = m.id < id ? `${m.id}|${id}` : `${id}|${m.id}`;
      pairs.set(key, Math.max(pairs.get(key) ?? 0, l));
    }
  }
  const maxLog = Math.log(Math.max(...pairs.values(), 2));
  const edges: MapEdge[] = [...pairs].map(([k, lift]) => {
    const [a, b] = k.split("|");
    return { a: byId.get(a)!, b: byId.get(b)!, lift, w: Math.min(1, Math.log(lift) / maxLog) };
  });

  const adj: [number, number][][] = mons.map(() => []);
  for (const e of edges) {
    adj[e.a].push([e.b, e.lift]);
    adj[e.b].push([e.a, e.lift]);
  }
  for (const list of adj) list.sort((p, q) => q[1] - p[1]);

  // Cores: label propagation weighted by lift only (weighting by usage lets popular Pokémon swallow niche
  // cores like rain), visiting the most-used Pokémon first so results are stable.
  const label = mons.map((_, i) => i);
  for (let round = 0; round < 20; round++) {
    let changed = 0;
    for (let i = 0; i < mons.length; i++) {
      if (!adj[i].length) continue;
      const votes = new Map<number, number>();
      for (const [j, lift] of adj[i]) votes.set(label[j], (votes.get(label[j]) ?? 0) + Math.log(lift));
      let best = label[i];
      let bestV = votes.get(best) ?? 0;
      for (const [l, v] of votes) if (v > bestV + 1e-9 || (Math.abs(v - bestV) < 1e-9 && l < best)) { best = l; bestV = v; }
      if (best !== label[i]) { label[i] = best; changed++; }
    }
    if (!changed) break;
  }

  // Name cores by their two most-used members; tiny groups are left unnamed.
  const groups = new Map<number, number[]>();
  label.forEach((l, i) => groups.set(l, [...(groups.get(l) ?? []), i]));
  const ranked = [...groups.values()].filter((g) => g.length >= 3).sort((p, q) => sum(q, mons) - sum(p, mons));
  const coreOf = new Map<number, number>();
  const cores: Core[] = ranked.map((g, c) => {
    g.forEach((i) => coreOf.set(i, c));
    const top = [...g].sort((p, q) => mons[q].usage - mons[p].usage);
    return {
      id: c,
      label: coreLabel(ix, top.map((i) => mons[i].id)),
      members: top.map((i) => mons[i].id),
      color: CORE_COLORS[c % CORE_COLORS.length],
    };
  });

  // Start each core on its own spoke so the simulation untangles quickly and the same way every time.
  const k = Math.max(cores.length, 1);
  const nodes: MapNode[] = mons.map((m, i) => {
    const c = coreOf.get(i) ?? -1;
    const angle = c >= 0 ? (c / k) * Math.PI * 2 : (i * 2.39996) % (Math.PI * 2);
    const dist = c >= 0 ? 260 + ((i * 37) % 90) : 420 + ((i * 53) % 80);
    const jitter = ((i * 97) % 100) / 100 - 0.5;
    return {
      id: m.id,
      usage: m.usage,
      r: 12 + 26 * Math.sqrt(m.usage / maxUsage),
      cluster: c,
      x: Math.cos(angle + jitter * 0.6) * dist,
      y: Math.sin(angle + jitter * 0.6) * dist,
      vx: 0,
      vy: 0,
    };
  });
  return { nodes, edges, cores, adj, byId };
}

const WEATHER_NAME: Record<string, string> = { rain: "Rain", sun: "Sun", sand: "Sand", snow: "Snow" };

/** "Rain · Pelipper + Barraskewda" when a weather setter anchors the core, else its two most-used members. */
function coreLabel(ix: Index, ids: string[]): string {
  const nameOf = (id: string) => ix.dex.pokemon[id]?.name ?? id;
  // Only a tight core earns an archetype name; a big catch-all group that merely contains a setter doesn't.
  const tight = ids.length <= 14;
  const setter = tight && ids.find((id) => ix.byId.get(id)?.abilities.some(([a, s]) => WEATHER_SETTERS[a] && s >= 0.5));
  if (setter) {
    const kind = WEATHER_SETTERS[ix.byId.get(setter)!.abilities.find(([a]) => WEATHER_SETTERS[a])![0]];
    // A setter alone isn't a weather team: something in the core has to benefit from it.
    const abuser = ids.find((id) => id !== setter && ix.byId.get(id)?.abilities.some(([a, s]) => WEATHER_ABUSERS[a] === kind && s >= 0.3));
    const partner = abuser ?? ids.find((id) => id !== setter);
    if (WEATHER_NAME[kind] && abuser) return `${WEATHER_NAME[kind]} · ${nameOf(setter)}${partner ? ` + ${nameOf(partner)}` : ""}`;
  }
  const recovery = ids.filter((id) => ix.rolesOf.get(id)?.has("recovery")).length;
  if (tight && ids.length >= 5 && recovery / ids.length >= 0.6) return `Stall · ${ids.slice(0, 2).map(nameOf).join(" + ")}`;
  return ids.slice(0, 2).map(nameOf).join(" + ");
}

const sum = (g: number[], mons: Index["meta"]["mons"]) => g.reduce((a, i) => a + mons[i].usage, 0);

/** One step of the force simulation. Returns the total movement, so callers can stop when it settles. */
export function step(g: MetaGraph, alpha: number): number {
  const n = g.nodes;
  const fx = new Float64Array(n.length);
  const fy = new Float64Array(n.length);
  // Repulsion between every pair, plus a hard push when sprites overlap.
  for (let i = 0; i < n.length; i++) {
    for (let j = i + 1; j < n.length; j++) {
      let dx = n[j].x - n[i].x;
      let dy = n[j].y - n[i].y;
      let d2 = dx * dx + dy * dy;
      if (d2 < 0.01) { dx = (i - j) * 0.1; dy = 0.1; d2 = dx * dx + dy * dy; }
      const d = Math.sqrt(d2);
      const minD = n[i].r + n[j].r + 6;
      // Different cores push apart harder, so each core reads as its own island.
      let f = (n[i].cluster !== n[j].cluster ? 4200 : 2200) / d2;
      if (d < minD) f += (minD - d) * 0.5;
      const ux = dx / d;
      const uy = dy / d;
      fx[i] -= ux * f; fy[i] -= uy * f;
      fx[j] += ux * f; fy[j] += uy * f;
    }
  }
  // Springs: stronger partnerships pull tighter.
  for (const e of g.edges) {
    const a = n[e.a];
    const b = n[e.b];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const rest = a.r + b.r + 40 + 80 * (1 - e.w);
    const f = (d - rest) * 0.02 * (0.3 + e.w);
    fx[e.a] += (dx / d) * f; fy[e.a] += (dy / d) * f;
    fx[e.b] -= (dx / d) * f; fy[e.b] -= (dy / d) * f;
  }
  // Cores attract their own members; gravity keeps everything on screen.
  const cx = new Map<number, [number, number, number]>();
  for (const p of n) if (p.cluster >= 0) {
    const c = cx.get(p.cluster) ?? [0, 0, 0];
    cx.set(p.cluster, [c[0] + p.x, c[1] + p.y, c[2] + 1]);
  }
  let moved = 0;
  n.forEach((p, i) => {
    const c = p.cluster >= 0 ? cx.get(p.cluster) : undefined;
    if (c) { fx[i] += (c[0] / c[2] - p.x) * 0.03; fy[i] += (c[1] / c[2] - p.y) * 0.03; }
    fx[i] -= p.x * 0.006;
    fy[i] -= p.y * 0.006;
    p.vx = (p.vx + fx[i] * alpha) * 0.6;
    p.vy = (p.vy + fy[i] * alpha) * 0.6;
    p.x += p.vx;
    p.y += p.vy;
    moved += Math.abs(p.vx) + Math.abs(p.vy);
  });
  return moved;
}

/** Run the layout to rest (used for reduced motion, tests, and as the animation's end state). */
export function settle(g: MetaGraph, ticks = 300): MetaGraph {
  for (let t = 0; t < ticks; t++) step(g, alphaAt(t, ticks));
  return g;
}

export const alphaAt = (t: number, total: number) => 1 - 0.9 * (t / total);

export function bounds(g: MetaGraph, pad = 40): { x: number; y: number; w: number; h: number } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of g.nodes) {
    x0 = Math.min(x0, p.x - p.r); y0 = Math.min(y0, p.y - p.r);
    x1 = Math.max(x1, p.x + p.r); y1 = Math.max(y1, p.y + p.r);
  }
  if (!isFinite(x0)) return { x: -400, y: -300, w: 800, h: 600 };
  return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
}

export interface LabelBox { id: number; label: string; color: string; members: string[]; x: number; y: number }

/** Put each core's name above its members, nudging labels up until they stop overlapping. */
export function placeLabels(g: MetaGraph, fontSize = 15): LabelBox[] {
  const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
  const out: LabelBox[] = [];
  const order = [...g.cores].sort((a, b) => b.members.length - a.members.length);
  for (const c of order) {
    const ms = c.members.map((id) => g.nodes[g.byId.get(id)!]);
    const x = ms.reduce((a, p) => a + p.x, 0) / ms.length;
    let y = Math.min(...ms.map((p) => p.y - p.r)) - 12;
    const half = (c.label.length * fontSize * 0.58) / 2;
    for (let tries = 0; tries < 12; tries++) {
      const hit = placed.find((b) => x - half < b.x1 && x + half > b.x0 && y - fontSize < b.y1 && y + 4 > b.y0);
      if (!hit) break;
      y = hit.y0 - 4;
    }
    placed.push({ x0: x - half, x1: x + half, y0: y - fontSize, y1: y + 4 });
    out.push({ id: c.id, label: c.label, color: c.color, members: c.members, x, y });
  }
  return out;
}
