// „Tourist“ – DAMALS / HEUTE (9:16, 1080×1920 @ 60 fps). Two worlds: 2013 = school notebook (squared paper, blue ink,
// camcorder overlay), today = black/chrome/gold. A year scrubber 2013 ↔ 2026 runs through the whole video; the song
// rewinds like a VHS tape on „Geh'n wir zurück 2013“ and fast-forwards back to today. Every line has its own motif.
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/unbounded/900.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import c50 from "world-atlas/countries-50m.json";
import { SANS, cl, pr, eo, lerp, spring, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const LS = (i: number) => LY[i].start, WS = (i: number, j: number) => LY[i].words[j].s;
const NX = (i: number) => (i + 1 < LY.length ? LS(i + 1) : 99);
const KICKS = (analysis as { kicks: number[] }).kicks;
export const TOURIST_S = 38.6;
const W = 1080, H = 1920, CX = 540;
const SERIF = '"Instrument Serif", Georgia, serif', UNB = '"Unbounded", sans-serif', MONO = '"JetBrains Mono", monospace';
const INK = "#1f3fa0", PAPER = "#f6f3ea", GOLD = "#f2c14e", GOLD2 = "#ffe39a", RED = "#e0302e";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const key = (w: string) => w.replace(/[^\p{L}\d']/gu, "").toLowerCase();

/* ───── lyric text: ink (2013, handwritten-like, written on) or bold (today, slides up, gold accents) ───── */
const Say: React.FC<{ t: number; i: number; from?: number; to?: number; ink?: boolean; y: number; size?: number; color?: string; acc?: Record<string, string>; align?: "left" | "center"; x?: number; w?: number; drowsy?: boolean }> =
  ({ t, i, from = 0, to, ink, y, size, color, acc = {}, align = "left", x = 80, w = 920, drowsy }) => {
  const ws = LY[i].words.slice(from, to); const longest = Math.max(...ws.map((q) => q.w.length));
  const sz = size ?? (ink ? Math.min(118, w / (longest * 0.45)) : Math.min(104, w / (longest * 0.66)));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: sz * (ink ? 0.22 : 0.26), rowGap: ink ? 0 : 4, alignItems: "baseline" }}>
      {ws.map((q, j) => { const k = pr(t, q.s - 0.1, q.s + (ink ? 0.35 : 0.2)); const a = acc[key(q.w)]; const sung = t >= q.s - 0.05;
        if (ink) return <span key={j} style={{ display: "inline-block", fontFamily: SERIF, fontStyle: "italic", fontSize: sz, lineHeight: 1.05, color: a && sung ? a : (color ?? INK), clipPath: `inset(-20% ${100 - eio(k) * 100}% -20% 0)`,
          transform: `rotate(${(random(`r${i}${j}`) - 0.5) * 3}deg) translateY(${drowsy ? Math.sin(t * 2 + j) * 8 : 0}px)`, filter: drowsy ? `blur(${1 + Math.abs(Math.sin(t * 1.4 + j)) * 2}px)` : undefined }}>{q.w}</span>;
        const kk = eo(k); return <span key={j} style={{ display: "inline-block", overflow: "hidden", paddingBottom: sz * 0.1, marginBottom: -sz * 0.1 }}>
          <span style={{ display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: sz, letterSpacing: "-0.035em", lineHeight: 1.02, color: sung ? (a ?? color ?? "#fff") : "rgba(255,255,255,0.25)", transform: `translateY(${(1 - kk) * 105}%)`, textShadow: a && sung ? `0 0 30px ${a}66` : undefined }}>{q.w}</span></span>; })}
    </div>
  );
};

/* ───── worlds ───── */
const Paper: React.FC<{ dark?: number; sepia?: number }> = ({ dark = 0, sepia = 0 }) => (<>
  <AbsoluteFill style={{ background: PAPER, filter: `sepia(${sepia}) brightness(${1 - dark * 0.75})` }}>
    <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(70,110,200,0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(70,110,200,0.22) 2px, transparent 2px)", backgroundSize: "54px 54px" }} />
    <div style={{ position: "absolute", left: 120, top: 0, bottom: 0, width: 4, background: "rgba(220,60,60,0.45)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 45%, transparent 55%, rgba(120,100,60,0.25))" }} />
  </AbsoluteFill>
</>);
const Night: React.FC<{ t: number }> = ({ t }) => (<AbsoluteFill style={{ background: "linear-gradient(180deg,#0a1230,#1a2350 60%,#2a2a55)" }}>
  {Array.from({ length: 70 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`sx${i}`) * W, top: random(`sy${i}`) * 1300, width: 3, height: 3, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * (1 + random(`st${i}`) * 2) + i)) }} />)}
</AbsoluteFill>);
const Now: React.FC<{ t: number; tint?: string }> = ({ t, tint = "242,193,78" }) => (<AbsoluteFill style={{ background: "#050505" }}>
  <AbsoluteFill style={{ background: `radial-gradient(60% 40% at ${50 + Math.sin(t * 0.4) * 15}% 62%, rgba(${tint},0.20), transparent 70%)` }} />
  <div style={{ position: "absolute", left: -300, top: 0, width: 400, height: H, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)", transform: `translateX(${((t * 260) % 1900)}px) skewX(-18deg)` }} />
</AbsoluteFill>);
// camcorder overlay for the 2013 world
const Cam: React.FC<{ t: number; date: string; label?: string }> = ({ t, date, label = "● REC" }) => (<>
  <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.06) 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
  <div style={{ position: "absolute", left: 80, top: 1590, fontFamily: MONO, fontSize: 36, color: label.includes("REC") ? "#ff3b30" : "#fff", textShadow: "0 0 8px rgba(0,0,0,0.6)", opacity: label.includes("REC") && Math.floor(t * 2) % 2 ? 0.35 : 1 }}>{label}</div>
  <div style={{ position: "absolute", right: 80, top: 1594, fontFamily: MONO, fontSize: 32, color: "#fff", textShadow: "0 0 8px rgba(0,0,0,0.7)" }}>{date}</div>
  {[[60, 210, 1, 1], [1020, 210, -1, 1], [60, 1660, 1, -1], [1020, 1660, -1, -1]].map(([x, y, sx, sy], i) => <div key={i} style={{ position: "absolute", left: x - (sx < 0 ? 60 : 0), top: y - (sy < 0 ? 60 : 0), width: 60, height: 60, borderLeft: sx > 0 ? "4px solid #fff" : undefined, borderRight: sx < 0 ? "4px solid #fff" : undefined, borderTop: sy > 0 ? "4px solid #fff" : undefined, borderBottom: sy < 0 ? "4px solid #fff" : undefined, opacity: 0.8 }} />)}
</>);

/* ═════ scenes ═════ */
const Bars: React.FC<{ t: number; x: number; y: number; w: number; h: number; k: number; ink?: boolean }> = ({ t, x, y, w, h, k, ink }) => { const n = 46, bw = w / n;
  return <svg width={w} height={h} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>{Array.from({ length: n }, (_, i) => { if (i / n > k) return null;
    const a = (0.2 + 0.8 * Math.abs(Math.sin(i * 0.71) * Math.sin(i * 0.23 + 1))) * (0.75 + 0.25 * Math.sin(t * 10 + i * 0.6)); const bh = a * h;
    return ink ? <line key={i} x1={i * bw + bw / 2} x2={i * bw + bw / 2 + (random(`wj${i}`) - 0.5) * 4} y1={h / 2 - bh / 2} y2={h / 2 + bh / 2} stroke={INK} strokeWidth={bw * 0.45} strokeLinecap="round" opacity={0.85} />
      : <rect key={i} x={i * bw + bw * 0.2} y={h / 2 - bh / 2} width={bw * 0.6} height={bh} rx={bw * 0.3} fill={GOLD} style={{ filter: `drop-shadow(0 0 6px ${GOLD})` }} />; })}</svg>; };
