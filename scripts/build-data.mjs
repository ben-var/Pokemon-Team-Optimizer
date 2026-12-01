#!/usr/bin/env node
// Builds the app's data files from live sources:
//   - @pkmn/dex (npm): Pokedex, moves, items, abilities, type chart (Showdown's data, no remote code)
//   - Smogon monthly ladder statistics ("chaos" JSON): usage, teammates, checks & counters
//   - pkmn.github.io Smogon analysis sets (for Showdown export)
// Output: public/data/dex.json and public/data/<format>.json
//
// Usage: node scripts/build-data.mjs [YYYY-MM]   (defaults to the newest month Smogon has published)

import fs from "node:fs/promises";
import path from "node:path";
import { Dex } from "@pkmn/dex";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CACHE = path.join(ROOT, ".data-cache");
const OUT = path.join(ROOT, "public", "data");

// format id -> [display name, rating cutoff]. Cutoffs are the "high ladder" cut Smogon publishes.
const FORMATS = {
  gen9ou: ["OU", 1695],
  gen9ubers: ["Ubers", 1630],
  gen9uu: ["UU", 1630],
  gen9ru: ["RU", 1630],
  gen9nu: ["NU", 1630],
  gen9pu: ["PU", 1630],
  gen9nationaldex: ["National Dex", 1630],
  gen9monotype: ["Monotype", 1630],
};

const MIN_USAGE = 0.004; // keep Pokemon on at least 0.4% of teams
const THREATS = 40; // top-N by usage are treated as the meta threats

const toID = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");

