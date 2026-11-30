// „haaland“ v2 – MATCHNIGHT: a living, rainy night-match broadcast (9:16).
// A persistent floodlit stadium world (crowd bokeh, camera flashes, haze, rain) under TV sports graphics;
// handheld camera, kick punches, whip transitions. Intro = the artist's elevator walkout, Erling = a pack walkout
// that flips into the artist's own 99 card, hook = wet windshield night drive with the artist's „leave me alone“ photo,
// the navigation route writes „bébé“, finale = the cover on the stadium LED wall.
// 1080×1920 @ 60 fps, only the song. Brand items are own look-alike designs without real logos.
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/unbounded/700.css";
import "@fontsource/unbounded/900.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, Img, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, spring, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const LS = (i: number) => LY[i].start, WS = (i: number, j: number) => LY[i].words[j].s;
const KICKS = (analysis as { kicks: number[] }).kicks;
const ENERGY = (analysis as { energy: { fps: number; values: number[] } }).energy;
export const HAALAND_S = 34.4;
const W = 1080, H = 1920, CX = 540;

const SERIF = '"Instrument Serif", Georgia, serif';
const UNB = '"Unbounded", "Inter", sans-serif';
const MONO = '"JetBrains Mono", monospace';
const C = { bg: "#03050a", lime: "#c8ff2e", white: "#ffffff", dim: "rgba(255,255,255,0.2)", sky: "#6cabdd", red: "#d4002a", orange: "#ff6a13", camel: "#c4a27a", sand: "#ece4d4", yellow: "#fffc00", gold: "#e8c66a" };
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, dur = 0.35) => (t >= t0 ? Math.exp(-(t - t0) * (3 / dur)) : 0);
const shake = (t: number, t0: number, amp = 18) => { const k = hit(t, t0, 0.4); return [Math.sin(t * 97) * amp * k, Math.cos(t * 83) * amp * k]; };
const energyAt = (t: number) => { const i = Math.floor(t * ENERGY.fps); return ENERGY.values[Math.max(0, Math.min(ENERGY.values.length - 1, i))] ?? 0; };
const kickPunch = (t: number) => KICKS.reduce((a, k) => a + (t >= k && t < k + 0.3 ? Math.exp(-(t - k) * 12) : 0), 0);
const mixHex = (a: string, b: string, k: number) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const ch = (s: number) => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const x = ch(A), y = ch(B); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * cl(k))).join(",")})`; };

/* ───────── camera (keyframes + handheld + kick punch) ───────── */
type CK = [number, number, number, number];
const camAt = (t: number, k: CK[]) => {
  if (t <= k[0][0]) return k[0];
  for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) { const a = k[i], b = k[i + 1]; const e = eio((t - a[0]) / (b[0] - a[0])); return [t, lerp(a[1], b[1], e), lerp(a[2], b[2], e), lerp(a[3], b[3], e)] as CK; }
  return k[k.length - 1];
};
const Cam: React.FC<{ t: number; k: CK[]; hand?: number; children: React.ReactNode }> = ({ t, k, hand = 1, children }) => {
  const [, s, x, y] = camAt(t, k); const p = 1 + kickPunch(t) * 0.022;
  const hx = (Math.sin(t * 1.7) * 7 + Math.sin(t * 4.3 + 1) * 3) * hand, hy = (Math.sin(t * 1.3 + 2) * 6 + Math.sin(t * 3.7) * 3) * hand, hr = Math.sin(t * 0.9) * 0.35 * hand;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${W / 2 + hx}px,${H / 2 + hy}px) rotate(${hr}deg) scale(${s * p}) translate(${-x}px,${-y}px)` }}>{children}</div>;
};

