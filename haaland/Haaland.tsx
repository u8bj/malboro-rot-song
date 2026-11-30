// „haaland“ – MATCHNIGHT: a rainy night-match broadcast lyric video (9:16).
// Verses = TV sports graphics under floodlights (pitch tracking, player card, product cards, district map, press…),
// hook = a wet windshield night drive; the route on the navigation screen writes „bébé“.
// The cover (rainy night, umbrella) becomes the stadium LED wall at the end and the blurred city outside the windshield.
// 1080×1920 @ 60 fps, only the song as audio. No real logos: brand items are own look-alike designs without marks.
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
export const HAALAND_S = 34.2;
const W = 1080, H = 1920, CX = 540;

const SERIF = '"Instrument Serif", Georgia, serif';
const UNB = '"Unbounded", "Inter", sans-serif';
const MONO = '"JetBrains Mono", monospace';
const C = { bg: "#04060b", lime: "#c8ff2e", white: "#ffffff", dim: "rgba(255,255,255,0.22)", sky: "#6cabdd", red: "#d4002a", orange: "#ff6a13", camel: "#c4a27a", sand: "#ece4d4", yellow: "#fffc00" };
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, dur = 0.35) => (t >= t0 ? Math.exp(-(t - t0) * (3 / dur)) : 0);
const shake = (t: number, t0: number, amp = 18) => { const k = hit(t, t0, 0.4); return [Math.sin(t * 97) * amp * k, Math.cos(t * 83) * amp * k]; };
const energyAt = (t: number) => { const i = Math.floor(t * ENERGY.fps); return ENERGY.values[Math.max(0, Math.min(ENERGY.values.length - 1, i))] ?? 0; };
const kickPunch = (t: number) => KICKS.reduce((a, k) => a + (t >= k && t < k + 0.25 ? Math.exp(-(t - k) * 14) : 0), 0);

