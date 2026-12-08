// Demon Slayer edit v3 – clean song, cuts locked to the beat grid. The picture is generated from the remix's own event list (ds/remix_events.json,
// written by scripts/ds_remix.py): every stutter = a visual repeat, drop/bass = zoom punch + impact frame + shake,
// half-time = slow motion, backspin/reverse = video running backwards, gate chops = black chops, vinyl stop = freeze,
// filter sweeps = blur/brightness ramps, double-time = half-beat velocity cuts. 1920×1080 @ 60 fps.
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/unbounded/900.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";
import wordsJson from "./lyrics/whisper_words.json";
import { SANS, cl, pr, eo, lerp, useT } from "../viral/shared/StoryKit";

const SERIF = '"Instrument Serif", Georgia, serif';
const FPS = 60; const BEAT = 0.4545, BAR = 4 * BEAT, D0 = 9.579;
export const DS_S = 41.45;
const bar = (n: number) => D0 + n * BAR;
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);

type Grade = "intro" | "bw" | "fire" | "red" | "dream" | "cold" | "warm" | "strobe" | "impact";
type Src = { v: 1 | 2 | 3; from: number; eye?: [number, number] };
type Clip = Src & { at: number; end: number; rate?: number; grade: Grade; zoom?: [number, number]; focus?: [number, number]; eyeOut?: boolean;
  flash?: boolean; whipIn?: number; whipOut?: number; rgb?: boolean; shake?: number; impact?: boolean; vel?: boolean; reverse?: boolean; spin?: boolean; blurRamp?: [number, number]; satRamp?: [number, number]; ghost?: boolean };
const FILES = { 1: "ds/hd/v1.mp4", 2: "ds/hd/v2.mp4", 3: "ds/hd/v3.mp4" } as const; // enhanced: denoise, deband, lanczos to 1080p, CAS sharpening

/* ───── clip pools (the user's three videos, every scene) ───── */
const ACTION: Src[] = [
  { v: 3, from: 5.2 }, { v: 1, from: 0.0 }, { v: 3, from: 10.35 }, { v: 1, from: 1.3 }, { v: 3, from: 3.5 }, { v: 3, from: 9.3 }, { v: 1, from: 2.6 },
  { v: 3, from: 1.8 }, { v: 3, from: 13.6 }, { v: 1, from: 11.0 }, { v: 3, from: 14.55 }, { v: 3, from: 0.1 }, { v: 3, from: 11.8 }, { v: 3, from: 6.4 },
  { v: 1, from: 0.5 }, { v: 3, from: 4.2 }, { v: 1, from: 3.1 }, { v: 3, from: 10.9 }, { v: 1, from: 11.8 }, { v: 1, from: 6.4 }, { v: 3, from: 8.4 }, { v: 1, from: 1.8 },
];
const CALM: Src[] = [
  { v: 2, from: 4.7 }, { v: 1, from: 8.65 }, { v: 2, from: 13.3 }, { v: 2, from: 19.2 }, { v: 1, from: 4.05 }, { v: 2, from: 11.6 }, { v: 2, from: 22.3 },
  { v: 1, from: 5.95 }, { v: 2, from: 9.0 }, { v: 2, from: 1.2 }, { v: 1, from: 9.95 }, { v: 2, from: 25.2 }, { v: 2, from: 7.2 }, { v: 2, from: 2.7 }, { v: 2, from: 16.2 }, { v: 1, from: 7.6 },
];
const EYE = { demon: { v: 3, from: 7.85, eye: [0.64, 0.36] } as Src, snake: { v: 3, from: 11.75, eye: [0.73, 0.26] } as Src, mui: { v: 2, from: 22.3, eye: [0.662, 0.375] } as Src,
  tanjiro: { v: 1, from: 4.05, eye: [0.63, 0.39] } as Src, giyu: { v: 3, from: 0.15, eye: [0.5, 0.33] } as Src };
let ai = 0, ci = 0; const nextA = (): Src => ACTION[ai++ % ACTION.length]; const nextC = (): Src => CALM[ci++ % CALM.length];

