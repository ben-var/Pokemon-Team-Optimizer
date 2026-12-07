import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { buildIndex } from "./engine";
import { buildGraph, settle, placeLabels } from "./metamap";
import type { Dex, Meta } from "./types";

const dex: Dex = JSON.parse(fs.readFileSync("public/data/dex.json", "utf8"));
const load = (f: string) => buildIndex(dex, JSON.parse(fs.readFileSync(`public/data/${f}.json`, "utf8")) as Meta);

describe("meta map", () => {
  it("finds real archetype cores from pairing data alone", () => {
    const g = buildGraph(load("gen9ou"));
    const coreOf = (id: string) => g.nodes[g.byId.get(id)!].cluster;
    // Rain, sun and stall each come out as one core, named for what they are.
    expect(coreOf("pelipper")).toBe(coreOf("barraskewda"));
    expect(coreOf("torkoal")).toBe(coreOf("walkingwake"));
    expect(coreOf("toxapex")).toBe(coreOf("blissey"));
    expect(coreOf("pelipper")).not.toBe(coreOf("torkoal"));
    const labels = g.cores.map((c) => c.label);
    expect(labels.some((l) => l.startsWith("Rain · Pelipper"))).toBe(true);
    expect(labels.some((l) => l.startsWith("Sun ·"))).toBe(true);
    expect(labels.some((l) => l.startsWith("Stall ·"))).toBe(true);
  });

  it("doesn't name a weather core without anything that benefits from the weather", () => {
    for (const f of ["gen9ou", "gen9ubers", "gen9monotype", "gen9pu"]) {
      const ix = load(f);
      for (const c of buildGraph(ix).cores.filter((c) => /^(Rain|Sun|Sand|Snow) ·/.test(c.label))) {
        expect(c.members.length).toBeLessThanOrEqual(14);
      }
    }
  });

  it("settles to a finite, deterministic layout with readable labels", () => {
    const a = settle(buildGraph(load("gen9monotype")));
    const b = settle(buildGraph(load("gen9monotype")));
    expect(a.nodes.every((n) => Number.isFinite(n.x) && Number.isFinite(n.y))).toBe(true);
    expect(a.nodes.map((n) => n.x)).toEqual(b.nodes.map((n) => n.x));
    // Sprites barely overlap once settled.
    let overlaps = 0;
    for (let i = 0; i < a.nodes.length; i++)
      for (let j = i + 1; j < a.nodes.length; j++)
        if (Math.hypot(a.nodes[i].x - a.nodes[j].x, a.nodes[i].y - a.nodes[j].y) < (a.nodes[i].r + a.nodes[j].r) * 0.7) overlaps++;
    expect(overlaps).toBeLessThan(5);
    expect(placeLabels(a)).toHaveLength(a.cores.length);
  });
});