/* ───────── camera ───────── */
type CK = [number, number, number, number];
const camAt = (t: number, k: CK[]) => {
  if (t <= k[0][0]) return k[0];
  for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) { const a = k[i], b = k[i + 1]; const e = eio((t - a[0]) / (b[0] - a[0])); return [t, lerp(a[1], b[1], e), lerp(a[2], b[2], e), lerp(a[3], b[3], e)] as CK; }
  return k[k.length - 1];
};
const Cam: React.FC<{ t: number; k: CK[]; children: React.ReactNode }> = ({ t, k, children }) => {
  const [, s, x, y] = camAt(t, k); const p = 1 + kickPunch(t) * 0.018;
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${W / 2}px,${H / 2}px) scale(${s * p}) translate(${-x}px,${-y}px)` }}>{children}</div>;
};

/* ───────── broadcast lyric plate ─────────
   sport: UPPERCASE heavy italic, whole line waits dim, the word being sung flashes lime with a bar, sung words stay white.
   soft:  (hook) serif italic, words breathe in from blur, sung words glow. */
type Acc = { color?: string; serif?: boolean };
const Plate: React.FC<{ t: number; i: number; from?: number; to?: number; x?: number; y: number; w?: number; size?: number; mode?: "sport" | "soft"; ink?: string; dimInk?: string; hi?: string; acc?: Record<string, Acc>; align?: "left" | "center"; tag?: string }> =
  ({ t, i, from = 0, to, x = 70, y, w = 940, size, mode = "sport", ink = C.white, dimInk = C.dim, hi = C.lime, acc = {}, align = "left", tag }) => {
  const all = LY[i].words; const ws = all.slice(from, to);
  let ad0 = false; const longest = Math.max(...ws.filter((q) => { if (q.w.startsWith("(")) ad0 = true; const r = !ad0; if (q.w.endsWith(")")) ad0 = false; return r; }).map((q) => q.w.length));
  const base = size ?? (mode === "sport" ? 92 : 112);
  const sz = mode === "sport" ? Math.min(base, w / (longest * 0.7)) : base;
  const appear = eo(pr(t, ws[0].s - 0.35, ws[0].s - 0.05));
  let inAd = false;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: mode === "sport" ? SANS : SERIF }}>
      {tag && <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 18px", background: hi, color: "#000", fontFamily: MONO, fontSize: 24, fontWeight: 600, letterSpacing: "0.12em", marginBottom: 18, transform: `skewX(-10deg) translateX(${(1 - appear) * -60}px)`, opacity: appear }}>{tag}</div>}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", alignItems: "baseline", columnGap: sz * 0.26, rowGap: sz * 0.02 }}>
        {ws.map((q, j) => {
          const gi = from + j; const nx = gi + 1 < all.length ? all[gi + 1].s : q.e + 0.25;
          if (q.w.startsWith("(")) inAd = true; const ad = inAd; if (q.w.endsWith(")")) inAd = false;
          const a = acc[q.w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase()];
          const k = eo(pr(t, ws[0].s - 0.35 + j * 0.03, ws[0].s - 0.05 + j * 0.03));
          const sung = cl((t - (q.s - 0.1)) / 0.12); const active = t >= q.s - 0.1 && t < nx - 0.1;
          if (mode === "soft") {
            const kk = eo(pr(t, q.s - 0.25, q.s + 0.1));
            return <span key={j} style={{ display: "inline-block", fontStyle: "italic", fontSize: ad ? sz * 0.6 : sz, lineHeight: 1.04, color: a?.color && sung > 0.5 ? a.color : ink, opacity: lerp(0.18, 1, kk), filter: kk < 1 ? `blur(${(1 - kk) * 10}px)` : undefined,
              textShadow: sung > 0 ? `0 0 ${30 * sung}px rgba(255,255,255,${0.35 * sung})` : undefined, transform: `translateY(${(1 - kk) * 14}px)` }}>{q.w}</span>;
          }
          const col = ad ? (ink === "#000" ? (sung > 0 ? "rgba(0,0,0,0.75)" : "rgba(0,0,0,0.3)") : (sung > 0 ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.3)")) : active ? (a?.color ?? hi) : sung > 0 ? (a?.color && !a.serif ? a.color : ink) : dimInk;
          return (
            <span key={j} style={{ position: "relative", display: "inline-block", fontFamily: a?.serif ? SERIF : SANS, fontStyle: "italic", fontWeight: a?.serif ? 400 : 900, textTransform: a?.serif ? "none" : "uppercase",
              fontSize: ad ? sz * 0.62 : a?.serif ? sz * 1.2 : sz, lineHeight: 1.0, letterSpacing: a?.serif ? "0" : "-0.035em", color: col, opacity: k, transform: `translateX(${(1 - k) * -50}px) skewX(${a?.serif ? 0 : -6}deg) scale(${active ? 1 + 0.06 * hit(t, q.s - 0.1, 0.25) : 1})`, transformOrigin: "0 100%" }}>
              {q.w}
              {active && !ad && <span style={{ position: "absolute", left: 0, right: 0, bottom: -sz * 0.08, height: sz * 0.07, background: a?.color ?? hi, transformOrigin: "0 50%", transform: `scaleX(${eo(pr(t, q.s - 0.1, q.s + 0.12))})` }} />}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ───────── atmosphere: rain, floodlights, HUD ───────── */
const Rain: React.FC<{ t: number; n?: number; op?: number; slant?: number }> = ({ t, n = 140, op = 0.35, slant = 0.18 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const r1 = random(`r${i}`), r2 = random(`q${i}`), r3 = random(`z${i}`);
      const sp = 1.4 + r2 * 1.2; const len = 30 + r3 * 70; const ph = (t * sp + r1) % 1;
      const y = ph * (H + 300) - 150; const x = r3 * (W + 400) - 200 + y * slant;
      return <line key={i} x1={x} y1={y} x2={x + len * slant} y2={y + len} stroke="#cfe3ff" strokeWidth={1 + r1 * 1.6} opacity={op * (0.3 + r2 * 0.7)} strokeLinecap="round" />;
    })}
  </svg>
);
const Flood: React.FC<{ t: number; k?: number }> = ({ t, k = 1 }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: k }}>
    <div style={{ position: "absolute", left: -300, top: -350, width: 900, height: 900, background: "radial-gradient(closest-side, rgba(220,235,255,0.35), transparent)" }} />
    <div style={{ position: "absolute", right: -300, top: -350, width: 900, height: 900, background: "radial-gradient(closest-side, rgba(220,235,255,0.30), transparent)" }} />
    <div style={{ position: "absolute", left: -200, top: 120, width: 1500, height: 6, background: "linear-gradient(90deg, transparent, rgba(200,225,255,0.35), transparent)", transform: `rotate(${12 + Math.sin(t * 0.7) * 2}deg)`, filter: "blur(2px)" }} />
  </AbsoluteFill>
);
const Hud: React.FC<{ t: number; i: number; ink?: string }> = ({ t, i, ink = "#fff" }) => (
  <div style={{ position: "absolute", left: 60, top: 70, right: 60, display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontSize: 26, fontWeight: 600, color: ink, letterSpacing: "0.08em" }}>
    <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
      <div style={{ width: 16, height: 16, borderRadius: 8, background: "#ff2d2d", opacity: Math.floor(t * 2) % 2 ? 0.4 : 1 }} />LIVE
      <span style={{ padding: "4px 12px", background: "rgba(255,255,255,0.12)" }}>{String(Math.floor(t / 60) + 89).padStart(2, "0")}:{String(Math.floor(t % 60)).padStart(2, "0")}</span>
    </div>
    <div style={{ opacity: 0.7 }}>{String(i + 1).padStart(2, "0")} / {LY.length}</div>
  </div>
);

/* ───────── smoke / fire particles ───────── */
const Puffs: React.FC<{ t: number; x: number; y: number; w: number; h: number; n?: number; amt?: number; seed: string; spread?: number; color?: string; grow?: number; speed?: number }> = ({ t, x, y, w, h, n = 30, amt = 1, seed, spread = 100, color = "255,255,255", grow = 150, speed = 1 }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, pointerEvents: "none", filter: `url(#hwarp) blur(4px)` }}>
    {Array.from({ length: n }, (_, i) => {
      const r1 = random(`${seed}a${i}`), r2 = random(`${seed}b${i}`), r3 = random(`${seed}c${i}`);
      const life = (2.4 + r1 * 1.4) / speed; const ph = ((t + r2 * life * 3) / life) % 1;
      const px = w / 2 + (r3 - 0.5) * spread + Math.sin(ph * 4 + r1 * 9) * 50 * ph;
      const py = h - ph * h * 0.95; const rad = 24 + ph * grow * (0.6 + r1 * 0.6);
      const op = Math.min(0.6, Math.sin(Math.PI * Math.min(1, ph * 1.4)) * (0.18 + r2 * 0.16) * amt);
      return <div key={i} style={{ position: "absolute", left: px - rad, top: py - rad, width: rad * 2, height: rad * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(${color},${op}) 0%, rgba(${color},${op * 0.4}) 42%, transparent 70%)` }} />;
    })}
  </div>
);

/* ═════════════ scenes ═════════════ */

// 1 · Immer hinter mir Virgil van Dijk → tracking graphic on the pitch: #9 (me) runs, #4 always right behind → then the jersey back „VAN DIJK 4“
const Jersey: React.FC<{ t: number; name: string; num: string; c1: string; c2: string; ink?: string; size?: number }> = ({ t, name, num, c1, c2, ink = "#fff", size = 760 }) => (
  <div style={{ perspective: 1600, width: size, height: size * 1.1 }}>
    <svg width={size} height={size * 1.1} viewBox="-40 0 600 660" style={{ transform: `rotateY(${Math.sin(t * 1.1) * 16}deg) rotateX(${Math.sin(t * 0.8) * 4}deg)`, overflow: "visible" }}>
      <defs>
        <linearGradient id={`jg${num}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={c1} /><stop offset="1" stopColor={c2} /></linearGradient>
        <linearGradient id={`js${num}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.35} /><stop offset="0.35" stopColor="#fff" stopOpacity={0.10} /><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.4} /></linearGradient>
        <pattern id={`jp${num}`} width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="none" /><circle cx="7" cy="7" r="1.4" fill="#000" opacity={0.12} /></pattern>
      </defs>
      <path d="M150 40 Q260 72 370 40 L470 80 L545 235 L455 275 L432 215 L432 625 Q260 648 88 625 L88 215 L65 275 L-25 235 L50 80 Z" fill={`url(#jg${num})`} />
      <path d="M150 40 Q260 72 370 40 L470 80 L545 235 L455 275 L432 215 L432 625 Q260 648 88 625 L88 215 L65 275 L-25 235 L50 80 Z" fill={`url(#jp${num})`} />
      <path d="M150 40 Q260 72 370 40 L470 80 L545 235 L455 275 L432 215 L432 625 Q260 648 88 625 L88 215 L65 275 L-25 235 L50 80 Z" fill={`url(#js${num})`} />
      <path d="M150 40 Q260 72 370 40" stroke={ink} strokeWidth={10} fill="none" opacity={0.85} />
      <path d="M-25 235 L65 275 M545 235 L455 275" stroke={ink} strokeWidth={8} opacity={0.6} />
      <path d="M180 300 Q200 420 170 600 M350 280 Q330 430 360 610" stroke="#000" strokeOpacity={0.12} strokeWidth={14} fill="none" />
      <text x={260} y={185} textAnchor="middle" fontFamily={UNB} fontWeight={900} fontSize={name.length > 7 ? 44 : 54} fill={ink} letterSpacing="2">{name}</text>
      <text x={260} y={480} textAnchor="middle" fontFamily={UNB} fontWeight={900} fontSize={280} fill={ink}>{num}</text>
    </svg>
  </div>
);
const S0: React.FC<{ t: number }> = ({ t }) => {
  const run = pr(t, 0.2, 2.2); const jer = eo(pr(t, WS(0, 3) - 0.15, WS(0, 3) + 0.4));
  const meY = lerp(1500, 600, eio(run)), meX = 540 + Math.sin(run * 5) * 120;
  const vdY = meY + 190, vdX = 540 + Math.sin(run * 5 - 0.6) * 120;
  return (<>
    <div style={{ position: "absolute", inset: 0, perspective: 1400, opacity: 1 - jer * 0.75 }}>
      <div style={{ position: "absolute", left: -200, top: 0, width: 1480, height: 2000, transform: "rotateX(48deg) translateY(-120px)", transformOrigin: "50% 60%", background: "repeating-linear-gradient(180deg,#0b2a18 0 140px,#0d321c 140px 280px)" }}>
        <svg width={1480} height={2000} style={{ position: "absolute", inset: 0 }}>
          <g stroke={C.lime} strokeOpacity={0.55} strokeWidth={5} fill="none"><rect x={140} y={60} width={1200} height={1880} /><line x1={140} y1={1000} x2={1340} y2={1000} /><circle cx={740} cy={1000} r={170} /><rect x={440} y={60} width={600} height={300} /><rect x={440} y={1640} width={600} height={300} /></g>
          <path d={`M${vdX + 200} ${vdY + 300} L${meX + 200} ${meY + 300}`} stroke={C.lime} strokeWidth={4} strokeDasharray="14 12" />
          {[[meX, meY, "9", C.sky], [vdX, vdY, "4", C.red]].map(([x, y, n, c], i) => <g key={i} transform={`translate(${Number(x) + 200},${Number(y) + 300})`}>
            <circle r={58} fill="none" stroke={String(c)} strokeWidth={5} opacity={0.5 + 0.5 * Math.sin(t * 6 + i)} />
            <circle r={40} fill={String(c)} /><text y={16} textAnchor="middle" fontFamily={UNB} fontWeight={900} fontSize={44} fill="#fff">{n}</text></g>)}
        </svg>
      </div>
      <div style={{ position: "absolute", left: 80, top: 1240, fontFamily: MONO, fontSize: 26, fontWeight: 600, color: C.lime, letterSpacing: "0.1em" }}>TRACKING · ABSTAND {Math.round(lerp(4.2, 1.1, run) * 10) / 10} M</div>
    </div>
    <div style={{ position: "absolute", left: CX - 380, top: 640, opacity: jer, transform: `translateY(${(1 - jer) * 200}px) scale(${lerp(0.85, 1, jer)})` }}>
      <div style={{ position: "absolute", left: 80, top: 120, width: 600, height: 600, background: "radial-gradient(closest-side, rgba(212,0,42,0.45), transparent)", filter: "blur(20px)" }} />
      <Jersey t={t} name="VAN DIJK" num="4" c1="#e0103a" c2="#7a0418" />
    </div>
    <Plate t={t} i={0} y={250} tag="BEHIND YOU · DEFENDER" acc={{ virgil: { color: C.lime }, van: { color: C.lime }, dijk: { color: C.lime } }} />
  </>);
};
const C0: CK[] = [[0, 1.12, CX, 900], [1.4, 1.04, CX, 960], [2.9, 1.0, CX, 980]];

// 2 · Ich bin wie Erling und bist du sauer → player card ratings explode on „Erling“, then a lemon cuts in on „sauer“
const S1: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, LS(1) - 0.1, 0.6); const er = eo(pr(t, WS(1, 3) - 0.1, WS(1, 3) + 0.5)); const sour = eo(pr(t, WS(1, 7) - 0.1, WS(1, 7) + 0.25));
  const ovr = Math.round(lerp(84, 99, er)); const stats: [string, number][] = [["PAC", 89], ["SHO", 96], ["PAS", 72], ["DRI", 84], ["DEF", 45], ["PHY", 92]];
  return (<>
    <div style={{ position: "absolute", left: CX - 330, top: 640, width: 660, height: 920, transform: `translateY(${(1 - cl(k)) * 500}px) rotateY(${(1 - cl(k)) * 70 + Math.sin(t * 1.4) * 6}deg)`, opacity: cl(k * 2),
      clipPath: "polygon(50% 0, 100% 8%, 100% 82%, 50% 100%, 0 82%, 0 8%)", background: `linear-gradient(160deg, ${sour > 0.5 ? "#e8ff3a" : "#a9d6f5"} 0%, ${sour > 0.5 ? "#8fbf00" : C.sky} 45%, ${sour > 0.5 ? "#2f4a00" : "#0b2a4a"} 100%)`, fontFamily: UNB, color: sour > 0.5 ? "#132000" : "#fff" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(115deg, transparent ${30 + ((t * 40) % 120) - 30}%, rgba(255,255,255,0.35) ${40 + ((t * 40) % 120) - 30}%, transparent ${50 + ((t * 40) % 120) - 30}%)` }} />
      <div style={{ position: "absolute", left: 70, top: 110, fontSize: 150, fontWeight: 900, lineHeight: 1 }}>{ovr}</div>
      <div style={{ position: "absolute", left: 80, top: 270, fontSize: 52, fontWeight: 700 }}>ST</div>
      <div style={{ position: "absolute", right: 70, top: 130, fontSize: 230, fontWeight: 900, lineHeight: 1, opacity: 0.25 }}>9</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 430, textAlign: "center", fontSize: 76, fontWeight: 900, letterSpacing: "0.02em" }}>ERLING</div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 540, display: "grid", gridTemplateColumns: "1fr 1fr", rowGap: 14, columnGap: 40, fontSize: 34, fontWeight: 700 }}>
        {stats.map(([a, v], i) => <div key={i} style={{ display: "flex", gap: 18 }}><span style={{ fontWeight: 900, width: 70 }}>{Math.round(lerp(v - 10, Math.min(99, v + 6), er))}</span><span style={{ opacity: 0.75 }}>{a}</span></div>)}
      </div>
    </div>
    {sour > 0 && <svg width={360} height={360} viewBox="-50 -50 100 100" style={{ position: "absolute", left: 640, top: 1380, transform: `rotate(${lerp(-90, 10, sour)}deg) scale(${sour})` }}>
      <circle r={46} fill="#ffe14d" /><circle r={40} fill="#fff6b0" />
      {Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <path key={i} d={`M0 0 L${Math.cos(a) * 36} ${Math.sin(a) * 36} A36 36 0 0 1 ${Math.cos(a + 0.55) * 36} ${Math.sin(a + 0.55) * 36}Z`} fill="#ffe873" stroke="#fff6b0" strokeWidth={2} />; })}
      <circle r={4} fill="#fff" />
    </svg>}
    <AbsoluteFill style={{ background: `rgba(220,255,40,${0.25 * hit(t, WS(1, 7) - 0.05, 0.3)})` }} />
    <Plate t={t} i={1} y={250} tag="PLAYER CARD · ST" acc={{ erling: { color: C.sky }, sauer: { color: "#e8ff3a" } }} />
  </>);
};
const C1: CK[] = [[2.8, 1.12, CX, 1050], [3.6, 1.0, CX, 980], [4.9, 1.06, CX, 1020]];

// 3 · So wie mein Churchill kauf' ich dir Burberry → a smouldering cigar, then a camel check scarf sweeps across the frame
const CHECK = "repeating-linear-gradient(90deg, transparent 0 70px, rgba(20,20,20,0.92) 70px 96px, transparent 96px 150px, rgba(250,246,238,0.9) 150px 157px, transparent 157px 214px, rgba(170,30,38,0.9) 214px 219px, transparent 219px 280px), repeating-linear-gradient(0deg, transparent 0 70px, rgba(20,20,20,0.75) 70px 96px, transparent 96px 150px, rgba(250,246,238,0.75) 150px 157px, transparent 157px 214px, rgba(170,30,38,0.75) 214px 219px, transparent 219px 280px), #c4a27a";
const S2: React.FC<{ t: number }> = ({ t }) => {
  const cig = spring(t, LS(2) - 0.1, 0.6); const sc = eio(pr(t, WS(2, 7) - 0.2, WS(2, 7) + 0.5)); const ember = 0.6 + 0.4 * Math.sin(t * 7) * Math.sin(t * 3.3);
  return (<>
    <div style={{ position: "absolute", left: 140, top: 1060, transform: `translateX(${(1 - cl(cig)) * -800}px) rotate(-8deg)`, opacity: 1 - sc * 0.4 }}>
      <svg width={760} height={120} viewBox="0 0 760 120">
        <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5a34" /><stop offset="0.45" stopColor="#6b4022" /><stop offset="1" stopColor="#3a210f" /></linearGradient>
          <radialGradient id="em"><stop offset="0" stopColor="#fff2a8" /><stop offset="0.4" stopColor="#ff7a1a" /><stop offset="1" stopColor="#a01800" stopOpacity={0} /></radialGradient></defs>
        <rect x={10} y={22} width={700} height={76} rx={38} fill="url(#cg)" />
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${60 + i * 55} 26 q 10 34 0 68`} stroke="#000" strokeOpacity={0.15} strokeWidth={3} fill="none" />)}
        <rect x={150} y={20} width={110} height={80} fill="#b8923a" /><rect x={150} y={20} width={110} height={80} fill="none" stroke="#e8cf7a" strokeWidth={3} />
        <text x={205} y={67} textAnchor="middle" fontFamily={UNB} fontWeight={700} fontSize={17} fill="#3a2a0a">CHURCHILL</text>
        <rect x={690} y={24} width={22} height={72} rx={8} fill="#3b3b3b" /><circle cx={712} cy={60} r={44} fill="url(#em)" opacity={ember} />
      </svg>
      <Puffs t={t} x={712} y={60} w={420} h={900} seed="cig" n={26} amt={1.1} spread={40} />
    </div>
    {/* the check scarf sweeps diagonally across, with fringe */}
    <div style={{ position: "absolute", left: -400, top: 560, width: 1900, height: 560, transform: `rotate(-14deg) translateX(${lerp(-2200, 0, sc)}px)`, background: CHECK, boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.12), transparent 30%, rgba(0,0,0,0.25))" }} />
      <div style={{ position: "absolute", right: -40, top: 0, bottom: 0, width: 40, background: "repeating-linear-gradient(180deg, #c4a27a 0 6px, transparent 6px 12px)" }} />
    </div>
    <Plate t={t} i={2} y={250} tag="GIFT · LONDON" acc={{ churchill: { serif: true, color: "#e8cf7a" }, burberry: { serif: true, color: C.camel } }} />
  </>);
};
const C2: CK[] = [[4.9, 1.1, CX, 1000], [6.2, 1.05, CX, 960], [7.1, 1.0, CX, 960]];

// 4 · Und Birkin sandweiß → a sand-white structured bag turns on a plinth under a spotlight, colour chip
const S3: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, LS(3) - 0.1, 0.7); const turn = Math.sin(t * 1.2); const chip = eo(pr(t, WS(3, 2) - 0.1, WS(3, 2) + 0.3));
  return (<>
    <div style={{ position: "absolute", left: CX - 450, top: 520, width: 900, height: 1200, background: "radial-gradient(50% 45% at 50% 40%, rgba(255,245,225,0.22), transparent)", opacity: cl(k) }} />
    <div style={{ position: "absolute", left: CX - 330, top: 760, transform: `translateY(${(1 - cl(k)) * 300}px) scaleX(${0.85 + 0.15 * Math.abs(Math.cos(t * 0.6))})`, opacity: cl(k * 2) }}>
      <svg width={660} height={600} viewBox="0 0 400 364">
        <defs>
          <linearGradient id="bg1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#cfc5b2" /><stop offset={0.45 + turn * 0.2} stopColor="#f6f0e4" /><stop offset="1" stopColor="#b9ae9a" /></linearGradient>
          <linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#efe8da" /><stop offset="1" stopColor="#d6ccb8" /></linearGradient>
        </defs>
        <path d="M120 128 C118 40, 282 40, 280 128" stroke="#d9cfbb" strokeWidth={16} fill="none" />
        <path d="M150 128 C150 62, 250 62, 250 128" stroke="#e8e0d0" strokeWidth={12} fill="none" />
        <path d="M44 124 L356 124 L378 336 Q380 348 368 348 L32 348 Q20 348 22 336 Z" fill="url(#bg1)" />
        <path d="M44 124 L356 124 L340 206 Q338 214 330 214 L70 214 Q62 214 60 206 Z" fill="url(#bg2)" />
        <path d="M50 132 L350 132 M66 206 L334 206" stroke="#bfb39c" strokeWidth={1.6} strokeDasharray="5 4" />
        <rect x={40} y={184} width={320} height={24} rx={4} fill="#e6dccb" stroke="#c9bda7" />
        <rect x={180} y={192} width={40} height={34} rx={5} fill="#d8b75e" /><circle cx={200} cy={212} r={5} fill="#8a6a1c" />
        <path d="M208 226 l10 40 h-20z" fill="#e6dccb" stroke="#c9bda7" />
      </svg>
      <div style={{ width: 560, height: 40, margin: "0 auto", borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: "blur(14px)" }} />
    </div>
    <div style={{ position: "absolute", left: 120, top: 1440, display: "flex", gap: 22, alignItems: "center", opacity: chip, transform: `translateX(${(1 - chip) * -80}px)` }}>
      <div style={{ width: 110, height: 110, background: C.sand, boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }} />
      <div style={{ fontFamily: MONO, color: "#fff", fontSize: 26, fontWeight: 600, letterSpacing: "0.08em" }}><div>SANDWEISS</div><div style={{ opacity: 0.6 }}>#ECE4D4 · TOGO-LEDER</div></div>
    </div>
    <Plate t={t} i={3} y={250} size={130} tag="DROP · HANDTASCHE" acc={{ birkin: { serif: true, color: C.sand }, sandweiß: { color: C.sand } }} />
  </>);
};
const C3: CK[] = [[6.9, 1.15, CX, 1000], [8.9, 1.02, CX, 960]];

// 5 · Canim, ich hör' im Stadtteil nur krachende Kassen von Semtex → night district map, every bang sends a shock-wave + till counter
const BLOCKS = Array.from({ length: 70 }, (_, i) => ({ x: (i % 7) * 150 + random(`bx${i}`) * 30, y: Math.floor(i / 7) * 190 + random(`by${i}`) * 30, w: 100 + random(`bw${i}`) * 30, h: 130 + random(`bh${i}`) * 40 }));
const S4: React.FC<{ t: number }> = ({ t }) => {
  const booms = [WS(4, 6), WS(4, 7), WS(4, 9)]; const pts = [[300, 900], [760, 1240], [540, 1050]];
  const n = booms.filter((b) => t >= b).length; const [dx, dy] = shake(t, booms[n - 1] ?? -9, n === 3 ? 34 : 18);
  const cash = Math.round(lerp(0, [0, 12400, 48900, 250000][n], eo(pr(t, booms[Math.max(0, n - 1)], booms[Math.max(0, n - 1)] + 0.4))) + [0, 0, 12400, 48900][n]);
  return (<div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px,${dy}px)` }}>
    <div style={{ position: "absolute", left: 20, top: 560, width: 1040, height: 1260, overflow: "hidden", background: "#070a12" }}>
      {BLOCKS.map((b, i) => { const lit = booms.reduce((a, bt, j) => a + hit(t, bt, 0.6) * Math.max(0, 1 - Math.hypot(b.x + 50 - pts[j][0] + 20, b.y + 60 - pts[j][1] + 560) / 600), 0);
        return <div key={i} style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, background: mixOrange(lit), border: "1px solid rgba(120,150,200,0.18)" }} />; })}
      {booms.map((b, j) => { const k = pr(t, b, b + 0.9); if (k <= 0 || k >= 1) return null; return <div key={j} style={{ position: "absolute", left: pts[j][0] - 20 - 700 * k, top: pts[j][1] - 560 - 700 * k, width: 1400 * k, height: 1400 * k, borderRadius: "50%", border: `${10 * (1 - k)}px solid ${C.orange}`, opacity: 1 - k, boxShadow: `0 0 80px ${C.orange}` }} />; })}
    </div>
    <div style={{ position: "absolute", left: 60, top: 1640, padding: "18px 28px", background: C.lime, color: "#000", fontFamily: MONO, fontSize: 44, fontWeight: 600, transform: `skewX(-10deg) scale(${1 + 0.1 * hit(t, booms[n - 1] ?? -9, 0.25)})` }}>KASSE € {cash.toLocaleString("de-DE")}</div>
    <AbsoluteFill style={{ background: "#fff", opacity: 0.6 * hit(t, booms[2], 0.25) }} />
    <Plate t={t} i={4} y={250} tag="STADTTEIL · LIVE-AUDIO" acc={{ canim: { serif: true, color: C.lime }, semtex: { color: C.orange } }} />
  </div>);
};
function mixOrange(k: number) { const a = Math.min(1, k); return `rgba(${Math.round(20 + 235 * a)},${Math.round(26 + 80 * a)},${Math.round(40 - 20 * a)},${0.55 + 0.45 * a})`; }
const C4: CK[] = [[8.8, 1.1, CX, 800], [10.6, 1.0, CX, 960], [12.6, 1.04, CX, 980]];

// 6 · Immer nur „Akha“ und „Renn weg“ (Und Kunden mit Sprachanruf-Snapchat) → a ghost-yellow voice-call card, waveform from the real track energy, speed lines on „Renn weg“
const S5: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, LS(5) - 0.15, 0.55); const run = pr(t, WS(5, 4) - 0.1, WS(5, 4) + 0.9); const call = eo(pr(t, WS(5, 6) - 0.1, WS(5, 6) + 0.3));
  return (<>
    {run > 0 && run < 1 && Array.from({ length: 26 }, (_, i) => { const y = random(`sl${i}`) * H; const l = 300 + random(`sll${i}`) * 500; const x = W - ((run * 2.4 + random(`slx${i}`)) % 1) * (W + l * 2); return <div key={i} style={{ position: "absolute", left: x, top: y, width: l, height: 4, background: "linear-gradient(90deg, transparent, rgba(255,252,0,0.8))" }} />; })}
    <div style={{ position: "absolute", left: 70, top: 200, width: 940, height: 1500, borderRadius: 60, background: C.yellow, transform: `translateY(${(1 - cl(k)) * 900}px) rotate(${(1 - cl(k)) * 8}deg)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 60, top: 60, display: "flex", alignItems: "center", gap: 24, fontFamily: SANS }}>
        <div style={{ width: 110, height: 110, borderRadius: 55, background: "#000", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={64} height={64} viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM9 19a3 3 0 0 0 6 0" fill="none" stroke={C.yellow} strokeWidth={2} /></svg></div>
        <div><div style={{ fontSize: 44, fontWeight: 900 }}>Sprachanruf</div><div style={{ fontSize: 30, fontWeight: 600, opacity: 0.6 }}>{call > 0.5 ? "3 Kunden warten" : "verbunden · 00:" + String(Math.floor((t - LS(5)) * 3) % 60).padStart(2, "0")}</div></div>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 300, height: 260, display: "flex", alignItems: "center", gap: 8 }}>
        {Array.from({ length: 36 }, (_, i) => { const e = energyAt(t - i * 0.02); const h = 20 + e * 400 * (0.5 + random(`wv${i}`) * 0.8) * (0.6 + 0.4 * Math.sin(t * 20 + i)); return <div key={i} style={{ flex: 1, height: Math.max(14, Math.min(250, h)), borderRadius: 10, background: "#000" }} />; })}
      </div>
      <Plate t={t} i={5} x={60} y={640} w={820} ink="#000" dimInk="rgba(0,0,0,0.2)" hi="#000" acc={{ "akha": { serif: true }, "renn": { color: "#000" } }} />
      {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 60 + i * 290, bottom: 70, width: 260, height: 120, borderRadius: 30, background: "rgba(0,0,0,0.9)", color: C.yellow, fontFamily: SANS, fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
        opacity: eo(pr(t, WS(5, 6) + i * 0.15, WS(5, 6) + 0.2 + i * 0.15)), transform: `translateY(${(1 - eo(pr(t, WS(5, 6) + i * 0.15, WS(5, 6) + 0.2 + i * 0.15))) * 60}px)` }}>
        <svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v3" stroke={C.yellow} strokeWidth={2} fill="none" strokeLinecap="round" /></svg>Kunde {i + 1}</div>)}
    </div>
  </>);
};
const C5: CK[] = [[12.5, 1.15, CX, 700], [13.9, 1.05, CX, 900], [15.2, 1.0, CX, 960], [16.8, 1.04, CX, 1000]];