/* ───── timeline: every cut on the song's own beat grid (132 BPM), impacts on the bar kicks and the drops ───── */
const C: Clip[] = [];
const at = (n: number, beat = 0) => bar(n) + beat * BEAT;
// intro (lyrics on screen) – soft, slow
C.push({ v: 2, from: 0.0, at: 0, end: 1.65, rate: 0.65, grade: "intro", zoom: [1.0, 1.1], focus: [0.6, 0.4] });
C.push({ v: 1, from: 8.65, at: 1.65, end: 3.25, rate: 0.6, grade: "intro", zoom: [1.12, 1.0], focus: [0.5, 0.35] });
// the silence before the drop: slow push into Muichiro's eye, then the drum pickup hits (8.82 · 9.01 · 9.13 · 9.45)
C.push({ ...EYE.mui, at: 7.76, end: 8.82, rate: 0.5, grade: "bw", zoom: [1.0, 2.2], focus: EYE.mui.eye });
C.push({ ...EYE.giyu, at: 8.82, end: 9.01, grade: "red", zoom: [1.5, 1.7], focus: EYE.giyu.eye, flash: true });
C.push({ ...EYE.tanjiro, at: 9.01, end: 9.13, grade: "bw", zoom: [1.6, 1.8], focus: EYE.tanjiro.eye, flash: true });
C.push({ ...EYE.snake, at: 9.13, end: 9.45, grade: "red", zoom: [1.6, 2.0], focus: EYE.snake.eye, flash: true });
C.push({ ...EYE.mui, at: 9.45, end: bar(0), grade: "bw", zoom: [2.5, 14], focus: EYE.mui.eye, flash: true });
// DROP 1 (bar 0): out of the red demon eye + impact; bars 0–2 one cut per beat
C.push({ ...EYE.demon, at: bar(0), end: at(0, 2), grade: "red", eyeOut: true, flash: true, rgb: true, shake: 30, impact: true });
const beats = (n0: number, n1: number, every: number, pool: () => Src, style: (k: number) => Partial<Clip>, skipFirst = 0) => {
  let k = 0; for (let x = n0 * 4 + skipFirst; x < n1 * 4; x += every) { const a2 = D0 + x * BEAT; const s = pool();
    const down = x % 4 === 0; C.push({ ...s, at: a2, end: a2 + every * BEAT, grade: "fire", zoom: k % 2 ? [1.22, 1.0] : [1.0, 1.18], flash: down || k % 2 === 1, shake: down ? 22 : 5, impact: false, ...style(k), ...(down ? { rgb: true } : {}) }); k++; } };
beats(0, 3, 1, nextA, (k) => ({ grade: k % 3 === 2 ? "red" : "fire", vel: k % 2 === 0 }), 2);
// bars 3–4 „Bei dir kann ich ich sein, verträumt“: emotional, two beats per shot, slow motion
beats(3, 5, 2, nextC, (k) => ({ grade: k % 2 ? "dream" : "warm", rate: 0.65, zoom: k % 2 ? [1.0, 1.12] : [1.12, 1.0] }));
// bars 5–7: action again, every beat; the last two beats before drop 2 on half beats
beats(5, 7, 1, nextA, (k) => ({ grade: k % 3 === 1 ? "cold" : "fire", vel: k % 2 === 1 }));
beats(7, 7.5, 1, nextA, (k) => ({ grade: "red", vel: true }));
for (let h = 0; h < 3; h++) { const s = nextA(); C.push({ ...s, at: at(7, 2 + h / 2), end: at(7, 2.5 + h / 2), grade: h % 2 ? "bw" : "red", zoom: [1.2, 1.0], flash: true, shake: 10 }); }
C.push({ ...EYE.snake, at: at(7, 3.5), end: bar(8), grade: "red", zoom: [2, 14], focus: EYE.snake.eye, flash: true });
// DROP 2 (bar 8): out of the snake's eye + impact; bars 8–10 every beat
C.push({ ...EYE.snake, at: bar(8), end: at(8, 2), grade: "red", eyeOut: true, flash: true, rgb: true, shake: 30, impact: true });
beats(8, 11, 1, nextA, (k) => ({ grade: k % 3 === 1 ? "red" : "fire", vel: k % 2 === 1 }), 2);
// bars 11–13: calm again, two beats per shot
beats(11, 14, 2, nextC, (k) => ({ grade: k % 2 ? "dream" : "warm", rate: 0.65, zoom: k % 2 ? [1.0, 1.12] : [1.12, 1.0] }));
// bars 14–16: final run, every beat, impact on bar 14
C.push({ ...EYE.tanjiro, at: bar(14), end: at(14, 2), grade: "fire", eyeOut: true, flash: true, rgb: true, shake: 26, impact: true });
beats(14, 17, 1, nextA, (k) => ({ grade: k % 3 === 2 ? "red" : "fire", vel: k % 2 === 0 }), 2);
// last bar: slow, warm, fade
C.push({ v: 2, from: 25.3, at: bar(17), end: DS_S, rate: 0.5, grade: "warm", zoom: [1.0, 1.15], focus: [0.5, 0.4] });

