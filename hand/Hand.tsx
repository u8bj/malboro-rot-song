// Music-video edit (9:16, 1080×1920 @ 60 fps) of the user's clip: Haaland936 × HoodBlaq (Safraoui). Original sound only, watermark @visualx.mp4.
// Researched: Haaland(936) = Frankfurt rapper (wordplay with Erling Haaland, Man City), HoodBlaq = Ludwigshafen crew, Safraoui = masked HoodBlaq
// member (Moroccan roots), Na3na = Moroccan mint tea, Tausi/Tauis = 1000 €, Lafayette = Galeries Lafayette (Paris luxury store, glass dome),
// Glock = pistol, Pablo = snus brand (user's can + pouches), Griezmann = French star (user's photo). User asked: no logo blurring in this video.
// Two handshakes get their own impact (22.58 s and 35.47 s – the second lands exactly on „Safraoui“). Beat drops at 15 s („Pa-da-pa-pa“).
import "@fontsource/unbounded/900.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, random, staticFile } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import c50 from "world-atlas/countries-50m.json";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import eyes from "./eyes.json";
import { SANS, cl, pr, eo, lerp, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const WS = (i: number, j: number) => LY[i].words[j].s;
const LS = (i: number) => LY[i].words[0].s;
const KICKS = (analysis as { kicks: number[] }).kicks;
export const HAND_S = 48.36;
const W = 1080, H = 1920, CX = 540;
const UNB = '"Unbounded", sans-serif', SERIF = '"Instrument Serif", Georgia, serif', MONO = '"JetBrains Mono", monospace';
const RED = "#ff2a3a", GOLD = "#ffcf5a", TOX = "#7dff3a", BLUE = "#2a7bff", PINK = "#ff5fae", MINT = "#3fe0a0";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const win = (t: number, a: number, b: number, fi = 0.15, fo = 0.2) => Math.min(pr(t, a - fi, a), 1 - pr(t, b, b + fo));
const key = (w: string) => w.replace(/[^\p{L}\d]/gu, "").toLowerCase();
const DROP = LS(4) - 0.02;
// „bevor Fäuste fliegen“: the right one (Haaland936) raises his fist → the camera punches into it
const FIST_A = 5.6, FIST_B = 6.35;
const fistPos = (t: number): [number, number] => { const k1 = eo(pr(t, 5.5, 5.72)), k2 = eo(pr(t, 5.72, 5.95)); return [lerp(lerp(630, 630, k1), 615, k2), lerp(lerp(1170, 1065, k1), 1005, k2)]; };
const fistZoom = (t: number) => eo(pr(t, FIST_A, FIST_A + 0.1)) * (1 - eio(pr(t, FIST_B - 0.22, FIST_B)));
const HS1 = { t: 22.58, x: 580, y: 835 }, HS2 = { t: 35.47, x: 647, y: 1144 };
const kicksIn = (a: number, b: number) => KICKS.filter((k) => k >= a && k < b);

/* ───── colour grading: keyframed CSS filter per song part ───── */
type G = [number, number, number, number, number, number]; // saturate, contrast, brightness, sepia, hue, grayscale
const KEYS: [number, G][] = [
  [0, [0.55, 1.18, 0.86, 0.1, -12, 0.2]], [6.8, [0.55, 1.18, 0.86, 0.1, -12, 0.2]], [7.7, [0.8, 1.25, 0.8, 0, -25, 0.1]], [9.6, [0.8, 1.25, 0.8, 0, -25, 0.1]],
  [9.75, [1.3, 1.35, 0.7, 0.5, -40, 0]], [10.5, [1.2, 1.3, 0.72, 0.5, -40, 0]], [10.6, [0.2, 1.35, 0.85, 0, 0, 0.8]], [14.9, [0.2, 1.35, 0.85, 0, 0, 0.8]],
  [15.0, [1.4, 1.22, 1.0, 0, 0, 0]], [21.8, [1.4, 1.22, 1.0, 0, 0, 0]], [21.95, [1.7, 1.25, 0.92, 0.6, 55, 0.3]], [23.65, [1.7, 1.25, 0.92, 0.6, 55, 0.3]],
  [23.75, [1.45, 1.25, 1.0, 0, -8, 0]], [30.2, [1.45, 1.25, 1.0, 0, -8, 0]], [30.3, [1.8, 1.3, 0.9, 0.7, 60, 0.4]], [31.55, [1.8, 1.3, 0.9, 0.7, 60, 0.4]],
  [31.7, [1.35, 1.15, 1.06, 0.38, 0, 0]], [36.2, [1.35, 1.15, 1.06, 0.38, 0, 0]], [36.35, [1.6, 1.3, 1.02, 0.25, -6, 0]], [38.9, [1.6, 1.3, 1.02, 0.25, -6, 0]],
  [39.2, [1.2, 1.2, 0.96, 0, -18, 0]], [41.3, [1.2, 1.2, 0.96, 0, -18, 0]], [41.4, [0.15, 1.5, 0.82, 0.2, -10, 0.85]], [43.35, [0.15, 1.5, 0.82, 0.2, -10, 0.85]],
  [43.5, [1.45, 1.15, 1.04, 0.3, -10, 0]], [48.4, [1.45, 1.15, 1.0, 0.3, -10, 0]],
];
const grade = (t: number) => { let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++; const [ta, a] = KEYS[i], [tb, b] = KEYS[i + 1]; const k = eio(pr(t, ta, tb)); const g = a.map((v, j) => lerp(v, b[j], k));
  return `saturate(${g[0]}) contrast(${g[1]}) brightness(${g[2]}) sepia(${g[3]}) hue-rotate(${g[4]}deg) grayscale(${g[5]})`; };

/* ───── shared pieces ───── */
const Big: React.FC<{ t: number; a: number; b: number; text: string; y: number; size: number; color?: string; mode?: "outline" | "fill" | "chrome" | "gold" }> = ({ t, a, b, text, y, size, color = "#fff", mode = "fill" }) => {
  size = Math.min(size, 950 / (text.length * 0.8)); const k = win(t, a, b, 0.1, 0.2); if (k <= 0) return null; const fill = eio(pr(t, a, a + 0.25)); const sc = lerp(1.25, 1, eo(pr(t, a - 0.1, a + 0.2))) * (1 + 0.05 * pr(t, a, b));
  const st: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: size, lineHeight: 0.9, whiteSpace: "nowrap", letterSpacing: "-0.04em" };
  const grad = mode === "gold" ? "linear-gradient(170deg,#7a5410 5%,#fff3c0 35%,#ffcf5a 50%,#fff6d8 62%,#8a6014 92%)" : `linear-gradient(${170 + (t - a) * 50}deg,#58627a 8%,#ffffff 36%,#8a96b0 50%,#f4f8ff 62%,#3a4458 92%)`;
  return (<div style={{ opacity: k, transform: `scale(${sc})`, transformOrigin: `50% ${y + size / 2}px`, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined }}>
    {mode === "chrome" || mode === "gold" ? <div style={{ ...st, background: grad, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 30px ${mode === "gold" ? "rgba(255,200,80,0.5)" : "rgba(200,220,255,0.45)"})` }}>{text}</div>
      : <><div style={{ ...st, color: "transparent", WebkitTextStroke: `4px ${color}` }}>{text}</div>
        {mode === "fill" && <div style={{ ...st, color, clipPath: `inset(${100 - fill * 100}% 0 0 0)`, opacity: 0.95, textShadow: `0 0 50px ${color}88` }}>{text}</div>}</>}
  </div>); };
const Ring: React.FC<{ t: number; at: number; x: number; y: number; c: string; d?: number; r?: number; w?: number }> = ({ t, at, x, y, c, d = 0.5, r = 900, w = 18 }) => { const p = pr(t, at, at + d); if (p <= 0 || p >= 1) return null; const R = eo(p) * r;
  return <div style={{ position: "absolute", left: x - R, top: y - R, width: R * 2, height: R * 2, borderRadius: "50%", border: `${w * (1 - p) + 2}px solid ${c}`, boxShadow: `0 0 40px ${c}, inset 0 0 40px ${c}`, opacity: 1 - p }} />; };
const Burst: React.FC<{ t: number; at: number; x: number; y: number; c: string; n?: number; len?: number; d?: number }> = ({ t, at, x, y, c, n = 24, len = 700, d = 0.4 }) => { const p = pr(t, at, at + d); if (p <= 0 || p >= 1) return null;
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + random(`bu${at}${i}`) * 0.2; const r0 = 60 + eo(p) * len * 0.5, r1 = r0 + len * (0.3 + random(`bl${at}${i}`) * 0.5) * (1 - p);
    return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={c} strokeWidth={6 * (1 - p) + 1} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${c})` }} />; })}</svg>; };