/* ───────── broadcast lyric plate ───────── */
type Acc = { color?: string; serif?: boolean };
const Plate: React.FC<{ t: number; i: number; from?: number; to?: number; x?: number; y: number; w?: number; size?: number; mode?: "sport" | "soft"; ink?: string; dimInk?: string; hi?: string; acc?: Record<string, Acc>; align?: "left" | "center"; tag?: string }> =
  ({ t, i, from = 0, to, x = 70, y, w = 940, size, mode = "sport", ink = C.white, dimInk = C.dim, hi = C.lime, acc = {}, align = "left", tag }) => {
  const all = LY[i].words; const ws = all.slice(from, to);
  let ad0 = false; const longest = Math.max(...ws.filter((q) => { if (q.w.startsWith("(")) ad0 = true; const r = !ad0; if (q.w.endsWith(")")) ad0 = false; return r; }).map((q) => q.w.length));
  const base = size ?? (mode === "sport" ? 96 : 112);
  const sz = mode === "sport" ? Math.min(base, w / (longest * 0.7)) : base;
  const appear = eo(pr(t, ws[0].s - 0.35, ws[0].s - 0.05));
  let inAd = false;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: mode === "sport" ? SANS : SERIF, filter: "drop-shadow(0 6px 24px rgba(0,0,0,0.75))" }}>
      {tag && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 18px", background: hi, color: "#000", fontFamily: MONO, fontSize: 24, fontWeight: 600, letterSpacing: "0.12em", marginBottom: 18, transform: `skewX(-10deg) translateX(${(1 - appear) * -60}px)`, opacity: appear }}>{tag}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", alignItems: "baseline", columnGap: sz * 0.26, rowGap: sz * 0.02 }}>
        {ws.map((q, j) => {
          const gi = from + j; const nx = gi + 1 < all.length ? all[gi + 1].s : q.e + 0.25;
          if (q.w.startsWith("(")) inAd = true; const ad = inAd; if (q.w.endsWith(")")) inAd = false;
          const a = acc[q.w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase()];
          const k = eo(pr(t, ws[0].s - 0.35 + j * 0.03, ws[0].s - 0.05 + j * 0.03));
          const sung = cl((t - (q.s - 0.1)) / 0.12); const active = t >= q.s - 0.1 && t < nx - 0.1; const slam = hit(t, q.s - 0.1, 0.22);
          if (mode === "soft") {
            const kk = eo(pr(t, q.s - 0.25, q.s + 0.1));
            return <span key={j} style={{ display: "inline-block", fontStyle: "italic", fontSize: ad ? sz * 0.6 : sz, lineHeight: 1.04, color: a?.color && sung > 0.5 ? a.color : ink, opacity: lerp(0.16, 1, kk), filter: kk < 1 ? `blur(${(1 - kk) * 10}px)` : undefined,
              textShadow: sung > 0 ? `0 0 ${30 * sung}px rgba(255,255,255,${0.35 * sung})` : undefined, transform: `translateY(${(1 - kk) * 14}px)` }}>{q.w}</span>;
          }
          const col = ad ? (ink === "#000" ? (sung > 0 ? "rgba(0,0,0,0.75)" : "rgba(0,0,0,0.3)") : (sung > 0 ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.3)")) : active ? (a?.color ?? hi) : sung > 0 ? (a?.color && !a.serif ? a.color : ink) : dimInk;
          const rgb = active && !ad && ink !== "#000" ? `${-4 * slam}px 0 rgba(255,0,60,${0.8 * slam}), ${4 * slam}px 0 rgba(0,220,255,${0.8 * slam})` : undefined;
          return (
            <span key={j} style={{ position: "relative", display: "inline-block", fontFamily: a?.serif ? SERIF : SANS, fontStyle: "italic", fontWeight: a?.serif ? 400 : 900, textTransform: a?.serif ? "none" : "uppercase",
              fontSize: ad ? sz * 0.62 : a?.serif ? sz * 1.2 : sz, lineHeight: 1.0, letterSpacing: a?.serif ? "0" : "-0.035em", color: col, opacity: k, textShadow: rgb,
              transform: `translateX(${(1 - k) * -50}px) skewX(${a?.serif ? 0 : -6}deg) scale(${active ? 1 + 0.1 * slam : 1})`, transformOrigin: "0 100%" }}>
              {q.w}
              {active && !ad && <span style={{ position: "absolute", left: 0, right: 0, bottom: -sz * 0.08, height: sz * 0.07, background: a?.color ?? hi, transformOrigin: "0 50%", transform: `scaleX(${eo(pr(t, q.s - 0.1, q.s + 0.12))})` }} />}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ───────── the world: floodlit stadium at night ───────── */
const CROWD = Array.from({ length: 260 }, (_, i) => ({ x: random(`cx${i}`) * 1400 - 160, y: 1080 + Math.pow(random(`cy${i}`), 0.8) * 420, r: 2 + random(`cr${i}`) * 5, c: random(`cc${i}`) }));
const Stadium: React.FC<{ t: number; k?: number; px?: number }> = ({ t, k = 1, px = 0 }) => (
  <AbsoluteFill style={{ opacity: k, overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #02040a 0%, #071022 35%, #0b1830 55%, #050a14 75%, #020306 100%)" }} />
    {[[90, 1], [990, -1]].map(([x, d], i) => (
      <div key={i} style={{ position: "absolute", left: x - 80 + px * 0.3, top: 140 }}>
        <div style={{ position: "absolute", left: 70, top: 160, width: 20, height: 900, background: "linear-gradient(90deg,#0b0f18,#1b2232,#0b0f18)" }} />
        <div style={{ position: "absolute", left: 0, top: 40, width: 160, height: 120, display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6, padding: 8, background: "#0a0d14", transform: `rotate(${d * 8}deg)` }}>
          {Array.from({ length: 12 }, (_, j) => <div key={j} style={{ borderRadius: 4, background: "#fff", boxShadow: "0 0 18px 6px rgba(210,230,255,0.9)", opacity: 0.85 + 0.15 * Math.sin(t * 40 + j) }} />)}
        </div>
        <div style={{ position: "absolute", left: -500, top: -300, width: 1160, height: 800, background: "radial-gradient(closest-side, rgba(210,228,255,0.38), transparent)", mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: 80, top: 100, width: 1400, height: 340, transformOrigin: "0 0", transform: `rotate(${d > 0 ? 62 : 118}deg)`, background: "linear-gradient(90deg, rgba(200,222,255,0.20), transparent 80%)", clipPath: "polygon(0 45%, 100% 0, 100% 100%, 0 55%)", mixBlendMode: "screen" }} />
      </div>
    ))}
    <div style={{ position: "absolute", left: -100, top: 1040, width: 1300, height: 520, background: "linear-gradient(180deg, #0a1120, #05080f)", transform: `translateX(${px * 0.15}px)` }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, transform: `translateX(${px * 0.15}px)` }}>
      {CROWD.map((p, i) => { const fl = random(`fl${i}-${Math.floor(t * 4 + i)}`) < 0.015 ? 1 : 0; return <circle key={i} cx={p.x} cy={p.y} r={p.r * (fl ? 3 : 1)} fill={fl ? "#fff" : p.c < 0.2 ? C.sky : p.c < 0.3 ? C.red : "#c9d6ec"} opacity={fl ? 0.95 : 0.12 + 0.18 * Math.sin(t * 2 + i)} />; })}
    </svg>
    <div style={{ position: "absolute", left: -200, top: 1500, width: 1480, height: 500, background: "linear-gradient(180deg, #0d3a20, #071a0f)", transform: "perspective(800px) rotateX(55deg)", transformOrigin: "50% 0" }} />
    <AbsoluteFill style={{ background: `radial-gradient(70% 30% at ${50 + Math.sin(t * 0.2) * 10}% 60%, rgba(160,190,230,0.10), transparent)` }} />
  </AbsoluteFill>
);
const Rain: React.FC<{ t: number; n?: number; op?: number; slant?: number }> = ({ t, n = 150, op = 0.35, slant = 0.18 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const r1 = random(`r${i}`), r2 = random(`q${i}`), r3 = random(`z${i}`);
      const sp = 1.4 + r2 * 1.2; const len = 30 + r3 * 80; const ph = (t * sp + r1) % 1;
      const y = ph * (H + 300) - 150; const x = r3 * (W + 400) - 200 + y * slant;
      return <line key={i} x1={x} y1={y} x2={x + len * slant} y2={y + len} stroke="#d6e6ff" strokeWidth={1 + r1 * 1.8} opacity={op * (0.3 + r2 * 0.7)} strokeLinecap="round" />;
    })}
    {Array.from({ length: 24 }, (_, i) => { const ph = (t * 2 + random(`sp${i}`)) % 1; const x = random(`sx${i}`) * W; const y = 1700 + random(`sy${i}`) * 200; return <ellipse key={`s${i}`} cx={x} cy={y} rx={4 + ph * 22} ry={1 + ph * 5} fill="none" stroke="#d6e6ff" strokeWidth={1.5} opacity={op * (1 - ph)} />; })}
  </svg>
);
const Hud: React.FC<{ t: number; i: number }> = ({ t, i }) => (
  <div style={{ position: "absolute", left: 60, top: 70, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontSize: 26, fontWeight: 600, color: "#fff", letterSpacing: "0.08em" }}>
    <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
      <div style={{ width: 16, height: 16, borderRadius: 8, background: "#ff2d2d", opacity: Math.floor(t * 2) % 2 ? 0.4 : 1, boxShadow: "0 0 12px #ff2d2d" }} />LIVE
      <span style={{ padding: "4px 12px", background: "rgba(255,255,255,0.12)" }}>{89 + Math.floor(t / 60)}:{String(Math.floor(t % 60)).padStart(2, "0")}</span>
    </div>
    <div style={{ opacity: 0.7 }}>{String(i + 1).padStart(2, "0")} / {LY.length}</div>
  </div>
);
const Puffs: React.FC<{ t: number; x: number; y: number; w: number; h: number; n?: number; amt?: number; seed: string; spread?: number; color?: string; grow?: number; speed?: number }> = ({ t, x, y, w, h, n = 30, amt = 1, seed, spread = 100, color = "255,255,255", grow = 150, speed = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, pointerEvents: "none", filter: `url(#hwarp) blur(4px)` }}>
    {Array.from({ length: n }, (_, i) => {
      const r1 = random(`${seed}a${i}`), r2 = random(`${seed}b${i}`), r3 = random(`${seed}c${i}`);
      const life = (2.4 + r1 * 1.4) / speed; const ph = (((t + r2 * life * 3) / life) % 1 + 1) % 1;
      const px = w / 2 + (r3 - 0.5) * spread + Math.sin(ph * 4 + r1 * 9) * 50 * ph;
      const py = h - ph * h * 0.95; const rad = 24 + ph * grow * (0.6 + r1 * 0.6);
      const op = Math.min(0.6, Math.sin(Math.PI * Math.min(1, ph * 1.4)) * (0.18 + r2 * 0.16) * amt);
      return <div key={i} style={{ position: "absolute", left: px - rad, top: py - rad, width: rad * 2, height: rad * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(${color},${op}) 0%, rgba(${color},${op * 0.4}) 42%, transparent 70%)` }} />;
    })}
  </div>
);
const Sparks: React.FC<{ t: number; t0: number; x: number; y: number; n?: number; color?: string; dist?: number; seed: string }> = ({ t, t0, x, y, n = 28, color = C.gold, dist = 520, seed }) => {
  const k = pr(t, t0, t0 + 1.1); if (k <= 0 || k >= 1) return null;
  return <>{Array.from({ length: n }, (_, i) => { const a = random(`${seed}a${i}`) * Math.PI * 2; const d = eo(k) * dist * (0.4 + random(`${seed}d${i}`) * 0.8); const g = k * k * 300;
    return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d, top: y + Math.sin(a) * d + g, width: 6 + random(`${seed}s${i}`) * 8, height: 3, background: color, boxShadow: `0 0 10px ${color}`, opacity: 1 - k, transform: `rotate(${a}rad)` }} />; })}</>;
};
const Rays: React.FC<{ t: number; x: number; y: number; k: number; color?: string; size?: number }> = ({ t, x, y, k, color = "255,230,160", size = 1800 }) => (
  <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: "50%", opacity: k, mixBlendMode: "screen",
    background: `repeating-conic-gradient(from ${t * 25}deg, rgba(${color},0.32) 0deg 5deg, transparent 5deg 16deg)`, maskImage: "radial-gradient(circle, #000 10%, transparent 65%)", WebkitMaskImage: "radial-gradient(circle, #000 10%, transparent 65%)" }} />
);
const Photo: React.FC<{ src: string; w: number; h: number; pos?: string; r?: number; style?: React.CSSProperties; tint?: string }> = ({ src, w, h, pos = "50% 50%", r = 18, style, tint }) => (
  <div style={{ width: w, height: h, borderRadius: r, overflow: "hidden", position: "relative", boxShadow: "0 40px 100px rgba(0,0,0,0.7)", ...style }}>
    <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: "contrast(1.08) saturate(1.05)" }} />
    {tint && <div style={{ position: "absolute", inset: 0, background: tint, mixBlendMode: "soft-light" }} />}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.45))" }} />
  </div>
);

/* ═════════════ scenes ═════════════ */

// 1 · Immer hinter mir Virgil van Dijk → elevator doors open on the artist (walkout), then the pull-back: the red „VAN DIJK 4“ shirt rises right behind him
const Jersey: React.FC<{ t: number; size?: number }> = ({ t, size = 760 }) => (
  <div style={{ perspective: 1600, width: size, height: size * 1.1 }}>
    <svg width={size} height={size * 1.1} viewBox="-40 0 600 660" style={{ transform: `rotateY(${Math.sin(t * 1.1) * 14}deg) rotateX(${Math.sin(t * 0.8) * 4}deg)`, overflow: "visible" }}>
      <defs>
        <linearGradient id="jg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ee1745" /><stop offset="1" stopColor="#6e0316" /></linearGradient>
        <linearGradient id="js" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.4} /><stop offset="0.35" stopColor="#fff" stopOpacity={0.12} /><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></linearGradient>
        <pattern id="jp" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1.3" fill="#000" opacity={0.14} /></pattern>
      </defs>
      {["url(#jg)", "url(#jp)", "url(#js)"].map((f, i) => <path key={i} d="M150 40 Q260 72 370 40 L470 80 L545 235 L455 275 L432 215 L432 625 Q260 648 88 625 L88 215 L65 275 L-25 235 L50 80 Z" fill={f} />)}
      <path d="M150 40 Q260 72 370 40" stroke="#fff" strokeWidth={10} fill="none" opacity={0.85} />
      <path d="M180 300 Q200 420 170 600 M350 280 Q330 430 360 610" stroke="#000" strokeOpacity={0.14} strokeWidth={16} fill="none" />
      <text x={260} y={185} textAnchor="middle" fontFamily={UNB} fontWeight={900} fontSize={46} fill="#fff" letterSpacing="2">VAN DIJK</text>
      <text x={260} y={480} textAnchor="middle" fontFamily={UNB} fontWeight={900} fontSize={280} fill="#fff">4</text>
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={random(`jd${i}`) * 520} cy={60 + random(`je${i}`) * 560} r={2 + random(`jr${i}`) * 4} fill="rgba(255,255,255,0.55)" />)}
    </svg>
  </div>
);
const Doors: React.FC<{ t: number; open: number }> = ({ t, open }) => (<>
  {[-1, 1].map((d) => (
    <div key={d} style={{ position: "absolute", top: 0, bottom: 0, width: W / 2 + 4, left: d < 0 ? -open * (W / 2) : W / 2 + open * (W / 2) - 4,
      background: `repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 5px), linear-gradient(90deg, ${d < 0 ? "#4b4a45, #9a968b 60%, #6a675f" : "#6a675f, #a6a296 40%, #4b4a45"})`, boxShadow: "inset 0 0 80px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(${100 + d * 10}deg, transparent 30%, rgba(255,255,255,${0.18 + 0.05 * Math.sin(t * 2)}) 45%, transparent 60%)` }} />
    </div>))}
  <div style={{ position: "absolute", left: CX - 130, top: 620, width: 260, height: 90, borderRadius: 14, background: "#0b0b0b", color: "#ff3b2f", fontFamily: MONO, fontSize: 52, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", textShadow: "0 0 14px #ff3b2f", opacity: 1 - open }}>
    {open > 0.02 ? "EG" : "▲ UG"}</div>
</>);
const S0: React.FC<{ t: number }> = ({ t }) => {
  const open = eio(pr(t, 0.4, 1.1)); const back = eio(pr(t, WS(0, 3) - 0.25, WS(0, 3) + 0.45));
  return (<>
    <Stadium t={t} k={back} />
    <div style={{ position: "absolute", left: CX - 420 + back * 140, top: lerp(1200, 440, eo(pr(t, WS(0, 3) - 0.2, WS(0, 3) + 0.6))), opacity: back }}>
      <div style={{ position: "absolute", left: 60, top: 120, width: 640, height: 640, background: "radial-gradient(closest-side, rgba(238,23,69,0.5), transparent)", filter: "blur(30px)" }} />
      <Jersey t={t} size={840} />
    </div>
    <div style={{ position: "absolute", left: lerp(0, 60, back), top: lerp(0, 980, back), width: lerp(W, 560, back), height: lerp(H, 760, back), overflow: "hidden", borderRadius: lerp(0, 28, back), boxShadow: back > 0 ? "0 40px 120px rgba(0,0,0,0.8)" : undefined, transform: `rotate(${-4 * back}deg)` }}>
      <Img src={staticFile("haaland_artist1.jpg")} style={{ position: "absolute", left: "50%", top: "50%", height: "100%", minWidth: "100%", transform: `translate(-50%,-50%) scale(${lerp(1.25, 1.05, open)})`, filter: "contrast(1.1) saturate(1.05)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 30%, rgba(255,240,200,0.18), transparent 60%)", mixBlendMode: "screen" }} />
      {back < 0.98 && <div style={{ position: "absolute", inset: 0, opacity: 1 - back }}><Doors t={t} open={open} /></div>}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 140, background: "linear-gradient(0deg, rgba(0,0,0,0.85), transparent)", opacity: back }} />
      <div style={{ position: "absolute", left: 30, bottom: 30, fontFamily: MONO, fontSize: 26, fontWeight: 600, color: C.lime, letterSpacing: "0.12em", opacity: back }}>WALKOUT · NR. 9</div>
    </div>
    <Plate t={t} i={0} y={250} tag="WALKOUT · 89:00" acc={{ virgil: { color: "#ff4d6d" }, van: { color: "#ff4d6d" }, dijk: { color: "#ff4d6d" } }} />
  </>);
};
const C0: CK[] = [[0, 1.0, CX, 960], [1.0, 1.05, CX, 960], [1.5, 1.0, CX, 960], [2.9, 1.04, CX, 980]];

// 2 · Ich bin wie Erling und bist du sauer → pack walkout: light pillar, flag, position → Erling's card; then it flips into the artist's own 99 card
const FutCard: React.FC<{ face: React.ReactNode; name: string; ovr: number; pos: string; theme: [string, string, string]; holo: number; flag: React.ReactNode; stats: [string, number][] }> = ({ face, name, ovr, pos, theme, holo, flag, stats }) => (
  <div style={{ position: "absolute", inset: 0, clipPath: "polygon(50% 0, 100% 7%, 100% 84%, 50% 100%, 0 84%, 0 7%)", background: `linear-gradient(165deg, ${theme[0]} 0%, ${theme[1]} 45%, ${theme[2]} 100%)`, fontFamily: UNB, color: "#fff", backfaceVisibility: "hidden" }}>
    <svg width="100%" height="100%" viewBox="0 0 700 980" style={{ position: "absolute", inset: 0 }} preserveAspectRatio="none">
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 90 - 120} 0 L${i * 90 + 40} 0 L${i * 90 - 200} 980 L${i * 90 - 360} 980Z`} fill="#fff" opacity={0.035 + (i % 3) * 0.02} />)}
      <path d="M350 6 L692 74 L692 820 L350 974 L8 820 L8 74 Z" fill="none" stroke={C.gold} strokeWidth={8} />
      <path d="M350 30 L670 92 L670 806 L350 948 L30 806 L30 92 Z" fill="none" stroke={C.gold} strokeOpacity={0.45} strokeWidth={2} />
    </svg>
    <div style={{ position: "absolute", left: 210, top: 70, width: 470, height: 470 }}>{face}</div>
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, transparent ${holo - 25}%, rgba(255,120,220,0.22) ${holo - 12}%, rgba(120,255,240,0.32) ${holo}%, rgba(255,250,160,0.22) ${holo + 12}%, transparent ${holo + 25}%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: 60, top: 120, textAlign: "center", width: 160 }}>
      <div style={{ fontSize: 132, fontWeight: 900, lineHeight: 0.9, textShadow: "0 6px 20px rgba(0,0,0,0.5)" }}>{ovr}</div>
      <div style={{ fontSize: 46, fontWeight: 700, marginTop: 8 }}>{pos}</div>
      <div style={{ marginTop: 22, display: "flex", justifyContent: "center" }}>{flag}</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontSize: name.length > 7 ? 70 : 84, fontWeight: 900, letterSpacing: "0.01em", textShadow: "0 6px 20px rgba(0,0,0,0.5)" }}>{name}</div>
    <div style={{ position: "absolute", left: 110, right: 110, top: 668, height: 3, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)` }} />
    <div style={{ position: "absolute", left: 100, right: 100, top: 696, display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 10, columnGap: 50, fontSize: 36, fontWeight: 700 }}>
      {stats.map(([a, v], i) => <div key={i} style={{ display: "flex", gap: 18 }}><span style={{ fontWeight: 900, width: 72 }}>{v}</span><span style={{ opacity: 0.75 }}>{a}</span></div>)}
    </div>
  </div>
);
const FlagNOSvg: React.FC<{ w: number; h: number }> = ({ w, h }) => <svg width={w} height={h} viewBox="0 0 22 16"><rect width={22} height={16} fill="#ba0c2f" /><rect x={6} width={4} height={16} fill="#fff" /><rect y={6} width={22} height={4} fill="#fff" /><rect x={7} width={2} height={16} fill="#00205b" /><rect y={7} width={22} height={2} fill="#00205b" /></svg>;
const S1: React.FC<{ t: number }> = ({ t }) => {
  const a = LS(1), er = WS(1, 3), flip = WS(1, 4) + 0.02;
  const pillar = eo(pr(t, a - 0.1, a + 0.25)) * (1 - eo(pr(t, er - 0.05, er + 0.3)) * 0.6);
  const flag = eo(pr(t, a + 0.05, a + 0.3)) * (1 - pr(t, er - 0.15, er));
  const reveal = spring(t, er - 0.12, 0.55); const fl = eio(pr(t, flip, flip + 0.45));
  const ovr = Math.round(lerp(84, 91, eo(pr(t, er, er + 0.4)))); const ovr2 = Math.round(lerp(91, 99, eo(pr(t, flip + 0.3, flip + 0.7))));
  const holo = ((t * 60) % 160) - 30; const tilt = Math.sin(t * 1.6) * 8;
  return (<>
    <Stadium t={t} k={0.6} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${0.55 - 0.3 * cl(reveal)})` }} />
    <div style={{ position: "absolute", left: CX - 120, top: 0, width: 240, height: H, background: "linear-gradient(90deg, transparent, rgba(255,235,170,0.85), transparent)", filter: "blur(18px)", opacity: pillar, transform: `scaleX(${lerp(0.3, 1.6, pillar)})`, mixBlendMode: "screen" }} />
    <Rays t={t} x={CX} y={1130} k={cl(reveal) * 0.9} />
    <div style={{ position: "absolute", left: CX - 240, top: 950, transform: `translateX(${(1 - flag) * -700}px) scale(${lerp(0.8, 1.6, flag)})`, opacity: flag }}><FlagNOSvg w={480} h={350} /></div>
    <div style={{ position: "absolute", left: CX - 350, top: 660, width: 700, height: 980, perspective: 2000, transform: `translateY(${(1 - cl(reveal)) * 700}px) scale(${lerp(0.6, 1, cl(reveal))})`, opacity: cl(reveal * 3) }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${fl * 180 + tilt}deg) rotateX(${Math.sin(t * 1.2) * 4}deg)` }}>
        <FutCard name="HAALAND" ovr={ovr} pos="ST" theme={["#9fd3ff", "#2a6fb3", "#071a36"]} holo={holo} flag={<FlagNOSvg w={86} h={62} />}
          face={<Img src={staticFile("haaland_face.png")} style={{ width: 470, height: 470, objectFit: "contain", filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.45)) contrast(1.05)" }} />}
          stats={[["PAC", 89], ["SHO", 96], ["PAS", 72], ["DRI", 84], ["DEF", 45], ["PHY", 92]]} />
        <div style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden" }}>
          <FutCard name="ICH" ovr={ovr2} pos="ST" theme={["#efff9a", "#2b3a10", "#050805"]} holo={holo} flag={<div style={{ fontFamily: MONO, fontSize: 30, color: C.lime }}>#9</div>}
            face={<div style={{ position: "absolute", left: 30, top: 30, width: 400, height: 400, borderRadius: "50%", overflow: "hidden", border: `6px solid ${C.lime}`, boxShadow: "0 0 50px rgba(200,255,46,0.5)" }}>
              <Img src={staticFile("haaland_artist1.jpg")} style={{ position: "absolute", width: 1000, height: 1000, left: -300, top: -80 }} /></div>}
            stats={[["PAC", 99], ["SHO", 99], ["FLOW", 99], ["DRI", 98], ["CASH", 99], ["PHY", 97]]} />
        </div>
      </div>
    </div>
    <Sparks t={t} t0={er} x={CX} y={1150} seed="sk1" />
    <Sparks t={t} t0={flip + 0.25} x={CX} y={1150} seed="sk2" color={C.lime} n={40} dist={700} />
    <AbsoluteFill style={{ background: "#fff", opacity: 0.7 * hit(t, er - 0.05, 0.25) + 0.5 * hit(t, flip + 0.2, 0.2) }} />
    <Plate t={t} i={1} y={250} tag={t < flip + 0.2 ? "PACK · WALKOUT" : "UPGRADE · 99"} acc={{ erling: { color: C.sky }, sauer: { color: C.lime } }} />
  </>);
};
const C1: CK[] = [[2.8, 1.1, CX, 1000], [3.5, 1.0, CX, 1060], [4.5, 1.03, CX, 1080], [5.0, 1.06, CX, 1080]];