// 7 · Zu viele Plakkas gepresst, zu viele ihr Lächeln verloren → hydraulic press slams the plates flat, then a smile-line flattens to a straight line
const S6: React.FC<{ t: number }> = ({ t }) => {
  const p1 = WS(6, 3), sm = WS(6, 8);
  const press = t < p1 - 0.25 ? eo(pr(t, LS(6) - 0.1, p1 - 0.25)) * 0.35 : t < p1 ? lerp(0.35, 1, eo(pr(t, p1 - 0.25, p1))) : 1 - eo(pr(t, p1 + 0.35, p1 + 0.9)) * 0.75;
  const [dx, dy] = shake(t, p1, 22); const cnt = 120 + Math.floor(pr(t, LS(6), p1 + 1.2) * 880);
  const flat = eo(pr(t, sm - 0.1, sm + 0.5)); const face = eo(pr(t, WS(6, 4) - 0.1, WS(6, 4) + 0.3));
  const slabH = lerp(120, 40, eo(pr(t, p1 - 0.05, p1 + 0.08)));
  return (<div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px,${dy}px)` }}>
    <div style={{ opacity: 1 - face * 0.85 }}>
      <div style={{ position: "absolute", left: CX - 40, top: 0, width: 80, height: 560 + press * 360, background: "linear-gradient(90deg,#4a4f58,#c9ced6,#5a606a)" }} />
      <div style={{ position: "absolute", left: CX - 300, top: 560 + press * 360, width: 600, height: 120, background: "linear-gradient(180deg,#8a9099,#3b4049)", borderBottom: `8px solid ${C.orange}` }} />
      <div style={{ position: "absolute", left: CX - 280, top: 1160 - slabH, width: 560, height: slabH, background: "linear-gradient(180deg,#6e6a5e,#3a372f)", borderRadius: 6 }} />
      <div style={{ position: "absolute", left: CX - 360, top: 1160, width: 720, height: 70, background: "#2a2d33" }} />
      {Array.from({ length: 18 }, (_, i) => { const k = pr(t, p1, p1 + 0.6); if (k <= 0 || k >= 1) return null; const a = (random(`sp${i}`) - 0.5) * 2.4 - Math.PI / 2; const d = k * (200 + random(`sd${i}`) * 300); return <div key={i} style={{ position: "absolute", left: CX + Math.cos(a) * d * 1.6, top: 1120 + Math.sin(a) * d * 0.4, width: 10, height: 10, background: C.orange, opacity: 1 - k }} />; })}
      <div style={{ position: "absolute", left: 80, top: 1300, fontFamily: MONO, fontSize: 30, color: C.lime, fontWeight: 600, letterSpacing: "0.1em" }}>PRESSE · {cnt} STK</div>
    </div>
    <svg width={700} height={700} viewBox="-100 -100 200 200" style={{ position: "absolute", left: CX - 350, top: 700, opacity: face }}>
      <circle cx={-32} cy={-22} r={9} fill="#fff" /><circle cx={32} cy={-22} r={9} fill="#fff" />
      <path d={`M-48 22 Q0 ${lerp(70, 28, flat)} 48 22`} stroke={mixHex("#c8ff2e", "#ffffff", flat)} strokeWidth={9} fill="none" strokeLinecap="round" />
      <circle r={88} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={3} />
    </svg>
    <Plate t={t} i={6} y={250} tag="ZU VIELE" acc={{ plakkas: { color: C.orange }, lächeln: { serif: true, color: "#fff" }, verloren: { color: "#9aa3b2" } }} />
  </div>);
};
function mixHex(a: string, b: string, k: number) { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const ch = (s: number) => [(s >> 16) & 255, (s >> 8) & 255, s & 255]; const x = ch(A), y = ch(B); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * cl(k))).join(",")})`; }
const C6: CK[] = [[16.6, 1.12, CX, 1000], [17.7, 1.0, CX, 960], [19.0, 1.05, CX, 1000], [20.5, 1.08, CX, 1020]];

