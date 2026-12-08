// Demon Slayer edit v2 – montage remix. The picture is generated from the remix's own event list (ds/remix_events.json,
// written by scripts/ds_remix.py): every stutter = a visual repeat, drop/bass = zoom punch + impact frame + shake,
// half-time = slow motion, backspin/reverse = video running backwards, gate chops = black chops, vinyl stop = freeze,
// filter sweeps = blur/brightness ramps, double-time = half-beat velocity cuts. 1920×1080 @ 60 fps.
import "@fontsource/instrument-serif/400-italic.css";
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";
import wordsJson from "./lyrics/whisper_words.json";
import REMIX from "./remix_events.json";
import { SANS, cl, pr, eo, lerp, useT } from "../viral/shared/StoryKit";

const SERIF = '"Instrument Serif", Georgia, serif';
const FPS = 60; const BEAT = REMIX.beat, BAR = REMIX.bar, D0 = REMIX.d0;
export const DS_S = REMIX.len;
type Ev = { t: number; type: string; len?: number; i?: number; src?: number };
const EV = REMIX.events as Ev[];
const bar = (n: number) => D0 + n * BAR;
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);

type Grade = "intro" | "bw" | "fire" | "red" | "dream" | "cold" | "warm" | "strobe" | "impact";
type Src = { v: 1 | 2 | 3; from: number; eye?: [number, number] };
type Clip = Src & { at: number; end: number; rate?: number; grade: Grade; zoom?: [number, number]; focus?: [number, number]; eyeOut?: boolean;
  flash?: boolean; rgb?: boolean; shake?: number; impact?: boolean; vel?: boolean; reverse?: boolean; spin?: boolean; blurRamp?: [number, number]; satRamp?: [number, number]; ghost?: boolean };
const FILES = { 1: "ds/v1.mp4", 2: "ds/v2.mp4", 3: "ds/v3.mp4" } as const;

/* ───── clip pools (the user's three videos, every scene) ───── */
const ACTION: Src[] = [
  { v: 3, from: 5.2 }, { v: 1, from: 0.0 }, { v: 3, from: 10.35 }, { v: 1, from: 1.3 }, { v: 3, from: 3.5 }, { v: 3, from: 9.3 }, { v: 1, from: 2.6 },
  { v: 3, from: 1.8 }, { v: 3, from: 13.6 }, { v: 1, from: 11.0 }, { v: 3, from: 14.55 }, { v: 3, from: 0.1 }, { v: 3, from: 11.8 }, { v: 3, from: 6.4 },
  { v: 1, from: 0.5 }, { v: 3, from: 4.2 }, { v: 1, from: 3.1 }, { v: 3, from: 10.9 }, { v: 1, from: 11.8 }, { v: 3, from: 12.7 }, { v: 3, from: 8.4 }, { v: 1, from: 1.8 },
];
const CALM: Src[] = [
  { v: 2, from: 4.7 }, { v: 1, from: 8.65 }, { v: 2, from: 13.3 }, { v: 2, from: 19.2 }, { v: 1, from: 4.05 }, { v: 2, from: 11.6 }, { v: 2, from: 22.3 },
  { v: 1, from: 5.95 }, { v: 2, from: 9.0 }, { v: 2, from: 1.2 }, { v: 1, from: 9.95 }, { v: 2, from: 25.2 }, { v: 2, from: 7.2 }, { v: 2, from: 2.7 }, { v: 2, from: 16.2 }, { v: 1, from: 7.6 },
];
const EYE = { demon: { v: 3, from: 7.85, eye: [0.64, 0.36] } as Src, snake: { v: 3, from: 11.75, eye: [0.73, 0.26] } as Src, mui: { v: 2, from: 22.3, eye: [0.662, 0.375] } as Src,
  tanjiro: { v: 1, from: 4.05, eye: [0.63, 0.39] } as Src, giyu: { v: 3, from: 0.15, eye: [0.5, 0.33] } as Src };
let ai = 0, ci = 0; const nextA = (): Src => ACTION[ai++ % ACTION.length]; const nextC = (): Src => CALM[ci++ % CALM.length];
const evs = (type: string, a = -1, b = 999) => EV.filter((e) => e.type === type && e.t >= a - 1e-3 && e.t < b - 1e-3);