const Sparks: React.FC<{ t: number; at: number; x: number; y: number; c: string; n?: number }> = ({ t, at, x, y, c, n = 40 }) => { const p = pr(t, at, at + 0.9); if (p <= 0 || p >= 1) return null;
  return <>{Array.from({ length: n }, (_, i) => { const a = random(`sp${at}${i}`) * Math.PI * 2, v = 300 + random(`sv${at}${i}`) * 700; const q = eo(p); return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * v * q, top: y + Math.sin(a) * v * q + 400 * p * p, width: 7, height: 7, borderRadius: 4, background: "#fff", boxShadow: `0 0 12px ${c}, 0 0 4px #fff`, opacity: 1 - p }} />; })}</>; };

/* ═════ motifs BEHIND the two ═════ */
// „Saka packt Jay ab und muss wiegen“ – a digital scale display, the reading climbs while he weighs
const Scale: React.FC<{ t: number }> = ({ t }) => { const k = win(t, 0, LS(1) - 0.1, 0.01, 0.25); if (k <= 0) return null; const g = lerp(0, 3.5, eio(pr(t, WS(0, 5), WS(0, 6) + 0.3))) + (t > WS(0, 6) + 0.3 ? Math.sin(t * 20) * 0.02 : 0);
  return <div style={{ position: "absolute", left: CX - 300, top: 300, width: 600, height: 230, borderRadius: 28, background: "linear-gradient(#1a1d22,#0a0c0e)", border: "3px solid #3a4048", opacity: k, transform: `translateY(${(1 - k) * -40}px)`, boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }}>
    <div style={{ position: "absolute", left: 30, right: 30, top: 28, height: 130, borderRadius: 14, background: "#0b1a0e", display: "flex", alignItems: "center", justifyContent: "flex-end", padding: "0 28px", fontFamily: MONO, fontSize: 104, color: "#7dff9a", textShadow: "0 0 20px #3dff6a" }}>{g.toFixed(2)}<span style={{ fontSize: 50, marginLeft: 14 }}>g</span></div>
    <div style={{ position: "absolute", left: 34, bottom: 18, fontFamily: MONO, fontSize: 22, letterSpacing: "0.3em", color: "#6a7480" }}>TARE · ON</div>
    <div style={{ position: "absolute", right: 34, bottom: 18, fontFamily: MONO, fontSize: 22, letterSpacing: "0.3em", color: g > 3.4 ? "#7dff9a" : "#6a7480" }}>{g > 3.4 ? "STABLE ●" : "· · ·"}</div></div>; };
// „wir waren nicht gleich … bevor Fäuste fliegen“ – a huge ≠ slams in, then two comic impact bursts for the fists
const Fists: React.FC<{ t: number }> = ({ t }) => { const ne = win(t, WS(1, 4) - 0.1, WS(1, 8), 0.08, 0.2); const f1 = WS(1, 9); const z = fistZoom(t); const fp = fistPos(t);
  return (<>{ne > 0 && <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 420, color: "transparent", WebkitTextStroke: `6px ${RED}`, opacity: ne * 0.9, transform: `scale(${lerp(1.4, 1, eo(pr(t, WS(1, 4) - 0.1, WS(1, 4) + 0.15)))}) rotate(-6deg)`, filter: `drop-shadow(0 0 30px ${RED})` }}>≠</div>}
    <Big t={t} a={f1 - 0.05} b={LS(2) - 0.3} text="FÄUSTE" y={330} size={220} color={RED} />
    {z > 0 && <div style={{ position: "absolute", left: fp[0] - 260, top: fp[1] - 260, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,30,40,0.75), rgba(255,30,40,0.2) 45%, transparent 70%)", opacity: z, filter: "blur(10px)" }} />}
    </>); };
// „Gestern verfolgt mich Blaulicht“ – blue/red police strobes sweep in · „heute verfolgt mich noch der Demon“ – red eyes open in the sky, smoke
const Police: React.FC<{ t: number }> = ({ t }) => { const k = win(t, WS(2, 3) - 0.2, WS(2, 9) - 0.1, 0.1, 0.2); if (k <= 0) return null; const ph = Math.floor(t * 9) % 2;
  return (<><AbsoluteFill style={{ background: `radial-gradient(70% 45% at 0% 20%, rgba(40,90,255,${(ph ? 0.85 : 0.2) * k}), transparent 70%)`, mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 100% 20%, rgba(255,30,40,${(ph ? 0.2 : 0.85) * k}), transparent 70%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 260, height: 60, display: "flex", justifyContent: "center", gap: 0, opacity: k }}>{Array.from({ length: 8 }, (_, i) => <div key={i} style={{ width: 120, height: 50, background: (i + ph) % 2 ? BLUE : RED, boxShadow: `0 0 40px ${(i + ph) % 2 ? BLUE : RED}`, opacity: (i + Math.floor(t * 18)) % 3 ? 1 : 0.3 }} />)}</div></>); };
