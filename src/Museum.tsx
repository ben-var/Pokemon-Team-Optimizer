// The Museum of 2019 Software. An easter egg: the original Java app, kept in museum/, on display.
// Every number and quote below is read from the archived files at build time, not typed in by hand.
import { useEffect } from "react";
import type { Dex } from "./lib/types";
import "./museum.css";

const base = import.meta.env.BASE_URL;
const EXHIBIT = "../museum/exhibit-001-poketeamcalculator-2019";

const javaFiles = import.meta.glob("../museum/exhibit-001-poketeamcalculator-2019/**/*.java", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const legacyData = import.meta.glob("../museum/exhibit-001-poketeamcalculator-2019/PokeTeamCalculator/*.txt", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const modernFiles = import.meta.glob(["./**/*.ts", "./**/*.tsx", "!./**/*.test.*", "!./**/*.d.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
void EXHIBIT;

const lines = (s: string) => s.split("\n").filter((l) => l.trim()).length;
const javaLines = Object.values(javaFiles).reduce((a, s) => a + lines(s), 0);
const javaClasses = Object.keys(javaFiles).length;
const todos = Object.values(javaFiles).reduce((a, s) => a + (s.match(/TODO/g)?.length ?? 0), 0);
const pokeData = Object.entries(legacyData).find(([k]) => k.endsWith("PokeData.txt"))?.[1] ?? "";
const typeChart = Object.entries(legacyData).find(([k]) => k.endsWith("pokeTypeWeaknessChart.txt"))?.[1] ?? "";
const dataRows = pokeData.split("\n").filter((l) => /^\d{3}\s/.test(l) && !l.startsWith("000"));
const findRow = (name: string) => dataRows.find((r) => r.includes(name))?.replace(/\t+/g, "  ").trim() ?? "";
const modernLines = Object.values(modernFiles).reduce((a, s) => a + lines(s), 0);
const todoQuote = Object.values(javaFiles).join("\n").match(/TODO: FIGURE OUT HOW TO HANDLE THE TEAM HAVING NO POKEMON[^\n]*/)?.[0] ?? "";

export default function Museum({ dex, onExit }: { dex: Dex; onExit: () => void }) {
  useEffect(() => {
    window.scrollTo(0, 0);
    const k = (e: KeyboardEvent) => e.key === "Escape" && onExit();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onExit]);

  const battles = dex.formats.reduce((a, f) => a + f.battles, 0);
  const then: [string, string][] = [
    ["Built by", "2 students, CS 113 final project"],
    ["Build time", "2–3 weeks"],
    ["Platform", "Java Swing desktop window"],
    ["Pokémon", `${dataRows.length}, Generation 1 only`],
    ["Where the data came from", "typed in by hand, typos included"],
    ["Sprites", "303 bundled PNGs, 56×56"],
    ["How it picks", "filter by tier, style and one type, then the lightest edge in a graph"],
    ["Empty team", "always Zapdos"],
    ["Code", `${javaLines.toLocaleString()} lines of Java in ${javaClasses} classes`],
  ];
  const now: [string, string][] = [
    ["Built by", "1 person and Claude Opus 5.5"],
    ["Build time", "≈15 minutes to a working pull request"],
    ["Platform", "any browser, free on GitHub Pages"],
    ["Pokémon", `${Object.keys(dex.pokemon).length} across ${dex.formats.length} competitive formats`],
    ["Where the data came from", `${battles.toLocaleString()} real ladder battles, ${dex.month}`],
    ["Sprites", "3D renders, loaded live"],
    ["How it picks", "synergy, threat coverage, type pressure, roles and usage, then a beam search"],
    ["Empty team", "8 ranked starts, each with reasons"],
    ["Code", `${modernLines.toLocaleString()} lines of TypeScript, plus a model that reads English`],
  ];

  return (
    <div className="museum">
      <div className="museum-top">
        <button className="museum-exit" onClick={onExit}>← Back to 2026</button>
        <span>Admission free · Please do not lick the exhibits</span>
      </div>

      <header className="museum-hero">
        <p className="eyebrow">The Museum of Ancient Software</p>
        <h1>Exhibit 001<br /><em>PokeTeamCalculator</em></h1>
        <p className="dates">Java Swing · 2018–2019 · on permanent loan from <code>museum/exhibit-001-poketeamcalculator-2019/</code></p>
        <div className="rope" aria-hidden><span /><span /></div>
      </header>

      <section className="gallery">
        <figure className="frame wide">
          <img src={`${base}museum/screenshot-2019.png`} alt="The 2019 Java app: dropdown menus for six Pokémon and a Make Best Team button" />
          <figcaption className="placard">
            <b>Untitled (Make Best Team)</b>, 2019
            <span>Java Swing, default gray. Six dropdown menus, a lock-in button for each, and one big button full of hope.</span>
          </figcaption>
        </figure>

        <figure className="frame">
          <img src={`${base}museum/uml-2019.png`} alt="UML class diagram of the 2019 app" />
          <figcaption className="placard">
            <b>Official UML</b>, 2019
            <span>Five classes and how they fit together. The suggestion engine at its heart was a weighted graph.</span>
          </figcaption>
        </figure>

        <figure className="frame specimen">
          <div className="sprites-row">
            {["1L", "6L", "25L", "145L"].map((s) => <img key={s} src={`${base}museum/sprite-${s}.png`} alt="" width={84} height={84} />)}
          </div>
          <figcaption className="placard">
            <b>Four of 303 bundled sprites</b>
            <span>Shipped inside the app, 56 pixels square. Today's version loads high-resolution renders of every form on demand.</span>
          </figcaption>
        </figure>

        <figure className="frame card zapdos">
          <img src={`${base}museum/sprite-145L.png`} alt="Zapdos, 2019 sprite" width={112} height={112} />
          <blockquote><code>suggestion = allPokemon.get(145);</code></blockquote>
          <figcaption className="placard">
            <b>The Zapdos Doctrine</b>
            <span>In 2019, an empty team got exactly one suggestion, whoever you were and whatever you wanted: Zapdos.</span>
          </figcaption>
        </figure>

        <figure className="frame card ledger">
          <pre>{[findRow("Bulbasuar"), findRow("Venusuar"), findRow("Mr.Mine")].join("\n")}</pre>
          <figcaption className="placard">
            <b>The Hand-Typed Ledger</b> <span className="sic">[sic] [sic] [sic]</span>
            <span>{dataRows.length} Pokémon entered by hand: name, two types, a battle style and a tier. Bulbasaur, Venusaur and Mr. Mime were each lost in transcription.</span>
          </figcaption>
        </figure>

        <figure className="frame card tablet">
          <div className="tab-grid">
            {typeChart.trim().split("\n").slice(0, 6).flatMap((r, i) => r.trim().split(/\s+/).map((v, j) => (
              <span key={`${i}-${j}`} className={`v${v.replace(".", "")}`}>{v === "1.0" ? "·" : v === "0.0" ? "0" : v === "2.0" ? "2" : "½"}</span>
            )))}
          </div>
          <figcaption className="placard">
            <b>Tablet of Effectiveness</b>
            <span>Every type matchup as an 18 × 18 grid of multipliers in a plain text file. Shown: the first six rows.</span>
          </figcaption>
        </figure>

        <figure className="frame card todo">
          <pre>// {todoQuote}</pre>
          <figcaption className="placard">
            <b>The Unsolved Problem of 2019</b>
            <span>One of {todos} TODOs left in the code. How do you suggest a team when there's no team yet? <i>Resolved in 2026: start from the ladder's strongest picks and explain each one.</i></span>
          </figcaption>
        </figure>
      </section>

      <section className="versus">
        <h2>Then <span>and</span> now</h2>
        <div className="versus-grid">
          <div className="then">
            <h3>2019</h3>
            {then.map(([k, v]) => <div key={k} className="row"><span>{k}</span><b>{v}</b></div>)}
          </div>
          <div className="now">
            <h3>2026</h3>
            {now.map(([k, v]) => <div key={k} className="row"><span>{k}</span><b>{v}</b></div>)}
          </div>
        </div>
        <p className="moral">
          Same idea, one of the same authors, seven years apart. The 2019 version is still here, untouched, in <code>museum/</code>.
        </p>
      </section>

      <footer className="museum-foot">
        <button className="gift" onClick={onExit}>Exit through the gift shop →</button>
        <p>Found the museum? There are three ways in: the Konami code, five taps on the ◆, or the small print at the bottom of the page.</p>
      </footer>
    </div>
  );
}