// 0 · split: 2013 notebook vs today – the same boy, the same flow: both waveforms are identical → FLOW-MATCH 100 %
const S0: React.FC<{ t: number }> = ({ t }) => { const open = eio(pr(t, 0.0, 0.7)); const fl = WS(0, 5); const wk = pr(t, WS(0, 3) - 0.1, fl + 0.3); const m = spring(t, fl - 0.05, 0.45);
  return (<>
    <AbsoluteFill style={{ clipPath: `inset(0 0 ${lerp(100, 50, open)}% 0)` }}><Paper /><Say t={t} i={0} ink y={300} w={860} x={150} acc={{ derselbe: RED, dieselben: RED, flows: RED }} />
      <Bars t={t} x={150} y={730} w={800} h={110} k={wk} ink /><div style={{ position: "absolute", left: 150, top: 870, fontFamily: MONO, fontSize: 28, color: INK }}>2013 · DIKTIERGERÄT</div></AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(${lerp(100, 50, open)}% 0 0 0)` }}><Now t={t} /><Say t={t} i={0} y={1010} acc={{ derselbe: GOLD, dieselben: GOLD, flows: GOLD2 }} />
      <Bars t={t} x={140} y={1400} w={800} h={110} k={wk} /><div style={{ position: "absolute", left: 140, top: 1530, fontFamily: MONO, fontSize: 28, color: GOLD }}>2026 · STUDIO</div></AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 958, height: 4, background: GOLD, boxShadow: `0 0 30px ${GOLD}`, transform: `scaleX(${open})` }} />
    {m > 0.01 && <div style={{ position: "absolute", left: CX - 230, top: 925, width: 460, height: 70, borderRadius: 35, background: "#000", border: `3px solid ${GOLD}`, boxShadow: `0 0 40px ${GOLD}88`, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: MONO, fontSize: 30, color: "#fff", transform: `scale(${cl(m)})` }}>FLOW-MATCH <b style={{ color: GOLD2, fontSize: 38 }}>{Math.round(100 * cl(pr(t, fl, fl + 0.35)))} %</b></div>}
  </>); };
// 1 · „der Unterschied … heute mach' ich Geld daraus“ – bank app: 2013 = 0,00 €, today the balance curve explodes + payouts
const S1: React.FC<{ t: number }> = ({ t }) => { const h = WS(1, 4), g = WS(1, 7); const up = eio(pr(t, g - 0.15, g + 0.9)); const n = Math.round(lerp(0, 48300, up)); const ln = eo(pr(t, LS(1), h + 0.2));
  const pts = Array.from({ length: 40 }, (_, i) => { const v = i / 39; const val = (v < 0.45 ? 0.02 * Math.sin(i) : Math.pow((v - 0.45) / 0.55, 2.2)) * up + 0.03; return [30 + v * 860, 300 - val * 250]; });
  const d = "M" + pts.map((p) => p.join(" ")).join(" L"); const pays = [["Streaming-Auszahlung", "+12.480 €"], ["Booking · Show bestätigt", "+6.000 €"], ["Merch-Drop ausverkauft", "+3.200 €"]];
  return (<><Now t={t} />
    {t > g - 0.1 && Array.from({ length: 16 }, (_, i) => { const st = g + random(`n${i}`) * 0.6; const p = pr(t, st, st + 1.6); return <div key={i} style={{ position: "absolute", left: random(`nx${i}`) * 960, top: lerp(-200, 1950, p), width: 150, height: 74, borderRadius: 8, background: "linear-gradient(135deg,#d8c27a,#a88d3e)", border: "3px solid #f6e3a4", transform: `rotate(${(random(`nr${i}`) - 0.5) * 140 * p}deg) rotateX(${p * 360}deg)`, opacity: 0.35, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 36, color: "#5a4718" }}>€</div>; })}
    <Say t={t} i={1} y={300} acc={{ unterschied: GOLD, heute: GOLD, geld: GOLD2 }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 730, height: 520, borderRadius: 44, background: "rgba(22,22,24,0.92)", border: "1px solid rgba(255,255,255,0.12)", overflow: "hidden", transform: `translateY(${(1 - eo(pr(t, LS(1) - 0.1, LS(1) + 0.4))) * 200}px)` }}>
      <div style={{ position: "absolute", left: 44, top: 36, fontFamily: MONO, fontSize: 24, color: "rgba(255,255,255,0.5)", letterSpacing: "0.2em" }}>KONTOSTAND</div>
      <div style={{ position: "absolute", left: 44, top: 74, fontFamily: UNB, fontWeight: 900, fontSize: 88, color: n > 0 ? GOLD2 : "#fff", textShadow: n > 0 ? `0 0 30px ${GOLD}88` : undefined }}>{n.toLocaleString("de-DE")},00 €</div>
      <div style={{ position: "absolute", right: 44, top: 44, fontFamily: MONO, fontSize: 24, color: "rgba(255,255,255,0.5)", textDecoration: t > h ? "line-through" : undefined }}>2013: 0,00 €</div>
      <svg width={940} height={320} style={{ position: "absolute", left: 0, top: 190 }}>
        <defs><linearGradient id="cf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GOLD} stopOpacity={0.45} /><stop offset="1" stopColor={GOLD} stopOpacity={0} /></linearGradient></defs>
        <path d={`${d} L890 320 L30 320 Z`} fill="url(#cf)" opacity={ln} /><path d={d} fill="none" stroke={GOLD2} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ln} style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />
        <line x1={30 + 0.45 * 860} x2={30 + 0.45 * 860} y1={20} y2={300} stroke="rgba(255,255,255,0.25)" strokeDasharray="6 8" /><text x={30 + 0.45 * 860 + 10} y={40} fill="rgba(255,255,255,0.5)" fontFamily={MONO} fontSize={20}>HEUTE</text>
      </svg>
    </div>
    {pays.map(([a, b], i) => { const k = spring(t, g + 0.15 + i * 0.22, 0.4); return <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1280 + i * 96, height: 82, borderRadius: 24, background: "rgba(40,40,44,0.95)", display: "flex", alignItems: "center", gap: 22, padding: "0 26px", transform: `translateX(${(1 - cl(k)) * 700}px)`, opacity: cl(k * 2) }}>
      <div style={{ width: 50, height: 50, borderRadius: 14, background: `linear-gradient(135deg, ${GOLD2}, #c08a20)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 26, color: "#000" }}>€</div>
      <span style={{ flex: 1, fontFamily: SANS, fontSize: 32, fontWeight: 600, color: "#fff" }}>{a}</span><span style={{ fontFamily: MONO, fontSize: 32, color: "#34c759" }}>{b}</span></div>; })}
  </>); };