async function cached(name, url) {
  const file = path.join(CACHE, name);
  try {
    return await fs.readFile(file, "utf8");
  } catch {}
  process.stdout.write(`  fetching ${url} ... `);
  const res = await fetch(url, { headers: { "user-agent": "pokemon-team-optimizer-data-build" } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const text = await res.text();
  await fs.writeFile(file, text);
  console.log(`${(text.length / 1e6).toFixed(1)} MB`);
  return text;
}

async function latestMonth() {
  const html = await (await fetch("https://www.smogon.com/stats/")).text();
  const months = [...html.matchAll(/href="(\d{4}-\d{2})\/"/g)].map((m) => m[1]).sort();
  return months.at(-1);
}

const top = (obj, n, total) =>
  Object.entries(obj ?? {})
    .filter(([k]) => k && k !== "nothing" && k !== "")
    .sort((a, b) => b[1] - a[1])
    .slice(0, n)
    .map(([k, v]) => [k, +(v / total).toFixed(4)]);

async function main() {
  await fs.mkdir(CACHE, { recursive: true });
  await fs.mkdir(OUT, { recursive: true });
  const month = process.argv[2] ?? (await latestMonth());
  console.log(`Smogon stats month: ${month}`);

  const dex9 = Dex.forGen(9);
  const species = (id) => { const x = dex9.species.get(id); return x?.exists ? x : null; };
  const moveOf = (id) => { const x = dex9.moves.get(id); return x?.exists ? x : null; };
  const itemOf = (id) => { const x = dex9.items.get(id); return x?.exists ? x : null; };
  const abilityOf = (id) => { const x = dex9.abilities.get(id); return x?.exists ? x : null; };

  // Type chart: attacking type -> defending type -> multiplier.
  // damageTaken[attacker] on the defending type: 0 neutral, 1 weak, 2 resist, 3 immune.
  const TYPES = dex9.types.all().map((t) => t.name).filter((t) => t !== "Stellar").sort();
  const MULT = { 0: 1, 1: 2, 2: 0.5, 3: 0 };
  const chart = {};
  for (const atk of TYPES) {
    chart[atk] = {};
    for (const def of TYPES) chart[atk][def] = MULT[dex9.types.get(def).damageTaken[atk] ?? 0];
  }

  const usedMoves = new Set();
  const usedItems = new Set();
  const usedAbilities = new Set();
  const usedMons = new Set();
  const formats = [];

  for (const [fmt, [label, cutoff]] of Object.entries(FORMATS)) {
    console.log(`${fmt}:`);
    let raw;
    try {
      raw = JSON.parse(await cached(`${month}-${fmt}-${cutoff}.json`, `https://www.smogon.com/stats/${month}/chaos/${fmt}-${cutoff}.json`));
    } catch (e) {
      console.log(`  skipped (${e.message})`);
      continue;
    }
    let sets = {};
    try {
      sets = JSON.parse(await cached(`sets-${fmt}.json`, `https://pkmn.github.io/smogon/data/sets/${fmt}.json`));
    } catch {
      console.log("  no analysis sets");
    }

    const entries = Object.entries(raw.data)
      .filter(([name, v]) => v.usage >= MIN_USAGE && species(toID(name)))
      .sort((a, b) => b[1].usage - a[1].usage);
    const keep = new Set(entries.map(([name]) => toID(name)));
    const usage = Object.fromEntries(entries.map(([name, v]) => [toID(name), v.usage]));

    const mons = entries.map(([name, v]) => {
      const id = toID(name);
      usedMons.add(id);
      const weight = Object.values(v.Abilities).reduce((a, b) => a + b, 0) || 1;

      // Teammate lift: P(teammate | this mon) / P(teammate). >1 means top players pair them more than chance.
      const mates = Object.entries(v.Teammates)
        .map(([t, w]) => [toID(t), w / weight])
        .filter(([t]) => keep.has(t) && t !== id)
        .map(([t, p]) => [t, +(p / usage[t]).toFixed(3)])
        .sort((a, b) => b[1] - a[1]);

      // Checks & counters: who beats this mon, Smogon's conservative score p - 4d, enough samples only.
      const answers = Object.entries(v["Checks and Counters"])
        .map(([t, s]) => [toID(t), s.n, s.p - 4 * s.d])
        .filter(([t, n, score]) => keep.has(t) && n >= 30 && score > 0.25)
        .sort((a, b) => b[2] - a[2])
        .slice(0, 40)
        .map(([t, , score]) => [t, +score.toFixed(3)]);

      const mv = top(v.Moves, 12, weight).filter(([m]) => moveOf(m));
      mv.forEach(([m]) => usedMoves.add(m));
      const it = top(v.Items, 4, weight).filter(([i]) => itemOf(i));
      it.forEach(([i]) => usedItems.add(i));
      const ab = top(v.Abilities, 3, weight).filter(([a]) => abilityOf(a));
      ab.forEach(([a]) => usedAbilities.add(a));
      const spread = top(v.Spreads, 1, weight)[0]?.[0];
      const tera = top(v["Tera Types"], 3, weight);

      // First Smogon analysis set, if there is one (used for the Showdown export).
      const setEntry = Object.entries(sets[species(id).name] ?? {})[0];
      const set = setEntry && {
        name: setEntry[0],
        moves: setEntry[1].moves?.map((m) => (Array.isArray(m) ? m[0] : m)),
        item: [setEntry[1].item].flat()[0],
        ability: [setEntry[1].ability ?? setEntry[1].abilities].flat()[0],
        nature: [setEntry[1].nature].flat()[0],
        evs: [setEntry[1].evs].flat()[0],
        tera: [setEntry[1].teratypes].flat()[0],
      };

      return { id, usage: +v.usage.toFixed(5), moves: mv, items: it, abilities: ab, spread, tera, mates: mates.slice(0, 40), answers, set };
    });

    formats.push({ id: fmt, label, cutoff, battles: raw.info["number of battles"], mons: mons.length });
    await fs.writeFile(
      path.join(OUT, `${fmt}.json`),
      JSON.stringify({ id: fmt, label, month, cutoff, battles: raw.info["number of battles"], threats: THREATS, mons }),
    );
    console.log(`  ${mons.length} Pokemon, ${raw.info["number of battles"].toLocaleString()} battles`);
  }

  // Shared dex: only what the formats reference.
  const dex = {
    month,
    builtAt: new Date().toISOString(),
    types: TYPES,
    chart,
    formats,
    pokemon: Object.fromEntries(
      [...usedMons].sort().map((id) => {
        const p = species(id);
        return [id, {
          name: p.name,
          num: p.num,
          types: p.types,
          stats: p.baseStats,
          abilities: Object.values(p.abilities),
          tier: p.tier,
          base: toID(p.baseSpecies),
          forme: p.forme || null,
        }];
      }),
    ),
    moves: Object.fromEntries(
      [...usedMoves].sort().map((id) => {
        const m = moveOf(id);
        return [id, { name: m.name, type: m.type, cat: m.category, bp: m.basePower ?? 0, pri: m.priority ?? 0 }];
      }),
    ),
    items: Object.fromEntries([...usedItems].sort().map((id) => [id, itemOf(id).name])),
    abilities: Object.fromEntries([...usedAbilities].sort().map((id) => [id, abilityOf(id).name])),
  };
  await fs.writeFile(path.join(OUT, "dex.json"), JSON.stringify(dex));
  console.log(`dex: ${usedMons.size} Pokemon, ${usedMoves.size} moves, ${usedItems.size} items, ${usedAbilities.size} abilities`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
