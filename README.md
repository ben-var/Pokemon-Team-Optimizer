# Pokémon Team Optimizer

Build competitive Pokémon teams from what actually wins on the ladder. Describe the team you want in plain English, and the optimizer fills it from real high-ladder data, explains every pick, and (with your own Claude API key) coaches you through the finished team.

**Live:** https://ben-var.github.io/Pokemon-Team-Optimizer/

## What it does

- **Real data, every tier.** Smogon's monthly usage statistics for Gen 9 OU, Ubers, UU, RU, NU, PU, National Dex and Monotype, from the high-rated ladder only (1630+, 1695+ for OU). That's over a million battles a month.
- **Picks with reasons.** Every suggestion is scored on five things and says why in plain words:
  - **Synergy:** how much more often top players pair it with your team than chance.
  - **Threat coverage:** how much it raises your odds of answering the 40 most-used Pokémon, from Smogon's checks-and-counters data.
  - **Type defense:** whether it stops weaknesses from stacking, weighted by which attacking types the meta actually uses.
  - **Roles:** hazards, hazard removal, pivoting, speed and priority.
  - **Viability:** how established it is in the tier.
- **Plain-English requests.** For example, "rain team that beats Kingambit, no Great Tusk", "mono steel stall" or "hyper offense around Dragapult". A built-in parser handles the common phrasings; with an API key, Claude Opus 5.5 understands anything and turns it into exact constraints.
- **Full-team search.** A beam search completes your team to six and ranks finished teams on the whole picture, not just greedy picks. Lock the members you want to keep, then rebuild the rest.
- **Meta map.** The whole tier as a living map: Pokémon that top players pair more often than chance pull together, so the meta's real cores (rain, sun, sand, stall and the rest) surface as named clusters, found from pairing data alone. Your team glows, the best next picks pulse, and tapping any Pokémon shows its strongest partners with one-tap add.
- **Threat radar, type matrix and role checklist** update live as you edit.
- **Coach (Claude).** It writes a game plan for your team (win condition, lead, matchups to fear, one change to try), built from the same numbers you see.
- **Showdown export and share links.** Copy the team in Showdown's import format; the URL always holds the current team.

## Claude and your API key

Claude features are optional and use your own Anthropic API key. The key is stored only in your browser's localStorage and sent only to `api.anthropic.com`. The Claude SDK is only downloaded when you use it. Requests use `claude-opus-5-5` with structured outputs and server-side refusal fallbacks.

## Development

```sh
npm install
npm run data    # rebuild public/data from the newest Smogon month (or: npm run data -- 2026-10)
npm run dev     # local dev server
npm test        # engine, parser and full-app tests (jsdom)
npm run build   # production build into docs/ (served by GitHub Pages)
```

`scripts/build-data.mjs` downloads only JSON (Smogon stats and pkmn.github.io analysis sets). Pokédex, move, item, ability and type-chart data come from the `@pkmn/dex` package.

| Path | What it is |
|---|---|
| `src/lib/engine.ts` | Scoring, team search and team analysis |
| `src/lib/intent.ts` | Built-in plain-English parser |
| `src/lib/ai.ts` | Claude: request understanding and coaching |
| `src/lib/metamap.ts` | Meta map: pairing graph, core detection and force layout |
| `src/lib/showdown.ts` | Showdown export, share links, sprites |
| `src/App.tsx` | The interface |
| `museum/exhibit-001-poketeamcalculator-2019/` | The original 2019 Java Swing app, kept as is. It is also on display somewhere in the app. |

## Credits

Usage data: [Smogon](https://www.smogon.com/stats/). Game data: [Pokémon Showdown](https://pokemonshowdown.com) via [@pkmn/dex](https://github.com/pkmn/ps). Sets: [pkmn.github.io/smogon](https://pkmn.github.io/smogon/). Sprites: Pokémon Showdown. Pokémon is © Nintendo, Game Freak and The Pokémon Company; this is a non-commercial fan tool.
