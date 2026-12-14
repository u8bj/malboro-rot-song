// Music video edit (16:9, 1920×1080 @ 60 fps): the user's original performance video, with a person matte (MODNet) so the
// graphics live BETWEEN the studio wall and the rapper. Story: prison – „18 mois sans visite“. Every line gets its own motif
// behind him (giant type, bars, clock, tally, doors, parloir glass, alarm lights, the file, the sheet of paper…),
// word-synced subtitles in front, punch-ins on the beat, film grade. Watermark @mg.production.
import "@fontsource/unbounded/900.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const WS = (i: number, j: number) => LY[i].words[j].s;
const KICKS = (analysis as { kicks: number[] }).kicks;
export const MV_S = 38.75;
const UNB = '"Unbounded", sans-serif', SERIF = '"Instrument Serif", Georgia, serif', MONO = '"JetBrains Mono", monospace';
const PINK = "#ff3d8b", RED = "#ff2b3a", BLUE = "#3aa0ff";
const CUTS = [3.333, 7.333, 12.608, 19.975, 25.533, 34.775];
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const win = (t: number, a: number, b: number, fi = 0.25, fo = 0.3) => eo(pr(t, a - fi, a)) * (1 - eio(pr(t, b - fo, b)));

/* ───── generic giant word behind him ───── */
const Big: React.FC<{ t: number; a: number; b: number; text: string; x: number; y: number; size: number; color?: string; mode?: "outline" | "fill" | "serif"; rot?: number; track?: number }> = ({ t, a, b, text, x, y, size, color = "#fff", mode = "outline", rot = 0, track = 0.02 }) => {
  const k = win(t, a, b, 0.3, 0.35); if (k <= 0) return null; const fill = eio(pr(t, a, a + 0.45)); const grow = pr(t, a, b);
  const st: React.CSSProperties = { position: "absolute", left: x, top: y, fontFamily: mode === "serif" ? SERIF : UNB, fontStyle: mode === "serif" ? "italic" : "normal", fontWeight: mode === "serif" ? 400 : 900, fontSize: size, lineHeight: 0.9, whiteSpace: "nowrap", letterSpacing: `${track + 0.03 * grow}em`, transform: `rotate(${rot}deg) scale(${1 + 0.05 * grow})`, transformOrigin: "0 50%" };
  return (<div style={{ opacity: k, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined }}>
    {mode !== "serif" && <div style={{ ...st, color: "transparent", WebkitTextStroke: `4px ${color}`, opacity: 0.85 }}>{text}</div>}
    <div style={{ ...st, color, clipPath: mode === "serif" ? undefined : `inset(${100 - fill * 100}% 0 0 0)`, opacity: mode === "outline" ? 0.22 : 0.92, textShadow: mode === "serif" ? `0 0 40px ${color}` : undefined }}>{text}</div>
  </div>);
};

/* ═════ motifs (rendered behind the rapper) ═════ */
const Bars: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.05, 0.3); if (k <= 0) return null;
  return <>{Array.from({ length: 11 }, (_, i) => { const d = eo(pr(t, a + i * 0.025, a + 0.3 + i * 0.025)); return <div key={i} style={{ position: "absolute", left: 120 + i * 160, top: -1100 + d * 1100, width: 26, height: 1080, background: "linear-gradient(90deg,#1b1b1f,#7a7a82 45%,#26262b)", boxShadow: "8px 0 30px rgba(0,0,0,0.6)", opacity: 0.85 * k }} />; })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, height: 22, background: "linear-gradient(180deg,#5a5a62,#1b1b1f)", opacity: 0.8 * k * eo(pr(t, a + 0.25, a + 0.45)) }} /></>; };
const Clock: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.2, 0.3); if (k <= 0) return null; const spin = (t - a) * 2400 * (1 - eo(pr(t, a + 0.3, b)));
  return <svg width={760} height={760} viewBox="-100 -100 200 200" style={{ position: "absolute", left: 120, top: 160, opacity: 0.75 * k, transform: `scale(${lerp(0.8, 1, k)})` }}>
    <circle r={92} fill="rgba(0,0,0,0.25)" stroke="#e9e3da" strokeWidth={3} />{Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-84} x2={0} y2={-74} stroke="#e9e3da" strokeWidth={3} transform={`rotate(${i * 30})`} />)}
    <line x1={0} y1={8} x2={0} y2={-52} stroke="#e9e3da" strokeWidth={5} strokeLinecap="round" transform={`rotate(${spin / 12})`} /><line x1={0} y1={12} x2={0} y2={-74} stroke={PINK} strokeWidth={3} strokeLinecap="round" transform={`rotate(${spin})`} /><circle r={5} fill={PINK} /></svg>; };