// whip pans at the section changes (out of the action into the calm parts and back)
for (const tb of [bar(3), bar(11)]) { const o = C.filter((c) => Math.abs(c.end - tb) < 0.01).pop(); const n = C.find((c) => Math.abs(c.at - tb) < 0.01); if (o) o.whipOut = -1; if (n) n.whipIn = 1; }
const BASS = Array.from({ length: 18 }, (_, n) => bar(n)); // the kick on every bar downbeat
const IMPACT_T = [bar(0), bar(8), bar(14)];

/* ───── rendering ───── */
// film looks: base curve (CSS filter) + split-toning layers (soft-light / multiply / lighten) + bloom amount
type Look = { f: string; ov: [string, string, number][]; bloom: number };
const LOOK = (g: Grade, t: number): Look => (({
  intro: { f: "saturate(0.75) contrast(1.05) brightness(0.96)", ov: [["linear-gradient(180deg,#1f5f86,#0c2236)", "soft-light", 0.6], ["#1a2633", "lighten", 0.12]], bloom: 0.28 },
  bw: { f: "grayscale(1) contrast(1.55) brightness(1.04)", ov: [["linear-gradient(180deg,#5a5a5a,#000)", "soft-light", 0.35]], bloom: 0.3 },
  fire: { f: "contrast(1.22) saturate(1.3) brightness(1.02)", ov: [["linear-gradient(160deg,#ff9a3d 0%,#ff6a1a 45%,#0a6f86 100%)", "soft-light", 0.55], ["radial-gradient(ellipse at 50% 120%, rgba(0,90,120,0.55), transparent 60%)", "multiply", 0.6]], bloom: 0.38 },
  red: { f: "contrast(1.38) saturate(1.15) brightness(0.94) hue-rotate(-10deg)", ov: [["#b3001b", "soft-light", 0.6], ["radial-gradient(ellipse at 50% 50%, transparent 40%, #2a0008 100%)", "multiply", 0.85]], bloom: 0.32 },
  cold: { f: "contrast(1.18) saturate(1.1)", ov: [["linear-gradient(180deg,#0b7b97,#06233a)", "soft-light", 0.6]], bloom: 0.25 },
  dream: { f: "contrast(0.98) saturate(1.12) brightness(1.05)", ov: [["linear-gradient(180deg,#ffc7a3,#a7b9ff)", "soft-light", 0.55], ["#2a2430", "lighten", 0.1]], bloom: 0.55 },
  warm: { f: "sepia(0.12) saturate(1.2) contrast(1.06)", ov: [["linear-gradient(170deg,#ffb35a,#ff6e4a 70%,#5a2a6a)", "soft-light", 0.55]], bloom: 0.45 },
  strobe: { f: Math.floor(t * 15) % 2 ? "grayscale(1) contrast(1.8)" : "saturate(1.5) contrast(1.4)", ov: [], bloom: 0.2 },
  impact: { f: "grayscale(1) contrast(6) brightness(1.2)", ov: [], bloom: 0 },
}) as Record<Grade, Look>)[g];
const gradeCss = (g: Grade, t: number) => LOOK(g, t).f;