// 2 · „kein'n Wecker zu stell'n“ – a ringing alarm clock, struck out on „Wecker“; the alarm toggle switches off
const S2: React.FC<{ t: number }> = ({ t }) => { const w = WS(2, 5); const ring = t < w ? 1 : 0; const sh = ring * Math.sin(t * 70) * 7; const sl = eo(pr(t, w - 0.05, w + 0.2)); const tg = spring(t, LS(2) + 0.1, 0.5); const off = t > w;
  return (<><Now t={t} tint="140,170,255" />
    <Say t={t} i={2} y={300} acc={{ wecker: "#9fb4ff" }} />
    <svg width={560} height={560} viewBox="-140 -150 280 280" style={{ position: "absolute", left: CX - 280, top: 680, transform: `rotate(${sh}deg) scale(${lerp(0.6, 1, eo(pr(t, LS(2) - 0.1, LS(2) + 0.3)))})`, opacity: lerp(1, 0.45, sl) }}>
      {ring > 0 && [0, 1, 2].map((k) => { const p = (t * 3 + k / 3) % 1; return <g key={k} opacity={1 - p}><path d={`M${-120 - p * 20} -90 a 40 40 0 0 1 30 -40`} stroke="#9fb4ff" strokeWidth={6} fill="none" /><path d={`M${120 + p * 20} -90 a 40 40 0 0 0 -30 -40`} stroke="#9fb4ff" strokeWidth={6} fill="none" /></g>; })}
      <circle cx={-62} cy={-92} r={34} fill="#d9d9de" transform={`rotate(${ring * Math.sin(t * 90) * 14} -62 -92)`} /><circle cx={62} cy={-92} r={34} fill="#d9d9de" transform={`rotate(${-ring * Math.sin(t * 90) * 14} 62 -92)`} />
      <line x1={-50} y1={98} x2={-80} y2={130} stroke="#d9d9de" strokeWidth={12} strokeLinecap="round" /><line x1={50} y1={98} x2={80} y2={130} stroke="#d9d9de" strokeWidth={12} strokeLinecap="round" />
      <circle r={110} fill="#1c1c1e" stroke="#e8e8ee" strokeWidth={12} />{Array.from({ length: 12 }, (_, i) => <line key={i} y1={-92} y2={-80} stroke="#fff" strokeWidth={i % 3 ? 3 : 6} transform={`rotate(${i * 30})`} />)}
      <line y2={-50} stroke="#fff" strokeWidth={9} strokeLinecap="round" transform="rotate(180)" /><line y2={-78} stroke="#fff" strokeWidth={5} strokeLinecap="round" /><circle r={8} fill={RED} />
      <path d="M-130 120 L130 -130" stroke={RED} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sl} />
    </svg>
    <div style={{ position: "absolute", left: 90, right: 90, top: 1290, height: 150, borderRadius: 40, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px", transform: `translateY(${(1 - cl(tg)) * 300}px)`, opacity: cl(tg * 2) }}>
      <div><div style={{ fontFamily: SANS, fontWeight: 300, fontSize: 84, color: off ? "rgba(255,255,255,0.3)" : "#fff" }}>06:00</div><div style={{ fontFamily: SANS, fontSize: 26, color: "rgba(255,255,255,0.5)", marginTop: -6 }}>{off ? "Keine Alarme · aufstehen, wann ich will" : "Wecker · Mo–Fr"}</div></div>
      <div style={{ width: 120, height: 70, borderRadius: 35, background: off ? "#3a3a3c" : "#34c759", position: "relative" }}><div style={{ position: "absolute", top: 5, left: lerp(55, 5, sl), width: 60, height: 60, borderRadius: 30, background: "#fff" }} /></div>
    </div>
  </>); };
// 3 · 2013 night: „bewusst meine Kindheit verpennt“ = consciously sacrificed his childhood – childhood things fade to grey
const Icon: React.FC<{ k: number }> = ({ k }) => (<svg width={120} height={120} viewBox="-50 -50 100 100">
  {k === 0 && <><circle r={36} fill="#fff" stroke="#222" strokeWidth={3} /><polygon points="0,-13 12,-4 8,11 -8,11 -12,-4" fill="#222" /><path d="M0 -13 L0 -36 M12 -4 L33 -12 M8 11 L20 30 M-8 11 L-20 30 M-12 -4 L-33 -12" stroke="#222" strokeWidth={3} /></>}
  {k === 1 && <><circle cx={-24} cy={14} r={18} fill="none" stroke="#fff" strokeWidth={5} /><circle cx={24} cy={14} r={18} fill="none" stroke="#fff" strokeWidth={5} /><path d="M-24 14 L-6 -14 L18 -14 L24 14 M-6 -14 L0 14 L18 -14 M-10 -22 L0 -22 M14 -24 L22 -24" stroke="#ff5a4a" strokeWidth={5} fill="none" strokeLinecap="round" /></>}
  {k === 2 && <><path d="M-38 -10 Q-38 -24 -22 -24 L22 -24 Q38 -24 38 -10 L42 18 Q44 30 32 30 Q24 30 18 16 L-18 16 Q-24 30 -32 30 Q-44 30 -42 18 Z" fill="#e8e8ee" /><path d="M-26 -8 h12 M-20 -14 v12" stroke="#222" strokeWidth={4} /><circle cx={20} cy={-12} r={4} fill="#e33" /><circle cx={28} cy={-4} r={4} fill="#3a7" /></>}
  {k === 3 && <><path d="M0 -40 L26 -4 L0 22 L-26 -4 Z" fill="#ffb02e" stroke="#fff" strokeWidth={3} /><path d="M0 -40 V22 M-26 -4 H26" stroke="#fff" strokeWidth={2} /><path d="M0 22 q8 8 0 14 q-8 6 2 12" stroke="#fff" strokeWidth={3} fill="none" /></>}
</svg>);
const S3: React.FC<{ t: number }> = ({ t }) => { const kd = WS(3, 6); const lbl = ["Fußball", "Fahrrad", "Zocken", "Drachen"];
  return (<><Night t={t} />
    <div style={{ position: "absolute", left: 760, top: 700, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #fffbe8, #e9dfb8)", boxShadow: "0 0 120px rgba(255,245,200,0.5)" }}><div style={{ position: "absolute", left: 70, top: -24, width: 200, height: 200, borderRadius: "50%", background: "#151d44" }} /></div>
    {lbl.map((s, i) => { const app = spring(t, LS(3) + 0.1 + i * 0.12, 0.5); const g = eo(pr(t, kd - 0.05 + i * 0.13, kd + 0.25 + i * 0.13)); const x = 90 + i * 232;
      return <div key={i} style={{ position: "absolute", left: x, top: 1000, width: 200, textAlign: "center", transform: `translateY(${(1 - cl(app)) * 200 + g * 30}px) rotate(${g * (i % 2 ? 8 : -8)}deg)`, opacity: cl(app * 2) * lerp(1, 0.4, g) }}>
        <div style={{ width: 200, height: 200, borderRadius: 100, background: "rgba(255,255,255,0.08)", border: "2px solid rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", filter: `grayscale(${g}) blur(${g * 2}px)` }}><Icon k={i} /></div>
        <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 44, color: "#e8ecff", marginTop: 10, textDecoration: g > 0.6 ? "line-through" : undefined }}>{s}</div></div>; })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1380, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 64, color: GOLD2, opacity: eo(pr(t, WS(3, 7), WS(3, 7) + 0.3)) }}>↳ für die Musik geopfert</div>
    {["Z", "z", "z"].map((z, i) => { const p = ((t * 0.5 + i * 0.33) % 1); return <div key={i} style={{ position: "absolute", left: 640 + i * 60 + p * 60, top: 960 - p * 200, fontFamily: SERIF, fontStyle: "italic", fontSize: 80 - i * 16, color: "#cfd8ff", opacity: Math.sin(p * Math.PI) }}>{z}</div>; })}
    <Say t={t} i={3} ink y={300} color="#e8ecff" acc={{ kindheit: GOLD2, verpennt: "#9fb4ff", bewusst: "#9fb4ff" }} drowsy />
    <Cam t={t} date="12.03.2013  23:47" />
  </>); };
// 4 · REWIND to 2013: VHS tape rewinds, year spins back, flip clock 03:12 – still awake
const Flip: React.FC<{ ch: string; k: number }> = ({ ch, k }) => (<div style={{ width: ch === ":" ? 50 : 130, height: 180, borderRadius: 16, background: ch === ":" ? "transparent" : "linear-gradient(#2a2a2e 50%, #202024 50%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 130, color: "#fff", position: "relative", transform: `rotateX(${(1 - k) * 90}deg)`, boxShadow: ch === ":" ? undefined : "0 10px 30px rgba(0,0,0,0.5)" }}>{ch}{ch !== ":" && <div style={{ position: "absolute", left: 0, right: 0, top: 89, height: 2, background: "#000" }} />}</div>);
const S4: React.FC<{ t: number }> = ({ t }) => { const r = eio(pr(t, LS(4) - 0.1, WS(4, 3) + 0.25)); const yr = Math.round(lerp(2026, 2013, r)); const aw = WS(4, 4); const rw = r < 1; const ang = rw ? -t * 1600 : t * 120;
  return (<><AbsoluteFill style={{ background: `linear-gradient(180deg, #111, #1d1d1d)` }} />
    {rw && Array.from({ length: 10 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((t * 2400 + i * 230) % H), height: 18 + (i % 3) * 12, background: "rgba(255,255,255,0.12)", filter: "blur(2px)" }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: MONO, fontSize: 230, color: "#fff", letterSpacing: "0.04em", textShadow: `${6 * (1 - r)}px 0 #ff2a6d, ${-6 * (1 - r)}px 0 #2af0ff`, transform: `skewX(${(1 - r) * -8}deg)` }}>{yr}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", gap: 14, perspective: 800 }}>{"03:12".split("").map((c, i) => <Flip key={i} ch={c} k={eo(pr(t, aw - 0.1 + i * 0.05, aw + 0.15 + i * 0.05))} />)}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1195, textAlign: "center", fontFamily: MONO, fontSize: 34, color: "#ff6b6b", letterSpacing: "0.3em", opacity: pr(t, WS(4, 7), WS(4, 7) + 0.2) }}>IMMER NOCH WACH</div>
    <div style={{ position: "absolute", left: 240, top: 1270, width: 600, height: 290, borderRadius: 22, background: "linear-gradient(#1a1a1a,#0d0d0d)", border: "3px solid #333", boxShadow: "0 20px 50px rgba(0,0,0,0.6)" }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 22, height: 64, background: "#efe9d8", borderRadius: 6, fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: INK, display: "flex", alignItems: "center", paddingLeft: 20 }}>2013 – nicht überspielen!</div>
      <div style={{ position: "absolute", left: 120, right: 120, top: 120, height: 130, borderRadius: 65, background: "#222", border: "2px solid #444" }} />
      {[180, 420].map((x, i) => <svg key={i} width={130} height={130} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - 65, top: 120 }}><circle r={46} fill="#3a2a1a" /><circle r={22} fill="#eee" /><g transform={`rotate(${ang})`}>{[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={-3} y={-20} width={6} height={12} fill="#222" transform={`rotate(${a})`} />)}</g><circle r={6} fill="#222" /></svg>)}
    </div>
    <Say t={t} i={4} y={300} acc={{ "2013": "#2af0ff", zurück: "#2af0ff", nicht: "#ff6b6b" }} />
    <Cam t={t} date={`--.--.${yr}  03:12`} label={rw ? "◀◀ REW" : "● REC"} />
  </>); };
// 5 · 2013 notebook: lyrics being written with a pen, the timetable gets a red stamp – first period missed
const S5: React.FC<{ t: number }> = ({ t }) => { const st = eo(pr(t, WS(5, 7) - 0.05, WS(5, 7) + 0.2)); const write = pr(t, LS(5), WS(5, 6)); const li = Math.min(5, Math.floor(write * 6)), fr = write * 6 - li;
  return (<><Paper />
    <Say t={t} i={5} ink y={300} x={150} w={860} acc={{ texte: RED, stunde: RED }} />
    <svg width={W} height={460} style={{ position: "absolute", left: 0, top: 790 }}>{Array.from({ length: 6 }, (_, i) => { const d = cl(write * 6 - i); return <path key={i} d={`M160 ${40 + i * 66} ${Array.from({ length: 14 }, (_, j) => `q 28 ${-22 + ((i + j) % 3) * 9} 56 0`).join(" ")}`} fill="none" stroke={INK} strokeWidth={4} strokeDasharray={900} strokeDashoffset={900 * (1 - d)} />; })}</svg>
    {write > 0 && write < 1 && <svg width={60} height={260} viewBox="0 0 12 52" style={{ position: "absolute", left: 160 + fr * 784 - 8, top: 790 + 40 + li * 66 - 250, transform: "rotate(25deg)", transformOrigin: "8px 250px" }}><rect x={2} y={0} width={8} height={40} rx={2} fill="#2a4fc0" /><path d="M2 40 L6 52 L10 40 Z" fill="#ddd" /><circle cx={6} cy={51} r={1} fill={INK} /></svg>}
    <div style={{ position: "absolute", left: 160, top: 1250, width: 760, background: "#fff", border: `3px solid ${INK}`, fontFamily: MONO, fontSize: 30, color: INK, transform: "rotate(-2deg)" }}>
      <div style={{ padding: "12px 20px", borderBottom: `3px solid ${INK}`, letterSpacing: "0.2em" }}>STUNDENPLAN · MONTAG</div>
      {["1. Stunde  ·  07:55", "2. Stunde  ·  08:40", "3. Stunde  ·  09:45"].map((r, i) => <div key={i} style={{ padding: "10px 20px", borderBottom: i < 2 ? `2px solid rgba(31,63,160,0.3)` : undefined, textDecoration: i === 0 && st > 0.5 ? "line-through" : undefined }}>{r}</div>)}
      <div style={{ position: "absolute", right: -20, top: 40, padding: "8px 22px", border: `6px solid ${RED}`, color: RED, fontFamily: UNB, fontWeight: 900, fontSize: 50, transform: `rotate(-14deg) scale(${lerp(2.2, 1, st)})`, opacity: st }}>VERPASST</div>
    </div>
    <Cam t={t} date="13.03.2013  07:58" />
  </>); };