/* ───── timeline, built from the remix events ───── */
const C: Clip[] = [];
// intro (lyrics on screen)
C.push({ v: 2, from: 0.0, at: 0, end: 1.65, rate: 0.65, grade: "intro", zoom: [1.0, 1.1], focus: [0.6, 0.4] });
C.push({ v: 1, from: 8.65, at: 1.65, end: 3.25, rate: 0.6, grade: "intro", zoom: [1.12, 1.0], focus: [0.5, 0.35] });
C.push({ v: 2, from: 9.0, at: 3.25, end: 3.95, rate: 0.7, grade: "intro", zoom: [1.0, 1.06] });
C.push({ v: 2, from: 13.25, at: 3.95, end: 5.5, rate: 0.85, grade: "intro", zoom: [1.0, 1.12], focus: [0.45, 0.4] });
C.push({ v: 1, from: 9.95, at: 5.5, end: bar(-1), rate: 0.6, grade: "intro", zoom: [1.05, 1.25], focus: [0.52, 0.4] });
// build: one visual repeat per audio stutter – Tanjiro (½/¼), red eyes (⅛), into Muichiro's eye (1/16)
const st1 = evs("stutter", bar(-1), bar(0)); const eyePool = [EYE.demon, EYE.giyu, EYE.tanjiro, EYE.snake];
st1.forEach((e, k) => { const L = e.len ?? 0.1; const end = k + 1 < st1.length ? st1[k + 1].t : e.t + L;
  if (L > 0.1) C.push({ v: 1, from: 10.0, at: e.t, end, grade: k % 2 ? "bw" : "intro", zoom: [1.1 + k * 0.08, 1.15 + k * 0.08], focus: [0.55, 0.38], flash: true });
  else if (L > 0.06) { const s = eyePool[k % 4]; C.push({ ...s, at: e.t, end, grade: k % 2 ? "red" : "bw", zoom: [1.3 + 0.1 * (k % 4), 1.4 + 0.1 * (k % 4)], focus: s.eye, flash: true }); }
  else { const q = cl((k - 10) / 4); C.push({ ...EYE.mui, at: e.t, end, grade: "bw", zoom: [lerp(1.5, 9, q), lerp(2, 12, q)], focus: EYE.mui.eye, flash: k % 2 === 0 }); } });