// a single source frame (we compute the exact source second ourselves → velocity, reverse, freeze are all possible)
const Frame: React.FC<{ v: 1 | 2 | 3; sec: number; style?: React.CSSProperties }> = ({ v, sec, style }) => (
  <OffthreadVideo src={staticFile(FILES[v])} startFrom={Math.max(0, Math.round(sec * FPS))} playbackRate={0.0001} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...style }} />
);
const Shot: React.FC<{ c: Clip; t: number }> = ({ c, t }) => {
  const k = pr(t, c.at, c.end); const d = c.end - c.at; const rel = t - c.at;
  let s = 1, ox = 50, oy = 50; const f = c.focus ?? c.eye ?? [0.5, 0.5];
  if (c.zoom) { s = lerp(c.zoom[0], c.zoom[1], eio(k)); ox = f[0] * 100; oy = f[1] * 100; }
  if (c.eyeOut && c.eye) { const z = eo(pr(t, c.at, c.at + Math.min(0.55, d * 0.7))); s = lerp(14, 1.0, z); ox = c.eye[0] * 100; oy = c.eye[1] * 100; }
  const kick = BASS.reduce((a, q) => a + (t >= q && t < q + 0.3 ? Math.exp(-(t - q) * 12) : 0), 0);
  const pump = 1 + 0.05 * kick + (c.flash ? 0.05 * hit(t, c.at, 0.2) : 0);
  const sk = (c.shake ?? 0) * hit(t, c.at, 0.35) + kick * 14; const sx = Math.sin(t * 97) * sk, sy = Math.cos(t * 83) * sk;
  const rgb = c.rgb ? Math.max(hit(t, c.at, 0.35), 0.6 * kick) : 0;
  const imp = c.impact && rel < 0.08; const blur = c.blurRamp ? lerp(c.blurRamp[0], c.blurRamp[1], k) : 0; const sat = c.satRamp ? lerp(c.satRamp[0], c.satRamp[1], k) : 1;
  const wIn = c.whipIn ? (1 - eo(pr(t, c.at, c.at + 0.14))) * c.whipIn : 0; const wOut = c.whipOut ? eio(pr(t, c.end - 0.12, c.end)) * c.whipOut : 0; const whip = wIn + wOut;
  const spin = c.spin ? -360 * eio(k) : 0; const velBlur = c.spin ? 10 * Math.sin(Math.PI * k) : 0;
  const rate = c.rate ?? 1; let srcT: number;
  if (c.reverse) srcT = c.from + Math.max(0, d - rel) * rate;
  else if (c.vel) { const split = d * 0.4; srcT = rel < split ? c.from + rel * 2.2 : c.from + split * 2.2 + (rel - split) * 0.4; }
  else srcT = c.from + rel * rate;
  return (
    <AbsoluteFill style={{ overflow: "hidden", filter: `${imp ? gradeCss("impact", t) + " invert(1)" : gradeCss(c.grade, t)} saturate(${sat.toFixed(3)})${blur > 0.2 ? ` blur(${blur.toFixed(2)}px)` : ""}${velBlur > 0.5 ? ` blur(${velBlur.toFixed(2)}px)` : ""}${Math.abs(whip) > 0.02 ? ` blur(${(Math.abs(whip) * 30).toFixed(1)}px)` : ""}` }}>
      <AbsoluteFill style={{ transform: `translate(${sx + whip * 900}px,${sy}px) rotate(${spin}deg) scale(${s * pump * (c.spin ? 1.4 : 1)})`, transformOrigin: `${ox}% ${oy}%` }}>
        <Frame v={c.v} sec={srcT} />
        {!imp && LOOK(c.grade, t).bloom > 0 && <AbsoluteFill style={{ mixBlendMode: "screen", opacity: LOOK(c.grade, t).bloom, filter: "blur(26px) brightness(1.15) saturate(1.2)" }}><Frame v={c.v} sec={srcT} /></AbsoluteFill>}
        {c.ghost && [0.12, 0.24, 0.36].map((dl, i) => <AbsoluteFill key={i} style={{ opacity: 0.28 - i * 0.07, transform: `scale(${1 + 0.03 * (i + 1)})`, mixBlendMode: "screen" }}><Frame v={c.v} sec={Math.max(c.from, srcT - dl)} /></AbsoluteFill>)}
        {rgb > 0.03 && <AbsoluteFill style={{ transform: `translateX(${16 * rgb}px)`, mixBlendMode: "screen", opacity: 0.75 * rgb, filter: "url(#onlyRed)" }}><Frame v={c.v} sec={srcT} /></AbsoluteFill>}
        {rgb > 0.03 && <AbsoluteFill style={{ transform: `translateX(${-16 * rgb}px)`, mixBlendMode: "screen", opacity: 0.75 * rgb, filter: "url(#onlyCyan)" }}><Frame v={c.v} sec={srcT} /></AbsoluteFill>}
      </AbsoluteFill>
      {!imp && LOOK(c.grade, t).ov.map(([bg, mode, op], i) => <AbsoluteFill key={i} style={{ background: bg, mixBlendMode: mode as React.CSSProperties["mixBlendMode"], opacity: op }} />)}
    </AbsoluteFill>
  );
};