// 6 · FAST-FORWARD to today: lock screen, notifications stack up – the newest one is from his little boy
const S6: React.FC<{ t: number }> = ({ t }) => { const ff = 1 - eio(pr(t, LS(6) - 0.05, LS(6) + 0.6)); const kl = WS(6, 7);
  const nts: [string, string, string, number][] = [["€", "Bank", "Auszahlung eingegangen · +12.480 €", LS(6) + 0.35], ["✓", "Booking", "Show am Samstag bestätigt", LS(6) + 0.7], ["K", "Mein Kleiner", "Papa!!! Rate mal was heute in der Schule war 😭🔥", kl - 0.1]];
  return (<><Now t={t} />
    {ff > 0.02 && Array.from({ length: 10 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((t * 3000 + i * 210) % H), height: 14, background: `rgba(255,255,255,${0.14 * ff})` }} />)}
    {ff > 0.02 && <div style={{ position: "absolute", left: 80, top: 1590, fontFamily: MONO, fontSize: 36, color: "#fff", opacity: ff }}>▶▶ FF  2013 → 2026</div>}
    <Say t={t} i={6} y={300} acc={{ gelohnt: GOLD, heute: GOLD, junge: GOLD2, kleiner: GOLD2 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 730, textAlign: "center", fontFamily: SANS, fontWeight: 200, fontSize: 150, color: "#fff", letterSpacing: "-0.04em", opacity: eo(pr(t, LS(6), LS(6) + 0.4)) }}>15:16</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 905, textAlign: "center", fontFamily: SANS, fontSize: 32, color: "rgba(255,255,255,0.6)", opacity: eo(pr(t, LS(6), LS(6) + 0.4)) }}>Dienstag · 2026</div>
    {nts.map(([ic, ti, tx, at], i) => { const k = spring(t, at, 0.45); const newer = nts.filter((q, j) => j > i && t >= q[3]).length; const top = i === 2;
      return <div key={i} style={{ position: "absolute", left: 60, right: 60, top: 1000 + newer * 150, minHeight: 130, padding: "22px 28px", borderRadius: 36, background: top ? "rgba(60,52,30,0.95)" : "rgba(44,44,48,0.92)", border: top ? `2px solid ${GOLD}` : "1px solid rgba(255,255,255,0.1)", boxShadow: top ? `0 0 40px ${GOLD}55` : undefined, display: "flex", gap: 22, alignItems: "center", transform: `translateY(${(1 - cl(k)) * -120}px) scale(${lerp(0.9, 1, cl(k))}) translateX(${top ? Math.sin(t * 60) * 6 * hit(t, at + 0.2, 0.3) : 0}px)`, opacity: cl(k * 2) * (newer > 1 ? 0.6 : 1), transition: "none" }}>
        <div style={{ width: 76, height: 76, flexShrink: 0, borderRadius: 20, background: top ? `linear-gradient(135deg, ${GOLD2}, #c07a20)` : "#3a3a3e", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 34, color: top ? "#000" : "#fff" }}>{ic}</div>
        <div style={{ fontFamily: SANS, color: "#fff" }}><div style={{ fontSize: 30, fontWeight: 800 }}>{ti} <span style={{ fontWeight: 400, color: "#999", fontSize: 24 }}>· jetzt</span></div><div style={{ fontSize: 30, color: "#ddd", marginTop: 4 }}>{tx}</div></div></div>; })}
  </>); };
// 7 · „nach meinem Grußvideo der Coolste aus der Klasse“ – the greeting video for his class + the class ranking: #5 → #1
const S7: React.FC<{ t: number }> = ({ t }) => { const gv = WS(7, 4); const vid = spring(t, gv - 0.15, 0.5); const rk = eio(pr(t, WS(7, 5), WS(7, 6) + 0.35)); const r = lerp(4, 0, rk); const crown = spring(t, WS(7, 6) + 0.2, 0.45);
  const others = ["Ben", "Luca", "Mia", "Emir"];
  return (<><Now t={t} />
    <div style={{ position: "absolute", left: 70, right: 130, top: 290, height: 330, borderRadius: "44px 44px 44px 10px", background: "#2c2c2e" }}>
      <div style={{ position: "absolute", left: 40, top: 26, fontFamily: SANS, fontSize: 26, color: GOLD, fontWeight: 700 }}>Mein Kleiner</div>
      <Say t={t} i={7} y={72} x={40} w={790} size={60} acc={{ grußvideo: GOLD2, coolste: GOLD, klasse: GOLD }} />
    </div>
    <div style={{ position: "absolute", left: 110, right: 110, top: 660, height: 380, borderRadius: 30, overflow: "hidden", background: "linear-gradient(135deg,#3a2a10,#120d05 60%,#000)", border: `2px solid ${GOLD}77`, transform: `scale(${lerp(0.7, 1, cl(vid))})`, opacity: cl(vid * 2) }}>
      <div style={{ position: "absolute", left: 24, top: 20, padding: "6px 14px", borderRadius: 10, background: GOLD, fontFamily: MONO, fontSize: 22, color: "#000", fontWeight: 600 }}>GRUSSVIDEO</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 64, color: "#fff", lineHeight: 1.1 }}>GRÜSSE AN<br /><span style={{ color: GOLD2 }}>DIE 4b</span> ✌</div>
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.2)" }}><div style={{ width: `${cl((t - gv) / 2.2) * 100}%`, height: 6, borderRadius: 3, background: GOLD }} /></div>
    </div>
    <div style={{ position: "absolute", left: 110, right: 110, top: 1075, fontFamily: MONO, fontSize: 24, color: "rgba(255,255,255,0.55)", letterSpacing: "0.2em", opacity: cl(vid * 2) }}>KLASSE 4b · COOLSTE</div>
    {[...others.map((n, j) => ({ n, pos: j + cl(j + 1 - r), me: false })), { n: "Mein Kleiner", pos: r, me: true }].map((q, i) => { const k = spring(t, gv + 0.1 + i * 0.06, 0.45);
      return <div key={i} style={{ position: "absolute", left: 110, right: 110, top: 1120 + q.pos * 88, height: 76, borderRadius: 22, background: q.me ? "rgba(70,56,20,0.95)" : "rgba(255,255,255,0.06)", border: q.me ? `2px solid ${GOLD}` : "1px solid rgba(255,255,255,0.1)", boxShadow: q.me ? `0 0 30px ${GOLD}66` : undefined, display: "flex", alignItems: "center", gap: 22, padding: "0 26px", zIndex: q.me ? 2 : 1, opacity: cl(k * 2), transform: `translateX(${(1 - cl(k)) * 400}px)` }}>
        <span style={{ fontFamily: MONO, fontSize: 32, color: q.me ? GOLD2 : "rgba(255,255,255,0.5)", width: 50 }}>#{Math.round(q.pos) + 1}</span>
        <span style={{ flex: 1, fontFamily: SANS, fontSize: 34, fontWeight: q.me ? 800 : 500, color: "#fff" }}>{q.n}</span>
        {q.me && <svg width={56} height={42} viewBox="0 0 24 18" style={{ transform: `scale(${cl(crown)}) rotate(${(1 - cl(crown)) * -40}deg)`, filter: `drop-shadow(0 0 10px ${GOLD})` }}><path d="M2 16 L1 4 L7 9 L12 1 L17 9 L23 4 L22 16 Z" fill={GOLD} /></svg>}</div>; })}
  </>); };