// 3 · So wie mein Churchill kauf' ich dir Burberry → a glowing cigar in a dark lounge, smoke, then a check scarf flows through the frame like cloth
const CHECK = "repeating-linear-gradient(90deg, transparent 0 70px, rgba(20,20,20,0.92) 70px 96px, transparent 96px 150px, rgba(250,246,238,0.9) 150px 157px, transparent 157px 214px, rgba(170,30,38,0.9) 214px 219px, transparent 219px 280px), repeating-linear-gradient(0deg, transparent 0 70px, rgba(20,20,20,0.75) 70px 96px, transparent 96px 150px, rgba(250,246,238,0.75) 150px 157px, transparent 157px 214px, rgba(170,30,38,0.75) 214px 219px, transparent 219px 280px)";
const Cloth: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const strips = 90, sw = 1600 / strips;
  return (<div style={{ position: "absolute", left: -260, top: 660, width: 1600, height: 640, transform: `rotate(-16deg) translateX(${lerp(-2300, 0, k)}px)` }}>
    {Array.from({ length: strips }, (_, i) => { const ph = i * 0.13 - t * 4.2; const dy = Math.sin(ph) * 46 * (0.4 + i / strips); const sh = Math.cos(ph);
      return <div key={i} style={{ position: "absolute", left: i * sw, top: dy, width: sw + 1, height: 640, backgroundColor: "#c4a27a", backgroundImage: CHECK, backgroundPosition: `${-i * sw}px 0, ${-i * sw}px 0`, backgroundSize: "1600px 640px", filter: `brightness(${1 + sh * 0.22})` }} />; })}
    <div style={{ position: "absolute", right: -40, top: 0, bottom: 0, width: 40, background: "repeating-linear-gradient(180deg, #c4a27a 0 6px, transparent 6px 12px)" }} />
  </div>);
};
const S2: React.FC<{ t: number }> = ({ t }) => {
  const cig = spring(t, LS(2) - 0.1, 0.6); const sc = eio(pr(t, WS(2, 4) - 0.05, WS(2, 7) + 0.1)); const ember = 0.65 + 0.35 * Math.sin(t * 7) * Math.sin(t * 3.3) + 0.3 * hit(t, WS(2, 3), 0.4);
  return (<>
    <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 60% 62%, #2a1608, #06040a 70%)" }} />
    <div style={{ position: "absolute", left: 120, top: 1060, transform: `translateX(${(1 - cl(cig)) * -800}px) rotate(-8deg)`, opacity: 1 - sc * 0.5 }}>
      <svg width={780} height={130} viewBox="0 0 780 130">
        <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9a6a3e" /><stop offset="0.4" stopColor="#6b4022" /><stop offset="1" stopColor="#2a1608" /></linearGradient>
          <radialGradient id="em"><stop offset="0" stopColor="#fff6c0" /><stop offset="0.35" stopColor="#ff8a1a" /><stop offset="1" stopColor="#a01800" stopOpacity={0} /></radialGradient></defs>
        <rect x={10} y={26} width={700} height={78} rx={39} fill="url(#cg)" />
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${50 + i * 48} 30 q 12 34 0 70`} stroke="#000" strokeOpacity={0.16} strokeWidth={3} fill="none" />)}
        <rect x={150} y={24} width={110} height={82} fill="#b8923a" /><rect x={150} y={24} width={110} height={82} fill="none" stroke="#f0d98a" strokeWidth={3} />
        <text x={205} y={71} textAnchor="middle" fontFamily={UNB} fontWeight={700} fontSize={16} fill="#3a2a0a">CHURCHILL</text>
        <rect x={690} y={28} width={24} height={74} rx={8} fill="#4a4a4a" /><rect x={704} y={30} width={12} height={70} rx={6} fill="#ff6a13" opacity={ember * 0.8} />
        <circle cx={716} cy={65} r={50} fill="url(#em)" opacity={ember} />
      </svg>
      <Puffs t={t} x={716} y={65} w={460} h={1000} seed="cig" n={30} amt={1.3} spread={40} />
      {Array.from({ length: 6 }, (_, i) => { const ph = (t * 0.8 + random(`as${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: 700 + random(`ax${i}`) * 30, top: 70 + ph * 400, width: 5, height: 5, background: "#888", opacity: 1 - ph }} />; })}
    </div>
    <Cloth t={t} k={sc} />
    <Plate t={t} i={2} y={250} tag="GIFT · LONDON" acc={{ churchill: { serif: true, color: C.gold }, burberry: { serif: true, color: C.camel } }} />
  </>);
};
const C2: CK[] = [[4.9, 1.1, CX, 1040], [6.2, 1.04, CX, 960], [7.1, 1.0, CX, 960]];

