// „cap blog“ v2 – FREIER FALL. 12 lines, 12 worlds: every line has its own set, its own text animation and its own
// word-synced visuals (faceless silhouettes for people). Unifying HUD: depth meter + her ECG, which flatlines at the end.
// Drugs/prostitution only as symbols, nothing glamorised. 1080×1920 @ 60 fps, only the song as audio.
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/unbounded/900.css";
import React from "react";
import { AbsoluteFill, Audio, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, spring, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const LS = (i: number) => LY[i].start, WS = (i: number, j: number) => LY[i].words[j].s;
const NX = (i: number) => (i + 1 < LY.length ? LS(i + 1) : 99);
const KICKS = (analysis as { kicks: number[] }).kicks;
export const CAPBLOG_S = 35.4;
const W = 1080, H = 1920, CX = 540;
const MONO = '"JetBrains Mono", monospace', SERIF = '"Instrument Serif", Georgia, serif', UNB = '"Unbounded", sans-serif';
const RED = "#ff1e2d", BONE = "#f2efe9";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.35) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const shake = (t: number, t0: number, a = 20) => { const k = hit(t, t0, 0.4); return [Math.sin(t * 97) * a * k, Math.cos(t * 83) * a * k]; };
const END_T = WS(11, 7);
const key = (w: string) => w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase();

/* ───────── silhouettes (faceless) ───────── */
const Man: React.FC<{ h: number; c?: string; style?: React.CSSProperties }> = ({ h, c = "#000", style }) => (
  <svg width={h / 3} height={h} viewBox="0 0 200 600" style={style}><ellipse cx={100} cy={62} rx={38} ry={44} fill={c} />
    <path d="M52 122 Q100 102 148 122 L166 310 L144 312 L138 595 L108 595 L100 345 L92 595 L62 595 L56 312 L34 310 Z" fill={c} /></svg>
);
const Hood: React.FC<{ h: number; c?: string; glow?: number; style?: React.CSSProperties }> = ({ h, c = "#050505", glow = 0, style }) => (
  <svg width={h / 3} height={h} viewBox="0 0 200 600" style={style}>
    <path d="M100 8 C38 8 26 92 40 150 L18 340 L30 595 L170 595 L182 340 L160 150 C174 92 162 8 100 8 Z" fill={c} />
    <ellipse cx={100} cy={105} rx={38} ry={50} fill="#000" />
    <path d="M100 8 C38 8 26 92 40 150 L60 150 C50 100 60 40 100 36 C140 40 150 100 140 150 L160 150 C174 92 162 8 100 8 Z" fill={`rgba(255,255,255,${0.12 + glow * 0.25})`} />
    <path d="M60 300 L140 300 L136 330 L64 330 Z" fill="rgba(255,255,255,0.06)" />
  </svg>
);
const Woman: React.FC<{ h: number; c?: string; style?: React.CSSProperties }> = ({ h, c = "#000", style }) => (
  <svg width={h / 3} height={h} viewBox="0 0 200 600" style={style}><ellipse cx={100} cy={60} rx={34} ry={40} fill={c} /><path d="M66 50 Q60 150 74 170 L126 170 Q140 150 134 50 Z" fill={c} />
    <path d="M62 128 Q100 112 138 128 L150 300 L128 300 L140 470 L60 470 L72 300 L50 300 Z M78 470 L74 595 L96 595 L100 470 M104 470 L106 595 L128 595 L122 470" fill={c} /></svg>
);