// 8 · nostalgia: „Erinnerungen · vor 13 Jahren“ – polaroids of places (schoolyard hoop, bike path, sunset) on warm paper
const Polaroid: React.FC<{ x: number; y: number; r: number; k: number; scene: number }> = ({ x, y, r, k, scene }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 380, height: 440, background: "#fff", padding: "22px 22px 80px", boxShadow: "0 20px 50px rgba(80,60,30,0.3)", transform: `rotate(${r}deg) translateY(${(1 - k) * 120}px)`, opacity: k, filter: "sepia(0.45)" }}>
    <svg width={336} height={338} viewBox="0 0 100 100" style={{ display: "block" }}>
      {scene === 0 && <><rect width={100} height={100} fill="#8fc0e8" /><rect y={70} width={100} height={30} fill="#9a9a90" /><rect x={62} y={20} width={4} height={50} fill="#444" /><rect x={50} y={18} width={26} height={16} fill="#fff" stroke="#c33" strokeWidth={1.5} /><circle cx={63} cy={36} r={5} fill="none" stroke="#e06a20" strokeWidth={1.5} /></>}
      {scene === 1 && <><rect width={100} height={100} fill="#a8d8a0" /><path d="M0 100 L40 40 L60 40 L100 100Z" fill="#c9b48a" /><circle cx={42} cy={78} r={9} fill="none" stroke="#222" strokeWidth={2} /><circle cx={64} cy={78} r={9} fill="none" stroke="#222" strokeWidth={2} /><path d="M42 78 L52 64 L64 78 M52 64 L56 60" stroke="#c22" strokeWidth={2} fill="none" /></>}
      {scene === 2 && <><rect width={100} height={100} fill="#ffb27a" /><circle cx={50} cy={62} r={18} fill="#ffe08a" /><rect y={66} width={100} height={34} fill="#3a2a40" /></>}
    </svg>
    <div style={{ position: "absolute", left: 22, bottom: 18, fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: INK }}>{["Schulhof", "Radweg", "Sommer 2013"][scene]}</div>
  </div>
);
const S8: React.FC<{ t: number }> = ({ t }) => (<><Paper sepia={0.35} />
  <div style={{ position: "absolute", left: CX - 300, top: 700, width: 600, height: 70, borderRadius: 35, background: "rgba(31,63,160,0.12)", border: `2px solid ${INK}55`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 28, color: INK, letterSpacing: "0.15em", opacity: eo(pr(t, LS(8), LS(8) + 0.3)) }}>ERINNERUNGEN · VOR 13 JAHREN</div>
  {[[90, 840, -8, 0], [600, 880, 6, 1], [330, 1150, -2, 2]].map(([x, y, r, s], i) => <Polaroid key={i} x={x + Math.sin(t * 0.8 + i) * 8} y={y} r={r + Math.sin(t + i) * 1.5} k={eo(pr(t, LS(8) + i * 0.25, LS(8) + 0.5 + i * 0.25))} scene={s} />)}
  <Say t={t} i={8} ink y={330} x={150} w={860} acc={{ früher: RED, zurück: RED }} />
  <Cam t={t} date="2013" label="▶ PLAY" />
</>);
// 9 · „heute leb' ich das, was ich mir wünschte als Kind“ – a child's crayon drawing of a concert turns into the real stage
const S9: React.FC<{ t: number }> = ({ t }) => { const wp = eio(pr(t, WS(9, 2), WS(9, 4) + 0.2)); const st = spring(t, WS(9, 11) - 0.05, 0.4);
  const cray = (d: string, c: string, w = 7) => <path d={d} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />;
  return (<><Paper />
    <Say t={t} i={9} y={300} x={150} w={860} ink acc={{ heute: RED, kind: RED, wünschte: RED }} />
    <div style={{ position: "absolute", left: 80, top: 740, width: 920, height: 780, transform: "rotate(-1.5deg)", boxShadow: "0 25px 60px rgba(60,50,30,0.35)", background: "#fffdf6", overflow: "hidden" }}>
      <svg width={920} height={780} viewBox="0 0 920 780" style={{ position: "absolute", inset: 0 }}>
        {cray("M120 520 L800 515 L805 600 L115 605 Z", "#8a4a20", 9)}
        {cray("M220 90 L150 510 M220 90 L300 512", "#f5c400", 6)}{cray("M700 90 L620 510 M700 90 L780 512", "#f5c400", 6)}{cray("M460 70 L400 512 M460 70 L520 512", "#f5c400", 6)}
        {cray("M300 260 L620 255 L615 400 L305 405 Z", "#3060d0", 8)}
        <text x={460} y={350} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={64} fill="#d02a2a">MEIN KONZERT</text>
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={110 + (i % 20) * 37 + (random(`cd${i}`) - 0.5) * 12} cy={660 + Math.floor(i / 20) * 50 + (random(`ce${i}`) - 0.5) * 10} r={13} fill="none" stroke={["#d02a2a", "#2a8a3a", "#3060d0", "#e08a20"][i % 4]} strokeWidth={5} />)}
        {cray("M130 130 l20 -50 l20 50 l-50 -30 h60 z", "#f5c400", 5)}{cray("M770 150 l16 -40 l16 40 l-40 -24 h48 z", "#e08a20", 5)}
        <text x={40} y={60} fontFamily={SERIF} fontStyle="italic" fontSize={44} fill={INK}>Ich, 9 Jahre</text>
      </svg>
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${100 - wp * 100}% 0 0)`, background: "#030305" }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ position: "absolute", left: 120 + i * 220, top: -40, width: 140, height: 700, transformOrigin: "50% 0", transform: `rotate(${Math.sin(t * 1.8 + i * 1.3) * 22}deg)`, background: `linear-gradient(180deg, rgba(255,240,200,0.55), transparent 85%)`, clipPath: "polygon(45% 0, 55% 0, 100% 100%, 0 100%)", mixBlendMode: "screen" }} />)}
        <div style={{ position: "absolute", left: 210, top: 220, width: 500, height: 190, borderRadius: 12, background: "linear-gradient(135deg,#1a1408,#3a2a08)", border: `3px solid ${GOLD}`, boxShadow: `0 0 60px ${GOLD}66`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 62, color: GOLD2, letterSpacing: "0.02em", opacity: 0.85 + 0.15 * Math.sin(t * 12) }}>AUSVERKAUFT</div>
        <div style={{ position: "absolute", left: 60, right: 60, top: 520, height: 90, background: "linear-gradient(#2a2a30,#0a0a0c)", borderTop: `3px solid ${GOLD}aa` }} />
        {Array.from({ length: 140 }, (_, i) => <div key={i} style={{ position: "absolute", left: 20 + random(`ph${i}`) * 880, top: 640 + random(`pv${i}`) * 130, width: 6, height: 9, borderRadius: 2, background: "#fff", opacity: 0.3 + 0.7 * Math.abs(Math.sin(t * (2 + random(`pt${i}`) * 3) + i)), boxShadow: "0 0 8px #fff" }} />)}
      </div>
      {wp > 0 && wp < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${wp * 100}%`, width: 8, background: "#fff", boxShadow: `0 0 40px #fff, 0 0 80px ${GOLD}` }} />}
      {st > 0.01 && <div style={{ position: "absolute", right: 40, top: 40, padding: "10px 26px", border: "6px solid #34c759", color: "#34c759", fontFamily: UNB, fontWeight: 900, fontSize: 44, borderRadius: 12, transform: `rotate(10deg) scale(${lerp(2, 1, cl(st))})`, opacity: cl(st * 2), background: "rgba(0,0,0,0.5)" }}>WUNSCH ERFÜLLT ✓</div>}
    </div>
  </>); };