// 4 · Und Birkin sandweiß → studio hero shot: the bag turns on a glossy plinth, softbox sweep, dust in the spot, „SOLD OUT“ stamp
const S3: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, LS(3) - 0.1, 0.7); const turn = Math.sin(t * 1.2); const sold = eo(pr(t, WS(3, 2) + 0.1, WS(3, 2) + 0.35));
  return (<>
    <AbsoluteFill style={{ background: "radial-gradient(55% 40% at 50% 52%, #2a2620, #050506 75%)" }} />
    <div style={{ position: "absolute", left: CX - 260, top: 0, width: 520, height: 1500, background: "linear-gradient(180deg, rgba(255,245,220,0.25), transparent)", clipPath: "polygon(35% 0, 65% 0, 100% 100%, 0 100%)", mixBlendMode: "screen" }} />
    {Array.from({ length: 40 }, (_, i) => { const y = ((t * 0.05 * (1 + random(`du${i}`)) + random(`dy${i}`)) % 1) * 1300 + 200; return <div key={i} style={{ position: "absolute", left: CX - 200 + random(`dx${i}`) * 400 + Math.sin(t + i) * 20, top: y, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.4 * random(`do${i}`) }} />; })}
    <div style={{ position: "absolute", left: CX - 380, top: 1420, width: 760, height: 120, borderRadius: "50%", background: "radial-gradient(closest-side, #3a352d, #0d0c0a)", boxShadow: "0 0 80px rgba(255,240,210,0.08)" }} />
    <div style={{ position: "absolute", left: CX - 330, top: 840, transform: `translateY(${(1 - cl(k)) * 300}px) scaleX(${0.86 + 0.14 * Math.abs(Math.cos(t * 0.6))})`, opacity: cl(k * 2) }}>
      <svg width={660} height={600} viewBox="0 0 400 364">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c9bfac" /><stop offset={0.45 + turn * 0.2} stopColor="#f8f3e8" /><stop offset="1" stopColor="#b3a893" /></linearGradient>
          <linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1eadc" /><stop offset="1" stopColor="#d6ccb8" /></linearGradient>
          <pattern id="grain" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="0.8" fill="#000" opacity={0.08} /><circle cx="5" cy="4" r="0.6" fill="#000" opacity={0.06} /></pattern>
        </defs>
        <path d="M120 128 C118 40, 282 40, 280 128" stroke="#d9cfbb" strokeWidth={16} fill="none" />
        <path d="M150 128 C150 62, 250 62, 250 128" stroke="#e8e0d0" strokeWidth={12} fill="none" />
        <path d="M44 124 L356 124 L378 336 Q380 348 368 348 L32 348 Q20 348 22 336 Z" fill="url(#bg1)" />
        <path d="M44 124 L356 124 L378 336 Q380 348 368 348 L32 348 Q20 348 22 336 Z" fill="url(#grain)" />
        <path d="M44 124 L356 124 L340 206 Q338 214 330 214 L70 214 Q62 214 60 206 Z" fill="url(#bg2)" />
        <path d="M50 132 L350 132 M66 206 L334 206 M30 338 L370 338" stroke="#bfb39c" strokeWidth={1.6} strokeDasharray="5 4" />
        <rect x={40} y={184} width={320} height={24} rx={4} fill="#e6dccb" stroke="#c9bda7" />
        <rect x={180} y={192} width={40} height={34} rx={5} fill="#d8b75e" /><circle cx={200} cy={212} r={5} fill="#8a6a1c" />
        <path d="M208 226 l10 40 h-20z" fill="#e6dccb" stroke="#c9bda7" />
        <rect x={-60 + ((t * 120) % 520)} y={110} width={40} height={250} fill="#fff" opacity={0.18} transform="skewX(-18)" />
      </svg>
    </div>
    <div style={{ position: "absolute", left: 640, top: 760, padding: "14px 28px", border: `6px solid ${C.red}`, color: C.red, fontFamily: UNB, fontWeight: 900, fontSize: 48, transform: `rotate(-12deg) scale(${lerp(2, 1, sold)})`, opacity: sold }}>SOLD OUT</div>
    <div style={{ position: "absolute", left: 100, top: 1580, display: "flex", gap: 22, alignItems: "center" }}>
      <div style={{ width: 90, height: 90, background: C.sand }} />
      <div style={{ fontFamily: MONO, color: "#fff", fontSize: 26, fontWeight: 600, letterSpacing: "0.08em" }}><div>SANDWEISS</div><div style={{ opacity: 0.6 }}>#ECE4D4 · TOGO-LEDER</div></div>
    </div>
    <Plate t={t} i={3} y={250} size={140} tag="DROP · HANDTASCHE" acc={{ birkin: { serif: true, color: C.sand }, sandweiß: { color: C.sand } }} />
  </>);
};
const C3: CK[] = [[6.9, 1.14, CX, 1100], [8.9, 1.0, CX, 980]];