const Tally: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.2, 0.3); if (k <= 0) return null; const n = Math.round(lerp(0, 18, eio(pr(t, a, a + 0.9))));
  return (<div style={{ opacity: k }}>
    <div style={{ position: "absolute", left: 90, top: 90, fontFamily: UNB, fontWeight: 900, fontSize: 440, lineHeight: 0.8, color: "transparent", WebkitTextStroke: `5px ${PINK}`, textShadow: `0 0 60px rgba(255,61,139,0.4)` }}>{n}</div>
    <div style={{ position: "absolute", left: 110, top: 470, fontFamily: MONO, fontSize: 46, letterSpacing: "0.5em", color: "#e9e3da" }}>MOIS</div>
    <svg width={900} height={200} style={{ position: "absolute", left: 100, top: 545, transform: "scale(0.8)", transformOrigin: "0 0" }}>{Array.from({ length: 18 }, (_, i) => { const g = Math.floor(i / 5), j = i % 5; const d = pr(t, a + i * 0.05, a + 0.1 + i * 0.05);
      return j === 4 ? <line key={i} x1={g * 150 + 0} y1={150} x2={g * 150 + 110} y2={30} stroke="#e9e3da" strokeWidth={6} strokeDasharray={170} strokeDashoffset={170 * (1 - d)} />
        : <line key={i} x1={g * 150 + 10 + j * 24} y1={20} x2={g * 150 + 10 + j * 24} y2={20 + 140 * d} stroke="#e9e3da" strokeWidth={6} strokeLinecap="round" />; })}</svg>
  </div>); };
const Doors: React.FC<{ t: number; a: number; slam: number; b: number }> = ({ t, a, slam, b }) => { const k = win(t, a, b, 0.2, 0.3); if (k <= 0) return null; const c = eio(pr(t, slam - 0.25, slam));
  const slab = (side: number) => <div style={{ position: "absolute", top: 0, bottom: 0, width: 980, [side < 0 ? "left" : "right"]: lerp(-980, -20, c), background: "linear-gradient(90deg,#2a2b30,#4a4b52 50%,#202125)", boxShadow: "0 0 60px rgba(0,0,0,0.8)", opacity: k }}>
    {[200, 520, 840].map((y) => <div key={y} style={{ position: "absolute", left: 60, right: 60, top: y, height: 14, background: "#16171a" }} />)}
    <div style={{ position: "absolute", [side < 0 ? "right" : "left"]: 80, top: 470, width: 120, height: 60, borderRadius: 10, background: "#101114", border: "3px solid #5c5d64" }} /></div>;
  return <>{slab(-1)}{slab(1)}</>; };
const Falling: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.05, 0.3); if (k <= 0) return null;
  return <>{Array.from({ length: 40 }, (_, i) => { const st = a + random(`f${i}`) * 0.5; const p = pr(t, st, st + 0.9); return <div key={i} style={{ position: "absolute", left: random(`fx${i}`) * 1900, top: lerp(-120, 1200, p * p), width: 30 + random(`fw${i}`) * 60, height: 90 + random(`fh${i}`) * 120, background: i % 3 ? "#e9e3da" : PINK, opacity: 0.55 * k, transform: `rotate(${p * 200 * (random(`fr${i}`) - 0.5)}deg)` }} />; })}</>; };