const Demon: React.FC<{ t: number }> = ({ t }) => { const a = WS(2, 9) - 0.15; const k = win(t, a, LS(3) - 0.15, 0.1, 0.25); if (k <= 0) return null; const op = eo(pr(t, a, a + 0.25));
  return (<div style={{ opacity: k }}>
    <AbsoluteFill style={{ background: "radial-gradient(80% 50% at 50% 25%, rgba(120,0,0,0.6), transparent 75%)" }} />
    {Array.from({ length: 10 }, (_, i) => { const p = ((t - a) * 0.3 + random(`sm${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: random(`smx${i}`) * 1000 - 200, top: 700 - p * 400, width: 500, height: 300, borderRadius: "50%", background: "radial-gradient(circle, rgba(40,0,0,0.55), transparent 70%)", filter: "blur(20px)" }} />; })}
  </div>); };
// „…noch der Demon“ – REAL demon eyes on the tracked irises (iris positions tracked per video frame, see eyes.json): first a red glimmer
// under the lids of both, then on „Demon“ (masked one in close-up) the irises turn to glowing amber-red with vertical slit pupils.
type EyeData = { t0: number; fps: number; m: number[][]; r: (number[] | null)[] };
const EY = eyes as EyeData;
const eyeAt = (arr: (number[] | null)[], t: number) => { const f = (t - EY.t0) * EY.fps; const i = Math.floor(f); if (i < 0 || i + 1 >= arr.length) return null; const a = arr[i], b = arr[i + 1]; if (!a || !b) return null; const k = f - i; return a.map((v, j) => lerp(v, b[j], k)); };
const DemonIris: React.FC<{ x: number; y: number; ri: number; ang: number; k: number; slit: number; t: number; seed: number }> = ({ x, y, ri, ang, k, slit, t, seed }) => {
  const R = ri * 1.0; const flick = 0.85 + 0.15 * Math.sin(t * 37 + seed * 2);
  return (<>
    <div style={{ position: "absolute", left: x - ri * 6, top: y - ri * 6, width: ri * 12, height: ri * 12, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,60,20,${0.55 * k * flick}), rgba(255,0,0,${0.18 * k}) 30%, transparent 62%)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: x - ri * 2.4, top: y - ri * 1.2, width: ri * 4.8, height: ri * 2.4, transform: `rotate(${ang}deg)`, clipPath: "ellipse(50% 46% at 50% 54%)", opacity: k }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(170,0,0,0.45) 100%)", mixBlendMode: "multiply" }} />
      <div style={{ position: "absolute", left: ri * 2.4 - R, top: ri * 1.2 - R, width: R * 2, height: R * 2, borderRadius: "50%", overflow: "hidden",
        background: "radial-gradient(circle, #ffe08a 0%, #ffa21a 18%, #e84a00 45%, #8a0a00 72%, #1a0000 93%)", boxShadow: `inset 0 0 ${R * 0.35}px #140000, 0 0 ${ri * 1.2}px rgba(255,80,0,${0.8 * flick})`, filter: `blur(${Math.max(0.4, ri * 0.04)}px)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "repeating-conic-gradient(rgba(80,0,0,0.35) 0deg 3deg, transparent 3deg 9deg)", mixBlendMode: "multiply" }} />
        <div style={{ position: "absolute", left: R - R * lerp(0.42, 0.15, slit), top: R - R * lerp(0.42, 0.88, slit), width: R * 2 * lerp(0.42, 0.15, slit), height: R * 2 * lerp(0.42, 0.88, slit), borderRadius: "50%", background: "radial-gradient(ellipse, #000 55%, #300 85%, rgba(60,0,0,0) 100%)", boxShadow: "0 0 3px #000" }} />
        <div style={{ position: "absolute", left: R * 0.5, top: R * 0.42, width: R * 0.32, height: R * 0.26, borderRadius: "50%", background: "rgba(255,255,255,0.9)", filter: `blur(${R * 0.04}px)` }} /></div></div></>); };
const DemonEyes: React.FC<{ t: number }> = ({ t }) => {
  const dm = WS(2, 9); if (t < 8.4 || t > LS(3) + 0.1) return null;
  const pre = eo(pr(t, 8.5, 9.0)) * 0.35; const full = eo(pr(t, dm - 0.1, dm + 0.12)); const out = 1 - eio(pr(t, LS(3) - 0.15, LS(3) + 0.05)); const slit = eio(pr(t, dm - 0.05, dm + 0.3));
  const m = eyeAt(EY.m, t), r = eyeAt(EY.r, t); const flash = hit(t, dm, 0.35);
  return (<>
    {r && [0, 2].map((j) => <div key={j} style={{ position: "absolute", left: r[j] - 26, top: r[j + 1] - 8, width: 52, height: 16, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,90,40,0.95), rgba(255,0,0,0.35) 50%, transparent 75%)", mixBlendMode: "screen", opacity: Math.min(1, pre * 2.8) * out }} />)}
    {m && (() => { const ang = (Math.atan2(m[3] - m[1], m[2] - m[0]) * 180) / Math.PI; const ri = m[4];
      if (full <= 0.01) return [0, 2].map((j) => <div key={j} style={{ position: "absolute", left: m[j] - ri * 3, top: m[j + 1] - ri * 3, width: ri * 6, height: ri * 6, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,70,30,0.95), rgba(255,0,0,0.3) 35%, transparent 65%)", mixBlendMode: "screen", opacity: pre * out }} />);
      return <>{[0, 2].map((j) => <DemonIris key={j} x={m[j]} y={m[j + 1]} ri={ri} ang={ang * 0.4} k={Math.max(full, pre) * out} slit={slit} t={t} seed={j} />)}
        {flash > 0.02 && [0, 2].map((j) => <div key={`f${j}`} style={{ position: "absolute", left: m[j] - ri * 14, top: m[j + 1] - ri * 1.2, width: ri * 28, height: ri * 2.4, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,200,160,0.9), rgba(255,40,0,0.4) 40%, transparent 70%)", mixBlendMode: "screen", opacity: flash * out }} />)}</>; })()}
  </>); };
// „Zu viele, die versucht haben, mir Leid anzutun“ – crosshairs lock onto them … „doch ich hab' mich bewiesen“ – a gold wave wipes them away
const Targets: React.FC<{ t: number }> = ({ t }) => { const a = WS(3, 1) - 0.1, bw = WS(3, 12); const k = win(t, a, bw + 0.15, 0.05, 0.25); if (k <= 0) return null;
  return (<>{Array.from({ length: 12 }, (_, i) => { const at = a + i * 0.09; const p = eo(pr(t, at, at + 0.3)); if (p <= 0) return null; const x = 120 + random(`tx${i}`) * 840, y = 300 + random(`ty${i}`) * 1100; const lock = t > WS(3, 6);
      return <svg key={i} width={150} height={150} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - 75, top: y - 75, opacity: k * p, transform: `scale(${lerp(2, 1, p)}) rotate(${lock ? 45 : t * 60}deg)` }}>
        <circle r={36} fill="none" stroke={RED} strokeWidth={3} /><circle r={4} fill={RED} />{[0, 90, 180, 270].map((r) => <line key={r} x1={0} y1={-46} x2={0} y2={-24} stroke={RED} strokeWidth={4} transform={`rotate(${r})`} />)}</svg>; })}
    <Big t={t} a={bw - 0.05} b={LS(4) - 0.2} text="BEWIESEN" y={310} size={160} mode="gold" />
    <Ring t={t} at={bw} x={CX} y={900} c={GOLD} d={0.6} r={1300} w={30} /></>); };
// „Pa-da-pa-pa“ – four different beat visuals, every one locked to the kicks
const PaDa: React.FC<{ t: number; i: number; v: number }> = ({ t, i, v }) => { const a = LS(i) - 0.05, b = i + 1 < LY.length ? LS(i + 1) - 0.1 : HAND_S; const k = win(t, a, b, 0.05, 0.15); if (k <= 0) return null;
  const ks = kicksIn(a - 0.05, b); const n = ks.filter((q) => q <= t).length; const last = ks.filter((q) => q <= t).pop() ?? a; const pump = hit(t, last, 0.25);
  if (v === 0) { const sy = ["PA", "DA", "PA", "PA"]; return (<div style={{ opacity: k }}>{sy.map((s, j) => { const on = n > j; return <div key={j} style={{ position: "absolute", left: j % 2 ? 560 : 80, top: 260 + j * 150, fontFamily: UNB, fontWeight: 900, fontSize: 190, lineHeight: 1, color: on ? "#fff" : "transparent", WebkitTextStroke: "4px #fff", opacity: on ? 1 : 0.35, transform: `scale(${on ? 1 + hit(t, ks[j] ?? 99, 0.2) * 0.25 : 1})`, textShadow: on ? "0 0 40px rgba(255,255,255,0.7)" : undefined }}>{s}</div>; })}</div>); }
  if (v === 1) return (<div style={{ opacity: k }}>{Array.from({ length: 6 }, (_, j) => { const r = 200 + j * 150 + pump * 60; return <div key={j} style={{ position: "absolute", left: CX - r, top: 760 - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `${4 + pump * 6}px solid ${j % 2 ? PINK : "#fff"}`, opacity: 0.5 - j * 0.06, transform: `rotate(${t * (j % 2 ? 40 : -40)}deg)`, borderStyle: "dashed" }} />; })}</div>);
  if (v === 2) return (<div style={{ position: "absolute", left: 40, right: 40, top: 240, height: 600, display: "flex", alignItems: "flex-end", gap: 10, opacity: k }}>{Array.from({ length: 16 }, (_, j) => { const hgt = 80 + (0.3 + 0.7 * Math.abs(Math.sin(j * 1.7 + n * 2.3))) * 480 * (0.4 + pump * 0.6);
      return <div key={j} style={{ flex: 1, height: hgt, borderRadius: 8, background: `linear-gradient(${j % 3 ? "#fff" : GOLD}, rgba(255,255,255,0.1))`, boxShadow: "0 0 24px rgba(255,255,255,0.5)" }} />; })}</div>);
  if (v === 3) return (<div style={{ opacity: k }}>{Array.from({ length: 5 }, (_, j) => <div key={j} style={{ position: "absolute", left: -400 + ((t * 900 + j * 420) % 2000), top: -200, width: 90, height: 2400, background: `linear-gradient(90deg, transparent, rgba(255,255,255,${0.25 + pump * 0.4}), transparent)`, transform: "rotate(24deg)" }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 200, color: "#fff", opacity: 0.85, transform: `scale(${1 + pump * 0.15})`, textShadow: "0 0 40px rgba(255,255,255,0.6)" }}>pa-da-pa</div></div>);
  return null; };
// „Sorg' für Krach“ (1) – KRACH + shockwave · „die Glock“ – pistol silhouette with muzzle flash · „meine bébé“ – a pink neon heart around it
const GUN = "M10 30 L150 30 L160 22 L172 22 L172 30 L190 30 L190 52 L70 52 L64 60 L60 100 Q58 110 46 110 L22 110 Q12 110 14 98 L24 52 L10 52 Z";
const Glock: React.FC<{ t: number; x: number; y: number; at: number; flip?: boolean }> = ({ t, x, y, at, flip }) => { const p = eo(pr(t, at - 0.15, at + 0.15)); const fl = hit(t, at + 0.05, 0.12);
  return <svg width={500} height={300} viewBox="0 0 250 150" style={{ position: "absolute", left: x - 250 + (1 - p) * (flip ? -500 : 500), top: y - 150, transform: flip ? "scaleX(-1)" : undefined, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.7))" }}>
    <defs><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a5e66" /><stop offset="0.5" stopColor="#24262a" /><stop offset="1" stopColor="#101114" /></linearGradient></defs>
    <path d={GUN} fill="url(#gm)" stroke="#8a8e96" strokeWidth={1.5} /><rect x={30} y={34} width={110} height={4} fill="#7a7e86" />
    {fl > 0.05 && <polygon points="190,41 240,20 225,38 250,42 225,46 240,64" fill="#fff4b0" opacity={fl} style={{ filter: "drop-shadow(0 0 20px #ffb030)" }} />}</svg>; };
const Krach1: React.FC<{ t: number }> = ({ t }) => { const i = 5; const kr = WS(i, 2), gl = WS(i, 5), be = WS(i, 7); const k = win(t, LS(i) - 0.1, LS(i + 1) - 0.15, 0.05, 0.15); if (k <= 0) return null; const hp = eio(pr(t, be - 0.1, be + 0.5));
  return (<div style={{ opacity: k }}><Big t={t} a={kr - 0.05} b={gl - 0.1} text="KRACH" y={330} size={250} color={RED} /><Ring t={t} at={kr} x={CX} y={900} c="#fff" />
    {t > gl - 0.2 && <Glock t={t} x={CX + 40} y={520} at={gl} />}
    {hp > 0 && <svg width={700} height={600} viewBox="-120 -110 240 220" style={{ position: "absolute", left: CX - 350, top: 230 }}><path d="M0 -30 C 0 -80 -90 -90 -100 -30 C -110 30 -40 70 0 100 C 40 70 110 30 100 -30 C 90 -90 0 -80 0 -30 Z" fill="none" stroke={PINK} strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - hp} style={{ filter: `drop-shadow(0 0 12px ${PINK})` }} /></svg>}</div>); };
// „Sorg' für Krach“ (2) – speakers pump at both edges, sound arcs · „Glock“ – bullet holes crack the screen · „bébé“ – pink kiss flash
const Krach2: React.FC<{ t: number }> = ({ t }) => { const i = 9; const kr = WS(i, 2), gl = WS(i, 5), be = WS(i, 7); const k = win(t, LS(i) - 0.1, LS(i + 1) - 0.15, 0.05, 0.15); if (k <= 0) return null;
  const pump = KICKS.reduce((a, q) => a + hit(t, q, 0.2), 0);
  return (<div style={{ opacity: k }}>
    {[-1, 1].map((s) => <div key={s} style={{ position: "absolute", left: s < 0 ? -140 : W - 260, top: 560, width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, #2a2a2e 0 18%, #0c0c0e 19% 40%, #3a3a40 41% 44%, #141416 45% 70%, #4a4a52 71% 74%, #0a0a0c 75%)", transform: `scale(${1 + Math.min(1, pump) * 0.12})`, boxShadow: "0 0 50px rgba(0,0,0,0.8)" }} />)}
    {t > kr && Array.from({ length: 5 }, (_, j) => { const p = ((t - kr) * 1.6 + j / 5) % 1; return [-1, 1].map((s) => <div key={`${j}${s}`} style={{ position: "absolute", left: (s < 0 ? 60 : W - 60) - 120 - p * 500, top: 760 - 120 - p * 500, width: 240 + p * 1000, height: 240 + p * 1000, borderRadius: "50%", border: "6px solid #fff", clipPath: s < 0 ? "inset(0 0 0 50%)" : "inset(0 50% 0 0)", opacity: (1 - p) * 0.6 }} />); })}
    <Big t={t} a={kr - 0.05} b={gl - 0.1} text="KRACH!" y={290} size={230} mode="chrome" />
    {[[300, 520], [760, 430], [560, 690]].map(([x, y], j) => { const at = gl + j * 0.08; if (t < at) return null; return <svg key={j} width={260} height={260} viewBox="-50 -50 100 100" style={{ position: "absolute", left: x - 130, top: y - 130, transform: `scale(${1 + hit(t, at, 0.15) * 0.4})` }}>
      {Array.from({ length: 9 }, (_, r) => { const a = (r / 9) * Math.PI * 2 + random(`bh${j}${r}`); const l = 20 + random(`bhl${j}${r}`) * 28; return <line key={r} x1={0} y1={0} x2={Math.cos(a) * l} y2={Math.sin(a) * l} stroke="rgba(255,255,255,0.85)" strokeWidth={1.4} />; })}
      <circle r={7} fill="#0a0a0a" stroke="#ddd" strokeWidth={2} /><circle r={14} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={1} /></svg>; })}
    <AbsoluteFill style={{ background: PINK, mixBlendMode: "soft-light", opacity: hit(t, be, 0.5) * 0.9 }} /></div>); };
// „Vergifte mit Haaland die City“ (1) – toxic smoke, a city skyline turns green; Erling Haaland (user's photo) slams in behind them
const SKY = Array.from({ length: 18 }, (_, i) => ({ x: i * 62 - 20, w: 50 + random(`bw${i}`) * 40, h: 160 + random(`bh${i}`) * 380 }));
const Skyline: React.FC<{ t: number; lit: number; c: string }> = ({ t, lit, c }) => <svg width={W} height={700} style={{ position: "absolute", left: 0, top: 380 }}>
  {SKY.map((b, i) => <g key={i}><rect x={b.x} y={700 - b.h} width={b.w} height={b.h} fill="#06120a" stroke={c} strokeWidth={2} opacity={0.92} />
    {Array.from({ length: Math.floor(b.h / 40) }, (_, r) => [0, 1].map((cc) => <rect key={`${r}${cc}`} x={b.x + 8 + cc * (b.w / 2 - 4)} y={700 - b.h + 14 + r * 40} width={b.w / 2 - 16} height={14} fill={c} opacity={lit * (random(`wl${i}${r}${cc}${Math.floor(t * 4)}`) > 0.35 ? 0.9 : 0.15)} />))}</g>)}</svg>;
const Poison1: React.FC<{ t: number }> = ({ t }) => { const i = 7; const k = win(t, LS(i) - 0.1, LS(i + 1) - 0.15, 0.1, 0.2); if (k <= 0) return null; const hl = WS(i, 2) - 0.12; const p = eo(pr(t, hl, hl + 0.25)); const lit = eo(pr(t, WS(i, 4) - 0.1, WS(i, 4) + 0.2));
  return (<div style={{ opacity: k }}>
    <Skyline t={t} lit={lit} c={TOX} />
    {Array.from({ length: 12 }, (_, j) => { const q = ((t - LS(i)) * 0.5 + random(`ps${j}`)) % 1; return <div key={j} style={{ position: "absolute", left: random(`px${j}`) * 1100 - 250, top: 1300 - q * 900, width: 600, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(110,255,60,0.35), transparent 70%)", filter: "blur(24px)" }} />; })}
    {p > 0 && <div style={{ position: "absolute", left: CX - 520, top: 180, width: 1040, height: 585, transform: `scale(${lerp(1.6, 1, p)})`, opacity: p, filter: `drop-shadow(0 0 40px ${TOX}) saturate(1.1)` }}><Img src={staticFile("hand/img/haaland_cut.png")} style={{ width: "100%", height: "100%" }} /></div>}
    {p > 0 && <div style={{ position: "absolute", right: 60, top: 260, fontFamily: UNB, fontWeight: 900, fontSize: 260, color: "transparent", WebkitTextStroke: `5px ${TOX}`, opacity: p, filter: `drop-shadow(0 0 20px ${TOX})` }}>9</div>}</div>); };
// „Vergifte mit Haaland die City“ (2) – a turning biohazard sign, the photo as a black/white poster, CITY glitches
const Poison2: React.FC<{ t: number }> = ({ t }) => { const i = 11; const k = win(t, LS(i) - 0.1, LS(i + 1) - 0.15, 0.1, 0.2); if (k <= 0) return null; const hl = WS(i, 2) - 0.12; const p = eo(pr(t, hl, hl + 0.25)); const ct = WS(i, 4);
  return (<div style={{ opacity: k }}>
    <svg width={760} height={760} viewBox="-100 -100 200 200" style={{ position: "absolute", left: CX - 380, top: 160, transform: `rotate(${t * 30}deg)`, opacity: 0.55, filter: `drop-shadow(0 0 20px ${TOX})` }}>
      {[0, 120, 240].map((a) => <g key={a} transform={`rotate(${a})`}><circle cy={-42} r={38} fill="none" stroke={TOX} strokeWidth={10} /><circle cy={-58} r={22} fill="#000" /></g>)}<circle r={18} fill="none" stroke={TOX} strokeWidth={8} /></svg>
    {p > 0 && <div style={{ position: "absolute", left: CX - 470, top: 260, width: 940, height: 529, transform: `translateX(${(1 - p) * 600}px) rotate(${(1 - p) * 8}deg)`, filter: `grayscale(1) contrast(1.6) drop-shadow(0 0 30px ${TOX})` }}><Img src={staticFile("hand/img/haaland_cut.png")} style={{ width: "100%", height: "100%" }} /></div>}
    {t > ct - 0.1 && [0, 1, 2].map((s) => <div key={s} style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 200, color: [TOX, "#ff2af0", "#fff"][s], mixBlendMode: s < 2 ? "screen" : undefined, transform: `translateX(${(s - 1) * 14 * (1 + hit(t, ct, 0.3) * 3) * Math.sin(t * 40 + s)}px)`, opacity: 0.9 }}>CITY</div>)}</div>); };
// „Heute sind wir satt“ – gold confetti rains, SATT in gold
const Satt: React.FC<{ t: number }> = ({ t }) => { const i = 12; const k = win(t, LS(i) - 0.1, LS(i + 1) - 0.1, 0.1, 0.2); if (k <= 0) return null;
  return (<div style={{ opacity: k }}><Big t={t} a={WS(i, 3) - 0.05} b={LS(i + 1) - 0.15} text="SATT" y={300} size={300} mode="gold" />
    {Array.from({ length: 60 }, (_, j) => { const q = ((t - LS(i) + 0.2) * (0.35 + random(`cf${j}`) * 0.3) + random(`cfo${j}`) * 0.4) % 1.2; return <div key={j} style={{ position: "absolute", left: random(`cfx${j}`) * W, top: q * 1700 - 100, width: 14, height: 26, background: j % 3 ? GOLD : "#fff6d0", transform: `rotate(${t * 300 * (random(`cfr${j}`) - 0.5)}deg) rotateX(${t * 400}deg)`, opacity: 0.9, boxShadow: `0 0 10px ${GOLD}` }} />; })}</div>); };
// „Auf einen Na3na mit Safraoui“ – Moroccan zellige stars bloom behind them, mint tea pours from high up, steam
const Zellige: React.FC<{ op: number; t: number }> = ({ op, t }) => <svg width={W} height={1100} style={{ position: "absolute", left: 0, top: 160, opacity: op }}>
  <defs><pattern id="zl" width="160" height="160" patternUnits="userSpaceOnUse" patternTransform={`rotate(${t * 3})`}>
    <rect width={160} height={160} fill="#0b3a2c" /><g transform="translate(80 80)"><rect x={-44} y={-44} width={88} height={88} fill="#e8d9b0" /><rect x={-44} y={-44} width={88} height={88} fill="#e8d9b0" transform="rotate(45)" />
      <rect x={-30} y={-30} width={60} height={60} fill="#1a7a5a" /><rect x={-30} y={-30} width={60} height={60} fill="#1a7a5a" transform="rotate(45)" /><circle r={14} fill={GOLD} /></g>
    {[[0, 0], [160, 0], [0, 160], [160, 160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={22} fill="#c0392b" />)}</pattern>
    <radialGradient id="zm"><stop offset="0.3" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient><mask id="zmask"><rect width={W} height={1100} fill="url(#zm)" /></mask></defs>
  <rect width={W} height={1100} fill="url(#zl)" mask="url(#zmask)" /></svg>;
const Tea: React.FC<{ t: number }> = ({ t }) => { const i = 13; const k = win(t, LS(i) - 0.1, HS2.t + 0.05, 0.1, 0.25); if (k <= 0) return null; const nn = WS(i, 2) - 0.15; const z = eo(pr(t, nn, nn + 0.5)); const pour = pr(t, nn + 0.1, nn + 0.4);
  return (<div style={{ opacity: k }}><Zellige op={z * 0.75} t={t} />
    <svg width={520} height={900} viewBox="0 0 260 450" style={{ position: "absolute", left: 40, top: 220, opacity: z }}>
      <g transform="translate(60 30) rotate(28)"><path d="M20 60 Q20 20 70 20 Q120 20 120 60 L128 110 Q130 130 70 132 Q10 130 12 110 Z" fill="#d8dce0" stroke="#8a8e94" strokeWidth={2} /><path d="M120 70 Q160 60 178 26" fill="none" stroke="#c8ccd0" strokeWidth={9} strokeLinecap="round" />
        <path d="M54 20 Q70 -4 86 20 Z" fill="#c8ccd0" /><circle cx={70} cy={-2} r={7} fill="#d8dce0" /><path d="M20 70 Q-14 70 -10 100 Q-6 120 14 112" fill="none" stroke="#b8bcc0" strokeWidth={7} /></g>
      <path d={`M ${198} ${48} Q 200 ${150} 196 ${lerp(60, 360, pour)}`} fill="none" stroke="#c88a2a" strokeWidth={6} opacity={pour > 0 ? 0.9 : 0} />
      <path d="M168 360 L224 360 L218 440 L174 440 Z" fill="rgba(255,255,255,0.25)" stroke="rgba(255,255,255,0.8)" strokeWidth={2} /><rect x={176} y={lerp(438, 380, pour)} width={40} height={lerp(0, 58, pour)} fill="#c8862a" opacity={0.85} />
      {[0, 1, 2].map((j) => <path key={j} d={`M${186 + j * 10} 350 q-8 -20 0 -40 q8 -20 0 -40`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.4 * pour * (0.5 + 0.5 * Math.sin(t * 4 + j))} transform={`translate(0 ${-((t * 20 + j * 10) % 20)})`} />)}
      <path d="M196 352 q12 -18 26 -10 q-6 16 -26 10 Z" fill={MINT} opacity={pour} /></svg></div>); };
// Handshake impacts (the two daps). 1: freeze + white flash, shockwave, speed lines, sparks. 2: electric arcs, gold ring, SAFRAOUI in chrome
const Dap1: React.FC<{ t: number }> = ({ t }) => { const { t: h, x, y } = HS1; if (t < h - 0.05 || t > h + 1) return null;
  return (<><Burst t={t} at={h} x={x} y={y} c="#fff" n={36} len={1200} d={0.45} /><Ring t={t} at={h} x={x} y={y} c="#fff" d={0.45} r={800} w={28} /><Ring t={t} at={h + 0.08} x={x} y={y} c={TOX} d={0.55} r={1100} w={16} /><Sparks t={t} at={h} x={x} y={y} c={TOX} n={50} />
    <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}px ${y}px, #fff, rgba(255,255,255,0.4) 30%, transparent 60%)`, opacity: hit(t, h, 0.18) }} /></>); };
const Dap2: React.FC<{ t: number }> = ({ t }) => { const { t: h, x, y } = HS2; if (t < h - 0.05 || t > h + 1.6) return null;
  const arcs = Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * Math.PI * 2 + Math.floor(t * 20) * 0.7; let px = x, py = y; let d = `M${px} ${py}`; for (let s = 0; s < 8; s++) { px += Math.cos(a + (random(`ar${j}${s}${Math.floor(t * 20)}`) - 0.5) * 1.4) * 60; py += Math.sin(a + (random(`ay${j}${s}${Math.floor(t * 20)}`) - 0.5) * 1.4) * 60; d += ` L${px} ${py}`; } return d; });
  const el = win(t, h, h + 0.6, 0.02, 0.3);
  return (<><Big t={t} a={h} b={LS(14) - 0.2} text="SAFRAOUI" y={300} size={170} mode="chrome" />
    {el > 0 && <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: el }}>{arcs.map((d, j) => <path key={j} d={d} fill="none" stroke="#bfe6ff" strokeWidth={4} style={{ filter: "drop-shadow(0 0 10px #4ab0ff) drop-shadow(0 0 20px #4ab0ff)" }} />)}</svg>}
    <Ring t={t} at={h} x={x} y={y} c={GOLD} d={0.6} r={1200} w={30} /><Ring t={t} at={h + 0.1} x={x} y={y} c="#bfe6ff" d={0.6} r={900} w={12} /><Sparks t={t} at={h} x={x} y={y} c={GOLD} n={60} /></>); };
// „Lass' im Lafayette paar Tauis“ – the Galeries Lafayette glass dome glows above them, 1000-€ bundles rain, the balance drops
const Dome: React.FC<{ op: number; t: number }> = ({ op, t }) => <svg width={1000} height={560} viewBox="-500 -500 1000 560" style={{ position: "absolute", left: CX - 500, top: 170, opacity: op, filter: "drop-shadow(0 0 40px rgba(255,200,90,0.5))" }}>
  {Array.from({ length: 24 }, (_, i) => { const a0 = Math.PI + (i / 24) * Math.PI, a1 = Math.PI + ((i + 1) / 24) * Math.PI; const cs = ["#1a4a8a", "#c88a1a", "#7a1a2a", "#1a6a4a", "#d8a84a", "#2a2a6a"];
    return [0, 1, 2, 3].map((r) => { const r0 = 120 + r * 90, r1 = r0 + 90; return <path key={`${i}${r}`} d={`M${Math.cos(a0) * r0} ${Math.sin(a0) * r0} L${Math.cos(a0) * r1} ${Math.sin(a0) * r1} A${r1} ${r1} 0 0 1 ${Math.cos(a1) * r1} ${Math.sin(a1) * r1} L${Math.cos(a1) * r0} ${Math.sin(a1) * r0} A${r0} ${r0} 0 0 0 ${Math.cos(a0) * r0} ${Math.sin(a0) * r0} Z`}
      fill={cs[(i + r * 2) % 6]} opacity={0.55 + 0.35 * Math.sin(t * 2 + i * 0.5 + r)} stroke="#e8c070" strokeWidth={3} />; }); })}
  <path d="M-120 0 A120 120 0 0 1 120 0 Z" fill="#fff2c8" opacity={0.85} /><line x1={-480} y1={0} x2={480} y2={0} stroke="#e8c070" strokeWidth={8} /></svg>;
const Lafayette: React.FC<{ t: number }> = ({ t }) => { const i = 14; const k = win(t, LS(i) - 0.1, LS(i + 1) - 0.1, 0.1, 0.2); if (k <= 0) return null; const d = eo(pr(t, WS(i, 2) - 0.2, WS(i, 2) + 0.3)); const tu = WS(i, 4) - 0.1; const bal = Math.round(lerp(12000, 7000, eio(pr(t, tu, tu + 0.8))));
  return (<div style={{ opacity: k }}><Dome op={d} t={t} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: MONO, fontSize: 64, color: t > tu ? "#ff6a6a" : "#fff", textShadow: "0 0 20px rgba(0,0,0,0.8)", opacity: d }}>{bal.toLocaleString("de-DE")} €</div>
    {t > tu && Array.from({ length: 16 }, (_, j) => { const at = tu + j * 0.05; const q = pr(t, at, at + 1.3); if (q <= 0) return null; const x = 80 + random(`nx${j}`) * 900;
      return <div key={j} style={{ position: "absolute", left: x - 110, top: lerp(-150, 1700, q), width: 220, height: 110, borderRadius: 8, background: "linear-gradient(135deg,#e8b45a,#c8862a)", border: "3px solid #fff2c8", transform: `rotate(${(random(`nr${j}`) - 0.5) * 80 + t * 90 * (j % 2 ? 1 : -1)}deg)`, boxShadow: "0 10px 20px rgba(0,0,0,0.4)" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 30, background: "#fff", opacity: 0.85 }} /><div style={{ position: "absolute", left: 0, right: 0, top: 30, textAlign: "center", fontFamily: MONO, fontSize: 24, color: "#5a3a0a" }}>1.000 €</div></div>; })}</div>); };
// „Haaland X HoodBlaq“ – collab title card slams · „Antoine Griezmann“ – the user's photo of Griezmann with the French tricolour waving behind
const Collab: React.FC<{ t: number }> = ({ t }) => { const i = 15; const k = win(t, LS(i) - 0.1, WS(i, 3) - 0.1, 0.05, 0.2); if (k <= 0) return null; const a = eo(pr(t, LS(i) - 0.1, LS(i) + 0.15)), b = eo(pr(t, WS(i, 2) - 0.1, WS(i, 2) + 0.15)), x = eo(pr(t, WS(i, 1) - 0.1, WS(i, 1) + 0.1));
  return (<div style={{ opacity: k }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 280, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 150, color: "#fff", transform: `translateX(${(1 - a) * -900}px)`, textShadow: "0 0 40px rgba(255,255,255,0.5)" }}>HAALAND</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 130, color: RED, transform: `scale(${lerp(3, 1, x)}) rotate(${(1 - x) * 90}deg)`, opacity: x, textShadow: `0 0 40px ${RED}` }}>×</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 140, color: "transparent", WebkitTextStroke: "4px #fff", transform: `translateX(${(1 - b) * 900}px)` }}>HOODBLAQ</div></div>); };
const Griezmann: React.FC<{ t: number }> = ({ t }) => { const i = 15; const g = WS(i, 3) - 0.15; const k = win(t, g, LS(16) - 0.1, 0.05, 0.25); if (k <= 0) return null; const p = eo(pr(t, g, g + 0.35));
  return (<div style={{ opacity: k }}>
    <svg width={W} height={900} style={{ position: "absolute", left: 0, top: 160, opacity: 0.85 * p }}>{["#1a3aa8", "#ffffff", "#e8202a"].map((c, j) => <path key={j} d={`M${j * 360} 0 ${Array.from({ length: 10 }, (_, s) => `L${j * 360 + Math.sin(t * 4 + s * 0.8 + j) * 20} ${s * 100}`).join(" ")} L${j * 360 + 360 + Math.sin(t * 4 + 9 * 0.8 + j) * 20} 900 ${Array.from({ length: 10 }, (_, s) => `L${j * 360 + 360 + Math.sin(t * 4 + (9 - s) * 0.8 + j + 1) * 20} ${(9 - s) * 100}`).join(" ")} Z`} fill={c} opacity={0.75} />)}</svg>
    <div style={{ position: "absolute", left: CX - 540, top: 300, width: 1080, height: 608, transform: `translateY(${(1 - p) * 300}px) scale(${lerp(1.3, 1, p)})`, opacity: p, filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.6))" }}><Img src={staticFile("hand/img/griezmann_cut.png")} style={{ width: "100%", height: "100%" }} /></div>
    <div style={{ position: "absolute", right: 50, top: 220, fontFamily: UNB, fontWeight: 900, fontSize: 240, color: "#fff", opacity: p, textShadow: "0 0 30px rgba(40,80,255,0.8)" }}>7</div></div>); };
// „in mei'm Handschuhfach Automatik scharf“ – a glovebox flaps open (red glow inside), laser lines sweep, the crosshair locks: SCHARF
const Glovebox: React.FC<{ t: number }> = ({ t }) => { const i = 16; const k = win(t, LS(i) - 0.1, LS(i + 1) - 0.1, 0.05, 0.2); if (k <= 0) return null; const op = eio(pr(t, WS(i, 3) - 0.1, WS(i, 3) + 0.35)); const au = WS(i, 4), sc = WS(i, 5);
  return (<div style={{ opacity: k }}>
    <div style={{ position: "absolute", left: CX - 380, top: 230, width: 760, height: 420, perspective: 900 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "radial-gradient(circle at 50% 70%, rgba(255,30,30,0.85), #200404 70%)", boxShadow: `0 0 ${60 * op}px rgba(255,30,30,0.8)` }} />
      {op > 0.5 && <div style={{ position: "absolute", left: 160, top: 160 }}><Glock t={t} x={220} y={150} at={au} /></div>}
      <div style={{ position: "absolute", inset: 0, borderRadius: 24, background: "linear-gradient(#2a2c30,#121316)", border: "3px solid #4a4e56", transformOrigin: "50% 100%", transform: `rotateX(${-op * 100}deg)` }}>
        <div style={{ position: "absolute", left: "50%", top: 40, width: 90, height: 18, marginLeft: -45, borderRadius: 9, background: "#5a5e66" }} /></div></div>
    {t > au - 0.1 && [0, 1, 2].map((j) => { const ang = -30 + j * 30 + Math.sin(t * 2 + j) * 12; return <div key={j} style={{ position: "absolute", left: CX, top: 640, width: 1400, height: 3, background: `linear-gradient(90deg, ${RED}, transparent)`, transformOrigin: "0 50%", transform: `rotate(${180 + ang}deg)`, opacity: 0.8, boxShadow: `0 0 10px ${RED}` }} />; })}
    {t > sc - 0.1 && <svg width={500} height={500} viewBox="-100 -100 200 200" style={{ position: "absolute", left: CX - 250, top: 640, transform: `scale(${lerp(2, 1, eo(pr(t, sc - 0.1, sc + 0.15)))}) rotate(${(1 - eo(pr(t, sc - 0.1, sc + 0.2))) * 90}deg)` }}>
      <circle r={70} fill="none" stroke={RED} strokeWidth={4} /><circle r={4} fill={RED} />{[0, 90, 180, 270].map((r) => <line key={r} x1={0} y1={-90} x2={0} y2={-40} stroke={RED} strokeWidth={5} transform={`rotate(${r})`} />)}
      <text y={110} textAnchor="middle" fontFamily={UNB} fontSize={28} fill={RED}>SCHARF</text></svg>}</div>); };
// „In Richtung Frankreich, Marseille“ – map: the route from Frankfurt down to Marseille draws itself · „Pablo“ – the user's Pablo can spins in with pouches · „Kiesstrand“ – sunset over the sea
const COUNTRIES = feature(c50 as never, (c50 as unknown as { objects: { countries: never } }).objects.countries) as unknown as { features: { properties: { name: string } }[] };
const MAPF = COUNTRIES.features.filter((f) => ["France", "Germany", "Switzerland", "Italy", "Spain", "Belgium", "Netherlands", "Luxembourg", "Austria"].includes(f.properties.name));
const Route: React.FC<{ t: number }> = ({ t }) => { const i = 17; const k = win(t, LS(i) - 0.1, WS(i, 8) - 0.15, 0.1, 0.25); if (k <= 0) return null;
  const proj = geoMercator().center([6.5, 46.8]).scale(2600).translate([CX, 520]); const gp = geoPath(proj); const A = proj([8.68, 50.11])!, B = proj([5.37, 43.3])!;
  const dr = eio(pr(t, WS(i, 1), WS(i, 3) + 0.1)); const mx = (A[0] + B[0]) / 2 - 160, my = (A[1] + B[1]) / 2; const pin = eo(pr(t, WS(i, 3) - 0.1, WS(i, 3) + 0.2));
  return (<div style={{ position: "absolute", left: 40, right: 40, top: 200, height: 680, borderRadius: 30, overflow: "hidden", background: "rgba(6,16,30,0.82)", border: "2px solid rgba(255,255,255,0.15)", opacity: k }}>
    <svg width={1000} height={680} style={{ position: "absolute", left: -40, top: -200 + 200 }}>{MAPF.map((f, j) => <path key={j} d={gp(f as never) ?? ""} fill={f.properties.name === "France" ? "rgba(42,123,255,0.35)" : "rgba(255,255,255,0.06)"} stroke={f.properties.name === "France" ? "#7ab0ff" : "rgba(255,255,255,0.3)"} strokeWidth={2} />)}
      <path d={`M${A[0]} ${A[1]} Q${mx} ${my} ${B[0]} ${B[1]}`} fill="none" stroke={GOLD} strokeWidth={6} strokeDasharray="14 10" pathLength={1000} strokeDashoffset={0} style={{ clipPath: `inset(0 0 ${100 - dr * 100}% 0)`, filter: `drop-shadow(0 0 8px ${GOLD})` }} />
      <circle cx={A[0]} cy={A[1]} r={12} fill="#fff" /><text x={A[0] + 18} y={A[1] + 8} fontFamily={MONO} fontSize={26} fill="#fff">FRANKFURT</text>
      {pin > 0 && <g transform={`translate(${B[0]} ${B[1]}) scale(${pin})`}><circle r={40} fill="none" stroke={GOLD} strokeWidth={3} opacity={1 - ((t * 1.5) % 1)} transform={`scale(${(t * 1.5) % 1 + 0.5})`} /><circle r={14} fill={GOLD} /><text x={22} y={-14} fontFamily={UNB} fontSize={40} fill="#fff">MARSEILLE</text></g>}</svg></div>); };
const Pablo: React.FC<{ t: number }> = ({ t }) => { const i = 17; const pa = WS(i, 8) - 0.12; const k = win(t, pa, HAND_S, 0.05, 0.3); if (k <= 0) return null; const p = eo(pr(t, pa, pa + 0.4)); const sea = eo(pr(t, WS(i, 10) - 0.2, WS(i, 10) + 0.6));
  return (<div style={{ opacity: k }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,120,60,0.55) 0%, rgba(255,170,90,0.35) 25%, transparent 45%)", opacity: sea, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: CX - 160, top: 250 - 160 + 60, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, #fff3c0, #ff9a3a 40%, transparent 70%)", opacity: sea * 0.9 }} />
    {[0, 2, 3].map((n, j) => { const a = (j / 3) * Math.PI * 2 + t * 0.8; const r = 380 * p; return <Img key={n} src={staticFile(`hand/img/snus_${n}.png`)} style={{ position: "absolute", left: CX + Math.cos(a) * r - 120, top: 560 + Math.sin(a) * r * 0.55 - 60, width: 240, transform: `rotate(${t * 70 + j * 120}deg)`, opacity: p, filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.5))" }} />; })}
    <div style={{ position: "absolute", left: CX - 260, top: 300, width: 520, height: 520, transform: `perspective(900px) rotateY(${(1 - p) * 540 + Math.sin(t * 1.5) * 14}deg) scale(${lerp(0.2, 1, p)})`, filter: "drop-shadow(0 30px 50px rgba(0,0,0,0.7)) drop-shadow(0 0 40px rgba(255,40,40,0.4))" }}><Img src={staticFile("hand/img/pablo_cut.png")} style={{ width: "100%", height: "100%" }} /></div></div>); };
const Beach: React.FC<{ t: number }> = ({ t }) => { const kb = WS(17, 10) - 0.2; const k = eo(pr(t, kb, kb + 0.6)) * (1 - pr(t, HAND_S - 0.4, HAND_S)); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1420, height: 500, opacity: k }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent, rgba(30,70,110,0.7) 30%, rgba(20,40,60,0.9))" }} />
    {Array.from({ length: 70 }, (_, j) => { const s = 18 + random(`pb${j}`) * 34; return <div key={j} style={{ position: "absolute", left: random(`pbx${j}`) * W - s / 2, top: 220 + random(`pby${j}`) * 260, width: s * 1.3, height: s, borderRadius: "50%", background: `hsl(30, 10%, ${40 + random(`pbl${j}`) * 35}%)`, boxShadow: "inset -4px -4px 8px rgba(0,0,0,0.4)" }} />; })}
    {[0, 1, 2].map((j) => <div key={j} style={{ position: "absolute", left: -50, right: -50, top: 120 + j * 40 + Math.sin(t * 2 + j) * 10, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.6)", filter: "blur(2px)" }} />)}</div>; };

/* ───── lyrics (lower third) ───── */
const ACC: Record<string, string> = { wiegen: "#7dff9a", gleich: RED, fäuste: RED, blaulicht: BLUE, demon: RED, leid: RED, bewiesen: GOLD, krach: RED, glock: "#fff", bébé: PINK, haaland: TOX, city: TOX,
  satt: GOLD, na3na: MINT, safraoui: GOLD, lafayette: GOLD, tauis: GOLD, hoodblaq: "#fff", griezmann: "#7ab0ff", scharf: RED, automatik: RED, marseille: GOLD, pablo: RED, kiesstrand: "#ffb070" };
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const i = LY.findIndex((l, n) => t >= l.words[0].s - 0.25 && t < (n + 1 < LY.length ? LY[n + 1].words[0].s - 0.15 : 99)); if (i < 0) return null;
  const L = LY[i]; const inK = eo(pr(t, L.words[0].s - 0.25, L.words[0].s)); const pa = /^\(?pa-/i.test(L.words[0].w); let ad = false;
  return (<div style={{ position: "absolute", left: 60, right: 140, bottom: 300, display: "flex", flexWrap: "wrap", columnGap: 16, rowGap: 2, alignItems: "baseline", opacity: inK * (1 - pr(t, HAND_S - 0.5, HAND_S)), transform: `translateY(${(1 - inK) * 24}px)` }}>
    {L.words.map((w, j) => { if (w.w.startsWith("(")) ad = true; const isAd = ad || pa; if (w.w.endsWith(")")) ad = false;
      const sung = t >= w.s - 0.1; const pop = hit(t, w.s - 0.1, 0.2); const c = ACC[key(w.w)];
      return <span key={j} style={{ fontFamily: isAd ? SERIF : SANS, fontStyle: isAd ? "italic" : "normal", fontWeight: isAd ? 400 : 900, fontSize: isAd ? 62 : 62, letterSpacing: "-0.02em", lineHeight: 1.08, color: sung ? (c && !isAd ? c : "#fff") : "rgba(255,255,255,0.3)", transform: `translateY(${-pop * 10}px) scale(${1 + pop * 0.12})`, display: "inline-block", textShadow: `0 3px 18px rgba(0,0,0,0.95)${c && sung ? `, 0 0 28px ${c}99` : ""}` }}>{w.w}</span>; })}
  </div>); };

/* ───── master ───── */
const FRZ = [HS1, HS2].map((h) => ({ ...h, a: h.t, b: h.t + 0.32 }));
const Vid: React.FC<{ src: string; transparent?: boolean; style: React.CSSProperties; t: number }> = ({ src, transparent, style, t }) => { const f = FRZ.find((z) => t >= z.a && t < z.b);
  return <Freeze frame={Math.round((f?.a ?? 0) * 60)} active={!!f}><OffthreadVideo src={staticFile(src)} transparent={transparent} muted style={style} /></Freeze>; };
export const Hand: React.FC = () => {
  const t = useT();
  const after = t >= DROP; const kick = KICKS.reduce((a, q) => a + (t >= q && t < q + 0.3 ? Math.exp(-(t - q) * 12) : 0), 0);
  const imp = hit(t, HS1.t, 0.3) + hit(t, HS2.t, 0.35) + hit(t, FIST_A + 0.08, 0.25) * 0.8 + hit(t, WS(5, 2), 0.25) + hit(t, WS(9, 5), 0.2) + hit(t, DROP, 0.4) * 1.5;
  const shake = (after ? 5 : 2) * Math.min(1.5, kick) + 22 * imp;
  const fz = FRZ.find((z) => t >= z.a - 0.02 && t < z.b + 0.25); const zk = fz ? eo(pr(t, fz.a - 0.02, fz.a + 0.08)) * (1 - eio(pr(t, fz.b, fz.b + 0.25))) : 0;
  const fzm = fistZoom(t); const fpos = fistPos(t);
  const s = 1.02 + (after ? 0.025 : 0.01) * Math.min(1, kick) + 0.2 * zk + 0.85 * fzm;
  const ox = fz ? fz.x : fzm > 0 ? fpos[0] : CX, oy = fz ? fz.y : fzm > 0 ? fpos[1] : 960;
  const tf = `translate(${Math.sin(t * 91) * shake}px, ${Math.cos(t * 77) * shake}px) scale(${s})`;
  const vf = `${grade(t)}${fzm > 0 ? ` grayscale(${fzm}) contrast(${1 + 0.45 * fzm}) brightness(${1 - 0.12 * fzm})` : ""}`;
  const vid: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", filter: vf };
  const flash = Math.max(hit(t, DROP, 0.25), hit(t, FIST_A + 0.06, 0.1) * 0.35, hit(t, HS1.t, 0.12) * 0.9, hit(t, LS(16) - 0.05, 0.15) * 0.5);
  const inv = t >= HS2.t && t < HS2.t + 0.07;
  const strobe = after && t < HAND_S - 1 ? Math.min(0.35, kick * 0.25) : 0;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("hand/song.mp3")} />
      <AbsoluteFill style={{ transform: tf, transformOrigin: `${ox}px ${oy}px`, filter: inv ? "invert(1)" : undefined }}>
        <Vid t={t} src="hand/base.mp4" style={vid} />
        {/* BEHIND the two */}
        <Scale t={t} /><Fists t={t} /><Police t={t} /><Demon t={t} /><Targets t={t} />
        <PaDa t={t} i={4} v={0} /><PaDa t={t} i={6} v={1} /><PaDa t={t} i={8} v={2} /><PaDa t={t} i={10} v={3} /><PaDa t={t} i={18} v={2} />
        <Krach1 t={t} /><Krach2 t={t} /><Poison1 t={t} /><Poison2 t={t} /><Satt t={t} /><Tea t={t} />
        <Lafayette t={t} /><Collab t={t} /><Griezmann t={t} /><Glovebox t={t} /><Route t={t} /><Pablo t={t} />
        <Vid t={t} src="hand/fg.webm" transparent style={{ ...vid, filter: `${vf} drop-shadow(0 0 24px rgba(0,0,0,0.5))` }} />
        {/* IN FRONT */}
        <DemonEyes t={t} /><Beach t={t} /><Dap1 t={t} /><Dap2 t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: strobe * 0.25, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 50%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.14 }}><svg width="100%" height="100%"><filter id={`hg${Math.floor(t * 30) % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 30) % 6} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#hg${Math.floor(t * 30) % 6})`} /></svg></AbsoluteFill>
      <Subs t={t} />
      <div style={{ position: "absolute", right: 48, top: 190, fontFamily: SANS, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.7)", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>@visualx.mp4</div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(1 - pr(t, 0, 0.2), eio(pr(t, HAND_S - 0.5, HAND_S))) }} />
    </AbsoluteFill>
  );
};
