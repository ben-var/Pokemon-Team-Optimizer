import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { buildIndex, suggest, complete, analyze, defMult } from "./engine";
import { EMPTY_INTENT, type Dex, type Meta, type Intent } from "./types";

const load = <T>(f: string): T => JSON.parse(fs.readFileSync(`public/data/${f}.json`, "utf8"));
const dex = load<Dex>("dex");
const ix = buildIndex(dex, load<Meta>("gen9ou"));
const names = (ids: string[]) => ids.map((id) => dex.pokemon[id].name);
const intent = (p: Partial<Intent>): Intent => ({ ...EMPTY_INTENT, ...p });

describe("type matchups", () => {
  it("applies type chart and abilities", () => {
    expect(defMult(ix, "greattusk", "Water")).toBe(2);
    expect(defMult(ix, "gholdengo", "Normal")).toBe(0);
    expect(defMult(ix, "gholdengo", "Ground")).toBe(2);
    expect(defMult(ix, "rotomwash", "Ground")).toBe(0); // Levitate
  });
});

describe("suggestions", () => {
  it("never suggests a team member, an excluded mon, or a second form of the same species", () => {
    const team = ["greattusk", "ogerponwellspring"];
    const s = suggest(ix, team, intent({ exclude: ["kingambit"] }), 40).map((x) => x.id);
    expect(s).not.toContain("greattusk");
    expect(s).not.toContain("kingambit");
    expect(s.some((id) => dex.pokemon[id].base === "ogerpon")).toBe(false);
  });

  it("explains every top pick", () => {
    const s = suggest(ix, ["greattusk", "gholdengo"], EMPTY_INTENT, 5);
    for (const x of s) expect(x.reasons.length).toBeGreaterThan(0);
    console.log("After Great Tusk + Gholdengo:\n" + s.map((x) => `  ${dex.pokemon[x.id].name} ${x.score.toFixed(2)}: ${x.reasons.map((r) => r.text).join(" | ")}`).join("\n"));
  });

  it("finds a rain setter for a rain request", () => {
    const top = suggest(ix, [], intent({ archetype: "rain" }), 3).map((x) => x.id);
    expect(top.some((id) => ix.byId.get(id)?.abilities[0][0] === "drizzle")).toBe(true);
  });
});

describe("team completion", () => {
  it("builds a full, legal, well-rated team from one Pokemon", () => {
    const team = complete(ix, ["kingambit"], EMPTY_INTENT);
    expect(team).toHaveLength(6);
    expect(new Set(team.map((id) => dex.pokemon[id].base)).size).toBe(6);
    const r = analyze(ix, team, EMPTY_INTENT);
    console.log(`Kingambit + ${names(team.slice(1)).join(", ")} -> rating ${r.rating}, threats ${(r.threat * 100).toFixed(0)}%, missing roles: ${r.missingRoles.join(",") || "none"}`);
    expect(r.rating).toBeGreaterThan(55);
  });

  it("respects archetype, includes and must-beat threats", () => {
    const want = intent({ archetype: "rain", include: ["barraskewda"], beat: ["kingambit"] });
    const team = complete(ix, [], want);
    expect(team).toContain("barraskewda");
    expect(team.some((id) => ix.byId.get(id)?.abilities[0][0] === "drizzle")).toBe(true);
    const r = analyze(ix, team, want);
    const k = r.threats.find((t) => t.id === "kingambit")!;
    console.log(`Rain: ${names(team).join(", ")} -> rating ${r.rating}; Kingambit answered ${(k.coverage * 100).toFixed(0)}% by ${k.by && dex.pokemon[k.by[0]].name}`);
    expect(k.coverage).toBeGreaterThan(0.6);
  });

  it("keeps monotype teams to one type", () => {
    const mono = buildIndex(dex, load<Meta>("gen9monotype"));
    const team = complete(mono, [], intent({ monotype: "Steel" }));
    expect(team).toHaveLength(6);
    for (const id of team) expect(dex.pokemon[id].types).toContain("Steel");
  });
});