/* ───────── text animations: one per line ───────── */
type Mode = "type" | "sink" | "stretch" | "stamp" | "timid" | "drunk" | "glitch" | "neon" | "heavy" | "receipt" | "ring" | "pile";
const Line: React.FC<{ t: number; i: number; mode: Mode; ink?: string; acc?: Record<string, string>; y?: number; size?: number; align?: "left" | "center" }> = ({ t, i, mode, ink = BONE, acc = {}, y = 300, size, align = "left" }) => {
  const L = LY[i]; const out = eio(pr(t, NX(i) - 0.18, NX(i) + 0.1));
  if (t < L.words[0].s - 0.35 || out >= 1) return null;
  const longest = Math.max(...L.words.map((w) => w.w.length));
  const sz = size ?? Math.min(200, 960 / (longest * 0.66));
  if (mode === "ring") { // words placed on a spinning ring
    const n = L.words.length; return (
      <div style={{ position: "absolute", left: CX, top: 960, width: 0, height: 0, transform: `rotate(${(t - L.start) * 140}deg)`, opacity: 1 - out }}>
        {L.words.map((w, j) => { const k = eo(pr(t, w.s - 0.1, w.s + 0.15)); const a = (j / n) * 360; const c = acc[key(w.w)];
          return <div key={j} style={{ position: "absolute", left: 0, top: 0, transform: `rotate(${a}deg) translateY(${-lerp(700, 360, k)}px)`, transformOrigin: "0 0", fontFamily: SANS, fontWeight: 900, fontSize: 92, color: c ?? ink, opacity: k, whiteSpace: "nowrap", textTransform: "uppercase", letterSpacing: "-0.03em", marginLeft: -120 }}>{w.w}</div>; })}
      </div>);
  }
  if (mode === "receipt") { // printed like a bill, line by line
    const lines = [L.words.slice(0, 3), L.words.slice(3, 6), L.words.slice(6)];
    return (<div style={{ position: "absolute", left: 90, width: 900, top: y, padding: "44px 54px", background: "#efe9dc", color: "#111", fontFamily: MONO, fontSize: 62, lineHeight: 1.25, transformOrigin: "50% 0",
      transform: `translateY(${-out * 300}px) rotate(-2deg)`, opacity: 1 - out, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", clipPath: `inset(0 0 ${100 - eio(pr(t, L.start - 0.2, WS(i, 8) + 0.3)) * 100}% 0)` }}>
      <div style={{ fontSize: 26, letterSpacing: "0.3em", opacity: 0.6, marginBottom: 14 }}>RECHNUNG · OFFEN</div>
      {lines.map((ln, r) => <div key={r}>{ln.map((w, j) => { const vis = t >= w.s - 0.08; const c = acc[key(w.w)]; return <span key={j} style={{ opacity: vis ? 1 : 0.12, color: c && vis ? RED : "#111", marginRight: 22, fontWeight: 600, textTransform: "uppercase" }}>{w.w}</span>; })}</div>)}
      <div style={{ borderTop: "3px dashed #111", marginTop: 20, paddingTop: 14, fontSize: 30, display: "flex", justifyContent: "space-between" }}><span>SUMME</span><span style={{ color: RED }}>NICHT BEZAHLT</span></div>
    </div>);
  }
  if (mode === "pile") { // words fall to the floor and stack up
    return (<div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}>
      {L.words.map((w, j) => { const f = pr(t, w.s - 0.1, w.s + 0.45); if (f <= 0) return null; const row = L.words.length - j; const yy = lerp(-200, 1480 - row * 150, f * f); const rot = (random(`pl${j}`) - 0.5) * 14 * cl(f * 1.2);
        const c = acc[key(w.w)]; const bounce = f >= 1 ? Math.sin(cl((t - w.s - 0.35) * 6) * Math.PI) * -10 : 0;
        return <div key={j} style={{ position: "absolute", left: 90 + (random(`px${j}`) * 300), top: yy + bounce, fontFamily: SANS, fontWeight: 900, fontSize: 150, color: c ?? ink, transform: `rotate(${rot}deg)`, textTransform: "uppercase", letterSpacing: "-0.04em", lineHeight: 1 }}>{w.w}</div>; })}
    </div>);
  }
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: sz * 0.24, rowGap: mode === "timid" ? 6 : 0,
      transform: `translateY(${-out * 900}px)`, filter: out > 0 ? `blur(${out * 16}px)` : undefined, opacity: 1 - out }}>
      {L.words.map((w, j) => {
        const f = pr(t, w.s - 0.1, w.s + 0.25); const c = acc[key(w.w)]; const sung = t >= w.s - 0.05;
        const base: React.CSSProperties = { display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: sz, lineHeight: 0.98, letterSpacing: "-0.045em", textTransform: "uppercase", color: c && sung ? c : ink, whiteSpace: "pre" };
        if (f <= 0 && mode !== "type") return <span key={j} style={{ ...base, opacity: mode === "neon" ? 0.07 : 0 }}>{w.w}</span>;
        switch (mode) {
          case "type": { const n = Math.round(w.w.length * cl((t - (w.s - 0.08)) / 0.22)); return <span key={j} style={{ ...base, fontFamily: MONO, fontWeight: 600, letterSpacing: "-0.02em", fontSize: sz * 0.92 }}>{w.w.slice(0, n)}{n > 0 && n < w.w.length ? <span style={{ color: RED }}>▍</span> : ""}<span style={{ opacity: 0 }}>{w.w.slice(n)}</span></span>; }
          case "sink": { const low = j >= 3 ? 60 : 0; const k = eo(f); return <span key={j} style={{ ...base, transform: `translateY(${lerp(-260, low, k) + (k >= 1 ? Math.sin(cl((t - w.s - 0.15) * 5) * Math.PI) * 10 : 0)}px)`, opacity: k }}>{w.w}</span>; }
          case "stretch": { const k = eio(f); return <span key={j} style={{ ...base, transform: `scaleX(${lerp(4, 1, k)})`, transformOrigin: "0 50%", opacity: k, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined }}>{w.w}</span>; }
          case "stamp": { const k = cl(f * 2.2); return <span key={j} style={{ ...base, transform: `scale(${lerp(2.6, 1, eo(k))}) rotate(${(1 - k) * (j % 2 ? 8 : -8)}deg)`, opacity: k }}>{w.w}</span>; }
          case "timid": { const k = eo(f); return <span key={j} style={{ ...base, fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: 76, color: "#3b2a2e", opacity: k * 0.9, transform: `translate(${Math.sin(t * 25 + j) * 1.5}px, ${(1 - k) * 12}px)` }}>{w.w}</span>; }
          case "drunk": { const k = eo(f); const sw = Math.sin(t * 2.2 + j) * 8; return <span key={j} style={{ ...base, opacity: k, transform: `rotate(${sw}deg) translateY(${Math.sin(t * 3 + j) * 14}px)`, filter: `blur(${1.5 + Math.abs(Math.sin(t * 1.7 + j)) * 2.5}px)`, textShadow: `${12 + sw}px 0 rgba(255,30,45,0.6), ${-10 - sw}px 0 rgba(60,200,255,0.4)` }}>{w.w}</span>; }
          case "glitch": { const k = cl(f * 2); const g = hit(t, w.s - 0.08, 0.25); return <span key={j} style={{ ...base, opacity: k, transform: `translateX(${g * (random(`g${j}-${Math.floor(t * 30)}`) - 0.5) * 80}px) skewX(${g * 20}deg)`, textShadow: g > 0.05 ? `${8 * g}px 0 ${RED}, ${-8 * g}px 0 #00e5ff` : undefined, clipPath: g > 0.3 ? `inset(${random(`c${j}-${Math.floor(t * 30)}`) * 40}% 0 ${random(`d${j}-${Math.floor(t * 30)}`) * 40}% 0)` : undefined }}>{w.w}</span>; }
          case "neon": { const fl = f < 0.6 && Math.floor(t * 50) % 2 === 0 ? 0.3 : 1; const col = c ?? "#ffd1da"; return <span key={j} style={{ ...base, fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, textTransform: "none", letterSpacing: 0, fontSize: sz * 1.15, color: col, opacity: fl, textShadow: `0 0 12px ${col}, 0 0 40px ${RED}, 0 0 90px ${RED}` }}>{w.w}</span>; }
          case "heavy": { const k = cl(f * 3); const [sx, sy] = shake(t, w.s - 0.05, 10); return <span key={j} style={{ ...base, fontFamily: UNB, fontSize: sz * 0.82, letterSpacing: "-0.02em", transform: `translate(${sx}px, ${sy + (1 - k) * -400}px)`, opacity: k }}>{w.w}</span>; }
          default: return <span key={j} style={base}>{w.w}</span>;
        }
      })}
    </div>
  );
};