// 5 · Canim, ich hör' im Stadtteil nur krachende Kassen von Semtex → isometric night district, every bang a shock-wave + rolling till
const GRID = 7;
const ISO = Array.from({ length: GRID * GRID }, (_, i) => ({ gx: i % GRID, gy: Math.floor(i / GRID), h: 40 + random(`ih${i}`) * 160 })).sort((a, b) => a.gx + a.gy - (b.gx + b.gy));
const iso = (gx: number, gy: number) => [CX + (gx - gy) * 74, 820 + (gx + gy) * 43];
const S4: React.FC<{ t: number }> = ({ t }) => {
  const booms = [WS(4, 6), WS(4, 7), WS(4, 9)]; const pts = [[1, 4], [5, 2], [3, 3]];
  const n = booms.filter((b) => t >= b).length; const [dx, dy] = shake(t, booms[n - 1] ?? -9, n === 3 ? 36 : 18);
  const cash = Math.round([0, 12400, 48900, 250000][n] + (n < 3 ? Math.max(0, t - (booms[n - 1] ?? LS(4))) * 3100 : 0));
  return (<div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px,${dy}px)` }}>
    <AbsoluteFill style={{ background: "radial-gradient(70% 40% at 50% 62%, #101a33, #03050a 75%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {booms.map((b, j) => { const k = pr(t, b, b + 1.0); if (k <= 0 || k >= 1) return null; const [x, y] = iso(pts[j][0], pts[j][1]); return <ellipse key={j} cx={x} cy={y + 40} rx={900 * k} ry={520 * k} fill="none" stroke={C.orange} strokeWidth={14 * (1 - k)} opacity={1 - k} />; })}
      {ISO.map((b, i) => {
        const [x, y] = iso(b.gx, b.gy); const lit = booms.reduce((a, bt, j) => a + hit(t, bt, 0.7) * Math.max(0, 1 - Math.hypot(b.gx - pts[j][0], b.gy - pts[j][1]) / 3), 0);
        const top = `M${x} ${y - b.h - 43} L${x + 74} ${y - b.h} L${x} ${y - b.h + 43} L${x - 74} ${y - b.h}Z`;
        const left = `M${x - 74} ${y - b.h} L${x} ${y - b.h + 43} L${x} ${y + 43} L${x - 74} ${y}Z`;
        const right = `M${x + 74} ${y - b.h} L${x} ${y - b.h + 43} L${x} ${y + 43} L${x + 74} ${y}Z`;
        return <g key={i}>
          <path d={left} fill={mixHex("#121a2c", "#ff6a13", Math.min(1, lit))} /><path d={right} fill={mixHex("#0b1120", "#c43c00", Math.min(1, lit))} /><path d={top} fill={mixHex("#1d2944", "#ffd2a0", Math.min(1, lit))} />
          {Array.from({ length: Math.floor(b.h / 26) }, (_, j) => random(`w${i}-${j}`) < 0.45 ? <path key={j} d={`M${x + 16} ${y - b.h + 58 + j * 26} l18 -10 v10 l-18 10z`} fill="#ffd27a" opacity={0.5 + 0.5 * Math.sin(t * 3 + i + j)} /> : null)}
        </g>;
      })}
      {booms.map((b, j) => { const k = pr(t, b, b + 0.9); if (k <= 0 || k >= 1) return null; const [x, y] = iso(pts[j][0], pts[j][1]); return <g key={`f${j}`}>
        <circle cx={x} cy={y - 120} r={60 + 260 * eo(k)} fill={`rgba(255,${Math.round(160 - 100 * k)},40,${0.6 * (1 - k)})`} />
        {Array.from({ length: 14 }, (_, q) => { const a = random(`db${j}${q}`) * Math.PI * 2; const d = eo(k) * 380; return <rect key={q} x={x + Math.cos(a) * d} y={y - 120 + Math.sin(a) * d * 0.6 + k * k * 200} width={10} height={10} fill="#ffb066" opacity={1 - k} />; })}</g>; })}
    </svg>
    <div style={{ position: "absolute", left: 60, top: 1560, display: "flex", alignItems: "center", gap: 16, padding: "18px 28px", background: C.lime, color: "#000", fontFamily: MONO, fontSize: 50, fontWeight: 600, transform: `skewX(-10deg) scale(${1 + 0.12 * hit(t, booms[n - 1] ?? -9, 0.25)})` }}>
      KASSE € {cash.toLocaleString("de-DE")}</div>
    <AbsoluteFill style={{ background: "#fff", opacity: 0.65 * hit(t, booms[2], 0.25) }} />
    <Plate t={t} i={4} y={250} tag="STADTTEIL · LIVE-AUDIO" acc={{ canim: { serif: true, color: C.lime }, semtex: { color: C.orange }, krachende: { color: C.orange } }} />
  </div>);
};
const C4: CK[] = [[8.8, 1.1, CX, 900], [10.6, 1.0, CX, 980], [12.6, 1.05, CX, 1000]];

// 6 · Immer nur „Akha“ und „Renn weg“ (Und Kunden mit Sprachanruf-Snapchat) → ghost-yellow voice call, live waveform, ringing, calls stacking; whip on „Renn weg“
const S5: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, LS(5) - 0.15, 0.55); const run = pr(t, WS(5, 4) - 0.1, WS(5, 4) + 0.8); const whip = Math.sin(Math.PI * run) * (run > 0 && run < 1 ? 1 : 0);
  const ring = (t * 1.2) % 1;
  return (<>
    <AbsoluteFill style={{ background: "#0b0b04" }} />
    {run > 0 && run < 1 && Array.from({ length: 30 }, (_, i) => { const y = random(`sl${i}`) * H; const l = 300 + random(`sll${i}`) * 600; const x = W - ((run * 2.6 + random(`slx${i}`)) % 1) * (W + l * 2); return <div key={i} style={{ position: "absolute", left: x, top: y, width: l, height: 5, background: "linear-gradient(90deg, transparent, rgba(255,252,0,0.85))" }} />; })}
    <div style={{ position: "absolute", left: 70, top: 200, width: 940, height: 1500, perspective: 1800, transform: `translateY(${(1 - cl(k)) * 900}px) translateX(${whip * -60}px) skewX(${whip * 6}deg)` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 60, background: C.yellow, overflow: "hidden", transform: `rotateY(${Math.sin(t * 1.3) * 6}deg) rotateX(${Math.sin(t * 0.9) * 3}deg)`, boxShadow: "0 50px 120px rgba(255,252,0,0.15)" }}>
        <div style={{ position: "absolute", left: 60, top: 60, display: "flex", alignItems: "center", gap: 24, fontFamily: SANS }}>
          <div style={{ position: "relative", width: 110, height: 110 }}>
            <div style={{ position: "absolute", inset: -ring * 40, borderRadius: "50%", border: "4px solid #000", opacity: 1 - ring }} />
            <div style={{ width: 110, height: 110, borderRadius: 55, background: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width={64} height={64} viewBox="0 0 24 24"><path d="M12 3c-3 0-5 2.2-5 5.3v2.4c0 .5-.4 1-1 1.1l-1.6.4c-.5.2-.5.8 0 1 1.4.5 2.4 1.3 2.9 2.4.2.5-.1.9-.6 1-1 .2-1.7.6-2.2 1.1 1.5.5 3 .5 4.5 1.3.8.4 1.6 1 3 1s2.2-.6 3-1c1.5-.8 3-.8 4.5-1.3-.5-.5-1.2-.9-2.2-1.1-.5-.1-.8-.5-.6-1 .5-1.1 1.5-1.9 2.9-2.4.5-.2.5-.8 0-1l-1.6-.4c-.6-.1-1-.6-1-1.1V8.3C17 5.2 15 3 12 3z" fill={C.yellow} /></svg></div>
          </div>
          <div><div style={{ fontSize: 46, fontWeight: 900 }}>Sprachanruf</div><div style={{ fontSize: 30, fontWeight: 600, opacity: 0.6 }}>verbunden · 00:{String(Math.floor((t - LS(5)) * 3 + 60) % 60).padStart(2, "0")}</div></div>
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 290, height: 280, display: "flex", alignItems: "center", gap: 8 }}>
          {Array.from({ length: 36 }, (_, i) => { const e = energyAt(t - Math.abs(i - 18) * 0.015); const h = 20 + e * 460 * (0.5 + random(`wv${i}`) * 0.8) * (0.6 + 0.4 * Math.sin(t * 22 + i)); return <div key={i} style={{ flex: 1, height: Math.max(14, Math.min(270, h)), borderRadius: 10, background: "#000" }} />; })}
        </div>
        <Plate t={t} i={5} x={60} y={640} w={820} ink="#000" dimInk="rgba(0,0,0,0.2)" hi="#000" acc={{ akha: { serif: true } }} />
        <div style={{ position: "absolute", left: 60, right: 60, bottom: 60, display: "flex", flexDirection: "column-reverse", gap: 16 }}>
          {[0, 1, 2, 3].map((i) => { const ts = WS(5, 6) + i * 0.22; const kk = spring(t, ts, 0.4); return kk <= 0 ? null : (
            <div key={i} style={{ height: 104, borderRadius: 30, background: "#000", color: C.yellow, fontFamily: SANS, fontSize: 32, fontWeight: 800, display: "flex", alignItems: "center", padding: "0 30px", gap: 18, transform: `translateY(${(1 - cl(kk)) * 80}px) scale(${lerp(0.9, 1, cl(kk))})`, opacity: cl(kk * 2) }}>
              <svg width={40} height={40} viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v3" stroke={C.yellow} strokeWidth={2} fill="none" strokeLinecap="round" /></svg>
              Kunde {i + 1} · Sprachanruf<span style={{ marginLeft: "auto", opacity: 0.6, fontSize: 26 }}>jetzt</span></div>); })}
        </div>
      </div>
    </div>
  </>);
};
const C5: CK[] = [[12.5, 1.15, CX, 760], [13.9, 1.05, CX, 900], [15.2, 1.0, CX, 980], [16.8, 1.04, CX, 1000]];

// 7 · Zu viele Plakkas gepresst, zu viele ihr Lächeln verloren → industrial press slams (sparks, dust), counter, then a neon smile melts into a straight line
const S6: React.FC<{ t: number }> = ({ t }) => {
  const p1 = WS(6, 3), sm = WS(6, 8);
  const press = t < p1 - 0.25 ? eo(pr(t, LS(6) - 0.1, p1 - 0.25)) * 0.35 : t < p1 ? lerp(0.35, 1, eo(pr(t, p1 - 0.25, p1))) : 1 - eo(pr(t, p1 + 0.35, p1 + 0.9)) * 0.75;
  const [dx, dy] = shake(t, p1, 26); const cnt = 120 + Math.floor(pr(t, LS(6), p1 + 1.2) * 880);
  const flat = eo(pr(t, sm - 0.1, sm + 0.5)); const face = eo(pr(t, WS(6, 4) - 0.1, WS(6, 4) + 0.3));
  const slabH = lerp(120, 36, eo(pr(t, p1 - 0.05, p1 + 0.08)));
  return (<div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px,${dy}px)` }}>
    <AbsoluteFill style={{ background: "radial-gradient(50% 35% at 50% 55%, #1b1d22, #040506 75%)" }} />
    <div style={{ opacity: 1 - face * 0.88 }}>
      <div style={{ position: "absolute", left: CX - 300, top: 0, width: 600, height: 1300, background: "linear-gradient(90deg, transparent, rgba(255,180,90,0.10), transparent)" }} />
      <div style={{ position: "absolute", left: CX - 46, top: 0, width: 92, height: 560 + press * 360, background: "linear-gradient(90deg,#3a3f48,#d9dee6,#4a505a)" }} />
      <div style={{ position: "absolute", left: CX - 320, top: 560 + press * 360, width: 640, height: 130, background: "linear-gradient(180deg,#9aa0a9,#3b4049)", borderBottom: `10px solid ${C.orange}`, boxShadow: "0 30px 60px rgba(0,0,0,0.6)", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 30, background: "repeating-linear-gradient(-45deg, rgba(0,0,0,0.6) 0 22px, rgba(255,200,0,0.9) 22px 44px)" }} /></div>
      <div style={{ position: "absolute", left: CX - 290, top: 1170 - slabH, width: 580, height: slabH, background: "linear-gradient(180deg,#77715f,#3a372f)", borderRadius: 6 }} />
      <div style={{ position: "absolute", left: CX - 380, top: 1170, width: 760, height: 90, background: "linear-gradient(180deg,#2e3138,#15171b)" }} />
      <Sparks t={t} t0={p1} x={CX} y={1160} color={C.orange} n={40} dist={600} seed="pr" />
      {t > p1 && <Puffs t={t - p1} x={CX} y={1250} w={1100} h={500} seed="dust" n={20} amt={1.4 * (1 - pr(t, p1 + 0.3, p1 + 1.6))} spread={700} color="170,160,140" grow={200} />}
      <div style={{ position: "absolute", left: 80, top: 1330, fontFamily: MONO, fontSize: 34, color: C.lime, fontWeight: 600, letterSpacing: "0.1em" }}>PRESSE · {cnt} STK</div>
    </div>
    <svg width={760} height={760} viewBox="-100 -100 200 200" style={{ position: "absolute", left: CX - 380, top: 720, opacity: face, filter: `drop-shadow(0 0 ${14 - flat * 10}px ${flat > 0.5 ? "#fff" : C.lime})` }}>
      <circle cx={-32} cy={-22} r={9} fill="#fff" /><circle cx={32} cy={-22} r={9} fill="#fff" />
      <path d={`M-48 22 Q0 ${lerp(70, 26, flat)} 48 22`} stroke={mixHex("#c8ff2e", "#ffffff", flat)} strokeWidth={9} fill="none" strokeLinecap="round" />
      {flat > 0.3 && [-30, 6, 34].map((x, i) => { const d = pr(t, sm + 0.2 + i * 0.15, sm + 1.4 + i * 0.15); return <ellipse key={i} cx={x} cy={26 + d * 70} rx={2.5} ry={4} fill="#fff" opacity={1 - d} />; })}
      <circle r={88} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
    </svg>
    <Plate t={t} i={6} y={250} tag="ZU VIELE" acc={{ plakkas: { color: C.orange }, gepresst: { color: C.orange }, lächeln: { serif: true, color: "#fff" }, verloren: { color: "#9aa3b2" } }} />
  </div>);
};
const C6: CK[] = [[16.6, 1.12, CX, 1000], [17.7, 1.0, CX, 960], [19.0, 1.05, CX, 1040], [20.5, 1.08, CX, 1060]];