// 8 · Was bringt der RS Performance, wenn du in Hölle brennst → performance wagon (own design, honeycomb grille, no badge), rev needle to red, then hellfire rises
const S7: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, LS(7) - 0.15, 0.6); const rev = eo(pr(t, WS(7, 3) - 0.1, WS(7, 4) + 0.4)); const fire = eo(pr(t, WS(7, 8) - 0.15, WS(7, 9) + 0.5));
  const wheel = t * 900;
  return (<>
    {Array.from({ length: 20 }, (_, i) => { const y = 1180 + random(`ry${i}`) * 300; const x = W - ((t * 2.2 + random(`rx${i}`)) % 1) * (W + 600); return <div key={i} style={{ position: "absolute", left: x, top: y, width: 300, height: 3, background: "rgba(255,255,255,0.25)" }} />; })}
    <div style={{ position: "absolute", left: 40, top: 900, transform: `translateX(${(1 - cl(k)) * 1200}px) translateY(${Math.sin(t * 30) * 2}px)` }}>
      <svg width={1000} height={380} viewBox="0 0 1000 380">
        <defs><linearGradient id="car" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5d636d" /><stop offset="0.5" stopColor="#262a31" /><stop offset="1" stopColor="#0c0e12" /></linearGradient>
          <pattern id="hc" width="16" height="14" patternUnits="userSpaceOnUse"><path d="M4 0h8l4 7-4 7H4L0 7z" fill="none" stroke="#555" strokeWidth={1.5} /></pattern></defs>
        <path d="M40 270 L40 210 Q40 186 70 180 L250 160 L340 92 Q360 80 390 80 L760 80 Q800 80 830 100 L930 170 Q960 180 962 210 L962 270 Z" fill="url(#car)" />
        <path d="M360 100 L470 100 L470 160 L280 160 Z M490 100 L640 100 L640 160 L490 160 Z M660 100 L760 100 Q790 100 810 118 L860 160 L660 160 Z" fill="#0b1220" stroke="#8a919c" strokeWidth={2} />
        <rect x={40} y={200} width={70} height={56} fill="url(#hc)" />
        <path d="M60 200 L120 196" stroke="#fff" strokeWidth={5} opacity={0.9} /><path d="M920 190 L962 196" stroke={C.red} strokeWidth={8} />
        <path d="M40 250 L962 250" stroke={C.red} strokeWidth={3} opacity={0.6} />
        {[230, 790].map((x) => <g key={x} transform={`translate(${x},275)`}><circle r={82} fill="#0a0a0a" /><circle r={60} fill="#2b2f36" stroke="#9aa1ab" strokeWidth={3} />
          <g transform={`rotate(${wheel})`}>{Array.from({ length: 5 }, (_, i) => <rect key={i} x={-5} y={-56} width={10} height={50} fill="#c9ced6" transform={`rotate(${i * 72})`} />)}</g><circle r={12} fill="#c9ced6" /></g>)}
      </svg>
      {rev > 0.85 && <div style={{ position: "absolute", left: 960, top: 230, width: 120, height: 40, borderRadius: 20, background: "radial-gradient(closest-side, #fff2a8, #ff6a13, transparent)", opacity: 0.6 + 0.4 * Math.sin(t * 50) }} />}
    </div>
    <svg width={520} height={300} viewBox="-130 -120 260 140" style={{ position: "absolute", left: CX - 260, top: 1360 }}>
      <path d="M-110 0 A110 110 0 0 1 110 0" stroke="#2b2f36" strokeWidth={16} fill="none" />
      <path d="M60 -92 A110 110 0 0 1 110 0" stroke={C.red} strokeWidth={16} fill="none" />
      {Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i / 8) * Math.PI; return <line key={i} x1={Math.cos(a) * 92} y1={Math.sin(a) * 92} x2={Math.cos(a) * 80} y2={Math.sin(a) * 80} stroke="#fff" strokeWidth={3} />; })}
      <line x1={0} y1={0} x2={Math.cos(Math.PI + rev * Math.PI * 0.97 + Math.sin(t * 40) * 0.02 * rev) * 96} y2={Math.sin(Math.PI + rev * Math.PI * 0.97) * 96} stroke={C.orange} strokeWidth={6} strokeLinecap="round" />
      <text y={-30} textAnchor="middle" fontFamily={MONO} fontWeight={600} fontSize={22} fill="#fff">{Math.round(rev * 8000)} U/MIN</text>
    </svg>
    <div style={{ opacity: fire }}>
      <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(255,70,0,${0.75 * fire}), rgba(120,0,0,${0.35 * fire}) 45%, transparent 75%)`, mixBlendMode: "screen" }} />
      <div style={{ mixBlendMode: "screen" }}>{[150, 400, 650, 900].map((x, i) => <Puffs key={i} t={t * 1.6} x={x} y={H + 60} w={520} h={1300 * fire + 200} n={22} amt={2.4} seed={`f${i}`} spread={260} color={i % 2 ? "255,120,20" : "255,190,60"} grow={220} speed={1.8} />)}</div>
    </div>
    <Plate t={t} i={7} y={250} tag="PERFORMANCE · 0–100" acc={{ rs: { color: C.red }, hölle: { color: C.orange }, brennst: { color: C.orange } }} />
  </>);
};
const C7: CK[] = [[20.3, 1.1, CX, 1100], [21.8, 1.0, CX, 1000], [23.5, 1.04, CX, 960]];

/* ───── hook: night drive ───── */
const DROPS = Array.from({ length: 110 }, (_, i) => ({ x: random(`dx${i}`) * W, y: random(`dy${i}`) * H, r: 6 + Math.pow(random(`dr${i}`), 2) * 26, v: random(`dv${i}`) }));
const Windshield: React.FC<{ t: number; wipes: number[]; drift?: number }> = ({ t, wipes, drift = 0 }) => {
  const last = wipes.filter((w) => t >= w + 0.35).pop() ?? -99; const active = wipes.find((w) => t >= w && t < w + 0.7);
  const ang = active !== undefined ? (t - active < 0.35 ? lerp(-8, 112, eio((t - active) / 0.35)) : lerp(112, -8, eio((t - active - 0.35) / 0.35))) : -8;
  return (<>
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile("haaland_cover_blur.jpg")} style={{ position: "absolute", left: CX - 1100 + Math.sin(t * 0.3) * 40 - drift, top: 960 - 1100, width: 2200, height: 2200, opacity: 0.95, filter: "saturate(1.2) brightness(0.9)" }} />
      {Array.from({ length: 16 }, (_, i) => { const x = (random(`bk${i}`) * W * 1.4 - drift * (0.5 + random(`bz${i}`)) * 3) % (W * 1.4); const s = 60 + random(`bs${i}`) * 140; return <div key={i} style={{ position: "absolute", left: x - 100, top: 300 + random(`by${i}`) * 1400, width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle, rgba(${random(`bc${i}`) < 0.5 ? "255,190,120" : "160,200,255"},0.5), transparent 70%)` }} />; })}
      <AbsoluteFill style={{ background: "rgba(4,6,11,0.35)" }} />
    </AbsoluteFill>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {DROPS.map((d, i) => {
        const since = t - last; const regrow = last < 0 ? 1 : cl((since - d.v * 1.2) / 0.5);
        const ang2 = Math.atan2(d.y - 1980, d.x - (-60)) * 180 / Math.PI + 90; const swept = active !== undefined && ang > ang2 && t - active < 0.35;
        if (regrow <= 0 || swept) return null; const y = d.y + ((t * 30 * d.v) % 120);
        return <g key={i} opacity={regrow}><circle cx={d.x} cy={y} r={d.r} fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.28)" strokeWidth={1.4} /><circle cx={d.x - d.r * 0.35} cy={y - d.r * 0.35} r={d.r * 0.25} fill="rgba(255,255,255,0.6)" /></g>;
      })}
    </svg>
    <div style={{ position: "absolute", left: -60, top: 1980, width: 1500, height: 22, borderRadius: 11, background: "#0b0b0b", transformOrigin: "0 50%", transform: `rotate(${-ang}deg)`, boxShadow: "0 8px 20px rgba(0,0,0,0.6)" }} />
  </>);
};
// 9 · Mon bébé, mon bébé, ich weiß, es tut weh, tut weh → wet windshield, the cover's rainy city blurred outside
const S8: React.FC<{ t: number }> = ({ t }) => (<>
  <Windshield t={t} wipes={[WS(8, 6) - 0.2]} />
  <Plate t={t} i={8} y={520} mode="soft" size={128} align="center" acc={{ "weh,": { color: "#ff5a6e" }, weh: { color: "#ff5a6e" } }} />
</>);
const C8: CK[] = [[23.3, 1.08, CX, 960], [26.3, 1.0, CX, 960]];
// 10 · Lass mich in Ruhe, du fehlst → wipers sweep on „Ruhe“ and „fehlst“, the „du“ fades away
const S9: React.FC<{ t: number }> = ({ t }) => (<>
  <Windshield t={t} wipes={[WS(9, 3) - 0.15, WS(9, 5) - 0.15]} drift={(t - 26) * 60} />
  <Plate t={t} i={9} y={640} mode="soft" size={140} align="center" acc={{ fehlst: { color: "#9fb4ff" } }} />
</>);
const C9: CK[] = [[26.1, 1.0, CX, 960], [28.8, 1.06, CX, 980]];