/* ═════════════ 12 worlds ═════════════ */
// 0 · influencer feed (bright) dies on „keine“; vlog camera with ring light glitches out on „YouTube-Blogger“
const W0: React.FC<{ t: number }> = ({ t }) => { const dead = eio(pr(t, WS(0, 4) - 0.05, WS(0, 4) + 0.35)); const cols = ["#ff7ab6", "#ffd36e", "#6ee7ff", "#b38cff", "#7dffb0", "#ff9f6e"]; const scroll = (t * 220) % 380; const cam = eo(pr(t, WS(0, 5) - 0.1, WS(0, 5) + 0.3));
  return (<>
    <AbsoluteFill style={{ background: "#0a0a0a" }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 640 - scroll, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, filter: `grayscale(${dead}) brightness(${1 - dead * 0.7})` }}>
      {Array.from({ length: 10 }, (_, i) => <div key={i} style={{ height: 360, borderRadius: 26, background: `linear-gradient(${140 + i * 30}deg, ${cols[i % 6]}, ${cols[(i + 2) % 6]})`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 20, bottom: 18, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: "#fff" }}>♥ {(12 + i * 7) % 99}K · {1 + i}M Aufrufe</div>
        <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: "40%", top: "38%" }}><path d="M7 4l13 8-13 8z" fill="#fff" opacity={0.85} /></svg></div>)}
    </div>
    {dead > 0.3 && <div style={{ position: "absolute", left: 0, right: 0, top: 1100, textAlign: "center", fontFamily: MONO, fontSize: 54, color: "#fff", letterSpacing: "0.2em", opacity: dead }}>KEIN SIGNAL</div>}
    <div style={{ position: "absolute", left: CX - 230, top: 1180, opacity: cam, transform: `scale(${lerp(0.6, 1, cam)})` }}>
      <div style={{ width: 460, height: 460, borderRadius: "50%", border: "34px solid rgba(255,250,240,0.95)", boxShadow: "0 0 80px rgba(255,250,240,0.8), inset 0 0 60px rgba(255,250,240,0.5)", opacity: Math.floor(t * 24) % 5 === 0 ? 0.3 : 1 }} />
      <div style={{ position: "absolute", left: 150, top: 160, width: 160, height: 120, borderRadius: 18, background: "#1a1a1a", border: "3px solid #444" }}><div style={{ position: "absolute", left: 50, top: 30, width: 60, height: 60, borderRadius: "50%", background: "radial-gradient(#3a4a6a,#000)", border: "4px solid #666" }} />
        <div style={{ position: "absolute", right: 10, top: 10, width: 14, height: 14, borderRadius: 7, background: RED, opacity: Math.floor(t * 3) % 2 }} /></div>
    </div>
  </>); };