// 10 · „Sie sagen, ich hätte mich verändert“ – a comment section full of „hat sich verändert“
const S10: React.FC<{ t: number }> = ({ t }) => { const sh = eo(pr(t, LS(10) - 0.15, LS(10) + 0.35)); const cm: [string, string, string][] = [["k", "kevin_06", "der hat sich verändert 😒"], ["s", "sxmmer.x", "früher war er anders…"], ["m", "mxrco44", "seit dem Geld abgehoben"], ["l", "lea.wtf", "nicht mehr derselbe 💔"], ["d", "dnz_", "er hat sich verändert, safe"], ["a", "alt_account2", "früher war er echt"]];
  return (<><Now t={t} tint="200,200,220" />
    <Say t={t} i={10} y={300} acc={{ verändert: GOLD, sagen: "rgba(255,255,255,0.7)" }} />
    <div style={{ position: "absolute", left: 30, right: 30, top: 700, bottom: 300, borderRadius: 44, background: "#161618", border: "1px solid rgba(255,255,255,0.1)", overflow: "hidden", transform: `translateY(${(1 - sh) * 1000}px)` }}>
      <div style={{ height: 90, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#fff", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>{Math.round(lerp(812, 2341, pr(t, LS(10), NX(10)))).toLocaleString("de-DE")} Kommentare</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 91, bottom: 0, overflow: "hidden" }}><div style={{ transform: `translateY(${-(cl((t - LS(10)) / 1.6)) * 200}px)` }}>
        {cm.map(([a, u, s], i) => { const k = spring(t, LS(10) + 0.1 + i * 0.18, 0.4); const parts = s.split(/(verändert|anders|abgehoben|derselbe)/);
          return <div key={i} style={{ display: "flex", gap: 22, padding: "22px 34px", opacity: cl(k * 2), transform: `translateX(${(1 - cl(k)) * 200}px)` }}>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: `hsl(${i * 55},25%,35%)`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#ddd" }}>{a.toUpperCase()}</div>
            <div style={{ flex: 1 }}><div style={{ fontFamily: SANS, fontSize: 24, color: "#888" }}>{u} · vor {i + 1} Min.</div><div style={{ fontFamily: SANS, fontSize: 36, color: "#fff", marginTop: 4 }}>{parts.map((p, j) => <span key={j} style={{ color: j % 2 ? GOLD : undefined, fontWeight: j % 2 ? 800 : 400 }}>{p}</span>)}</div></div>
            <div style={{ fontFamily: SANS, fontSize: 24, color: "#888", textAlign: "center" }}>♡<br />{Math.round(20 + random(`hc${i}`) * 900)}</div></div>; })}
      </div></div>
    </div>
  </>); };
// 11 · „das Einzige, was anders ist, dass sie zu mir anders sind“ – ID scan: ICH 2013 = ICH 2026 (100 %); the people around flip
const Sil: React.FC<{ c: string }> = ({ c }) => <svg width={150} height={210} viewBox="0 0 100 140"><circle cx={50} cy={36} r={26} fill={c} /><path d="M8 140 Q8 76 50 70 Q92 76 92 140 Z" fill={c} /></svg>;
const S11: React.FC<{ t: number }> = ({ t }) => { const c0 = spring(t, WS(11, 2) - 0.15, 0.45); const scan = pr(t, WS(11, 2), WS(11, 5)); const ok = spring(t, WS(11, 5), 0.4); const pe = spring(t, WS(11, 7) - 0.1, 0.45); const fl = WS(11, 10);
  const card = (x: number, old: boolean) => <div style={{ position: "absolute", left: x, top: 680, width: 420, height: 270, borderRadius: 26, background: old ? PAPER : "linear-gradient(135deg,#1c1a14,#000)", border: `3px solid ${old ? INK : GOLD}`, transform: `scale(${cl(c0)})`, opacity: cl(c0 * 2), overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 24, top: 30 }}><Sil c={old ? "#9aa6c8" : "#5a4a20"} /></div>
    <div style={{ position: "absolute", left: 190, top: 40, fontFamily: old ? SERIF : UNB, fontStyle: old ? "italic" : undefined, fontWeight: old ? 400 : 900, fontSize: old ? 70 : 54, color: old ? INK : GOLD2 }}>ICH</div>
    <div style={{ position: "absolute", left: 190, top: 130, fontFamily: MONO, fontSize: 30, color: old ? INK : "#fff" }}>{old ? "2013" : "2026"}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: scan * 270 - 6, height: 12, background: "#34c759", boxShadow: "0 0 20px #34c759", opacity: scan > 0 && scan < 1 ? 1 : 0 }} /></div>;
  return (<><Now t={t} />
    <Say t={t} i={11} y={290} acc={{ einzige: GOLD, anders: GOLD }} />
    {card(80, true)}{card(580, false)}
    {ok > 0.01 && <div style={{ position: "absolute", left: CX - 180, top: 975, width: 360, height: 76, borderRadius: 38, background: "#0a2a12", border: "3px solid #34c759", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 34, color: "#34c759", transform: `scale(${cl(ok)})` }}>ICH = ICH · 100 %</div>}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", gap: 18, opacity: cl(pe * 2), transform: `translateY(${(1 - cl(pe)) * 150}px)` }}>
      {Array.from({ length: 5 }, (_, i) => { const f = eio(pr(t, fl - 0.1 + i * 0.07, fl + 0.2 + i * 0.07)); const flipS = Math.abs(Math.cos(f * Math.PI)); const after = f > 0.5;
        return <div key={i} style={{ position: "relative", transform: `scaleX(${flipS})` }}><Sil c={after ? GOLD : "#3a3e48"} />
          <div style={{ position: "absolute", left: 0, right: 0, top: -50, textAlign: "center", fontSize: 44, color: after ? "#ff3b5c" : "#777", fontFamily: SANS }}>{after ? "♥" : "…"}</div></div>; })}
    </div>
    {pe > 0.01 && <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 80, color: "#fff", opacity: cl(pe * 2) }}>SIE <span style={{ color: RED }}>≠</span> SIE</div>}
  </>); };
// 12 · „Zeit ist vergangen, doch kann nicht vergessen“ – hourglass runs, calendar pages fly 2013 → 2026, memory stays locked in
const S12: React.FC<{ t: number }> = ({ t }) => { const p = pr(t, LS(12), NX(12)); const yr = Math.round(lerp(2013, 2026, eio(p))); const lk = spring(t, WS(12, 6) - 0.05, 0.45); const sand = eio(p);
  return (<><Now t={t} tint="220,180,120" />
    {Array.from({ length: 8 }, (_, i) => { const st = LS(12) + i * 0.32; const k = pr(t, st, st + 0.9); if (k <= 0 || k >= 1) return null; return <div key={i} style={{ position: "absolute", left: 330 + Math.sin(i) * 80 + k * (i % 2 ? 380 : -380), top: 800 - k * 400 + k * k * 900, width: 300, height: 330, background: "#f2efe6", borderTop: `44px solid ${RED}`, transform: `rotate(${k * (i % 2 ? 60 : -60)}deg)`, opacity: (1 - k) * 0.8, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 80, color: "#222" }}>{2013 + Math.round(i * 13 / 7)}</div>; })}
    <svg width={380} height={600} viewBox="-100 -160 200 320" style={{ position: "absolute", left: CX - 190, top: 700, filter: `drop-shadow(0 0 30px ${GOLD}55)` }}>
      <defs><clipPath id="hgTop"><path d="M-70 -140 L70 -140 Q70 -40 6 0 L-6 0 Q-70 -40 -70 -140 Z" /></clipPath><clipPath id="hgBot"><path d="M-6 0 L6 0 Q70 40 70 140 L-70 140 Q-70 40 -6 0 Z" /></clipPath></defs>
      <g clipPath="url(#hgTop)"><rect x={-80} y={-140 + sand * 140} width={160} height={140} fill={GOLD} /></g>
      <g clipPath="url(#hgBot)"><rect x={-80} y={140 - sand * 120} width={160} height={140} fill={GOLD} /></g>
      {sand < 1 && <line x1={0} y1={0} x2={0} y2={140 - sand * 120} stroke={GOLD2} strokeWidth={3} strokeDasharray="4 6" strokeDashoffset={-t * 120} />}
      <path d="M-70 -140 Q-70 -40 -6 0 Q-70 40 -70 140 M70 -140 Q70 -40 6 0 Q70 40 70 140" stroke="rgba(255,255,255,0.7)" strokeWidth={4} fill="none" />
      <rect x={-90} y={-160} width={180} height={20} rx={6} fill="#c9a24a" /><rect x={-90} y={140} width={180} height={20} rx={6} fill="#c9a24a" />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1320, textAlign: "center", fontFamily: MONO, fontSize: 90, color: GOLD }}>{yr}</div>
    {lk > 0.01 && <div style={{ position: "absolute", left: CX - 260, top: 1450, width: 520, height: 80, borderRadius: 40, background: "rgba(0,0,0,0.7)", border: `2px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: MONO, fontSize: 30, color: GOLD2, transform: `scale(${cl(lk)})` }}>🔒 2013 · NIE VERGESSEN</div>}
    <Say t={t} i={12} y={300} acc={{ zeit: GOLD, vergangen: GOLD, vergessen: GOLD2 }} />
  </>); };
// 13 · light & heavy: „leicht“ = a feather floats, then a heavy gold chain drops on „schwere Ketten“ (+ weight readout)
const S13: React.FC<{ t: number }> = ({ t }) => { const drop = WS(13, 3); const c = t >= drop - 0.15 ? 1 - Math.exp(-(t - drop + 0.15) * 7) * Math.cos((t - drop + 0.15) * 11) : 0; const ft = t - LS(13);
  const fx = CX + Math.sin(ft * 2.2) * 160 + c * 500, fy = 760 + ft * 90 + Math.cos(ft * 4.4) * 20 - c * 300;
  return (<><Now t={t} />
    <svg width={260} height={120} viewBox="0 0 100 46" style={{ position: "absolute", left: fx - 130, top: fy, transform: `rotate(${Math.sin(ft * 2.2) * 25 - 15}deg)`, opacity: eo(pr(t, LS(13) - 0.1, LS(13) + 0.3)) * (1 - cl(c)) }}>
      <path d="M4 40 Q40 30 96 4 Q70 30 4 40 Z" fill="rgba(220,240,255,0.9)" /><path d="M4 40 Q50 22 96 4" stroke="#bfe8ff" strokeWidth={1.2} fill="none" />{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${14 + i * 8} ${36 - i * 3.2} l6 -9`} stroke="rgba(160,200,230,0.8)" strokeWidth={0.8} />)}</svg>
    <div style={{ position: "absolute", left: 0, top: lerp(-2000, 0, c), width: W, height: 1700 }}>
      {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: CX - (i % 2 ? 45 : 75), top: 660 + i * 80, width: i % 2 ? 90 : 150, height: i % 2 ? 150 : 90, borderRadius: 60, border: `24px solid transparent`, background: `linear-gradient(#050505,#050505) padding-box, linear-gradient(135deg, ${GOLD2}, ${GOLD} 40%, #8a6420 70%, ${GOLD2}) border-box`, boxShadow: `0 0 30px ${GOLD}55`, transform: `rotate(${Math.sin(t * 3 + i * 0.4) * 4 * (1 - c * 0.5)}deg)` }} />)}
    </div>
    {t > drop && <div style={{ position: "absolute", left: 80, right: 80, top: 1560, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 30, color: "rgba(255,255,255,0.7)" }}><span>GEWICHT</span><span style={{ color: GOLD2, fontSize: 40 }}>{(2.4 * cl((t - drop) / 0.5)).toFixed(2).replace(".", ",")} KG</span></div>}
    <AbsoluteFill style={{ background: "#fff", opacity: hit(t, drop, 0.15) * 0.25 }} />
    <Say t={t} i={13} y={300} acc={{ leicht: "#bfe8ff", gefangen: "#bfe8ff", schwere: GOLD, ketten: GOLD2 }} />
  </>); };