type W = { w: string; s: number; e: number };
const WORDS = (wordsJson as { words: W[] }[]).slice(0, 2).flatMap((seg) => seg.words).filter((w) => w.s < 7.5);
const Lyrics: React.FC<{ t: number }> = ({ t }) => {
  const line2 = t >= 3.15; const ws = WORDS.filter((w) => (line2 ? w.s >= 3.2 : w.s < 3.2)); const out = line2 ? eo(pr(t, 7.15, 7.7)) : eo(pr(t, 2.95, 3.2));
  if (t > 7.75) return null;
  const sz = line2 ? 96 : 76;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: line2 ? 450 : 820, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: line2 ? 28 + out * 60 : 22, rowGap: 10, padding: "0 200px", opacity: 1 - out, filter: out ? `blur(${out * 14}px)` : undefined, transform: line2 ? `scale(${1 + 0.06 * eo(pr(t, 3.2, 7.7))})` : undefined }}>
      {ws.map((w, i) => { const k = eo(pr(t, w.s - 0.12, w.s + 0.3)); return <span key={i} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: sz, color: "#fff", opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined,
        textShadow: line2 ? "0 0 30px rgba(255,255,255,0.35)" : "0 0 24px rgba(120,200,255,0.55), 0 4px 18px rgba(0,0,0,0.7)", display: "inline-block" }}>{w.w.trim().replace(/^-/, "")}</span>; })}
    </div>
  );
};

/* ───── anime speed lines on the impacts ───── */
const SpeedLines: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => { const k = pr(t, t0, t0 + 0.45); if (k <= 0 || k >= 1) return null;
  return <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: (1 - k) * 0.9, mixBlendMode: "screen" }}>{Array.from({ length: 70 }, (_, i) => { const a = (i / 70) * Math.PI * 2 + (i % 3) * 0.02; const r0 = 330 + ((i * 97) % 160) + k * 120; const w = 0.012 + ((i * 31) % 10) / 600;
    return <path key={i} d={`M${960 + Math.cos(a) * r0} ${540 + Math.sin(a) * r0} L${960 + Math.cos(a - w) * 1500} ${540 + Math.sin(a - w) * 1500} L${960 + Math.cos(a + w) * 1500} ${540 + Math.sin(a + w) * 1500} Z`} fill="#fff" />; })}</svg>; };

/* ───── manga panels: freeze frames from the clips in three diagonal panels, halftone, then they shatter ───── */
const PANEL_POLY = ["polygon(0 0, 40% 0, 28% 100%, 0 100%)", "polygon(41% 0, 72% 0, 60% 100%, 29% 100%)", "polygon(73% 0, 100% 0, 100% 100%, 61% 100%)"];
const Panels: React.FC<{ t: number; t0: number; frames: Src[]; grade: Grade }> = ({ t, t0, frames, grade }) => {
  const end = t0 + 2 * BEAT; if (t < t0 || t >= end + 0.05) return null; const brk = eio(pr(t, end - 0.16, end));
  return (<AbsoluteFill style={{ background: "#000" }}>
    {frames.map((f, i) => { const k = eo(pr(t, t0 + i * BEAT / 2, t0 + i * BEAT / 2 + 0.16)); const dir = i % 2 ? -1 : 1;
      return <AbsoluteFill key={i} style={{ clipPath: PANEL_POLY[i], transform: `translateY(${(1 - k) * 1100 * dir + brk * (i - 1) * 300}px) rotate(${brk * (i - 1) * 6}deg) scale(${1 + brk * 0.2})`, filter: `${LOOK(grade, t).f} contrast(1.15)${brk > 0.05 ? ` blur(${brk * 18}px)` : ""}`, opacity: 1 - brk }}>
        <AbsoluteFill style={{ transform: `scale(${1.15 + 0.05 * pr(t, t0, end)})` }}><Frame v={f.v} sec={f.from + 0.3} /></AbsoluteFill>
        <AbsoluteFill style={{ backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.38) 1.3px, transparent 1.8px)", backgroundSize: "9px 9px", mixBlendMode: "multiply" }} />
        {LOOK(grade, t).ov.map(([bg, mode, op], j) => <AbsoluteFill key={j} style={{ background: bg, mixBlendMode: mode as React.CSSProperties["mixBlendMode"], opacity: op }} />)}
      </AbsoluteFill>; })}
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: 1 - brk }}><path d="M768 0 L538 1080 M1382 0 L1152 1080" stroke="#fff" strokeWidth={14} /></svg>
  </AbsoluteFill>);
};