// 1 · cold bathroom tiles, flickering tube light; the camera sinks on „Knie“; capsule close-up, white dust on „Koka“
const W1: React.FC<{ t: number }> = ({ t }) => { const sink = eio(pr(t, WS(1, 4) - 0.1, WS(1, 4) + 0.5)); const fl = random(`fl${Math.floor(t * 12)}`) < 0.12 ? 0.45 : 1; const cap = spring(t, WS(1, 7) - 0.15, 0.6); const dust = pr(t, WS(1, 8), WS(1, 8) + 1.4);
  return (<>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(200,225,235,${0.16 * fl}), #05080a 70%)`, transform: `translateY(${-sink * 260}px)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(180,210,220,0.18) 3px, transparent 3px), linear-gradient(90deg, rgba(180,210,220,0.18) 3px, transparent 3px)", backgroundSize: "150px 150px", transform: "perspective(900px) rotateX(28deg) scale(1.6)", transformOrigin: "50% 0" }} />
      <div style={{ position: "absolute", left: 140, right: 140, top: 60, height: 22, borderRadius: 11, background: "#e9fbff", boxShadow: `0 0 60px 20px rgba(220,250,255,${0.5 * fl})`, opacity: fl }} />
    </AbsoluteFill>
    <div style={{ position: "absolute", left: CX - 120, top: 1100, transform: `rotate(${(t - LS(1)) * 70 + 30}deg) scale(${cl(cap)})` }}>
      <div style={{ width: 240, height: 560, borderRadius: 120, overflow: "hidden", boxShadow: "0 0 90px rgba(255,255,255,0.3)" }}><div style={{ height: "50%", background: "linear-gradient(90deg,#9a9a9a,#ffffff 40%,#c8c8c8)" }} /><div style={{ height: "50%", background: `linear-gradient(90deg,#7a0010,${RED} 40%,#8a0012)` }} /></div></div>
    {dust > 0 && dust < 1 && Array.from({ length: 60 }, (_, i) => { const a = random(`du${i}`) * Math.PI * 2; const d = eo(dust) * (100 + random(`dd${i}`) * 500);
      return <div key={i} style={{ position: "absolute", left: CX + Math.cos(a) * d, top: 1380 + Math.sin(a) * d * 0.6, width: 6, height: 6, borderRadius: 3, background: "#fff", opacity: (1 - dust) * 0.9, filter: "blur(1px)" }} />; })}
  </>); };
// 2 · black mirror with reflections; white lines drawn; then the fall shaft opens on „tief fall'n“
const ShaftBg: React.FC<{ t: number; v: number; d: number; ink?: string }> = ({ t, v, d, ink = BONE }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 70 }, (_, i) => { const y = ((random(`s${i}`) * 4000 - d * (0.5 + random(`z${i}`))) % H + H) % H; const x = random(`x${i}`) * W;
    return <line key={i} x1={x} x2={x} y1={y} y2={y + Math.min(400, v / 8 * random(`l${i}`))} stroke={ink} strokeWidth={1.5} opacity={0.4} />; })}
    {[0, 1].map((s) => Array.from({ length: 18 }, (_, i) => { const y = ((i * 120 - d) % H + H) % H; return <line key={`${s}${i}`} x1={s ? W : 0} x2={s ? W - 50 : 50} y1={y} y2={y} stroke={ink} strokeWidth={3} opacity={0.5} />; }))}</svg>
);
const W2: React.FC<{ t: number }> = ({ t }) => { const fall = eio(pr(t, WS(2, 5) - 0.1, WS(2, 5) + 0.3)); const d = (t - WS(2, 5)) * 2600;
  return (<>
    <AbsoluteFill style={{ background: "linear-gradient(160deg,#16181c,#020203 60%)", opacity: 1 - fall }}>
      <div style={{ position: "absolute", left: -200, top: 0, width: 600, height: H, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)", transform: `translateX(${(t - LS(2)) * 300}px) skewX(-20deg)` }} />
      {[0, 1, 2].map((i) => { const k = eo(pr(t, WS(2, 2) - 0.05 + i * 0.1, WS(2, 2) + 0.35 + i * 0.1)); return <div key={i} style={{ position: "absolute", left: 140, top: 1150 + i * 110, width: 800 * k, height: 7, background: "#fff", boxShadow: "0 0 20px rgba(255,255,255,0.9)" }} />; })}
    </AbsoluteFill>
    {fall > 0 && <div style={{ opacity: fall }}><ShaftBg t={t} v={2600} d={Math.max(0, d)} /></div>}
  </>); };
// 3 · club: strobes, five faceless guys light up one by one on „fünf Typen“, hearts break on „liebt kein'n“
const W3: React.FC<{ t: number }> = ({ t }) => { const strobe = Math.floor(t * 8) % 2; const crack = eo(pr(t, WS(3, 6) - 0.05, WS(3, 6) + 0.3));
  return (<>
    <AbsoluteFill style={{ background: `radial-gradient(70% 40% at 50% 80%, rgba(${strobe ? "120,40,255" : "255,30,90"},0.45), #030205 75%)` }} />
    {[...Array(6)].map((_, i) => <div key={i} style={{ position: "absolute", left: CX - 40, top: -100, width: 80, height: 1800, background: `linear-gradient(180deg, rgba(${i % 2 ? "160,80,255" : "255,40,120"},0.35), transparent)`, transformOrigin: "50% 0", transform: `rotate(${Math.sin(t * 1.5 + i) * 35 + (i - 2.5) * 12}deg)`, mixBlendMode: "screen" }} />)}
    <div style={{ position: "absolute", left: 40, right: 40, top: 1050, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
      {[0, 1, 2, 3, 4].map((i) => { const on = eo(pr(t, WS(3, 2) + i * 0.07, WS(3, 2) + 0.2 + i * 0.07)); return <div key={i} style={{ position: "relative", opacity: 0.25 + 0.75 * on }}>
        <Man h={560 + (i % 2) * 60} c="#000" style={{ filter: `drop-shadow(0 0 ${20 * on}px rgba(255,60,140,0.9))` }} />
        <svg width={90} height={90} viewBox="0 0 24 24" style={{ position: "absolute", left: 20, top: -110, opacity: on }}><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="none" stroke={crack > 0.5 ? RED : "#fff"} strokeWidth={1.6} />{crack > 0 && <path d="M12 7.5 l-1.5 3 2.5 2 -2 3 1 3" fill="none" stroke={RED} strokeWidth={1.4} opacity={crack} />}</svg>
      </div>; })}
    </div>
  </>); };
// 4 · flashback: soft pastel morning, a swing in a polaroid, years run back to 2019
const W4: React.FC<{ t: number }> = ({ t }) => { const k = eo(pr(t, LS(4) - 0.25, LS(4) + 0.4)); const yr = Math.round(lerp(2026, 2019, eio(pr(t, LS(4), WS(4, 7))))); const sw = Math.sin((t - LS(4)) * 2.2) * 16;
  return (<div style={{ position: "absolute", inset: 0, opacity: k }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#fbf1ea,#f1dfe0)" }} />
    {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`f${i}`) * W, top: ((random(`g${i}`) * H + t * 30) % H), width: 5, height: 5, borderRadius: 3, background: "#fff", opacity: 0.8 }} />)}
    <div style={{ position: "absolute", left: CX - 300, top: 900, width: 600, height: 700, background: "#fff", padding: "30px 30px 120px", boxShadow: "0 30px 70px rgba(80,40,50,0.25)", transform: "rotate(-4deg)" }}>
      <div style={{ width: "100%", height: "100%", background: "linear-gradient(180deg,#bfe3ff,#ffe9d6)", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "#a9d69b" }} />
        <div style={{ position: "absolute", left: 270, top: 0, width: 4, height: 330, background: "#6a5040", transformOrigin: "50% 0", transform: `rotate(${sw}deg)` }}><div style={{ position: "absolute", left: -60, top: 330, width: 124, height: 16, background: "#8a6a50" }} /></div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 30, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 54, color: "#5a4048" }}>{yr}</div>
    </div>
  </div>); };