const Parloir: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.3, 0.3); if (k <= 0) return null;
  return (<div style={{ opacity: k }}>
    <div style={{ position: "absolute", left: 140, top: 90, width: 620, height: 820, border: "10px solid #6a6a72", background: "linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,61,139,0.12) 50%, rgba(255,255,255,0.04))", boxShadow: "inset 0 0 120px rgba(255,61,139,0.35), 0 0 80px rgba(255,61,139,0.25)" }}>
      <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: ((t * 180) % 900) - 200, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.18), transparent)", transform: "skewX(-15deg)" }} />
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 250 + (i % 3) * 40, top: 640 + Math.floor(i / 3) * 40, width: 14, height: 14, borderRadius: 7, background: "#3a3a40" }} />)}
    </div>
    <div style={{ position: "absolute", left: 160, top: 940, fontFamily: MONO, fontSize: 36, letterSpacing: "0.5em", color: "#e9e3da" }}>PARLOIR</div>
  </div>); };
const Lock: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.2, 0.3); if (k <= 0) return null; const shut = eio(pr(t, a + 0.6, a + 0.9));
  return (<div style={{ opacity: k }}>
    {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 80, top: 120 + i * 140, fontFamily: UNB, fontWeight: 900, fontSize: 96, color: "transparent", WebkitTextStroke: `2px rgba(233,227,218,${0.6 - i * 0.08})`, whiteSpace: "nowrap", transform: `translateX(${Math.sin(t * 2 + i) * 30 - i * 20}px)`, opacity: pr(t, a + 1.1 + i * 0.25, a + 1.3 + i * 0.25) }}>BLOQUER LA PORTE</div>)}
    <svg width={360} height={460} viewBox="0 0 36 46" style={{ position: "absolute", left: 300, top: 260, opacity: 1 - pr(t, a + 1.2, a + 1.5) }}><path d={`M8 20 V${lerp(12, 13, shut)} a10 10 0 0 1 20 0 V${lerp(14, 20, shut)}`} fill="none" stroke="#e9e3da" strokeWidth={3.5} transform={`translate(0 ${-6 * (1 - shut)})`} /><rect x={3} y={20} width={30} height={24} rx={4} fill={shut > 0.5 ? PINK : "#e9e3da"} /><circle cx={18} cy={31} r={3} fill="#111" /></svg>
  </div>); };
const Alarm: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.1, 0.3); if (k <= 0) return null; const ph = Math.floor(t * 6) % 2;
  return <AbsoluteFill style={{ opacity: k, background: `radial-gradient(60% 80% at ${ph ? 15 : 85}% 40%, ${ph ? "rgba(255,40,50,0.55)" : "rgba(40,120,255,0.5)"}, transparent 70%)`, mixBlendMode: "screen" }} />; };
const Sheet: React.FC<{ t: number; a: number; b: number; write: number }> = ({ t, a, b, write }) => { const k = win(t, a, b, 0.3, 0.3); if (k <= 0) return null; const w = pr(t, write, write + 0.9);
  return (<div style={{ position: "absolute", left: 140, top: 140, width: 640, height: 820, background: "#f1ece2", transform: `rotate(-6deg) translateY(${(1 - k) * 200}px)`, boxShadow: "0 30px 80px rgba(0,0,0,0.6)", opacity: k }}>
    {Array.from({ length: 16 }, (_, i) => <div key={i} style={{ position: "absolute", left: 50, right: 50, top: 90 + i * 44, height: 2, background: "rgba(80,120,200,0.35)" }} />)}
    <svg width={640} height={820} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 8 }, (_, i) => { const d = cl(w * 8 - i); return <path key={i} d={`M60 ${130 + i * 88} ${Array.from({ length: 12 }, (_, j) => `q 20 ${-18 + ((i + j) % 3) * 8} 40 0`).join(" ")}`} fill="none" stroke="#1d2a55" strokeWidth={3} strokeDasharray={600} strokeDashoffset={600 * (1 - d)} />; })}</svg>
  </div>); };
const NoPhone: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.15, 0.25); if (k <= 0) return null;
  return <svg width={300} height={300} viewBox="0 0 24 24" style={{ position: "absolute", left: 820, top: 120, opacity: k * 0.9, transform: `scale(${lerp(1.4, 1, k)})` }}><rect x={7} y={2} width={10} height={20} rx={2} fill="none" stroke="#e9e3da" strokeWidth={1.2} /><line x1={3} y1={3} x2={21} y2={21} stroke={RED} strokeWidth={1.8} /></svg>; };
