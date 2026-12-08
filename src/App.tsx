import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { Dex, Meta, Intent, Suggestion, TeamReport, Role } from "./lib/types";
import { EMPTY_INTENT } from "./lib/types";
import { buildIndex, suggest, complete, analyze, roleLabel, CORE, type Index } from "./lib/engine";
import { parseIntent } from "./lib/intent";
import { getKey, setKey } from "./lib/key";

// The Claude SDK is only downloaded when someone with a key uses it.
const ai = () => import("./lib/ai");
const Museum = lazy(() => import("./Museum"));
import MetaMap from "./MetaMap";
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
import { exportTeam, readHash, writeHash, spriteUrl } from "./lib/showdown";

const TYPE_COLOR: Record<string, string> = {
  Normal: "#a8a77a", Fire: "#ff7a3d", Water: "#4d9bff", Electric: "#f7d02c", Grass: "#5ccf5c", Ice: "#7fe3e0",
  Fighting: "#d94a3d", Poison: "#b35ccf", Ground: "#d9b05c", Flying: "#9db4ff", Psychic: "#ff5c9a", Bug: "#a6c21a",
  Rock: "#bfa63d", Ghost: "#7a5ccf", Dragon: "#7a4dff", Dark: "#7a6a5c", Steel: "#9fb3c8", Fairy: "#f0a0e0",
};
const EXAMPLES = [
  "Rain team that beats Kingambit, no Great Tusk",
  "Hyper offense built around Dragapult",
  "Bulky balance with Gholdengo and lots of hazard control",
  "Sun team, avoid fairy types",
  "Stall that walls Iron Valiant and Raging Bolt",
];
const ARCHETYPE_LABEL: Record<string, string> = {
  rain: "Rain", sun: "Sun", sand: "Sand", snow: "Snow", trickroom: "Trick Room",
  hyperoffense: "Hyper offense", balance: "Balance", stall: "Stall", none: "",
};

const base = import.meta.env.BASE_URL;
async function loadJSON<T>(name: string): Promise<T> {
  const r = await fetch(`${base}data/${name}.json`);
  if (!r.ok) throw new Error(`Couldn't load ${name}`);
  return r.json();
}

// ---------------------------------------------------------------------------------------------