// 11/12 · Apple CarPlay Karten, Navi war / Dein'n Name als Route im Coupé → in-car navigation screen (own UI), the route writes „bébé“
const STREETS = Array.from({ length: 26 }, (_, i) => ({ a: random(`sa${i}`) < 0.5, p: random(`sp${i}`) * 1.4 - 0.2, w: 4 + random(`sw${i}`) * 10 }));
const NavScreen: React.FC<{ t: number; route: number; zoom: number }> = ({ t, route, zoom }) => (
  <div style={{ position: "absolute", left: 50, top: 520, width: 980, height: 1180, borderRadius: 54, overflow: "hidden", background: "#0e1420", boxShadow: "0 0 0 14px #050505, 0 40px 120px rgba(0,0,0,0.7)" }}>
    <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom}) rotate(${-12 + Math.sin(t * 0.4) * 2}deg)`, transformOrigin: "55% 55%" }}>
      <svg width={980} height={1180} style={{ position: "absolute", inset: 0 }}>
        {STREETS.map((s, i) => s.a ? <line key={i} x1={-200} y1={s.p * 1180} x2={1200} y2={s.p * 1180 + 120} stroke="#26324a" strokeWidth={s.w} /> : <line key={i} x1={s.p * 980} y1={-200} x2={s.p * 980 - 80} y2={1400} stroke="#26324a" strokeWidth={s.w} />)}
        <path d="M-50 860 C 200 820, 300 980, 520 900 S 900 760, 1100 820" stroke="#1d3b5a" strokeWidth={70} fill="none" />
        <text x={490} y={640} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={330} fill="none" stroke="#2f8cff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={5200} strokeDashoffset={5200 * (1 - route)} style={{ filter: "drop-shadow(0 0 18px rgba(47,140,255,0.9))" }}>bébé</text>
      </svg>
    </div>
    <div style={{ position: "absolute", left: 30, top: 30, right: 30, height: 150, borderRadius: 34, background: "rgba(28,32,40,0.92)", display: "flex", alignItems: "center", gap: 26, padding: "0 30px", fontFamily: SANS, color: "#fff" }}>
      <svg width={80} height={80} viewBox="0 0 24 24"><path d="M12 3l7 18-7-4-7 4z" fill="#2f8cff" /></svg>
      <div><div style={{ fontSize: 46, fontWeight: 800 }}>{route > 0.02 ? "Route: bébé" : "Navi"}</div><div style={{ fontSize: 28, color: "#8e96a5" }}>{route > 0.02 ? `${Math.max(0, Math.round((1 - route) * 42))} min · Coupé` : "Ziel wählen"}</div></div>
    </div>
    <div style={{ position: "absolute", left: 30, right: 30, bottom: 30, height: 140, borderRadius: 34, background: "rgba(28,32,40,0.92)", display: "flex", alignItems: "center", justifyContent: "space-around" }}>
      {["#34c759", "#2f8cff", "#ff375f", "#ff9f0a", "#8e8e93"].map((c, i) => <div key={i} style={{ width: 92, height: 92, borderRadius: 24, background: c, opacity: i === 1 ? 1 : 0.85, boxShadow: i === 1 ? "0 0 0 4px #fff" : undefined }} />)}
    </div>
  </div>
);
const S10: React.FC<{ t: number }> = ({ t }) => { const k = spring(t, LS(10) - 0.15, 0.6);
  return (<>
    <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 60%, #0b1322, #020306)" }} />
    <div style={{ transform: `translateY(${(1 - cl(k)) * 400}px)`, opacity: cl(k * 2), position: "absolute", inset: 0 }}><NavScreen t={t} route={0} zoom={1} /></div>
    <Plate t={t} i={10} y={230} acc={{ carplay: { color: "#2f8cff" }, karten: { color: "#2f8cff" }, navi: { color: C.lime } }} tag="NAVI · NACHTS" />
  </>); };
const C10: CK[] = [[28.6, 1.12, CX, 900], [30.3, 1.0, CX, 960]];
const S11: React.FC<{ t: number }> = ({ t }) => { const route = eio(pr(t, WS(11, 1) - 0.1, WS(11, 5) + 0.2));
  return (<>
    <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 60%, #0b1322, #020306)" }} />
    <NavScreen t={t} route={route} zoom={lerp(1.15, 1, route)} />
    <Plate t={t} i={11} y={230} mode="soft" size={112} acc={{ route: { color: "#5aa6ff" }, coupé: { color: "#5aa6ff" } }} />
  </>); };
const C11: CK[] = [[30.2, 1.06, CX, 1000], [32.0, 0.96, CX, 960]];

/* ───── finale: the cover on a stadium LED wall in the rain ───── */
const LedWall: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const size = 900; const on = (x: number, y: number) => cl(k * 2.2 - (Math.abs(x - 32) + Math.abs(y - 32)) / 40);
  return (
    <div style={{ position: "absolute", left: CX - size / 2, top: 360, width: size, height: size, background: "#050505", boxShadow: `0 0 ${160 * k}px rgba(120,170,255,${0.35 * k})` }}>
      <Img src={staticFile("haaland_cover_64.png")} style={{ position: "absolute", inset: 0, width: size, height: size, imageRendering: "pixelated", filter: `brightness(${1.25 + 0.15 * Math.sin(t * 3)}) saturate(1.2)`, clipPath: `circle(${on(0, 0) * 100 + k * 75}% at 50% 50%)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at 50% 50%, transparent 38%, #050505 46%)`, backgroundSize: `${size / 64}px ${size / 64}px` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.06), transparent 40%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: ((t * 0.5) % 1) * size, height: 50, background: "linear-gradient(180deg, transparent, rgba(255,255,255,0.08), transparent)" }} />
    </div>
  );
};
const Fin: React.FC<{ t: number }> = ({ t }) => { const k = eo(pr(t, 32.0, 32.8)); const txt = eo(pr(t, 32.6, 33.3));
  return (<>
    <AbsoluteFill style={{ background: "#030407" }} />
    <LedWall t={t} k={k} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1360, textAlign: "center", fontFamily: UNB, fontWeight: 900, color: "#fff", fontSize: 92, letterSpacing: "-0.02em", opacity: txt, transform: `translateY(${(1 - txt) * 40}px)` }}>
      visualx<span style={{ color: C.lime }}>.mp4</span></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1490, textAlign: "center", fontFamily: MONO, fontWeight: 600, color: "rgba(255,255,255,0.55)", fontSize: 28, letterSpacing: "0.3em", opacity: txt }}>FULL TIME</div>
  </>); };