/* ───── song snippets as kinetic type inside the edit (on the hooks) ───── */
const UNB = '"Unbounded", sans-serif', MONO = '"JetBrains Mono", monospace';
const FillWord: React.FC<{ t: number; t0: number; t1: number; out: number; text: string; color: string; x: number; y: number; size: number }> = ({ t, t0, t1, out, text, color, x, y, size }) => {
  const a = eo(pr(t, t0 - 0.2, t0)); const fill = eio(pr(t, t0, t1)); const o = eio(pr(t, out - 0.2, out)); if (t < t0 - 0.2 || t > out) return null;
  const st: React.CSSProperties = { position: "absolute", left: x, top: y, fontFamily: UNB, fontWeight: 900, fontSize: size, letterSpacing: "0.02em", whiteSpace: "nowrap", lineHeight: 1 };
  return (<div style={{ opacity: a * (1 - o), transform: `translateX(${o * -200}px) skewX(${-8 + o * -20}deg)`, filter: o ? `blur(${o * 12}px)` : undefined }}>
    <div style={{ ...st, color: "transparent", WebkitTextStroke: `3px ${color}` }}>{text}</div>
    <div style={{ ...st, color, clipPath: `inset(0 ${100 - fill * 100}% 0 0)`, textShadow: `0 0 40px ${color}` }}>{text}</div>
  </div>);
};
const Snippets: React.FC<{ t: number }> = ({ t }) => (<>
  {/* 1 · first „Lieblingsmensch“ – outline fills with the word */}
  <FillWord t={t} t0={10.74} t1={11.22} out={11.95} text="LIEBLINGSMENSCH" color="#ffb066" x={230} y={770} size={104} />
  {/* 2 · „verträumt“ floating soft, „verrückt“ glitching red */}
  {t > 17.2 && t < 18.67 && <div style={{ position: "absolute", left: 0, right: 0, top: 300, textAlign: "center", opacity: 1 - eio(pr(t, 18.45, 18.67)) }}>
    <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 150, color: "#ffe6f0", textShadow: "0 0 50px rgba(255,190,230,0.9)", opacity: eo(pr(t, 17.3, 17.7)), transform: `translateY(${Math.sin(t * 2) * 10 + (1 - eo(pr(t, 17.3, 17.7))) * 40}px)`, letterSpacing: `${0.02 + 0.03 * pr(t, 17.4, 19.2)}em` }}>verträumt</div>
    {t > 18.05 && <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 70, color: "#ff2d44", letterSpacing: "0.35em", marginTop: 6, transform: `translateX(${hit(t, 18.08, 0.25) * (Math.sin(t * 90) * 40)}px)`, textShadow: `${6 * hit(t, 18.08, 0.3)}px 0 #00e5ff, ${-6 * hit(t, 18.08, 0.3)}px 0 #ff2d44` }}>VERRÜCKT</div>}
  </div>}
  {/* 3 · „Lieblingsmensch“ vertical, letters drop in one by one (anime title style) */}
  {t > 21.5 && t < 23.0 && <div style={{ position: "absolute", right: 110, top: 125, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - eio(pr(t, 22.75, 23.0)) }}>
    {"LIEBLINGSMENSCH".split("").map((ch, i) => { const k = eo(pr(t, 21.64 + i * 0.03, 21.8 + i * 0.03)); return <div key={i} style={{ fontFamily: UNB, fontWeight: 900, fontSize: 56, lineHeight: 1.0, color: i % 5 === 0 ? "#fff" : "#ff3048", opacity: k, transform: `translateY(${(1 - k) * -60}px)`, textShadow: "0 0 20px rgba(255,48,72,0.8)" }}>{ch}</div>; })}
  </div>}
  {/* 4 · „RIESENKOMPLIMENT“ – staggered punch, teal stroke */}
  {t > 26.0 && t < 27.6 && <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", opacity: 1 - eio(pr(t, 27.3, 27.6)) }}>
    {"RIESENKOMPLIMENT".split("").map((ch, i) => { const t0 = 26.14 + i * 0.05; const k = cl(pr(t, t0, t0 + 0.12)); return <span key={i} style={{ fontFamily: UNB, fontWeight: 900, fontSize: 92, color: k > 0.5 ? "#e6fbff" : "transparent", WebkitTextStroke: "2px #5fe3ff", opacity: k, transform: `scale(${lerp(2.2, 1, eo(k))})`, display: "inline-block", textShadow: "0 0 30px rgba(95,227,255,0.7)" }}>{ch}</span>; })}
  </div>}
  {/* 5 · „bei dir kann ich ich sein“ – cinematic subtitle with a drawing underline */}
  {t > 29.9 && t < 31.9 && <div style={{ position: "absolute", left: 0, right: 0, top: 780, textAlign: "center", opacity: eo(pr(t, 29.9, 30.2)) * (1 - eio(pr(t, 31.6, 31.9))) }}>
    <div style={{ display: "inline-block", fontFamily: SERIF, fontStyle: "italic", fontSize: 96, color: "#fff4e6", textShadow: "0 0 30px rgba(0,0,0,0.85), 0 4px 24px rgba(0,0,0,0.8)" }}>bei dir kann ich ich sein
      <div style={{ height: 3, marginTop: 8, background: "linear-gradient(90deg, transparent, #ffc27a, transparent)", transform: `scaleX(${eio(pr(t, 30.0, 31.4))})` }} /></div>
  </div>}
  {/* 6 · final „Lieblingsmensch“ – golden glow */}
  {t > 36.1 && t < 37.5 && <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 170, color: "#ffe2a8", textShadow: "0 0 60px rgba(255,190,90,0.9), 0 0 120px rgba(255,140,60,0.6)",
    opacity: eo(pr(t, 36.2, 36.5)) * (1 - eio(pr(t, 37.1, 37.5))), filter: `blur(${(1 - eo(pr(t, 36.2, 36.6))) * 10 + eio(pr(t, 37.1, 37.5)) * 14}px)`, letterSpacing: `${0.01 + 0.04 * pr(t, 36.2, 37.5)}em` }}>Lieblingsmensch</div>}