export default function App() {
  const initial = useMemo(readHash, []);
  const [dex, setDex] = useState<Dex | null>(null);
  const [format, setFormat] = useState(initial.format ?? "gen9ou");
  const [meta, setMeta] = useState<Meta | null>(null);
  const [team, setTeam] = useState<string[]>(initial.team ?? []);
  const [locked, setLocked] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState(initial.query ?? "");
  const [intent, setIntent] = useState<Intent>(EMPTY_INTENT);
  const [intentBy, setIntentBy] = useState<"claude" | "keywords" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState(getKey());
  const [showSettings, setShowSettings] = useState(false);
  const [museum, setMuseum] = useState(() => location.hash === "#museum");
  const logoTaps = useRef<number[]>([]);

  // Easter egg: the Konami code, five quick taps on the logo, or the small print in the footer.
  useEffect(() => {
    let pos = 0;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      pos = e.key === KONAMI[pos] ? pos + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) { pos = 0; setMuseum(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const tapLogo = () => {
    const now = Date.now();
    logoTaps.current = [...logoTaps.current.filter((t) => now - t < 2000), now];
    if (logoTaps.current.length >= 5) { logoTaps.current = []; setMuseum(true); }
  };

  useEffect(() => {
    loadJSON<Dex>("dex").then(setDex).catch((e) => setError(String(e)));
  }, []);
  useEffect(() => {
    setMeta(null);
    loadJSON<Meta>(format).then(setMeta).catch((e) => setError(String(e)));
  }, [format]);

  const ix: Index | null = useMemo(() => (dex && meta ? buildIndex(dex, meta) : null), [dex, meta]);
  // Drop members that aren't in this format's data (after a format switch or an old link).
  const legalTeam = useMemo(() => (ix ? team.filter((id) => ix.byId.has(id)) : team), [ix, team]);
  const suggestions = useMemo(() => (ix && legalTeam.length < 6 ? suggest(ix, legalTeam, intent, 12) : []), [ix, legalTeam, intent]);
  const report = useMemo(() => (ix ? analyze(ix, legalTeam, intent) : null), [ix, legalTeam, intent]);

  useEffect(() => { if (!museum) writeHash({ format, team: legalTeam, query: intentBy ? query : undefined }); else history.replaceState(null, "", "#museum"); }, [format, legalTeam, query, intentBy, museum]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  if (error && !ix) return <div className="boot">Something went wrong loading data: {error}</div>;
  if (!dex || !meta || !ix || !report) return <div className="boot"><div className="spinner" />Loading {format.replace("gen9", "").toUpperCase()} ladder data…</div>;

  const add = (id: string) => legalTeam.length < 6 && !legalTeam.includes(id) && setTeam([...legalTeam, id]);
  const remove = (id: string) => {
    setTeam(legalTeam.filter((t) => t !== id));
    setLocked((l) => { const n = new Set(l); n.delete(id); return n; });
  };
  const toggleLock = (id: string) => setLocked((l) => { const n = new Set(l); n.has(id) ? n.delete(id) : n.add(id); return n; });

  async function build(text = query) {
    if (!ix || !dex || !meta) return;
    setError(null);
    let next: Intent = EMPTY_INTENT;
    if (text.trim()) {
      if (apiKey) {
        setBusy("Claude is reading your request…");
        try {
          next = await (await ai()).understand(apiKey, text, dex, meta);
          setIntentBy("claude");
        } catch (e) {
          setError(`${(await ai()).explainError(e)} Used the built-in parser instead.`);
          next = parseIntent(text, dex, meta);
          setIntentBy("keywords");
        }
      } else {
        next = parseIntent(text, dex, meta);
        setIntentBy("keywords");
      }
    } else setIntentBy(null);
    setIntent(next);
    setBusy("Searching team combinations…");
    await new Promise((r) => setTimeout(r, 30)); // let the status paint before the search
    const keep = legalTeam.filter((id) => locked.has(id) && !next.exclude.includes(id));
    setTeam(complete(ix, keep, next));
    setBusy(null);
  }

  const fmtInfo = dex.formats.find((f) => f.id === format);

  if (museum) {
    return <Suspense fallback={<div className="boot"><div className="spinner" />Opening the museum…</div>}><Museum dex={dex} onExit={() => setMuseum(false)} /></Suspense>;
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="logo" onClick={tapLogo} role="presentation">◆</span>
          <div>
            <h1>Team Optimizer</h1>
            <p className="sub">Pokémon teams from {fmtInfo?.battles.toLocaleString()} real high-ladder battles</p>
          </div>
        </div>
        <nav className="formats" aria-label="Format">
          {dex.formats.map((f) => (
            <button key={f.id} className={f.id === format ? "on" : ""} onClick={() => { setFormat(f.id); setIntent(EMPTY_INTENT); setIntentBy(null); }}>
              {f.label}
            </button>
          ))}
        </nav>
        <button className="ghost settings" onClick={() => setShowSettings(!showSettings)} title="Claude settings">
          {apiKey ? "● Claude on" : "○ Claude off"}
        </button>
      </header>

      {showSettings && <Settings apiKey={apiKey} onSave={(k) => { setKey(k); setApiKey(k); setShowSettings(false); }} />}

      <section className="command">
        <form onSubmit={(e) => { e.preventDefault(); build(); }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Describe a team… e.g. “${EXAMPLES[0]}”`}
            aria-label="Describe the team you want"
          />
          <button type="submit" className="primary" disabled={!!busy}>{busy ? "Working…" : legalTeam.length ? "Rebuild" : "Build team"}</button>
        </form>
        <div className="intent-row">
          {busy && <span className="status"><span className="spinner small" />{busy}</span>}
          {!busy && intentBy && <IntentChips intent={intent} dex={dex} by={intentBy} />}
          {!busy && !intentBy && (
            <span className="examples">Try: {EXAMPLES.slice(1, 4).map((x) => <button key={x} className="link" onClick={() => { setQuery(x); build(x); }}>{x}</button>)}</span>
          )}
        </div>
        {error && <div className="error">{error}</div>}
      </section>

      <main className="grid">
        <div className="col-main">
          <section className="panel">
            <div className="panel-head">
              <h2>Your team</h2>
              <div className="actions">
                {legalTeam.length > 0 && legalTeam.length < 6 && <button className="primary small" onClick={() => setTeam(complete(ix, legalTeam, intent))}>Auto-complete</button>}
                {legalTeam.length > 0 && <button className="ghost small" onClick={() => { navigator.clipboard.writeText(exportTeam(dex, meta, legalTeam)); setToast("Showdown team copied"); }}>Copy for Showdown</button>}
                {legalTeam.length > 0 && <button className="ghost small" onClick={() => { navigator.clipboard.writeText(location.href); setToast("Link copied"); }}>Share link</button>}
                {legalTeam.length > 0 && <button className="ghost small" onClick={() => { setTeam([]); setLocked(new Set()); }}>Clear</button>}
              </div>
            </div>
            <div className="slots">
              {Array.from({ length: 6 }, (_, i) => legalTeam[i]).map((id, i) =>
                id ? (
                  <MemberCard key={id} ix={ix} id={id} locked={locked.has(id)} onLock={() => toggleLock(id)} onRemove={() => remove(id)} />
                ) : (
                  <EmptySlot key={`empty-${i}`} ix={ix} team={legalTeam} onPick={add} first={i === legalTeam.length} />
                ),
              )}
            </div>
            {legalTeam.length > 0 && <p className="hint">Lock the members you want to keep; <b>Rebuild</b> refills the rest.</p>}
          </section>

          {suggestions.length > 0 && (
            <section className="panel">
              <div className="panel-head">
                <h2>{legalTeam.length ? "Best next picks" : "Strong starting points"}</h2>
                <span className="muted">ranked live from {meta.label} ladder data</span>
              </div>
              <div className="suggestions">
                {suggestions.slice(0, 8).map((s, i) => <SuggestionCard key={s.id} ix={ix} s={s} rank={i + 1} best={suggestions[0].score} onAdd={() => add(s.id)} />)}
              </div>
            </section>
          )}

          <MetaMap ix={ix} team={legalTeam} picks={suggestions.map((s) => s.id)} onAdd={add} />

          <Coach ix={ix} team={legalTeam} report={report} suggestions={suggestions} request={intentBy ? query : ""} apiKey={apiKey} onNeedKey={() => setShowSettings(true)} />
        </div>

        <aside className="col-side">
          <Score report={report} size={legalTeam.length} />
          <Threats ix={ix} report={report} />
          <Weakness ix={ix} report={report} team={legalTeam} />
          <Roles ix={ix} report={report} />
        </aside>
      </main>

      <footer>
        Data: Smogon usage statistics ({dex.month}, {meta.cutoff}+ rating) and Pokémon Showdown via @pkmn/dex. Sprites: Pokémon Showdown.
        Rebuilt in 2026 from a 2019 Java app, <button className="link quiet" onClick={() => setMuseum(true)}>now in a museum</button>. Pokémon is © Nintendo / Game Freak; this is a fan tool.
      </footer>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------

function Sprite({ ix, id, size = 72 }: { ix: Index; id: string; size?: number }) {
  return (
    <img
      className="sprite"
      src={spriteUrl(ix.dex, id)}
      width={size}
      height={size}
      alt=""
      loading="lazy"
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.dataset.fallback) { img.dataset.fallback = "1"; img.src = spriteUrl(ix.dex, id, "gen5"); }
      }}
    />
  );
}

function Types({ types }: { types: string[] }) {
  return <span className="types">{types.map((t) => <span key={t} className="type" style={{ background: TYPE_COLOR[t] }}>{t}</span>)}</span>;
}

function MemberCard({ ix, id, locked, onLock, onRemove }: { ix: Index; id: string; locked: boolean; onLock: () => void; onRemove: () => void }) {
  const sp = ix.dex.pokemon[id];
  const m = ix.byId.get(id)!;
  const roles = [...(ix.rolesOf.get(id) ?? [])].filter((r) => (CORE as Role[]).includes(r) || r === "setup" || r === "weather");
  return (
    <div className={`slot member ${locked ? "locked" : ""}`} style={{ ["--accent" as string]: TYPE_COLOR[sp.types[0]] }}>
      <div className="slot-tools">
        <button className="icon" onClick={onLock} title={locked ? "Unlock" : "Lock (keep on rebuild)"} aria-pressed={locked}>{locked ? "🔒" : "🔓"}</button>
        <button className="icon" onClick={onRemove} title="Remove">✕</button>
      </div>
      <Sprite ix={ix} id={id} size={96} />
      <div className="name">{sp.name}</div>
      <Types types={sp.types} />
      <div className="meta-line">{(m.usage * 100).toFixed(1)}% usage · {m.items[0] ? ix.dex.items[m.items[0][0]] : ""}</div>
      <div className="role-tags">{roles.slice(0, 3).map((r) => <span key={r}>{roleLabel(r)}</span>)}</div>
    </div>
  );
}

function EmptySlot({ ix, team, onPick, first }: { ix: Index; team: string[]; onPick: (id: string) => void; first: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) ref.current?.focus(); }, [open]);
  const results = useMemo(() => {
    const s = q.toLowerCase().replace(/[^a-z0-9]/g, "");
    return ix.meta.mons
      .filter((m) => !team.includes(m.id) && !team.some((t) => ix.dex.pokemon[t].base === ix.dex.pokemon[m.id].base))
      .filter((m) => !s || m.id.includes(s) || ix.dex.pokemon[m.id].types.some((t) => t.toLowerCase() === s))
      .slice(0, 8);
  }, [q, ix, team]);
  if (!open) {
    return <button className={`slot empty ${first ? "next" : ""}`} onClick={() => setOpen(true)}><span className="plus">+</span><span>Add Pokémon</span></button>;
  }
  return (
    <div className="slot picker" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or type…" onKeyDown={(e) => { if (e.key === "Enter" && results[0]) { onPick(results[0].id); setOpen(false); } }} />
      <ul>
        {results.map((m) => (
          <li key={m.id}><button onClick={() => { onPick(m.id); setOpen(false); }}><Sprite ix={ix} id={m.id} size={28} />{ix.dex.pokemon[m.id].name}<span className="muted">{(m.usage * 100).toFixed(1)}%</span></button></li>
        ))}
      </ul>
      <button className="link" onClick={() => setOpen(false)}>Cancel</button>
    </div>
  );
}

const REASON_ICON: Record<string, string> = { synergy: "⇄", threat: "⛨", defense: "◈", role: "✦", usage: "▲", intent: "◎", warning: "!" };

function SuggestionCard({ ix, s, rank, best, onAdd }: { ix: Index; s: Suggestion; rank: number; best: number; onAdd: () => void }) {
  const sp = ix.dex.pokemon[s.id];
  const pctOfBest = Math.max(8, Math.min(100, (s.score / (best || 1)) * 100));
  return (
    <div className="suggestion" style={{ ["--accent" as string]: TYPE_COLOR[sp.types[0]] }}>
      <span className="rank">{rank}</span>
      <Sprite ix={ix} id={s.id} size={64} />
      <div className="s-body">
        <div className="s-title"><b>{sp.name}</b><Types types={sp.types} /></div>
        <div className="bar"><span style={{ width: `${pctOfBest}%` }} /></div>
        <ul className="reasons">
          {s.reasons.slice(0, 3).map((r, i) => <li key={i} className={`r-${r.kind}`}><span className="ri">{REASON_ICON[r.kind]}</span>{r.text}</li>)}
        </ul>
      </div>
      <button className="primary small" onClick={onAdd}>Add</button>
    </div>
  );
}

function Score({ report, size }: { report: TeamReport; size: number }) {
  const r = report.rating;
  const C = 2 * Math.PI * 52;
  const bars: [string, number][] = [["Threat coverage", report.threat], ["Defensive spread", report.defense], ["Roles covered", report.roles], ["Synergy", report.synergy]];
  return (
    <section className="panel score">
      <div className="ring">
        <svg viewBox="0 0 120 120" aria-hidden>
          <circle cx="60" cy="60" r="52" className="track" />
          <circle cx="60" cy="60" r="52" className="val" strokeDasharray={`${(C * r) / 100} ${C}`} />
        </svg>
        <div className="ring-num"><b>{r}</b><span>{size < 6 ? `${size}/6` : "rating"}</span></div>
      </div>
      <div className="bars">
        {bars.map(([label, v]) => (
          <div key={label} className="mini"><span>{label}</span><div className="bar"><span style={{ width: `${Math.round(v * 100)}%` }} /></div><em>{Math.round(v * 100)}</em></div>
        ))}
      </div>
    </section>
  );
}

function Threats({ ix, report }: { ix: Index; report: TeamReport }) {
  const rows = report.threats.slice(0, 24);
  const weak = report.threats.filter((t) => t.coverage < 0.45).slice(0, 3);
  return (
    <section className="panel">
      <div className="panel-head"><h2>Threat radar</h2><span className="muted">top {rows.length} by usage</span></div>
      <div className="threats">
        {rows.map((t) => {
          const level = t.coverage >= 0.75 ? "good" : t.coverage >= 0.45 ? "ok" : "bad";
          const tip = `${ix.dex.pokemon[t.id].name} · ${(t.usage * 100).toFixed(0)}% usage · ${t.by ? `answered by ${ix.dex.pokemon[t.by[0]].name} (${Math.round(t.coverage * 100)}%)` : "no answer on your team"}`;
          return <div key={t.id} className={`threat ${level} ${t.targeted ? "targeted" : ""}`} title={tip}><Sprite ix={ix} id={t.id} size={44} /></div>;
        })}
      </div>
      {weak.length > 0 && <p className="muted small-text">Biggest gaps: {weak.map((t) => ix.dex.pokemon[t.id].name).join(", ")}</p>}
    </section>
  );
}

function multLabel(m: number) {
  if (m === 0) return "0";
  if (m >= 4) return "4×";
  if (m >= 2) return "2×";
  if (m <= 0.25) return "¼";
  if (m < 1) return "½";
  return "";
}

function Weakness({ ix, report, team }: { ix: Index; report: TeamReport; team: string[] }) {
  if (!team.length) return null;
  const rows = [...report.weakness].sort((a, b) => b.weak - b.resist - (a.weak - a.resist) || b.pressure - a.pressure);
  return (
    <section className="panel">
      <div className="panel-head"><h2>Type defense</h2><span className="muted">sorted by risk</span></div>
      <table className="matrix">
        <thead><tr><th />{team.map((id) => <th key={id}><Sprite ix={ix} id={id} size={28} /></th>)}<th>±</th></tr></thead>
        <tbody>
          {rows.map((w) => {
            const net = w.resist - w.weak;
            return (
              <tr key={w.type} className={w.weak >= 3 && net < 0 ? "risk" : ""}>
                <th><span className="type tiny" style={{ background: TYPE_COLOR[w.type] }}>{w.type}</span></th>
                {w.mults.map((m, i) => <td key={i} className={m > 1 ? "weak" : m < 1 ? "res" : ""}>{multLabel(m)}</td>)}
                <td className={net < 0 ? "neg" : net > 0 ? "pos" : ""}>{net > 0 ? `+${net}` : net}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function Roles({ ix, report }: { ix: Index; report: TeamReport }) {
  const show: Role[] = [...CORE, "setup", "recovery", "status"];
  return (
    <section className="panel">
      <div className="panel-head"><h2>Roles</h2></div>
      <ul className="roles">
        {show.map((r) => {
          const who = report.roleMap[r];
          return <li key={r} className={who.length ? "have" : (CORE as Role[]).includes(r) ? "missing" : "none"}><span>{roleLabel(r)}</span><em>{who.length ? who.map((id) => ix.dex.pokemon[id].name).join(", ") : (CORE as Role[]).includes(r) ? "missing" : "—"}</em></li>;
        })}
      </ul>
    </section>
  );
}

function IntentChips({ intent, dex, by }: { intent: Intent; dex: Dex; by: "claude" | "keywords" }) {
  const n = (id: string) => dex.pokemon[id]?.name ?? id;
  const chips: [string, string][] = [];
  if (intent.archetype !== "none") chips.push(["style", ARCHETYPE_LABEL[intent.archetype]]);
  if (intent.monotype) chips.push(["style", `Mono ${intent.monotype}`]);
  intent.include.forEach((id) => chips.push(["inc", `+ ${n(id)}`]));
  intent.beat.forEach((id) => chips.push(["beat", `beats ${n(id)}`]));
  intent.exclude.forEach((id) => chips.push(["exc", `no ${n(id)}`]));
  intent.preferTypes.forEach((t) => chips.push(["inc", `+ ${t}`]));
  intent.avoidTypes.forEach((t) => chips.push(["exc", `no ${t}`]));
  return (
    <span className="chips">
      <span className={`source ${by}`}>{by === "claude" ? "Understood by Claude Opus 5.5" : "Keyword match"}</span>
      {chips.length ? chips.map(([k, t], i) => <span key={i} className={`chip ${k}`}>{t}</span>) : <span className="muted">no specific constraints found</span>}
    </span>
  );
}

function Settings({ apiKey, onSave }: { apiKey: string; onSave: (k: string) => void }) {
  const [k, setK] = useState(apiKey);
  return (
    <section className="panel settings-panel">
      <h2>Claude</h2>
      <p>
        With an Anthropic API key, Claude Opus 5.5 reads free-form requests and coaches your finished team. The key is stored only in this
        browser and sent only to <code>api.anthropic.com</code>. Everything else works without it.
      </p>
      <form onSubmit={(e) => { e.preventDefault(); onSave(k); }}>
        <input type="password" value={k} onChange={(e) => setK(e.target.value)} placeholder="sk-ant-…" autoComplete="off" />
        <button className="primary" type="submit">Save</button>
        {apiKey && <button className="ghost" type="button" onClick={() => onSave("")}>Remove key</button>}
      </form>
    </section>
  );
}

function Coach({ ix, team, report, suggestions, request, apiKey, onNeedKey }: {
  ix: Index; team: string[]; report: TeamReport; suggestions: Suggestion[]; request: string; apiKey: string; onNeedKey: () => void;
}) {
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "streaming" | "done" | "error">("idle");
  const abort = useRef<AbortController | null>(null);
  const teamKey = team.join(",");
  useEffect(() => { abort.current?.abort(); setText(""); setState("idle"); }, [teamKey]);

  async function run() {
    if (!apiKey) return onNeedKey();
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setText("");
    setState("streaming");
    try {
      await (await ai()).coach(apiKey, ix.dex, ix.meta, team, report, suggestions, request, (t) => setText((x) => x + t), ctrl.signal);
      setState("done");
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setText((await ai()).explainError(e));
      setState("error");
    }
  }
  if (team.length < 3) return null;
  return (
    <section className="panel coach">
      <div className="panel-head">
        <h2>Coach</h2>
        <button className="primary small" onClick={run} disabled={state === "streaming"}>
          {state === "streaming" ? "Thinking…" : text ? "Ask again" : apiKey ? "Get a game plan" : "Add a Claude key"}
        </button>
      </div>
      {!text && state === "idle" && <p className="muted">Claude Opus 5.5 reads this team's numbers and writes a game plan: win condition, lead, and the matchups to watch.</p>}
      {text && <div className={`coach-text ${state}`}>{text.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}{state === "streaming" && <span className="cursor" />}</div>}
    </section>
  );
}
