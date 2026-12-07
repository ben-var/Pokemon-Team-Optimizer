import { useEffect, useMemo, useRef, useState } from "react";
import type { Index } from "./lib/engine";
import { alphaAt, bounds, buildGraph, placeLabels, settle, step, type MetaGraph } from "./lib/metamap";
import { spriteUrl } from "./lib/showdown";

const TICKS = 320;
const TICKS_PER_FRAME = 2;
type View = { x: number; y: number; w: number; h: number };

function reducedMotion() {
  return typeof window === "undefined" || typeof requestAnimationFrame !== "function" || !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The whole tier as a living map: Pokémon that top players pair more often than chance pull together,
 * so the meta's real cores show up as clusters. Your team glows; the best next picks pulse.
 */
export default function MetaMap({ ix, team, picks, onAdd }: { ix: Index; team: string[]; picks: string[]; onAdd: (id: string) => void }) {
  const graph = useMemo<MetaGraph>(() => {
    const g = buildGraph(ix);
    return reducedMotion() ? settle(g, TICKS) : g;
  }, [ix]);
  const [, setFrame] = useState(0);
  const [settled, setSettled] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [view, setView] = useState<View | null>(null); // null = fit everything
  const drag = useRef<{ x: number; y: number; v: View; moved: boolean } | null>(null);
  const svg = useRef<SVGSVGElement>(null);

  // Animate the layout settling, a couple of simulation steps per frame.
  useEffect(() => {
    setFocus(null);
    setView(null);
    if (reducedMotion()) { setSettled(true); return; }
    setSettled(false);
    let t = 0;
    let raf = 0;
    const run = () => {
      for (let i = 0; i < TICKS_PER_FRAME && t < TICKS; i++, t++) step(graph, alphaAt(t, TICKS));
      setFrame((f) => f + 1);
      if (t < TICKS) raf = requestAnimationFrame(run);
      else setSettled(true);
    };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [graph]);

  const { nodes, edges, cores, adj, byId } = graph;
  const coreLabels = placeLabels(graph);
  const box = bounds(graph);
  const labelTop = Math.min(box.y, ...coreLabels.map((c) => c.y - 24));
  const fit = { ...box, y: labelTop, h: box.h + (box.y - labelTop) };
  const v = view ?? fit;
  const teamIdx = new Set(team.map((id) => byId.get(id)).filter((i): i is number => i !== undefined));
  const pickRank = new Map(picks.slice(0, 5).map((id, r) => [byId.get(id), r + 1] as const));
  const near = focus !== null ? new Set([focus, ...adj[focus].map(([j]) => j)]) : null;
  const name = (i: number) => ix.dex.pokemon[nodes[i].id]?.name ?? nodes[i].id;
  const coreColor = (c: number) => cores[c]?.color ?? "#8a91a8";

  // --- pan and zoom -------------------------------------------------------------------------------
  const toWorld = (cx: number, cy: number) => {
    const r = svg.current!.getBoundingClientRect();
    const s = Math.max(v.w / r.width, v.h / r.height); // preserveAspectRatio="xMidYMid meet"
    return { x: v.x + v.w / 2 + (cx - r.left - r.width / 2) * s, y: v.y + v.h / 2 + (cy - r.top - r.height / 2) * s, s };
  };
  const zoom = (factor: number, cx?: number, cy?: number) => {
    const c = cx !== undefined && cy !== undefined && svg.current ? toWorld(cx, cy) : { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    const w = Math.min(Math.max(v.w * factor, 220), fit.w * 1.6);
    const h = (w / v.w) * v.h;
    setView({ x: c.x - (c.x - v.x) * (w / v.w), y: c.y - (c.y - v.y) * (h / v.h), w, h });
  };
  const zoomTo = (ids: string[]) => {
    const ps = ids.map((id) => nodes[byId.get(id)!]);
    const x0 = Math.min(...ps.map((p) => p.x - p.r)) - 60, x1 = Math.max(...ps.map((p) => p.x + p.r)) + 60;
    const y0 = Math.min(...ps.map((p) => p.y - p.r)) - 70, y1 = Math.max(...ps.map((p) => p.y + p.r)) + 50;
    setView({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
  };
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });
  const zoomed = view !== null;

  const f = focus !== null ? nodes[focus] : null;
  const fMon = f ? ix.byId.get(f.id) : undefined;
  const fCore = f && f.cluster >= 0 ? cores[f.cluster] : undefined;

  return (
    <section className="panel metamap">
      <div className="panel-head">
        <h2>Meta map</h2>
        <span className="muted">{nodes.length} Pokémon · {cores.length} cores found in {ix.meta.label} pairings</span>
      </div>
      <div className="map-stage">
        <svg
          ref={svg}
          className={`map ${settled ? "settled" : ""}`}
          viewBox={`${v.x} ${v.y} ${v.w} ${v.h}`}
          style={{ touchAction: zoomed ? "none" : "pan-y" }}
          role="img"
          aria-label={`Map of ${ix.meta.label}: ${cores.map((c) => c.label).join(", ")}`}
          onPointerDown={(e) => {
            if (!zoomed && e.pointerType !== "mouse") return;
            drag.current = { x: e.clientX, y: e.clientY, v, moved: false };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || !svg.current) return;
            const r = svg.current.getBoundingClientRect();
            const s = Math.max(d.v.w / r.width, d.v.h / r.height);
            const dx = e.clientX - d.x, dy = e.clientY - d.y;
            if (!d.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
            d.moved = true;
            setView({ ...d.v, x: d.v.x - dx * s, y: d.v.y - dy * s });
          }}
          onPointerUp={() => { setTimeout(() => (drag.current = null)); }}
          onPointerLeave={() => (drag.current = null)}
          onClick={(e) => { if (e.target === svg.current && !drag.current?.moved) setFocus(null); }}
        >
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          <g className="edges">
            {edges.map((e, k) => {
              const a = nodes[e.a], b = nodes[e.b];
              const onTeam = teamIdx.has(e.a) && teamIdx.has(e.b);
              const lit = focus !== null && (e.a === focus || e.b === focus);
              const same = a.cluster === b.cluster && a.cluster >= 0;
              const op = lit ? 0.95 : onTeam ? 0.9 : near ? 0.04 : 0.1 + 0.3 * e.w;
              return (
                <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                  stroke={onTeam ? "#ffd35c" : same ? coreColor(a.cluster) : "#cfd6ff"}
                  strokeWidth={onTeam ? 4 : lit ? 1.5 + 3 * e.w : 1 + 2 * e.w} strokeOpacity={op} />
              );
            })}
          </g>

          <g className="core-labels">
            {coreLabels.map((c) => (
              <text key={c.id} x={c.x} y={c.y} fill={c.color} className="core-label" onClick={() => zoomTo(c.members)}>{c.label}</text>
            ))}
          </g>

          <g className="nodes">
            {nodes.map((p, i) => {
              const mine = teamIdx.has(i);
              const rank = pickRank.get(i);
              const dim = near && !near.has(i);
              const showName = mine || i === focus || (near?.has(i) ?? p.r > 30);
              return (
                <g key={p.id} transform={`translate(${p.x} ${p.y})`} opacity={dim ? 0.18 : 1}
                  className={`node${mine ? " mine" : ""}${rank ? " pick" : ""}`}
                  role="button" aria-label={name(i)} tabIndex={-1}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setFocus(i)}
                  onClick={(e) => { e.stopPropagation(); if (!drag.current?.moved) setFocus(i === focus ? null : i); }}
                  onDoubleClick={() => onAdd(p.id)}
                >
                  <title>{name(i)}</title>
                  {mine && <circle r={p.r + 7} className="halo" filter="url(#glow)" />}
                  {rank && !mine && <circle r={p.r + 6} className="pulse" />}
                  <circle r={p.r} className="disc" stroke={p.cluster >= 0 ? coreColor(p.cluster) : "#5a6078"} />
                  <image href={spriteUrl(ix.dex, p.id)} x={-p.r * 1.05} y={-p.r * 1.05} width={p.r * 2.1} height={p.r * 2.1}
                    onError={(e) => { const img = e.currentTarget; if (!img.dataset.fallback) { img.dataset.fallback = "1"; img.setAttribute("href", spriteUrl(ix.dex, p.id, "gen5")); } }} />
                  {rank && !mine && <g transform={`translate(${p.r * 0.75} ${-p.r * 0.75})`} className="rank"><circle r={9} /><text y={3.5}>{rank}</text></g>}
                  {showName && <text y={p.r + 13} className="node-name">{name(i)}</text>}
                </g>
              );
            })}
          </g>
        </svg>

        <div className="map-tools">
          <button className="ghost small" onClick={() => zoom(1 / 1.4)} aria-label="Zoom in">+</button>
          <button className="ghost small" onClick={() => zoom(1.4)} aria-label="Zoom out">−</button>
          {zoomed && <button className="ghost small" onClick={() => setView(null)}>Fit</button>}
          {team.length > 1 && <button className="ghost small" onClick={() => zoomTo(team.filter((id) => byId.has(id)))}>My team</button>}
        </div>

        {f && fMon && (
          <div className="map-card" style={{ borderColor: fCore?.color }}>
            <div className="map-card-head">
              <b>{name(focus!)}</b>
              <span className="muted">{(fMon.usage * 100).toFixed(1)}% usage</span>
            </div>
            {fCore && <div className="map-core" style={{ color: fCore.color }}>{fCore.label} core</div>}
            <div className="map-mates">
              {adj[focus!].slice(0, 5).map(([j, lift]) => (
                <button key={j} className="mate" onClick={() => setFocus(j)}>
                  {name(j)} <b>×{lift.toFixed(1)}</b>
                </button>
              ))}
            </div>
            <div className="map-card-foot">
              <span className="muted">×N = paired N times more often than chance</span>
              {team.includes(f.id) ? <span className="on-team">On your team</span>
                : <button className="primary small" disabled={team.length >= 6} onClick={() => onAdd(f.id)}>{team.length >= 6 ? "Team full" : "Add to team"}</button>}
            </div>
          </div>
        )}
      </div>
      <p className="hint">
        Lines join Pokémon that top players pair more often than chance; size is usage; colour is the core it belongs to.
        <span className="legend"><i className="lg mine" /> your team <i className="lg pick" /> best next picks</span>
        Tap a Pokémon to see its partners, or a core's name to zoom in.
      </p>
    </section>
  );
}