const Fiche: React.FC<{ t: number; a: number; b: number; stamp: number }> = ({ t, a, b, stamp }) => { const k = win(t, a, b, 0.25, 0.3); if (k <= 0) return null; const s = eio(pr(t, stamp - 0.05, stamp + 0.12));
  return (<div style={{ opacity: k }}>
    {Array.from({ length: 4 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((t - a) * 900 + i * 280) % 1100, height: 3, background: "rgba(255,40,60,0.8)", boxShadow: "0 0 20px rgba(255,40,60,0.9)" }} />)}
    <div style={{ position: "absolute", left: 150, top: 180, width: 620, height: 420, background: "#d9c79c", borderRadius: 6, transform: "rotate(-4deg)", boxShadow: "0 30px 70px rgba(0,0,0,0.5)", fontFamily: MONO, color: "#3a2f1a", padding: 40, boxSizing: "border-box" }}>
      <div style={{ fontSize: 26, letterSpacing: "0.3em" }}>FICHE · N° {Math.floor(102938 + t * 7)}</div>
      {[0, 1, 2, 3].map((i) => <div key={i} style={{ height: 14, marginTop: 34, width: `${80 - i * 12}%`, background: "rgba(58,47,26,0.35)" }} />)}
      <div style={{ position: "absolute", right: 40, bottom: 50, padding: "10px 24px", border: `6px solid ${RED}`, color: RED, fontFamily: UNB, fontWeight: 900, fontSize: 56, transform: `rotate(-12deg) scale(${lerp(2.2, 1, s)})`, opacity: s }}>FICHÉ</div>
    </div>
  </div>); };
const Sunrise: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.3, 0.3); if (k <= 0) return null; const r = eo(pr(t, a, a + 1.2));
  return <><AbsoluteFill style={{ opacity: k, background: `radial-gradient(45% 55% at 28% ${lerp(90, 45, r)}%, rgba(255,190,120,0.75), rgba(255,90,90,0.25) 45%, transparent 70%)`, mixBlendMode: "screen" }} />
    {Array.from({ length: 12 }, (_, i) => { const p = pr(t, a + 0.5 + i * 0.05, a + 1.2 + i * 0.05); return <div key={i} style={{ position: "absolute", left: 120 + i * 70, top: lerp(1080, -200, p), width: 4, height: 260, background: "linear-gradient(180deg, transparent, #ffd2a8)", opacity: k * (1 - p) }} />; })}</>; };
const Note: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.2, 0.25); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 160, top: 260, width: 600, height: 320, borderRadius: 18, background: "linear-gradient(135deg,#3f7fd1,#1d4a8f)", border: "6px solid #8fc0ff", transform: `rotate(${-8 + Math.sin(t * 3) * 3}deg) scale(${lerp(0.6, 1, k)})`, opacity: k, boxShadow: "0 0 60px rgba(80,150,255,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 130, color: "rgba(255,255,255,0.85)" }}>
    <div style={{ position: "absolute", left: 30, top: 24, width: 140, height: 140, borderRadius: "50%", border: "5px solid rgba(255,255,255,0.4)" }} />BLEU</div>; };
const Sparks: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => { const k = pr(t, t0, t0 + 1.0); if (k <= 0 || k >= 1) return null;
  return <>{Array.from({ length: 40 }, (_, i) => { const ang = random(`s${i}`) * Math.PI * 2; const d = eo(k) * (200 + random(`sd${i}`) * 500); return <div key={i} style={{ position: "absolute", left: 520 + Math.cos(ang) * d, top: 480 + Math.sin(ang) * d * 0.6 + k * k * 300, width: 14, height: 3, background: "#ffd9a0", boxShadow: "0 0 10px #ffb060", opacity: 1 - k, transform: `rotate(${ang}rad)` }} />; })}</>; };