// 8 · Was bringt der RS Performance, wenn du in Hölle brennst → low performance wagon at night speed, rev to red, pops on kicks, then hellfire with embers
const S7: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, LS(7) - 0.15, 0.6); const rev = eo(pr(t, WS(7, 3) - 0.1, WS(7, 4) + 0.4)); const fire = eo(pr(t, WS(7, 8) - 0.15, WS(7, 9) + 0.5));
  const wheel = t * 1400; const pop = KICKS.reduce((a, kk) => a + (t >= kk && t < kk + 0.2 && kk > LS(7) ? 1 - (t - kk) / 0.2 : 0), 0);
  return (<>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mixHex("#04060c", "#3a0600", fire)}, ${mixHex("#0b0f1a", "#8a1a00", fire)})` }} />
    {Array.from({ length: 10 }, (_, i) => { const x = W - ((t * 0.6 + i / 10) % 1) * (W + 400); return <div key={i} style={{ position: "absolute", left: x, top: 640 - random(`bl${i}`) * 220, width: 120 + random(`bw${i}`) * 140, height: 400, background: "#070a12", boxShadow: "inset 0 0 0 2px #0f1524" }}>
      {Array.from({ length: 10 }, (_, j) => <div key={j} style={{ position: "absolute", left: 14 + (j % 3) * 36, top: 20 + Math.floor(j / 3) * 40, width: 18, height: 22, background: random(`bwl${i}${j}`) < 0.5 ? "#ffd27a" : "#141a28", opacity: 0.7 }} />)}</div>; })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1240, height: 300, background: "#0a0c10" }} />
    {Array.from({ length: 8 }, (_, i) => { const x = W - ((t * 3 + i / 8) % 1) * (W + 300); return <div key={i} style={{ position: "absolute", left: x, top: 1380, width: 140, height: 10, background: "#e6e6e6", opacity: 0.6 }} />; })}
    <div style={{ position: "absolute", left: 30, top: 920, transform: `translateX(${(1 - cl(k)) * 1200}px) translateY(${Math.sin(t * 30) * 1.5}px)` }}>
      <svg width={1020} height={380} viewBox="0 0 1000 380">
        <defs><linearGradient id="car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6a717c" /><stop offset="0.35" stopColor="#2a2f37" /><stop offset="1" stopColor="#0a0c10" /></linearGradient>
          <pattern id="hc" width="16" height="14" patternUnits="userSpaceOnUse"><path d="M4 0h8l4 7-4 7H4L0 7z" fill="none" stroke="#666" strokeWidth={1.5} /></pattern></defs>
        <ellipse cx={500} cy={355} rx={470} ry={18} fill="rgba(0,0,0,0.7)" />
        <path d="M30 280 L30 220 Q30 196 62 188 L260 168 L360 104 Q382 92 414 92 L770 92 Q808 94 838 112 L940 178 Q968 188 970 218 L970 280 Z" fill="url(#car)" />
        <path d="M380 112 L480 112 L480 168 L300 168 Z M498 112 L650 112 L650 168 L498 168 Z M668 112 L770 112 Q800 112 822 128 L868 168 L668 168 Z" fill="#05070c" stroke="#8a919c" strokeWidth={2} />
        <path d="M60 196 L380 168 L940 180" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} fill="none" />
        <rect x={-60 + ((t * 600) % 1200)} y={100} width={60} height={180} fill="#fff" opacity={0.12} transform="skewX(-25)" />
        <rect x={30} y={210} width={70} height={56} fill="url(#hc)" />
        <path d="M44 204 L130 198" stroke="#eaf3ff" strokeWidth={6} /><path d="M930 196 L970 200" stroke={C.red} strokeWidth={9} />
        {[230, 800].map((x) => <g key={x} transform={`translate(${x},282)`}><circle r={84} fill="#070707" /><circle r={62} fill="#22262d" stroke="#a9b0ba" strokeWidth={3} />
          <g transform={`rotate(${wheel})`} opacity={0.85}>{Array.from({ length: 5 }, (_, i) => <rect key={i} x={-6} y={-58} width={12} height={52} fill="#c9ced6" transform={`rotate(${i * 72})`} />)}</g>
          <circle r={58} fill="none" stroke="#c9ced6" strokeOpacity={0.3} strokeWidth={22} /><circle r={12} fill="#c9ced6" /><rect x={-30} y={-70} width={50} height={26} rx={6} fill={C.red} transform="rotate(-40)" /></g>)}
      </svg>
      <div style={{ position: "absolute", left: -560, top: 160, width: 600, height: 120, background: "linear-gradient(270deg, rgba(220,235,255,0.45), transparent)", clipPath: "polygon(100% 40%, 0 0, 0 100%, 100% 60%)" }} />
      <div style={{ position: "absolute", left: 990, top: 248, width: 110 + pop * 120, height: 44 + pop * 30, borderRadius: 30, background: "radial-gradient(closest-side, #fff2a8, #ff6a13 50%, transparent)", opacity: Math.min(1, 0.3 + 0.7 * pop + (rev > 0.85 ? 0.3 : 0)) }} />
    </div>
    <svg width={520} height={300} viewBox="-130 -120 260 140" style={{ position: "absolute", left: CX - 260, top: 1460 }}>
      <path d="M-110 0 A110 110 0 0 1 110 0" stroke="#2b2f36" strokeWidth={16} fill="none" />
      <path d="M60 -92 A110 110 0 0 1 110 0" stroke={C.red} strokeWidth={16} fill="none" />
      {Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return <line key={i} x1={Math.cos(a) * 92} y1={Math.sin(a) * 92} x2={Math.cos(a) * 80} y2={Math.sin(a) * 80} stroke="#fff" strokeWidth={3} />; })}
      <line x1={0} y1={0} x2={Math.cos(Math.PI + rev * Math.PI * 0.97 + Math.sin(t * 40) * 0.03 * rev) * 96} y2={Math.sin(Math.PI + rev * Math.PI * 0.97) * 96} stroke={C.orange} strokeWidth={6} strokeLinecap="round" />
      <text y={-30} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={22} fill="#fff">{Math.round(rev * 8000)} U/MIN</text>
    </svg>
    <div style={{ opacity: fire }}>
      <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(255,70,0,${0.75 * fire}), rgba(120,0,0,${0.35 * fire}) 45%, transparent 75%)`, mixBlendMode: "screen" }} />
      <div style={{ mixBlendMode: "screen" }}>{[150, 400, 650, 900].map((x, i) => <Puffs key={i} t={t * 1.6} x={x} y={H + 60} w={520} h={1300 * fire + 200} n={22} amt={2.4} seed={`f${i}`} spread={260} color={i % 2 ? "255,120,20" : "255,190,60"} grow={220} speed={1.8} />)}</div>
      {Array.from({ length: 40 }, (_, i) => { const ph = (t * (0.4 + random(`eb${i}`) * 0.5) + random(`ec${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: random(`ex${i}`) * W + Math.sin(t * 3 + i) * 30, top: H - ph * H * 1.1, width: 6, height: 6, borderRadius: 3, background: "#ffb347", boxShadow: "0 0 10px #ff6a13", opacity: (1 - ph) * fire }} />; })}
    </div>
    <Plate t={t} i={7} y={250} tag="PERFORMANCE · 0–100" acc={{ rs: { color: C.red }, hölle: { color: C.orange }, brennst: { color: C.orange } }} />
  </>);
};
const C7: CK[] = [[20.3, 1.1, CX, 1100], [21.8, 1.0, CX, 1000], [23.5, 1.04, CX, 960]];

/* ───── hook: night drive ───── */
const DROPS = Array.from({ length: 120 }, (_, i) => ({ x: random(`dx${i}`) * W, y: random(`dy${i}`) * H, r: 6 + Math.pow(random(`dr${i}`), 2) * 28, v: random(`dv${i}`) }));
const Windshield: React.FC<{ t: number; wipes: number[]; drift?: number; children?: React.ReactNode }> = ({ t, wipes, drift = 0, children }) => {
  const last = wipes.filter((w) => t >= w + 0.35).pop() ?? -99; const active = wipes.find((w) => t >= w && t < w + 0.7);
  const ang = active !== undefined ? (t - active < 0.35 ? lerp(-8, 112, eio((t - active) / 0.35)) : lerp(112, -8, eio((t - active - 0.35) / 0.35))) : -8;
  return (<>
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile("haaland_cover_blur.jpg")} style={{ position: "absolute", left: CX - 1100 + Math.sin(t * 0.3) * 40 - drift, top: 960 - 1100, width: 2200, height: 2200, opacity: 0.95, filter: "saturate(1.2) brightness(0.85)" }} />
      {Array.from({ length: 18 }, (_, i) => { const x = ((random(`bk${i}`) * W * 1.4 - drift * (0.5 + random(`bz${i}`)) * 3) % (W * 1.4) + W * 1.4) % (W * 1.4) - 100; const s = 60 + random(`bs${i}`) * 160; const red = random(`bc${i}`) < 0.35;
        return <div key={i} style={{ position: "absolute", left: x, top: 500 + random(`by${i}`) * 1200, width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle, rgba(${red ? "255,40,40" : random(`bd${i}`) < 0.5 ? "255,190,120" : "160,200,255"},${red ? 0.6 + 0.3 * Math.sin(t * 3 + i) : 0.5}), transparent 70%)` }} />; })}
      <AbsoluteFill style={{ background: "rgba(4,6,11,0.35)" }} />
    </AbsoluteFill>
    {children}
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {DROPS.map((d, i) => {
        const since = t - last; const regrow = last < 0 ? 1 : cl((since - d.v * 1.2) / 0.5);
        const ang2 = Math.atan2(d.y - 1980, d.x + 60) * 180 / Math.PI + 90; const swept = active !== undefined && ang > ang2 && t - active < 0.35;
        if (regrow <= 0 || swept) return null; const y = d.y + ((t * 30 * d.v) % 120);
        return <g key={i} opacity={regrow}><circle cx={d.x} cy={y} r={d.r} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.28)" strokeWidth={1.4} /><circle cx={d.x - d.r * 0.35} cy={y - d.r * 0.35} r={d.r * 0.25} fill="rgba(255,255,255,0.6)" /></g>;
      })}
    </svg>
    <div style={{ position: "absolute", left: -60, top: 1980, width: 1500, height: 22, borderRadius: 11, background: "#0b0b0b", transformOrigin: "0 50%", transform: `rotate(${-ang}deg)`, boxShadow: "0 8px 20px rgba(0,0,0,0.6)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.85), transparent 18%)" }} />
  </>);
};
// 9 · Mon bébé, mon bébé, ich weiß, es tut weh, tut weh → wet windshield, the cover's rainy city outside, red tail lights
const S8: React.FC<{ t: number }> = ({ t }) => (<>
  <Windshield t={t} wipes={[WS(8, 6) - 0.2]} />
  <Plate t={t} i={8} y={520} mode="soft" size={128} align="center" acc={{ weh: { color: "#ff5a6e" } }} />
</>);
const C8: CK[] = [[23.3, 1.08, CX, 960], [26.3, 1.0, CX, 960]];
// 10 · Lass mich in Ruhe, du fehlst → the artist's „leave me alone“ photo behind the wet glass, wipers on „Ruhe“ and „fehlst“
const S9: React.FC<{ t: number }> = ({ t }) => { const k = eo(pr(t, LS(9) - 0.1, LS(9) + 0.5));
  return (<Windshield t={t} wipes={[WS(9, 3) - 0.15, WS(9, 5) - 0.15]} drift={(t - 26) * 60}>
    <div style={{ position: "absolute", left: CX - 330, top: 860, transform: `translateY(${(1 - k) * 120}px) rotate(${lerp(6, 3, k)}deg) scale(${lerp(0.92, 1, k)})`, opacity: k, filter: "blur(1.2px)" }}>
      <Photo src="haaland_artist2.jpg" w={660} h={660} r={6} tint="rgba(80,120,255,0.35)" style={{ border: "14px solid #f2efe8", borderBottomWidth: 70 }} />
    </div>
    <Plate t={t} i={9} y={400} mode="soft" size={136} align="center" acc={{ fehlst: { color: "#9fb4ff" } }} />
  </Windshield>); };