// 5 · nicht mehr nüchtern: city bokeh in double vision, tilting horizon, sober counter hits 0
const W5: React.FC<{ t: number }> = ({ t }) => { const n = Math.max(0, Math.round(lerp(1460, 0, eio(pr(t, LS(5), WS(5, 7)))))); const tilt = Math.sin(t * 1.3) * 6;
  return (<>
    <AbsoluteFill style={{ background: "#07060a", transform: `rotate(${tilt}deg) scale(1.2)` }}>
      {Array.from({ length: 30 }, (_, i) => { const s = 60 + random(`b${i}`) * 200; const c = ["255,180,90", "255,60,90", "120,170,255"][i % 3]; const x = random(`bx${i}`) * W, y = 700 + random(`by${i}`) * 1100;
        return <React.Fragment key={i}><div style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle, rgba(${c},0.55), transparent 70%)` }} /><div style={{ position: "absolute", left: x + 40 + Math.sin(t * 2) * 20, top: y + 10, width: s, height: s, borderRadius: "50%", background: `radial-gradient(circle, rgba(${c},0.3), transparent 70%)` }} /></React.Fragment>; })}
    </AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1200, textAlign: "center", fontFamily: MONO, color: "#fff" }}>
      <div style={{ fontSize: 28, letterSpacing: "0.3em", opacity: 0.6 }}>TAGE NÜCHTERN</div>
      <div style={{ fontSize: 280, fontWeight: 600, color: n === 0 ? RED : "#fff", transform: `scale(${1 + 0.2 * hit(t, WS(5, 7), 0.3)})` }}>{n}</div></div>
  </>); };
// 6 · problems rain, two looming parent silhouettes in a door frame on „Eltern“, full glitch on „abfucken“
const W6: React.FC<{ t: number }> = ({ t }) => { const par = eo(pr(t, WS(6, 2) - 0.15, WS(6, 2) + 0.4)); const g = hit(t, WS(6, 5), 0.5);
  return (<>
    <AbsoluteFill style={{ background: "#0b0203" }} />
    <div style={{ position: "absolute", left: CX - 330, top: 760, width: 660, height: 1160, background: `linear-gradient(180deg, rgba(255,220,180,${0.55 * par}), rgba(255,180,120,${0.2 * par}))`, boxShadow: `0 0 200px rgba(255,200,150,${0.3 * par})` }}>
      <div style={{ position: "absolute", left: 60, bottom: 0, transform: `scale(${lerp(0.7, 1.15, par)})`, transformOrigin: "50% 100%" }}><Man h={1000} c="#0b0203" /></div>
      <div style={{ position: "absolute", right: 60, bottom: 0, transform: `scale(${lerp(0.7, 1.05, par)})`, transformOrigin: "50% 100%" }}><Woman h={930} c="#0b0203" /></div>
    </div>
    {Array.from({ length: 80 }, (_, i) => { const st = LS(6) + random(`ps${i}`) * 2.2; const k = pr(t, st, st + 1.7); if (k <= 0) return null; const txt = ["PROBLEM", "STRESS", "STREIT", "ANGST", "SCHULD", "ZOFF", "DRUCK"][i % 7];
      return <div key={i} style={{ position: "absolute", left: random(`px${i}`) * 920, top: lerp(-80, 1900, k), padding: "6px 14px", border: `2px solid ${RED}`, background: "rgba(40,0,0,0.6)", color: RED, fontFamily: MONO, fontSize: 22 + random(`pz${i}`) * 20, transform: `translateX(${g * Math.sin(i * 7) * 80}px)` }}>{txt}</div>; })}
    {g > 0.05 && Array.from({ length: 8 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: random(`gl${i}-${Math.floor(t * 30)}`) * H, height: 20 + random(`gh${i}`) * 80, background: i % 2 ? "rgba(255,30,45,0.5)" : "rgba(0,229,255,0.35)", opacity: g, mixBlendMode: "screen" }} />)}
  </>); };
// 7 · wet night street, a man under a street lamp; neon „LIEBE“ shorts into „LÜGE“; red window light on „Anschaffen“
const W7: React.FC<{ t: number }> = ({ t }) => { const sw = WS(7, 4); const fl = t > sw - 0.05 && t < sw + 0.45 ? (Math.floor(t * 40) % 3 === 0 ? 0.15 : 1) : 1; const word = t < sw + 0.2 ? "LIEBE" : "LÜGE"; const redL = eo(pr(t, WS(7, 9) - 0.15, WS(7, 9) + 0.4)); const on = spring(t, WS(7, 3) - 0.15, 0.4);
  return (<>
    <AbsoluteFill style={{ background: `linear-gradient(180deg,#05060c,#0d0a14 60%,#120608)` }} />
    {Array.from({ length: 110 }, (_, i) => { const ph = (t * 1.8 + random(`r${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: random(`rx${i}`) * W, top: ph * H, width: 2, height: 50, background: "rgba(200,210,255,0.35)", transform: "rotate(12deg)" }} />; })}
    <div style={{ position: "absolute", left: 80, top: 980, width: 14, height: 940, background: "#1a1a1f" }} /><div style={{ position: "absolute", left: 60, top: 960, width: 140, height: 30, borderRadius: 10, background: "#ffd9a0", boxShadow: "0 0 80px 30px rgba(255,210,150,0.5)" }} />
    <div style={{ position: "absolute", left: -60, top: 990, width: 500, height: 930, background: "linear-gradient(180deg, rgba(255,210,150,0.25), transparent)", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)" }} />
    <div style={{ position: "absolute", left: 160, top: 1260 }}><Man h={620} c="#000" /></div>
    <div style={{ position: "absolute", right: 70, top: 1060, width: 380, height: 520, background: `rgba(255,20,40,${0.15 + 0.7 * redL})`, boxShadow: `0 0 ${200 * redL}px rgba(255,20,40,0.8)`, border: "10px solid #120608" }}><div style={{ position: "absolute", left: 175, top: 0, bottom: 0, width: 10, background: "#120608" }} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 780, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 250, color: "#ffd1da", opacity: cl(on) * fl, textShadow: "0 0 20px #ff4d6d, 0 0 60px #ff1e2d, 0 0 120px #ff1e2d" }}>{word}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1700, height: 220, background: `linear-gradient(180deg, rgba(255,30,60,${0.15 + 0.3 * redL}), transparent)`, filter: "blur(10px)" }} />
  </>); };
// 8 · a labyrinth closes in, the shadow of „dieser Bastard“ looms, both choices locked on „Wahl“
const W8: React.FC<{ t: number }> = ({ t }) => { const loom = eo(pr(t, WS(8, 2) - 0.15, WS(8, 2) + 0.5)); const lock = eo(pr(t, WS(8, 7) - 0.1, WS(8, 7) + 0.2)); const close = eio(pr(t, LS(8), NX(8)));
  const Btn: React.FC<{ l: string }> = ({ l }) => <div style={{ flex: 1, height: 140, borderRadius: 30, border: `3px solid ${lock > 0.5 ? RED : "#fff"}`, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", gap: 16, fontFamily: SANS, fontWeight: 900, fontSize: 58, color: lock > 0.5 ? RED : "#fff" }}>
    {lock > 0.5 && <svg width={48} height={48} viewBox="0 0 24 24"><rect x={5} y={10} width={14} height={11} rx={2} fill={RED} /><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke={RED} strokeWidth={2.4} fill="none" /></svg>}{l}</div>;
  return (<>
    <AbsoluteFill style={{ background: "#060606" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, transform: `scale(${lerp(1, 1.5, close)}) rotate(${close * 20}deg)`, transformOrigin: "50% 60%" }}>
      {Array.from({ length: 12 }, (_, r) => <rect key={r} x={CX - 80 - r * 70} y={1150 - 80 - r * 70} width={160 + r * 140} height={160 + r * 140} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={14} strokeDasharray={`${300 + r * 60} 60`} strokeDashoffset={r * 80 + t * 30 * (r % 2 ? 1 : -1)} />)}
    </svg>
    <div style={{ position: "absolute", left: CX - 360, top: 560, opacity: 0.85 * loom, transform: `scale(${lerp(0.6, 1.3, loom)})`, transformOrigin: "50% 100%", filter: "blur(2px)" }}><Man h={1300} c="#000" style={{ filter: "drop-shadow(0 0 40px rgba(255,30,45,0.5))" }} /></div>
    <div style={{ position: "absolute", left: 90, right: 90, top: 1520, display: "flex", gap: 40, transform: `translateX(${hit(t, WS(8, 7), 0.4) * Math.sin(t * 90) * 22}px)` }}><Btn l="JA" /><Btn l="NEIN" /></div>
  </>); };
// 9 · dark alley: the hooded dealer steps into the single street light on „Dealer“; debt counter; the bill
const W9: React.FC<{ t: number }> = ({ t }) => { const step = eio(pr(t, WS(9, 6) - 0.3, WS(9, 6) + 0.4)); const n = Math.round(lerp(800, 14750, eio(pr(t, WS(9, 3), NX(9)))));
  return (<>
    <AbsoluteFill style={{ background: "linear-gradient(180deg,#030304,#0a0806)" }} />
    <div style={{ position: "absolute", left: CX - 450, top: 760, width: 900, height: 1160, background: `radial-gradient(ellipse 45% 60% at 50% 0%, rgba(255,200,120,${0.12 + 0.35 * step}), transparent 80%)` }} />
    <div style={{ position: "absolute", left: CX - 18, top: 700, width: 36, height: 60, borderRadius: 8, background: "#ffd9a0", boxShadow: `0 0 70px 26px rgba(255,210,150,${0.3 + 0.4 * step})` }} />
    <div style={{ position: "absolute", left: CX - 160, top: lerp(1080, 980, step), transform: `scale(${lerp(0.8, 1.1, step)})`, transformOrigin: "50% 100%", filter: `brightness(${0.3 + 0.9 * step})` }}><Hood h={960} c="#121010" glow={step} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", fontFamily: MONO, color: RED, fontSize: 96, fontWeight: 600, textShadow: "0 0 30px rgba(255,30,45,0.6)" }}>−{n.toLocaleString("de-DE")} €</div>
  </>); };
// 10 · white flash, kaleidoscope spin, heart racing (no needle shown)
const W10: React.FC<{ t: number }> = ({ t }) => { const a = (t - LS(10)) * 160;
  return (<>
    <AbsoluteFill style={{ background: "#050505" }} />
    {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: CX - 20, top: 960, width: 40, height: 1100, transformOrigin: "50% 0", transform: `rotate(${a + i * 30}deg)`, background: `linear-gradient(180deg, ${i % 2 ? "rgba(255,30,45,0.5)" : "rgba(255,255,255,0.18)"}, transparent)` }} />)}
    {Array.from({ length: 6 }, (_, r) => <div key={`c${r}`} style={{ position: "absolute", left: CX - 120 - r * 120, top: 960 - 120 - r * 120, width: 240 + r * 240, height: 240 + r * 240, borderRadius: "50%", border: `3px solid rgba(255,255,255,${0.25 - r * 0.03})`, transform: `rotate(${-a * (r + 1) * 0.3}deg) scale(${1 + 0.08 * Math.sin(t * 9 + r)})`, borderTopColor: RED }} />)}
  </>); };
// 11 · the shaft again at terminal speed → the floor
const W11: React.FC<{ t: number }> = ({ t }) => { const v = t < END_T ? lerp(800, 4000, eio(pr(t, LS(11), END_T))) : 0; const d = (t - LS(11)) * 1600 * (1 + (t - LS(11)));
  return (<>
    <AbsoluteFill style={{ background: "#030303" }} />
    {t < END_T ? <ShaftBg t={t} v={v} d={d} /> : <div style={{ position: "absolute", left: 0, right: 0, top: 1600, height: 6, background: RED, boxShadow: `0 0 40px ${RED}` }} />}
  </>); };

/* ───────── master ───────── */
type Sc = { C: React.FC<{ t: number }>; mode: Mode; acc?: Record<string, string>; y?: number; ink?: string; size?: number; align?: "left" | "center" };
const SC: Sc[] = [
  { C: W0, mode: "type", y: 300, acc: { "youtube-blogger": RED } },
  { C: W1, mode: "sink", y: 260, acc: { kapsel: RED, koka: RED, knie: RED } },
  { C: W2, mode: "stretch", y: 300, acc: { lines: "#fff", tief: RED, "fall'n": RED } },
  { C: W3, mode: "stamp", y: 280, acc: { fünf: "#ff4fa0", "kein'n": RED } },
  { C: W4, mode: "timid", y: 520, align: "center" },
  { C: W5, mode: "drunk", y: 300, acc: { nüchtern: RED } },
  { C: W6, mode: "glitch", y: 250, acc: { tausende: RED, probleme: RED, abfucken: RED, eltern: "#ffd9a0" } },
  { C: W7, mode: "neon", y: 230, size: 108, acc: { anschaffen: "#ff4d6d" } },
  { C: W8, mode: "heavy", y: 240, size: 118, acc: { bastard: RED, wahl: RED } },
  { C: W9, mode: "receipt", y: 260, acc: { schulden: RED, dealer: RED } },
  { C: W10, mode: "ring", acc: { schuss: RED, dreht: RED } },
  { C: W11, mode: "pile", acc: { tief: RED, tiefer: RED, "gefall'n": RED, nicht: RED } },
];
// depth meter: keeps counting through every world, fastest at the end
const depthAt = (t: number) => { let d = 0; for (let x = 0; x < t; x += 1 / 30) d += (260 + 40 * x + 2600 * hit(x, WS(2, 5), 1.4) + (x > LS(11) && x < END_T ? 3000 : 0)) / 30 * (x > LS(4) - 0.2 && x < LS(5) ? 0.05 : 1); return d; };
const ecgY = (x: number) => { const p = ((x % 1) + 1) % 1;
  if (p < 0.08) return Math.sin(p / 0.08 * Math.PI) * 10; if (p < 0.12) return -((p - 0.08) / 0.04) * 14; if (p < 0.16) return lerp(-14, 90, (p - 0.12) / 0.04);
  if (p < 0.2) return lerp(90, -30, (p - 0.16) / 0.04); if (p < 0.24) return lerp(-30, 0, (p - 0.2) / 0.04); if (p > 0.4 && p < 0.55) return Math.sin((p - 0.4) / 0.15 * Math.PI) * 18; return 0; };

export const CapBlog: React.FC = () => {
  const t = useT(); const cur = Math.max(0, LY.findIndex((_, i) => t < NX(i) - 0.15));
  const light = t > LS(4) - 0.25 && t < LS(5) - 0.1; const ink = light ? "#3b2a2e" : BONE;
  const punch = KICKS.reduce((a, k) => a + (t >= k && t < k + 0.25 ? Math.exp(-(t - k) * 14) : 0), 0);
  const imp = hit(t, END_T, 0.5); const fin = eo(pr(t, END_T + 0.6, END_T + 1.6)); const shot = WS(10, 2);
  const bpm = lerp(72, 150, eio(pr(t, LS(5), LS(10)))) * (t > shot && t < LS(11) ? 1.4 : 1); const chaos = eio(pr(t, shot, shot + 0.4)) * (1 - pr(t, LS(11), LS(11) + 1));
  const pts: string[] = []; for (let i = 0; i <= 160; i++) { const x = i / 160; const tt = t - 2.4 + x * 2.4; const fade = tt > WS(11, 5) ? 1 - eio(pr(tt, WS(11, 5), END_T + 0.2)) : 1;
    pts.push(`${40 + x * 1000},${1700 - ecgY(tt * bpm / 60) * fade - chaos * Math.sin(tt * 53 + i) * 22 * random(`c${i}-${Math.floor(t * 20)}`)}`); }
  const flat = t > END_T; const [sx, sy] = [Math.sin(t * 91) * imp * 40, Math.cos(t * 77) * imp * 40];
  return (
    <AbsoluteFill style={{ background: "#050505", overflow: "hidden" }}>
      <Audio src={staticFile("capblog.mp3")} />
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${1 + 0.014 * punch})`, opacity: 1 - fin }}>
        {SC.map((s, i) => { const a = i === 0 ? -1 : LS(i) - 0.25, b = i === SC.length - 1 ? 99 : NX(i) + 0.15; if (t < a || t >= b) return null;
          const inK = i === 0 ? 1 : eo(pr(t, a, a + 0.3)); const out = i === SC.length - 1 ? 0 : eio(pr(t, b - 0.3, b));
          const tr = [`translateY(${(1 - inK) * 400}px)`, `scale(${lerp(1.3, 1, inK)})`, `translateX(${(1 - inK) * -500}px)`, `rotate(${(1 - inK) * 12}deg) scale(${lerp(1.2, 1, inK)})`][i % 4];
          return <AbsoluteFill key={i} style={{ opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `${tr} translateY(${-out * 300}px)`, filter: (1 - inK) + out > 0.02 ? `blur(${((1 - inK) + out) * 20}px)` : undefined }}>
            <s.C t={t} /><Line t={t} i={i} mode={s.mode} acc={s.acc} y={s.y} size={s.size} align={s.align} ink={i === 4 ? "#3b2a2e" : BONE} />
          </AbsoluteFill>; })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: 0.9 * hit(t, shot - 0.02, 0.18) + 0.8 * imp }} />
      {fin > 0 && <AbsoluteFill style={{ background: "#000", opacity: fin * 0.9 }} />}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <polyline points={pts.join(" ")} fill="none" stroke={flat ? RED : ink} strokeWidth={4} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${flat ? RED : "rgba(255,255,255,0.6)"})` }} />
      </svg>
      <div style={{ position: "absolute", right: 48, top: 1600, fontFamily: MONO, fontSize: 24, color: flat ? RED : ink, opacity: 0.8 }}>{t > END_T + 0.3 ? "— BPM" : `${Math.round(bpm)} BPM`}</div>
      <div style={{ position: "absolute", left: 48, top: 150, fontFamily: MONO, color: flat ? RED : ink, opacity: 0.85 }}>
        <div style={{ fontSize: 22, letterSpacing: "0.3em", opacity: 0.6 }}>TIEFE</div>
        <div style={{ fontSize: 52, fontWeight: 600 }}>{flat ? "−∞" : `−${Math.round(depthAt(t) / 40).toLocaleString("de-DE")} m`}</div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 48, bottom: 64, fontFamily: SANS, fontSize: 34, fontWeight: 600, color: light ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.5)" }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