const CF: CK[] = [[31.9, 1.1, CX, 860], [34.2, 1.0, CX, 900]];

/* ───────── master ───────── */
type Sc = { C: React.FC<{ t: number }>; cam: CK[]; a: number; rain: number; hud: boolean };
const SC: Sc[] = [
  { C: S0, cam: C0, a: -1, rain: 0.35, hud: true },
  { C: S1, cam: C1, a: LS(1) - 0.12, rain: 0.3, hud: true },
  { C: S2, cam: C2, a: LS(2) - 0.12, rain: 0.25, hud: true },
  { C: S3, cam: C3, a: LS(3) - 0.12, rain: 0.25, hud: true },
  { C: S4, cam: C4, a: LS(4) - 0.12, rain: 0.35, hud: true },
  { C: S5, cam: C5, a: LS(5) - 0.12, rain: 0.2, hud: false },
  { C: S6, cam: C6, a: LS(6) - 0.12, rain: 0.3, hud: true },
  { C: S7, cam: C7, a: LS(7) - 0.12, rain: 0.25, hud: true },
  { C: S8, cam: C8, a: LS(8) - 0.2, rain: 0.5, hud: false },
  { C: S9, cam: C9, a: LS(9) - 0.12, rain: 0.5, hud: false },
  { C: S10, cam: C10, a: LS(10) - 0.12, rain: 0.25, hud: false },
  { C: S11, cam: C11, a: LS(11) - 0.12, rain: 0.25, hud: false },
  { C: Fin, cam: CF, a: 32.0, rain: 0.55, hud: false },
];
const N = SC.length; const cut = (i: number) => (i >= N ? 99 : SC[i].a);