</>);

export const DsEdit: React.FC = () => {
  const t = useT();
  const impactPulse = IMPACT_T.reduce((a, q) => a + hit(t, q, 0.35), 0);
  const barH = (t < 7.76 ? 130 : 104) - 40 * Math.min(1, impactPulse); // cinematic 2.2:1 bars, they breathe on the impacts
  const black = t >= 3.05 && t < 7.76 ? eo(pr(t, 3.05, 3.35)) : 0;    // line 2 on a black screen
  const lid = eio(pr(t, 7.76, 8.36));                                   // eyelids open into the edit
  const flash = C.reduce((a, c) => a + (c.flash ? hit(t, c.at, 0.1) : 0), 0) * 0.6 + IMPACT_T.reduce((a, q) => a + hit(t, q, 0.3), 0);
  const fadeOut = eo(pr(t, DS_S - 1.8, DS_S));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("ds/master.mp3")} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="onlyRed"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="onlyCyan"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      {C.map((c, i) => <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={Math.max(1, Math.round((c.end - c.at) * FPS))}><Shot c={c} t={t} /></Sequence>)}
      <Panels t={t} t0={bar(5)} frames={[{ v: 1, from: 11.0 }, { v: 3, from: 3.5 }, { v: 3, from: 10.35 }]} grade="fire" />
      <Panels t={t} t0={bar(16)} frames={[{ v: 2, from: 13.3 }, { v: 1, from: 8.65 }, { v: 2, from: 19.2 }]} grade="warm" />
      {IMPACT_T.map((q, i) => <SpeedLines key={i} t={t} t0={q} />)}
      <Snippets t={t} />
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(0.85, flash), pointerEvents: "none" }} />
      {black > 0 && <AbsoluteFill style={{ background: "#000", opacity: black }} />}
      {t >= 7.76 && lid < 1 && <>
        <div style={{ position: "absolute", left: -200, right: -200, top: 0, height: 540 * (1 - lid) + 40, background: "#000", borderRadius: "0 0 50% 50% / 0 0 100% 100%", boxShadow: "0 20px 60px 30px #000" }} />
        <div style={{ position: "absolute", left: -200, right: -200, bottom: 0, height: 540 * (1 - lid) + 40, background: "#000", borderRadius: "50% 50% 0 0 / 100% 100% 0 0", boxShadow: "0 -20px 60px 30px #000" }} />
      </>}
      <Lyrics t={t} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: barH, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: barH, background: "#000" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.16, pointerEvents: "none" }}>
        <svg width="100%" height="100%"><filter id={`gr${Math.floor(t * 30) % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 30) % 8} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#gr${Math.floor(t * 30) % 8})`} /></svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
    </AbsoluteFill>
  );
};