const C9: CK[] = [[26.1, 1.0, CX, 960], [28.8, 1.06, CX, 1000]];

// 11/12 · Apple CarPlay Karten, Navi war / Dein'n Name als Route im Coupé → in-car navigation (own UI), tilted 3D map, the route writes „bébé“
const STREETS = Array.from({ length: 26 }, (_, i) => ({ a: random(`sa${i}`) < 0.5, p: random(`sp${i}`) * 1.4 - 0.2, w: 4 + random(`sw${i}`) * 10 }));
const NavScreen: React.FC<{ t: number; route: number; tilt: number }> = ({ t, route, tilt }) => (
  <div style={{ position: "absolute", left: 50, top: 520, width: 980, height: 1180, borderRadius: 54, overflow: "hidden", background: "#0b111c", boxShadow: "0 0 0 14px #050505, 0 0 0 16px #222, 0 40px 120px rgba(0,0,0,0.7)" }}>
    <div style={{ position: "absolute", left: -300, top: -300, width: 1580, height: 1780, perspective: 1200 }}>
      <div style={{ position: "absolute", inset: 0, transform: `rotateX(${tilt}deg) rotateZ(${-10 + Math.sin(t * 0.4) * 2}deg) scale(${lerp(1, 1.15, tilt / 50)})`, transformOrigin: "50% 60%" }}>
        <svg width={1580} height={1780} style={{ position: "absolute", inset: 0 }}>
          {STREETS.map((s, i) => s.a ? <line key={i} x1={0} y1={s.p * 1780} x2={1580} y2={s.p * 1780 + 160} stroke="#22304a" strokeWidth={s.w} /> : <line key={i} x1={s.p * 1580} y1={0} x2={s.p * 1580 - 120} y2={1780} stroke="#22304a" strokeWidth={s.w} />)}
          {Array.from({ length: 40 }, (_, i) => <rect key={`b${i}`} x={random(`nbx${i}`) * 1500} y={random(`nby${i}`) * 1700} width={40 + random(`nbw${i}`) * 60} height={30 + random(`nbh${i}`) * 50} fill="#141d2e" />)}
          <path d="M-50 1160 C 300 1120, 500 1280, 800 1200 S 1300 1060, 1650 1120" stroke="#163250" strokeWidth={80} fill="none" />
          <text x={790} y={950} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={360} fill="none" stroke="#2f8cff" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={5600} strokeDashoffset={5600 * (1 - route)} style={{ filter: "drop-shadow(0 0 20px rgba(47,140,255,0.95))" }}>bébé</text>
        </svg>
      </div>
    </div>
    <div style={{ position: "absolute", left: 450, top: 820, width: 80, height: 80 }}><svg width={80} height={80} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill="rgba(47,140,255,0.25)" /><path d="M12 4l6 15-6-3.5L6 19z" fill="#fff" stroke="#2f8cff" strokeWidth={1.5} /></svg></div>
    <div style={{ position: "absolute", left: 30, top: 30, right: 30, height: 150, borderRadius: 34, background: "rgba(22,26,34,0.94)", display: "flex", alignItems: "center", gap: 26, padding: "0 30px", fontFamily: SANS, color: "#fff" }}>
      <svg width={80} height={80} viewBox="0 0 24 24"><path d="M12 3l7 18-7-4-7 4z" fill="#2f8cff" /></svg>
      <div><div style={{ fontSize: 46, fontWeight: 800 }}>{route > 0.02 ? "Route: bébé" : "Navi"}</div><div style={{ fontSize: 28, color: "#8e96a5" }}>{route > 0.02 ? `${Math.max(0, Math.round((1 - route) * 42))} min · Coupé` : "Ziel wählen"}</div></div>
      <div style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 34 }}>23:41</div>
    </div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, height: 140, borderRadius: 34, background: "rgba(22,26,34,0.94)", display: "flex", alignItems: "center", justifyContent: "space-around" }}>
      {["#34c759", "#2f8cff", "#ff375f", "#ff9f0a", "#8e8e93"].map((c, i) => <div key={i} style={{ width: 92, height: 92, borderRadius: 24, background: c, opacity: 0.85, boxShadow: i === 1 ? "0 0 0 4px #fff" : undefined }} />)}
    </div>
  </div>
);
const Dash: React.FC<{ t: number }> = ({ t }) => (<>
  <AbsoluteFill style={{ background: "radial-gradient(80% 50% at 50% 30%, #0d1628, #020306)" }} />
  <div style={{ position: "absolute", left: -100, top: 1650, width: 1280, height: 400, borderRadius: "50% 50% 0 0", background: "linear-gradient(180deg,#14161b,#050506)" }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 1652, height: 3, background: `linear-gradient(90deg, transparent, rgba(47,140,255,${0.6 + 0.2 * Math.sin(t * 2)}), transparent)` }} />