const gap1 = evs("gap", bar(-1), bar(0))[0].t; C.push({ ...EYE.demon, at: gap1, end: bar(0), grade: "red", reverse: true, zoom: [10, 14], focus: EYE.demon.eye });
// DROP 1: out of the red demon eye + impact frame, then one cut per beat with velocity and punches
C.push({ ...EYE.demon, at: bar(0), end: bar(0) + 2 * BEAT, grade: "red", eyeOut: true, flash: true, rgb: true, shake: 30, impact: true });
for (let b = 2; b < 11; b++) { const s = nextA(); C.push({ ...s, at: bar(0) + b * BEAT, end: bar(0) + (b + 1) * BEAT, grade: b % 3 === 0 ? "red" : "fire", zoom: b % 2 ? [1.25, 1.0] : [1.0, 1.2], flash: b % 2 === 1, rgb: b % 4 === 2, vel: b % 2 === 0, shake: b % 4 === 0 ? 18 : 6 }); }
// end of bar 2: audio repeats ¼ beat ×4 → the same frame restarts 4 times
const rp1 = evs("repeat", bar(2), bar(3)); const rpSrc = nextA();
rp1.forEach((e, k) => C.push({ ...rpSrc, at: e.t, end: e.t + (e.len ?? 0.11), grade: k % 2 ? "strobe" : "fire", zoom: [1 + 0.12 * k, 1.05 + 0.12 * k], flash: true }));
// bar 3: low-pass closes → picture blurs & drains
for (let b = 0; b < 4; b += 2) { const s = nextC(); C.push({ ...s, at: bar(3) + b * BEAT, end: bar(3) + (b + 2) * BEAT, grade: "cold", zoom: [1.0, 1.1], blurRamp: [b * 2, b * 2 + 4], satRamp: [1 - b * 0.2, 0.6 - b * 0.2] }); }
// bar 4: half-time pitch-down → deep slow motion, then backspin → the shot runs backwards with a spin
const ht = evs("halftime")[0]; const htSrc: Src = { v: 2, from: 22.4, eye: EYE.mui.eye };
C.push({ ...htSrc, at: ht.t, end: ht.t + (ht.len ?? 1), rate: 0.3, grade: "cold", zoom: [1.35, 1.0], focus: [0.6, 0.4], satRamp: [0.5, 0.9] });
const bs = evs("backspin")[0]; C.push({ ...htSrc, from: 22.4 + (ht.len ?? 1) * 0.3, at: bs.t, end: bs.t + (bs.len ?? 0.2), rate: 3, grade: "cold", reverse: true, spin: true });
// bar 5: comeback impact, beat cuts
C.push({ ...nextA(), at: bar(5), end: bar(5) + BEAT, grade: "fire", zoom: [1.3, 1.0], flash: true, shake: 28, impact: true, rgb: true });
for (let b = 1; b < 4; b++) { const s = nextA(); C.push({ ...s, at: bar(5) + b * BEAT, end: bar(5) + (b + 1) * BEAT, grade: "fire", zoom: b % 2 ? [1.0, 1.2] : [1.2, 1.0], vel: b % 2 === 1, flash: true }); }
// bar 6: high-pass build → cuts accelerate, intensity rises
[[0, 1], [1, 2], [2, 2.5], [2.5, 3], [3, 3.5], [3.5, 4]].forEach(([a, b2], k) => { const s = nextA(); C.push({ ...s, at: bar(6) + a * BEAT, end: bar(6) + b2 * BEAT, grade: k > 3 ? "strobe" : "fire", zoom: [1.0 + k * 0.04, 1.15 + k * 0.05], flash: true, shake: 4 + k * 4 }); });
// bar 7: double-time → half-beat velocity cuts, then ⅛ stutters climbing into the snake's eye, reverse into the drop
const dt = evs("doubletime")[0]; for (let h = 0; h < 4; h++) { const s = nextA(); C.push({ ...s, at: dt.t + h * BEAT / 2, end: dt.t + (h + 1) * BEAT / 2, rate: 1.6, grade: h % 2 ? "strobe" : "red", zoom: [1.2, 1.0], vel: true, flash: true, shake: 12 }); }
const st2 = evs("stutter", bar(7), bar(8)); st2.forEach((e, k) => C.push({ ...EYE.snake, at: e.t, end: e.t + (e.len ?? 0.06), grade: k % 2 ? "bw" : "red", zoom: [lerp(1.4, 10, k / 7), lerp(1.6, 12, k / 7)], focus: EYE.snake.eye, flash: true }));
const gap2 = evs("gap", bar(7), bar(8))[0].t; C.push({ ...EYE.snake, at: gap2, end: bar(8), grade: "red", reverse: true, rate: 1.5, zoom: [12, 8], focus: EYE.snake.eye });
// DROP 2: out of the snake's eye + impact; bar 9 gate chops (black chops from the event list); bar 10 phrase repeat = picture repeat
C.push({ ...EYE.snake, at: bar(8), end: bar(8) + 2 * BEAT, grade: "red", eyeOut: true, flash: true, rgb: true, shake: 30, impact: true });
const beat10: Clip[] = [];
for (let b = 2; b < 12; b++) { const s = nextA(); const c: Clip = { ...s, at: bar(8) + b * BEAT, end: bar(8) + (b + 1) * BEAT, grade: b % 3 ? "fire" : "red", zoom: b % 2 ? [1.25, 1.0] : [1.0, 1.25], flash: b % 2 === 1, vel: b % 2 === 0, rgb: b % 4 === 0, shake: b % 4 === 0 ? 18 : 5 }; C.push(c); if (b >= 8 && b < 10) beat10.push(c); }
const pr10 = evs("phraseRepeat")[0]; beat10.forEach((c, k) => C.push({ ...c, at: pr10.t + k * BEAT, end: pr10.t + (k + 1) * BEAT, grade: "strobe", rgb: true }));
const rp2 = evs("repeat", bar(10) + 3 * BEAT, bar(11)); const rpS2 = beat10[1]; rp2.forEach((e, k) => C.push({ ...rpS2, at: e.t, end: e.t + (e.len ?? 0.03), grade: k % 2 ? "bw" : "red", zoom: [1 + 0.1 * k, 1 + 0.1 * k], flash: k % 2 === 0 }));
// bars 11–13: calm, two-beat shots, echo throws = ghost trails, vinyl stop = slow-down to freeze
const VS = evs("vinylStop")[0];
for (let b = 0; b < 12; b += 2) { const s = nextC(); const at = bar(11) + b * BEAT; if (at >= VS.t - 0.01) break; C.push({ ...s, at, end: Math.min(at + 2 * BEAT, VS.t), rate: 0.7, grade: b % 4 ? "dream" : "warm", zoom: b % 4 ? [1.0, 1.12] : [1.12, 1.0], ghost: evs("echoThrow", at, at + 2 * BEAT).length > 0 }); }
const vsS = nextC(); [1.0, 0.6, 0.3, 0.1, 0.0].forEach((r, k) => C.push({ ...vsS, from: vsS.from + k * 0.12, at: VS.t + k * (VS.len ?? 0.6) / 5, end: VS.t + (k + 1) * (VS.len ?? 0.6) / 5, rate: r, grade: "warm", zoom: [1 + k * 0.03, 1 + (k + 1) * 0.03], satRamp: [1 - k * 0.2, 1 - (k + 1) * 0.2] }));
// bar 14 → end: comeback hit, warm outro on 2-beat cuts, last shot slow
C.push({ ...EYE.mui, at: bar(14), end: bar(14) + 2 * BEAT, rate: 0.6, grade: "warm", eyeOut: true, flash: true, shake: 24, impact: true });
for (let b = 2; b < 12; b += 2) { const s = b % 4 ? nextA() : nextC(); C.push({ ...s, at: bar(14) + b * BEAT, end: bar(14) + (b + 2) * BEAT, rate: b % 4 ? 1 : 0.7, grade: b % 4 ? "fire" : "warm", zoom: [1.15, 1.0], flash: true, vel: b % 4 === 2 }); }
C.push({ v: 2, from: 25.3, at: bar(14) + 12 * BEAT, end: DS_S, rate: 0.5, grade: "warm", zoom: [1.0, 1.15], focus: [0.5, 0.4] });

