import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { parseIntent } from "./intent";
import type { Dex, Meta } from "./types";

const dex: Dex = JSON.parse(fs.readFileSync("public/data/dex.json", "utf8"));
const ou: Meta = JSON.parse(fs.readFileSync("public/data/gen9ou.json", "utf8"));
const mono: Meta = JSON.parse(fs.readFileSync("public/data/gen9monotype.json", "utf8"));

describe("keyword intent parser", () => {
  it("reads archetype, includes, excludes and threats from separate clauses", () => {
    const i = parseIntent("rain team with Barraskewda, no Pelipper, that beats Kingambit and Great Tusk", dex, ou);
    expect(i.archetype).toBe("rain");
    expect(i.include).toEqual(["barraskewda"]);
    expect(i.exclude).toEqual(["pelipper"]);
    expect(i.beat.sort()).toEqual(["greattusk", "kingambit"]);
  });
  it("handles types and avoid", () => {
    const i = parseIntent("hyper offense, lots of dragon types, avoid fairy", dex, ou);
    expect(i.archetype).toBe("hyperoffense");
    expect(i.preferTypes).toContain("Dragon");
    expect(i.avoidTypes).toContain("Fairy");
  });
  it("prefers the longest name match and handles monotype", () => {
    const i = parseIntent("build around Iron Valiant", dex, ou);
    expect(i.include).toEqual(["ironvaliant"]);
    const m = parseIntent("mono steel stall", dex, mono);
    expect(m.monotype).toBe("Steel");
    expect(m.archetype).toBe("stall");
  });
  it("treats don't / never as exclusions, not requests", () => {
    expect(parseIntent("dont use Pelipper", dex, ou).exclude).toEqual(["pelipper"]);
    const i = parseIntent("rain team, don’t use Pelipper, never Kingambit", dex, ou);
    expect(i.include).toEqual([]);
    expect(i.exclude.sort()).toEqual(["kingambit", "pelipper"]);
  });
});