</>);
const S10: React.FC<{ t: number }> = ({ t }) => { const k = spring(t, LS(10) - 0.15, 0.6);
  return (<>
    <Dash t={t} />
    <div style={{ transform: `translateY(${(1 - cl(k)) * 400}px)`, opacity: cl(k * 2), position: "absolute", inset: 0 }}><NavScreen t={t} route={0} tilt={lerp(0, 40, eo(pr(t, LS(10), LS(10) + 1.2)))} /></div>
    <Plate t={t} i={10} y={230} acc={{ carplay: { color: "#2f8cff" }, karten: { color: "#2f8cff" }, navi: { color: C.lime } }} tag="NAVI · NACHTS" />
  </>); };
const C10: CK[] = [[28.6, 1.12, CX, 900], [30.3, 1.0, CX, 960]];
const S11: React.FC<{ t: number }> = ({ t }) => { const route = eio(pr(t, WS(11, 1) - 0.1, WS(11, 5) + 0.2));
  return (<>
    <Dash t={t} />
    <NavScreen t={t} route={route} tilt={lerp(40, 18, route)} />
    <Plate t={t} i={11} y={230} mode="soft" size={112} acc={{ route: { color: "#5aa6ff" }, coupé: { color: "#5aa6ff" } }} />
  </>); };
const C11: CK[] = [[30.2, 1.06, CX, 1000], [32.0, 0.97, CX, 960]];

/* ───── finale: the cover on the stadium LED wall ───── */
const Fin: React.FC<{ t: number }> = ({ t }) => { const k = eo(pr(t, 32.0, 32.8)); const txt = eo(pr(t, 32.6, 33.3)); const size = 860;
  return (<>
    <Stadium t={t} />
    <AbsoluteFill style={{ background: "rgba(0,0,0,0.35)" }} />
    <div style={{ position: "absolute", left: CX - size / 2 - 20, top: 340, width: size + 40, height: size + 40, background: "#111", boxShadow: `0 0 ${200 * k}px rgba(120,170,255,${0.4 * k})` }}>
      <div style={{ position: "absolute", left: 20, top: 20, width: size, height: size, overflow: "hidden", background: "#050505" }}>
        <Img src={staticFile("haaland_cover_64.png")} style={{ position: "absolute", inset: 0, width: size, height: size, imageRendering: "pixelated", filter: `brightness(${1.3 + 0.15 * Math.sin(t * 3)}) saturate(1.2)`, clipPath: `inset(${(1 - k) * 50}% 0 ${(1 - k) * 50}% 0)` }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, transparent 38%, #050505 46%)", backgroundSize: `${size / 64}px ${size / 64}px` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: ((t * 0.5) % 1) * size, height: 60, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent)" }} />
      </div>
    </div>
    <div style={{ position: "absolute", left: 120, right: 120, top: 1300, height: 160, display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0d14", border: "2px solid #1f2636", opacity: txt, transform: `translateY(${(1 - txt) * 40}px)` }}>
      <span style={{ fontFamily: UNB, fontWeight: 900, color: "#fff", fontSize: 70, letterSpacing: "-0.02em" }}>visualx<span style={{ color: C.lime }}>.mp4</span></span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily: MONO, fontWeight: 600, color: "rgba(255,255,255,0.6)", fontSize: 30, letterSpacing: "0.35em", opacity: txt }}>FULL TIME</div>
  </>); };
const CF: CK[] = [[31.9, 1.1, CX, 860], [34.4, 1.0, CX, 920]];

/* ───────── master ───────── */
type Sc = { C: React.FC<{ t: number }>; cam: CK[]; a: number; rain: number; hud: boolean; hand: number };
const SC: Sc[] = [
  { C: S0, cam: C0, a: -1, rain: 0.3, hud: true, hand: 1 },
  { C: S1, cam: C1, a: LS(1) - 0.12, rain: 0.3, hud: true, hand: 1 },
  { C: S2, cam: C2, a: LS(2) - 0.12, rain: 0.2, hud: true, hand: 0.8 },
  { C: S3, cam: C3, a: LS(3) - 0.12, rain: 0.15, hud: true, hand: 0.6 },
  { C: S4, cam: C4, a: LS(4) - 0.12, rain: 0.35, hud: true, hand: 1.2 },
  { C: S5, cam: C5, a: LS(5) - 0.12, rain: 0.15, hud: false, hand: 1 },
  { C: S6, cam: C6, a: LS(6) - 0.12, rain: 0.25, hud: true, hand: 1 },
  { C: S7, cam: C7, a: LS(7) - 0.12, rain: 0.25, hud: true, hand: 1.2 },
  { C: S8, cam: C8, a: LS(8) - 0.2, rain: 0.45, hud: false, hand: 0.6 },
  { C: S9, cam: C9, a: LS(9) - 0.12, rain: 0.45, hud: false, hand: 0.6 },
  { C: S10, cam: C10, a: LS(10) - 0.12, rain: 0.2, hud: false, hand: 0.7 },
  { C: S11, cam: C11, a: LS(11) - 0.12, rain: 0.2, hud: false, hand: 0.7 },
  { C: Fin, cam: CF, a: 32.0, rain: 0.5, hud: false, hand: 0.6 },
];
const N = SC.length; const cut = (i: number) => (i >= N ? 99 : SC[i].a);

export const Haaland: React.FC = () => {
  const t = useT();
  const cur = SC.reduce((a, s, i) => (t >= s.a ? i : a), 0);
  const rainOp = SC.reduce((a, s, i) => lerp(a, s.rain, i === 0 ? 1 : eio(pr(t, cut(i) - 0.2, cut(i) + 0.2))), SC[0].rain);
  const leak = SC.reduce((a, s, i) => a + (i > 0 ? hit(t, s.a, 0.5) : 0), 0); const gs = Math.floor(t * 30) % 8;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <Audio src={staticFile("haaland.mp3")} />
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="hwarp" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.007" numOctaves={2} seed={3} /><feDisplacementMap in="SourceGraphic" scale={60} /></filter></svg>
      {SC.map((s, i) => {
        const a = cut(i) - 0.16, b = cut(i + 1) + 0.16; if (t < a || t >= b) return null;
        const inK = i === 0 ? 1 : eo(pr(t, a, a + 0.32)); const out = i === N - 1 ? 0 : eio(pr(t, b - 0.32, b));
        const dir = i % 2 ? 1 : -1; const tx = ((1 - inK) * 380 - out * 380) * dir;
        return (
          <AbsoluteFill key={i} style={{ opacity: Math.min(inK * 1.5, 1 - out * 0.9), filter: (1 - inK) + out > 0.01 ? `blur(${((1 - inK) + out) * 26}px)` : undefined, transform: `translateX(${tx}px) scale(${lerp(1.08, 1, inK) * lerp(1, 0.97, out)})` }}>
            <Cam t={t} k={s.cam} hand={s.hand}><s.C t={t} /></Cam>
          </AbsoluteFill>
        );
      })}
      <Rain t={t} op={rainOp} />
      {SC[cur].hud && <Hud t={t} i={cur} />}
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", background: `radial-gradient(60% 40% at ${20 + (cur * 37) % 60}% 20%, rgba(255,170,90,${0.35 * leak}), transparent)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.7) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.2, pointerEvents: "none" }}>
        <svg width="100%" height="100%"><filter id={`gr${gs}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={gs} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#gr${gs})`} /></svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 48, bottom: 64, fontFamily: SANS, fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,0.55)", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