const CHOPS = evs("chop"); const BASS = [...evs("bass"), ...evs("drop"), ...evs("impact")].map((e) => e.t);
const IMPACT_T = [...evs("drop"), ...evs("impact")].map((e) => e.t);

/* ───── rendering ───── */
const gradeCss = (g: Grade, t: number) => ({
  intro: "saturate(0.55) contrast(1.08) brightness(0.92)", bw: "grayscale(1) contrast(1.6) brightness(1.05)", fire: "saturate(1.5) contrast(1.25) brightness(1.05)",
  red: "saturate(1.4) contrast(1.35) sepia(0.25) hue-rotate(-18deg)", dream: "saturate(1.15) contrast(0.98) brightness(1.08)", cold: "saturate(1.2) contrast(1.2) hue-rotate(8deg)",
  warm: "saturate(1.25) contrast(1.05) sepia(0.15) brightness(1.04)", strobe: Math.floor(t * 15) % 2 ? "grayscale(1) contrast(1.8)" : "saturate(1.6) contrast(1.4)",
  impact: "grayscale(1) contrast(6) brightness(1.2)",
}[g]);
const overlay = (g: Grade) => ({ intro: "linear-gradient(180deg, rgba(40,80,110,0.25), rgba(10,20,30,0.25))", bw: "transparent", fire: "linear-gradient(180deg, rgba(255,120,30,0.10), rgba(255,40,0,0.12))",
  red: "radial-gradient(ellipse at 50% 50%, rgba(255,0,20,0.12), rgba(120,0,0,0.35))", dream: "linear-gradient(180deg, rgba(255,200,230,0.12), rgba(160,200,255,0.12))",
  cold: "linear-gradient(180deg, rgba(0,120,160,0.16), rgba(0,30,60,0.2))", warm: "linear-gradient(180deg, rgba(255,170,90,0.14), rgba(255,90,60,0.1))", strobe: "transparent", impact: "transparent" }[g]);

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
  const spin = c.spin ? -360 * eio(k) : 0; const velBlur = c.spin ? 10 * Math.sin(Math.PI * k) : 0;
  const rate = c.rate ?? 1; let srcT: number;
  if (c.reverse) srcT = c.from + Math.max(0, d - rel) * rate;
  else if (c.vel) { const split = d * 0.4; srcT = rel < split ? c.from + rel * 2.2 : c.from + split * 2.2 + (rel - split) * 0.4; }
  else srcT = c.from + rel * rate;
  return (
    <AbsoluteFill style={{ overflow: "hidden", filter: `${imp ? gradeCss("impact", t) + " invert(1)" : gradeCss(c.grade, t)} saturate(${sat.toFixed(3)})${blur > 0.2 ? ` blur(${blur.toFixed(2)}px)` : ""}${velBlur > 0.5 ? ` blur(${velBlur.toFixed(2)}px)` : ""}` }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) rotate(${spin}deg) scale(${s * pump * (c.spin ? 1.4 : 1)})`, transformOrigin: `${ox}% ${oy}%` }}>
        <Frame v={c.v} sec={srcT} />
        {c.ghost && [0.12, 0.24, 0.36].map((dl, i) => <AbsoluteFill key={i} style={{ opacity: 0.28 - i * 0.07, transform: `scale(${1 + 0.03 * (i + 1)})`, mixBlendMode: "screen" }}><Frame v={c.v} sec={Math.max(c.from, srcT - dl)} /></AbsoluteFill>)}
        {rgb > 0.03 && <AbsoluteFill style={{ transform: `translateX(${16 * rgb}px)`, mixBlendMode: "screen", opacity: 0.75 * rgb, filter: "url(#onlyRed)" }}><Frame v={c.v} sec={srcT} /></AbsoluteFill>}
        {rgb > 0.03 && <AbsoluteFill style={{ transform: `translateX(${-16 * rgb}px)`, mixBlendMode: "screen", opacity: 0.75 * rgb, filter: "url(#onlyCyan)" }}><Frame v={c.v} sec={srcT} /></AbsoluteFill>}
      </AbsoluteFill>
      {!imp && <AbsoluteFill style={{ background: overlay(c.grade), mixBlendMode: "overlay" }} />}
    </AbsoluteFill>
  );
};

type W = { w: string; s: number; e: number };
const WORDS = (wordsJson as { words: W[] }[]).slice(0, 2).flatMap((seg) => seg.words).filter((w) => w.s < 7.5);
const Lyrics: React.FC<{ t: number }> = ({ t }) => {
  const line2 = t >= 3.15; const ws = WORDS.filter((w) => (line2 ? w.s >= 3.2 : w.s < 3.2)); const out = line2 ? eo(pr(t, 7.2, 7.7)) : eo(pr(t, 2.95, 3.2));
  if (t > 7.8) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 22, padding: "0 160px", opacity: 1 - out, filter: out ? `blur(${out * 10}px)` : undefined }}>
      {ws.map((w, i) => { const k = eo(pr(t, w.s - 0.12, w.s + 0.25)); return <span key={i} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 76, color: "#fff", opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined, textShadow: "0 0 24px rgba(120,200,255,0.55), 0 4px 18px rgba(0,0,0,0.7)", display: "inline-block" }}>{w.w.trim().replace(/^-/, "")}</span>; })}
    </div>
  );
};

export const DsEdit: React.FC = () => {
  const t = useT();
  const bars = 1 - eio(pr(t, bar(0) - 0.05, bar(0) + 0.2));
  const flash = C.reduce((a, c) => a + (c.flash ? hit(t, c.at, 0.1) : 0), 0) * 0.6 + IMPACT_T.reduce((a, q) => a + hit(t, q, 0.3), 0);
  const chop = CHOPS.some((e) => t >= e.t && t < e.t + (e.len ?? 0.11) * 0.9);
  const gapBlack = evs("gap").some((e) => t >= e.t && t < e.t + 0.06);
  const fadeOut = eo(pr(t, DS_S - 1.8, DS_S));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("ds/remix.mp3")} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="onlyRed"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="onlyCyan"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      {C.map((c, i) => <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={Math.max(1, Math.round((c.end - c.at) * FPS))}><Shot c={c} t={t} /></Sequence>)}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(0.85, flash), pointerEvents: "none" }} />
      {(chop || gapBlack) && <AbsoluteFill style={{ background: "#000" }} />}
      <Lyrics t={t} />
      {bars > 0 && <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 130 * bars, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 130 * bars, background: "#000" }} /></>}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
      <div style={{ position: "absolute", left: 40, bottom: 30, fontFamily: SANS, fontSize: 28, fontWeight: 600, color: "rgba(255,255,255,0.5)", textShadow: "0 2px 10px rgba(0,0,0,0.7)", opacity: 1 - fadeOut }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