export const Haaland: React.FC = () => {
  const t = useT();
  const cur = SC.reduce((a, s, i) => (t >= s.a ? i : a), 0);
  const rainOp = SC.reduce((a, s, i) => lerp(a, s.rain, i === 0 ? 1 : eio(pr(t, cut(i) - 0.2, cut(i) + 0.2))), SC[0].rain);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <Audio src={staticFile("haaland.mp3")} />
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="hwarp" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.007" numOctaves={2} seed={3} /><feDisplacementMap in="SourceGraphic" scale={60} /></filter></svg>
      <Flood t={t} k={cur >= 8 && cur <= 11 ? 0.3 : 1} />
      {SC.map((s, i) => {
        const a = cut(i) - 0.18, b = cut(i + 1) + 0.18; if (t < a || t >= b) return null;
        const inK = i === 0 ? 1 : eo(pr(t, a, a + 0.36)); const out = i === N - 1 ? 0 : eio(pr(t, b - 0.36, b));
        // whip transition: incoming scene slides in from below with blur, outgoing pushes up
        const ty = (1 - inK) * 260 - out * 260;
        return (
          <AbsoluteFill key={i} style={{ opacity: Math.min(inK, 1 - out * 0.9), filter: (1 - inK) + out > 0.01 ? `blur(${((1 - inK) + out) * 22}px)` : undefined, transform: `translateY(${ty}px) scale(${lerp(1.06, 1, inK) * lerp(1, 0.96, out)})` }}>
            <Cam t={t} k={s.cam}><s.C t={t} /></Cam>
          </AbsoluteFill>
        );
      })}
      <Rain t={t} op={rainOp} />
      {SC[cur].hud && <Hud t={t} i={cur} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 48, bottom: 64, fontFamily: SANS, fontSize: 34, fontWeight: 600, color: "rgba(255,255,255,0.5)", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