// 14 · „Kann mir alles klären, überall Connection“ (klären = besorgen/regeln): world map with borders, a network from the
// home base to contacts all over the world – every contact has a typical first name of their country + dialling code.
const COUNTRIES = feature(c50 as never, (c50 as unknown as { objects: { countries: never } }).objects.countries) as unknown as { features: { properties: { name: string } }[] };
type Ct = { c: string; de: string; n: string; tel: string; ll: [number, number]; d: [number, number]; ph: 0 | 1 };
const NET: Ct[] = [
  { c: "Netherlands", de: "NIEDERLANDE", n: "DAAN", tel: "+31", ll: [5.3, 52.2], d: [-230, -120], ph: 0 },
  { c: "Spain", de: "SPANIEN", n: "JAVI", tel: "+34", ll: [-3.7, 40.4], d: [-140, -110], ph: 0 },
  { c: "Albania", de: "ALBANIEN", n: "ARBEN", tel: "+355", ll: [20.0, 41.1], d: [-70, 40], ph: 0 },
  { c: "Morocco", de: "MAROKKO", n: "YOUSSEF", tel: "+212", ll: [-6.5, 32.0], d: [-70, 30], ph: 0 },
  { c: "Turkey", de: "TÜRKEI", n: "EMRE", tel: "+90", ll: [34.5, 39.2], d: [-70, -130], ph: 0 },
  { c: "Lebanon", de: "LIBANON", n: "KHALIL", tel: "+961", ll: [35.8, 33.9], d: [-290, 40], ph: 0 },
  { c: "Iraq", de: "IRAK", n: "HAIDER", tel: "+964", ll: [43.7, 33.2], d: [-190, 80], ph: 0 },
  { c: "Mexico", de: "MEXIKO", n: "ALEJANDRO", tel: "+52", ll: [-102, 23.6], d: [-40, -140], ph: 1 },
  { c: "Colombia", de: "KOLUMBIEN", n: "MATEO", tel: "+57", ll: [-74, 4.6], d: [30, 10], ph: 1 },
  { c: "Brazil", de: "BRASILIEN", n: "THIAGO", tel: "+55", ll: [-51, -10], d: [40, 40], ph: 1 },
  { c: "United Arab Emirates", de: "DUBAI · VAE", n: "RASHID", tel: "+971", ll: [54.4, 24.4], d: [-250, 40], ph: 1 },
];
const HQ: [number, number] = [10.4, 51.2];
const S14: React.FC<{ t: number }> = ({ t }) => {
  const t0 = LS(14), zo = WS(14, 4);
  const z0 = eio(pr(t, t0 - 0.2, t0 + 0.45)), z1 = eio(pr(t, zo - 0.2, zo + 0.35));
  const s = 4200 * Math.pow(1030 / 4200, z0) * Math.pow(355 / 1030, z1);
  const cen: [number, number] = [lerp(lerp(10.4, 19, z0), -25, z1), lerp(lerp(51.2, 40, z0), 20, z1)];
  const proj = geoMercator().center(cen).scale(s).translate([CX, 1180]); const gp = geoPath(proj);
  const times = NET.map((q, i) => (q.ph === 0 ? t0 + 0.2 + i * 0.17 : zo + 0.15 + (i - 7) * 0.2));
  const arrive = (i: number) => times[i] + 0.28;
  const hq = proj(HQ) as [number, number];
  const on = NET.filter((_, i) => t >= arrive(i)).length;
  const glitch = Math.max(0, ...NET.map((_, i) => hit(t, arrive(i), 0.12)));
  const grat: string[] = []; for (let lo = -180; lo <= 180; lo += 10) grat.push(gp({ type: "LineString", coordinates: Array.from({ length: 33 }, (_, k) => [lo, -80 + k * 5]) } as never) ?? "");
  for (let la = -80; la <= 80; la += 10) grat.push(gp({ type: "LineString", coordinates: Array.from({ length: 73 }, (_, k) => [-180 + k * 5, la]) } as never) ?? "");
  return (<><AbsoluteFill style={{ background: "radial-gradient(90% 60% at 50% 60%, #0b1420, #020306)" }} />
    <AbsoluteFill style={{ transform: `translateX(${glitch * (random(`g${Math.floor(t * 60)}`) - 0.5) * 24}px)` }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs><filter id="glow"><feGaussianBlur stdDeviation="6" /></filter></defs>
        {grat.map((d, i) => <path key={i} d={d} fill="none" stroke="rgba(120,170,255,0.07)" strokeWidth={1} />)}
        {COUNTRIES.features.map((f, i) => { const k = NET.findIndex((q) => q.c === f.properties.name); const lit = k >= 0 ? eo(pr(t, arrive(k), arrive(k) + 0.25)) : 0; const home = f.properties.name === "Germany";
          return <path key={i} d={gp(f as never) ?? ""} fill={home ? "rgba(255,255,255,0.22)" : lit > 0 ? `rgba(242,193,78,${0.12 + 0.45 * lit})` : "rgba(255,255,255,0.045)"} stroke={home ? "#fff" : lit > 0 ? GOLD2 : "rgba(160,190,230,0.35)"} strokeWidth={home || lit > 0 ? 1.8 : 0.8} />; })}
        {NET.map((q, i) => { if (t < times[i]) return null; const [x, y] = proj(q.ll) as [number, number]; const dx = x - hq[0], dy = y - hq[1]; const len = Math.hypot(dx, dy);
          const mx = (hq[0] + x) / 2 + (dy / (len || 1)) * len * 0.25 * (dx < 0 ? -1 : 1), my = (hq[1] + y) / 2 - len * 0.32; const d = `M${hq[0]} ${hq[1]} Q${mx} ${my} ${x} ${y}`; const k = eio(pr(t, times[i], arrive(i)));
          const u = ((t - times[i]) * 0.9 + i * 0.17) % 1; const qp = (v: number) => [(1 - v) * (1 - v) * hq[0] + 2 * (1 - v) * v * mx + v * v * x, (1 - v) * (1 - v) * hq[1] + 2 * (1 - v) * v * my + v * v * y];
          const [px, py] = qp(t < arrive(i) ? k : u); const ping = pr(t, arrive(i), arrive(i) + 0.6);
          return <g key={i}>
            <path d={d} fill="none" stroke={GOLD} strokeWidth={6} opacity={0.35} filter="url(#glow)" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
            <path d={d} fill="none" stroke={GOLD2} strokeWidth={2.4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
            <circle cx={px} cy={py} r={7} fill="#fff" filter="url(#glow)" /><circle cx={px} cy={py} r={4} fill="#fff" />
            {ping > 0 && ping < 1 && <circle cx={x} cy={y} r={10 + ping * 70} fill="none" stroke={GOLD2} strokeWidth={3} opacity={1 - ping} />}
            {t >= arrive(i) && <circle cx={x} cy={y} r={6} fill={GOLD2} />}
          </g>; })}
        <circle cx={hq[0]} cy={hq[1]} r={10 + Math.sin(t * 10) * 2} fill="#fff" /><circle cx={hq[0]} cy={hq[1]} r={22 + ((t * 60) % 40)} fill="none" stroke="#fff" strokeWidth={2} opacity={1 - ((t * 60) % 40) / 40} />
      </svg>
      {/* radar sweep around the home base */}
      <div style={{ position: "absolute", left: hq[0] - 500, top: hq[1] - 500, width: 1000, height: 1000, borderRadius: "50%", background: `conic-gradient(from ${t * 260}deg, rgba(242,193,78,0.16), transparent 18%)`, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: hq[0] + 14, top: hq[1] - 34, fontFamily: MONO, fontSize: 22, color: "#fff", letterSpacing: "0.1em" }}>HQ · DE</div>
      {NET.map((q, i) => { const a = arrive(i); if (t < a) return null; const [x, y] = proj(q.ll) as [number, number]; const k = spring(t, a, 0.4);
        const small = q.ph === 0 ? z1 : 0; const sc = lerp(1, 0.5, small); const typed = q.n.slice(0, Math.ceil(q.n.length * cl((t - a) / 0.25)));
        return <div key={i} style={{ position: "absolute", left: x + q.d[0] * sc, top: y + q.d[1] * sc, transformOrigin: "0 0", transform: `scale(${sc * cl(k)})`, opacity: cl(k * 2),
          padding: "10px 16px 12px", borderRadius: 16, background: "rgba(10,12,16,0.82)", border: `1.5px solid ${GOLD}aa`, boxShadow: `0 0 24px ${GOLD}33`, whiteSpace: "nowrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: MONO, fontSize: 17, color: "rgba(255,255,255,0.6)", letterSpacing: "0.12em" }}><span style={{ width: 10, height: 10, borderRadius: 5, background: "#34c759", boxShadow: "0 0 8px #34c759" }} />{q.de} · {q.tel}</div>
          <div style={{ fontFamily: UNB, fontWeight: 900, fontSize: 32, color: "#fff", marginTop: 4, letterSpacing: "0.02em" }}>{typed}<span style={{ color: GOLD, opacity: typed.length < q.n.length ? 1 : 0 }}>▌</span></div>
        </div>; })}
    </AbsoluteFill>
    {/* HUD */}
    <div style={{ position: "absolute", left: 80, right: 80, top: 1560, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 26, color: "rgba(255,255,255,0.75)", letterSpacing: "0.12em" }}>
      <span>VERBINDUNGEN <span style={{ color: GOLD2, fontSize: 40 }}>{String(on).padStart(2, "0")}</span>/{NET.length}</span>
      <span style={{ color: on === NET.length ? "#34c759" : "rgba(255,255,255,0.5)" }}>{on === NET.length ? "● NETZWERK STEHT" : "◌ VERBINDE …"}</span>
    </div>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 1px, transparent 1px 4px)", pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "#fff", opacity: glitch * 0.08 }} />
    <Say t={t} i={14} y={330} acc={{ klären: GOLD, connection: GOLD2, überall: GOLD }} />
  </>); };
// 15 · old love rusts: a chrome heart turns to rust, flakes fall
const S15: React.FC<{ t: number }> = ({ t }) => { const rust = eio(pr(t, WS(15, 3) - 0.2, NX(15) > 90 ? WS(15, 4) + 0.8 : NX(15)));
  return (<><Now t={t} tint={`${Math.round(lerp(200, 180, rust))},${Math.round(lerp(200, 90, rust))},${Math.round(lerp(220, 40, rust))}`} />
    <svg width={760} height={700} viewBox="0 0 24 22" style={{ position: "absolute", left: 160, top: 860, filter: `drop-shadow(0 0 40px rgba(${rust > 0.5 ? "200,90,40" : "220,220,240"},0.4))` }}>
      <defs><linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f6f8" /><stop offset="0.45" stopColor="#8a9098" /><stop offset="0.6" stopColor="#e8ecf0" /><stop offset="1" stopColor="#5a6068" /></linearGradient>
        <radialGradient id="rust" cx="0.4" cy="0.5" r={0.05 + rust * 0.9}><stop offset="0" stopColor="#8a3a14" /><stop offset="0.6" stopColor="#b5541c" /><stop offset="1" stopColor="#b5541c" stopOpacity={0} /></radialGradient>
        <pattern id="pits" width="1.2" height="1.2" patternUnits="userSpaceOnUse"><circle cx="0.4" cy="0.5" r="0.18" fill="#4a1e08" opacity={rust * 0.8} /></pattern></defs>
      <path d="M12 21s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z" fill="url(#chrome)" />
      <path d="M12 21s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z" fill="url(#rust)" />
      <path d="M12 21s-9-6-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z" fill="url(#pits)" />
    </svg>
    {rust > 0.2 && Array.from({ length: 24 }, (_, i) => { const p = (t * 0.4 + random(`fl${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: 300 + random(`fx${i}`) * 480, top: 1150 + p * 600, width: 10, height: 7, background: "#9a4418", opacity: (1 - p) * rust, transform: `rotate(${p * 400}deg)` }} />; })}
    <Say t={t} i={15} y={330} acc={{ alte: "#d07a3a", liebe: "#e08a4a", rostet: "#b5541c" }} />
  </>); };

/* ───── master ───── */
type Sc = { C: React.FC<{ t: number }>; yr: number; light?: boolean };
const SC: Sc[] = [
  { C: S0, yr: 0.5 }, { C: S1, yr: 1 }, { C: S2, yr: 1 }, { C: S3, yr: 0, light: false }, { C: S4, yr: 0 }, { C: S5, yr: 0, light: true }, { C: S6, yr: 1 }, { C: S7, yr: 1 },
  { C: S8, yr: 0, light: true }, { C: S9, yr: 0.5, light: true }, { C: S10, yr: 1 }, { C: S11, yr: 1 }, { C: S12, yr: 0.5 }, { C: S13, yr: 1 }, { C: S14, yr: 1 }, { C: S15, yr: 1 },
];
const cut = (i: number) => (i === 0 ? -1 : i === 15 ? WS(15, 1) - 0.35 : LS(i) - 0.15);
const Scrubber: React.FC<{ t: number; p: number; light: boolean }> = ({ t, p, light }) => { const c = light ? INK : "#fff";
  return (<div style={{ position: "absolute", left: 80, right: 80, top: 110, height: 70, fontFamily: MONO, fontSize: 26, color: c }}>
    <div style={{ position: "absolute", left: 0, top: 0 }}>2013</div><div style={{ position: "absolute", right: 0, top: 0 }}>2026</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 48, height: 3, background: light ? "rgba(31,63,160,0.3)" : "rgba(255,255,255,0.25)" }} />
    <div style={{ position: "absolute", left: 0, top: 48, height: 3, width: `${p * 100}%`, background: light ? INK : GOLD }} />
    <div style={{ position: "absolute", left: `calc(${p * 100}% - 12px)`, top: 38, width: 24, height: 24, borderRadius: 12, background: light ? INK : GOLD, boxShadow: light ? undefined : `0 0 16px ${GOLD}` }} />
    <div style={{ position: "absolute", left: `calc(${p * 100}% - 60px)`, top: 70, width: 120, textAlign: "center", fontSize: 22, opacity: 0.8 }}>{Math.round(lerp(2013, 2026, p))}</div>
  </div>); };

export const Tourist: React.FC = () => {
  const t = useT();
  const cur = SC.reduce((a, s, i) => (t >= cut(i) ? i : a), 0);
  const p = SC.reduce((a, s, i) => (i === 0 ? s.yr : lerp(a, s.yr, eio(pr(t, cut(i) - 0.1, cut(i) + 0.45)))), SC[0].yr);
  const punch = KICKS.reduce((a, k) => a + (t >= k && t < k + 0.25 ? Math.exp(-(t - k) * 14) : 0), 0);
  const fade = eo(pr(t, TOURIST_S - 1.0, TOURIST_S));
  const ch = Math.max(0, ...SC.map((_, i) => (i === 0 ? 0 : hit(t, cut(i), 0.28))));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("tourist.mp3")} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.012 * punch + 0.03 * ch}) translate(${(random(`sx${Math.floor(t * 60)}`) - 0.5) * 14 * ch}px, ${(random(`sy${Math.floor(t * 60)}`) - 0.5) * 14 * ch}px)` }}>
        {SC.map((s, i) => { const a = cut(i), b = i + 1 < SC.length ? cut(i + 1) : 99; if (t < a - 0.2 || t >= b + 0.2) return null;
          const inK = i === 0 ? 1 : eo(pr(t, a - 0.2, a + 0.2)); const out = i + 1 < SC.length ? eio(pr(t, b - 0.15, b + 0.2)) : 0;
          return <AbsoluteFill key={i} style={{ opacity: inK * (1 - out), transform: `scale(${lerp(1.06, 1, inK) * lerp(1, 0.97, out)})`, filter: (1 - inK) + out > 0.02 ? `blur(${((1 - inK) + out) * 14}px)` : undefined }}><s.C t={t} /></AbsoluteFill>; })}
      </AbsoluteFill>
      {ch > 0.01 && <AbsoluteFill style={{ background: `radial-gradient(70% 50% at ${30 + 40 * random(`lk${cur}`)}% 45%, rgba(255,236,190,${0.55 * ch}), rgba(242,150,60,${0.25 * ch}) 45%, transparent 75%)`, mixBlendMode: "screen", pointerEvents: "none" }} />}
      {ch > 0.01 && <AbsoluteFill style={{ background: `linear-gradient(${100 + 40 * random(`la${cur}`)}deg, transparent 40%, rgba(255,255,255,${0.35 * ch}) 50%, transparent 60%)`, transform: `translateX(${(1 - ch) * 900 - 450}px)`, mixBlendMode: "screen", pointerEvents: "none" }} />}
      <Scrubber t={t} p={p} light={!!SC[cur].light} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.12, pointerEvents: "none" }}><svg width="100%" height="100%"><filter id={`tg${Math.floor(t * 30) % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 30) % 8} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#tg${Math.floor(t * 30) % 8})`} /></svg></AbsoluteFill>
      <AbsoluteFill style={{ background: "#000", opacity: fade }} />
      <div style={{ position: "absolute", right: 60, top: 210, fontFamily: SANS, fontSize: 28, fontWeight: 600, color: SC[cur].light ? "rgba(31,63,160,0.6)" : "rgba(255,255,255,0.5)" }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