const Dust: React.FC<{ t: number }> = ({ t }) => (<>{Array.from({ length: 60 }, (_, i) => { const y = (((random(`dy${i}`) * 1080 - t * (8 + random(`dv${i}`) * 20)) % 1080) + 1080) % 1080; return <div key={i} style={{ position: "absolute", left: random(`dx${i}`) * 1920 + Math.sin(t * 0.5 + i) * 20, top: y, width: 3, height: 3, borderRadius: 2, background: "#ffe6c8", opacity: 0.25 + 0.3 * random(`do${i}`) }} />; })}</>);
const Beam: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.4, 0.6); if (k <= 0) return null;
  return <div style={{ position: "absolute", left: 700, top: -200, width: 700, height: 1500, background: "linear-gradient(180deg, rgba(255,220,180,0.35), transparent 75%)", clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)", transform: `rotate(${Math.sin(t * 0.6) * 8}deg)`, transformOrigin: "50% 0", opacity: k, mixBlendMode: "screen" }} />; };

/* ───── behind-the-rapper layer, per line ───── */
const Behind: React.FC<{ t: number }> = ({ t }) => (<>
  <Dust t={t} /><Beam t={t} a={0.2} b={4.4} />
  <Big t={t} a={WS(0, 3)} b={7.4} text="GALÈRES" x={70} y={300} size={300} color="#e9e3da" />
  <Bars t={t} a={WS(1, 0) - 0.05} b={9.4} /><Clock t={t} a={WS(1, 7) - 0.1} b={10.7} />
  <Tally t={t} a={WS(2, 0) - 0.05} b={13.0} /><Big t={t} a={WS(2, 8)} b={13.2} text="famille" x={760} y={760} size={170} color={PINK} mode="serif" />
  <Big t={t} a={WS(3, 3) - 0.05} b={16.3} text="PRISON" x={60} y={330} size={330} color="#e9e3da" /><Doors t={t} a={WS(3, 5)} slam={WS(3, 8)} b={16.5} />
  <Big t={t} a={WS(4, 0)} b={18.3} text="SUBVENIR" x={60} y={380} size={210} color="#e9e3da" /><Falling t={t} a={WS(4, 5)} b={18.4} />
  <Big t={t} a={WS(5, 0)} b={19.3} text="2 ANS" x={90} y={330} size={330} color={PINK} mode="fill" /><Parloir t={t} a={WS(5, 4)} b={21.6} />
  <Lock t={t} a={WS(6, 4) - 0.2} b={25.3} />
  <Alarm t={t} a={WS(7, 0) - 0.05} b={27.4} /><Big t={t} a={WS(7, 1)} b={26.6} text="ELAC" x={80} y={300} size={380} color={RED} mode="fill" /><Big t={t} a={WS(7, 8)} b={27.45} text="château" x={90} y={330} size={260} color="#e9e3da" mode="serif" />
  <NoPhone t={t} a={WS(8, 3)} b={29.3} /><Sheet t={t} a={WS(8, 0)} b={29.35} write={WS(8, 4)} />
  <Fiche t={t} a={WS(9, 0)} b={31.25} stamp={WS(9, 6)} />
  <Sunrise t={t} a={WS(10, 3) - 0.1} b={33.0} /><Big t={t} a={WS(10, 7)} b={33.0} text="UN PLAN" x={90} y={560} size={190} color="#ffd2a8" />
  <Note t={t} a={WS(11, 2) - 0.05} b={34.4} /><Big t={t} a={WS(11, 6)} b={35.6} text="OUTILS" x={70} y={330} size={330} color="#d9e2ea" mode="fill" />
  <Big t={t} a={WS(12, 0)} b={37.3} text="OUTILS" x={70} y={330} size={330} color="#d9e2ea" /><Big t={t} a={WS(12, 9) - 0.1} b={38.75} text="utile ?" x={110} y={300} size={300} color="#e9e3da" mode="serif" />
</>);

/* ───── word-synced subtitles in front ───── */
const ACC: Record<string, string> = { galères: PINK, cellule: PINK, mois: PINK, prison: PINK, portes: PINK, parlu: PINK, porte: PINK, elac: RED, château: PINK, feuille: PINK, fiche: RED, plan: PINK, bleu: BLUE, outils: PINK, utile: PINK };
const key = (w: string) => w.replace(/[^\p{L}\d']/gu, "").toLowerCase().replace(/^.*'/, "");
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const i = LY.findIndex((l, n) => t >= l.words[0].s - 0.25 && t < (n + 1 < LY.length ? LY[n + 1].words[0].s - 0.2 : 99)); if (i < 0) return null;
  const L = LY[i]; const inK = eo(pr(t, L.words[0].s - 0.25, L.words[0].s)); let ad = false;
  return (<div style={{ position: "absolute", left: 190, right: 700, bottom: 165, display: "flex", flexWrap: "wrap", columnGap: 18, rowGap: 4, alignItems: "baseline", opacity: inK, transform: `translateY(${(1 - inK) * 20}px)` }}>
    <div style={{ width: "100%", height: 4, marginBottom: 14, background: `linear-gradient(90deg, ${PINK}, transparent)`, transformOrigin: "0 50%", transform: `scaleX(${inK})` }} />
    {L.words.map((w, j) => { if (w.w.startsWith("(")) ad = true; const isAd = ad; if (w.w.endsWith(")")) ad = false;
      const sung = t >= w.s - 0.05; const pop = hit(t, w.s - 0.05, 0.2); const c = ACC[key(w.w)];
      return <span key={j} style={{ fontFamily: isAd ? SERIF : SANS, fontStyle: isAd ? "italic" : "normal", fontWeight: isAd ? 400 : 800, fontSize: isAd ? 42 : 62, letterSpacing: "-0.015em", color: sung ? (c && !isAd ? c : "#fff") : "rgba(255,255,255,0.32)", transform: `translateY(${-pop * 6}px) scale(${1 + 0.08 * pop})`, display: "inline-block", textShadow: "0 4px 18px rgba(0,0,0,0.75)" }}>{w.w}</span>; })}
  </div>);
};

/* ───── master ───── */
const GRADE = "contrast(1.12) saturate(1.12) brightness(1.02)";
export const Mv: React.FC = () => {
  const t = useT();
  const kick = KICKS.reduce((a, q) => a + (t >= q && t < q + 0.25 ? Math.exp(-(t - q) * 14) : 0), 0);
  const lineHit = LY.reduce((a, l) => a + hit(t, l.words[0].s, 0.35), 0);
  const cutHit = CUTS.reduce((a, c) => a + hit(t, c, 0.25), 0);
  const s = 1 + 0.012 * kick + 0.035 * lineHit + 0.02 * Math.sin(t * 0.25) * 0.5; const sk = 10 * lineHit + 5 * kick;
  const tf = `translate(${Math.sin(t * 91) * sk}px, ${Math.cos(t * 77) * sk}px) scale(${s})`;
  const vid: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", filter: GRADE };
  const alarm = t > WS(7, 0) - 0.05 && t < 27.4;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("mv/song.mp3")} />
      <AbsoluteFill style={{ transform: tf }}>
        <OffthreadVideo src={staticFile("mv/base.mp4")} muted style={vid} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,60,80,0.35), rgba(40,10,20,0.25))", mixBlendMode: "soft-light" }} />
        <Behind t={t} />
        <OffthreadVideo src={staticFile("mv/fg.webm")} transparent muted style={{ ...vid, filter: `${GRADE}${alarm ? ` drop-shadow(0 0 30px ${Math.floor(t * 6) % 2 ? "rgba(255,40,50,0.7)" : "rgba(40,120,255,0.7)"})` : " drop-shadow(0 0 24px rgba(0,0,0,0.55))"}` }} />
        <Sparks t={t} t0={WS(11, 6)} />
      </AbsoluteFill>
      {/* film finish: halation glow, rgb split on the cuts, flash, vignette, grain */}
      {cutHit > 0.05 && <AbsoluteFill style={{ transform: `translateX(${12 * cutHit}px)`, mixBlendMode: "screen", opacity: 0.5 * cutHit }}><OffthreadVideo src={staticFile("mv/base.mp4")} muted style={{ ...vid, filter: "url(#mvRed)" }} /></AbsoluteFill>}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(0.7, 0.55 * cutHit + 0.25 * lineHit) }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.14 }}><svg width="100%" height="100%"><filter id={`mg${Math.floor(t * 30) % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 30) % 8} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#mg${Math.floor(t * 30) % 8})`} /></svg></AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="mvRed"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter></svg>
      <Subs t={t} />
      <div style={{ position: "absolute", right: 48, bottom: 40, fontFamily: SANS, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.55)", textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>@mg.production</div>
    </AbsoluteFill>
  );
};
