// Demon Slayer edit (16:9, 1920×1080 @ 60 fps) on the user's song. Clips = the user's three source videos, every cut on the
// beat grid (132 BPM → 0.4545 s, drop at 8.80 s). Eye transitions: zoom INTO an eye at the end of a shot, the next shot
// starts zoomed into another eye and pulls OUT. Intro shows the two opening lines as text, after the drop no text.
import "@fontsource/instrument-serif/400-italic.css";
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile } from "remotion";
import wordsJson from "./lyrics/whisper_words.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, useT } from "../viral/shared/StoryKit";

const SERIF = '"Instrument Serif", Georgia, serif';
export const DS_S = 41.5;
const FPS = 60, B = 0.4545, DROP = 8.8, DROP2 = 24.27;
const KICKS = (analysis as { kicks: number[] }).kicks;
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);

type Grade = "intro" | "bw" | "fire" | "red" | "dream" | "cold" | "warm" | "strobe";
type Clip = { at: number; end: number; v: 1 | 2 | 3; from: number; rate?: number; grade: Grade; zoom?: [number, number]; focus?: [number, number];
  eyeIn?: [number, number]; eyeOut?: [number, number]; flash?: boolean; rgb?: boolean; shake?: number; invert?: boolean };
const SRC = { 1: "ds/v1.mp4", 2: "ds/v2.mp4", 3: "ds/v3.mp4" } as const;
// eye positions (normalised in the source frame) – measured on gridded stills
const EYE = { muiClose: [0.5, 0.42], muiBig: [0.662, 0.375], demonRed: [0.64, 0.36], giyu: [0.5, 0.33], tanjiro: [0.63, 0.39], snake: [0.73, 0.26], tanjiroShock: [0.58, 0.375], muiSide: [0.585, 0.335] } as const;
const b = (n: number) => +(DROP + n * B).toFixed(3); // beat n after the drop

const CLIPS: Clip[] = [
  // ── intro: soft, desaturated, letterboxed, text on screen
  { at: 0, end: 1.65, v: 2, from: 0.0, rate: 0.65, grade: "intro", zoom: [1.0, 1.1], focus: [0.6, 0.4] },
  { at: 1.65, end: 3.25, v: 1, from: 8.65, rate: 0.6, grade: "intro", zoom: [1.12, 1.0], focus: [0.5, 0.35] },
  { at: 3.25, end: 3.95, v: 2, from: 9.0, rate: 0.7, grade: "intro", zoom: [1.0, 1.06] },
  { at: 3.95, end: 5.5, v: 2, from: 13.25, rate: 0.85, grade: "intro", zoom: [1.0, 1.12], focus: [0.45, 0.4] },           // „lachen wir“
  { at: 5.5, end: 6.9, v: 1, from: 9.95, rate: 0.6, grade: "intro", zoom: [1.05, 1.2], focus: [0.52, 0.4] },
  // ── build: accelerating flashes, black & white with red
  { at: 6.9, end: 7.6, v: 3, from: 7.9, rate: 0.5, grade: "bw", zoom: [1.3, 1.1], focus: [0.64, 0.36] },
  { at: 7.6, end: 8.05, v: 3, from: 0.15, grade: "red", zoom: [1.2, 1.3], focus: [0.5, 0.33], flash: true },
  { at: 8.05, end: 8.3, v: 1, from: 4.1, grade: "bw", zoom: [1.3, 1.4], focus: [0.63, 0.39], flash: true },
  { at: 8.3, end: 8.5, v: 3, from: 11.8, grade: "red", zoom: [1.4, 1.5], focus: [0.73, 0.26], flash: true },
  { at: 8.5, end: DROP, v: 2, from: 22.3, grade: "bw", eyeIn: [...EYE.muiBig] as [number, number] },
  // ── DROP 1 (out of the red demon eye)
  { at: DROP, end: b(2), v: 3, from: 7.85, grade: "red", eyeOut: [...EYE.demonRed] as [number, number], flash: true, rgb: true, shake: 26, invert: true },
  { at: b(2), end: b(3), v: 3, from: 5.2, grade: "fire", zoom: [1.25, 1.0], flash: true, shake: 14 },
  { at: b(3), end: b(4), v: 1, from: 0.0, grade: "fire", zoom: [1.0, 1.2], rgb: true },
  { at: b(4), end: b(5), v: 1, from: 1.3, grade: "fire", zoom: [1.3, 1.05], flash: true },
  { at: b(5), end: b(7), v: 1, from: 2.6, rate: 0.8, grade: "fire", zoom: [1.0, 1.25], focus: [0.6, 0.45], shake: 10 },
  { at: b(7), end: b(8), v: 3, from: 10.35, grade: "fire", zoom: [1.2, 1.0], flash: true },
  { at: b(8), end: b(9), v: 3, from: 3.5, rate: 1.2, grade: "cold", zoom: [1.0, 1.15], rgb: true },
  { at: b(9), end: b(10), v: 3, from: 9.3, grade: "fire", zoom: [1.3, 1.0], flash: true },
  { at: b(10), end: b(11), v: 3, from: 1.8, grade: "red", zoom: [1.0, 1.2], focus: [0.4, 0.4], shake: 12 },
  { at: b(11), end: b(13), v: 3, from: 13.6, rate: 0.7, grade: "red", zoom: [1.0, 1.3], focus: [0.5, 0.35] },
  { at: b(13), end: b(14), v: 1, from: 11.0, grade: "fire", zoom: [1.15, 1.35], focus: [0.55, 0.3], flash: true },
  // ── dreamy section (out of Tanjiro's eye)
  { at: b(14), end: b(16), v: 1, from: 4.05, rate: 0.6, grade: "dream", eyeOut: [...EYE.tanjiro] as [number, number] },
  { at: b(16), end: b(18), v: 1, from: 5.95, rate: 0.7, grade: "dream", zoom: [1.0, 1.12] },
  { at: b(18), end: b(20), v: 2, from: 19.2, rate: 0.7, grade: "dream", zoom: [1.15, 1.0], focus: [0.4, 0.4] },
  { at: b(20), end: b(22), v: 2, from: 11.6, rate: 0.75, grade: "warm", zoom: [1.0, 1.15] },
  { at: b(22), end: b(24), v: 2, from: 1.2, rate: 0.7, grade: "dream", zoom: [1.1, 1.25], focus: [0.5, 0.35] },
  { at: b(24), end: b(25), v: 2, from: 25.2, grade: "cold", zoom: [1.0, 1.1] },
  { at: b(25), end: b(26), v: 2, from: 16.2, grade: "red", zoom: [1.1, 1.0] },
  { at: b(26), end: b(27), v: 2, from: 2.7, grade: "cold", zoom: [1.0, 1.2], focus: [0.5, 0.45] },
  // ── build 2: strobe, half-beat cuts
  { at: b(27), end: b(28), v: 3, from: 0.1, grade: "strobe", zoom: [1.1, 1.3], focus: [0.5, 0.33], flash: true },
  { at: b(28), end: b(29), v: 3, from: 11.8, grade: "red", zoom: [1.3, 1.1], flash: true },
  { at: b(29), end: b(30), v: 1, from: 11.5, grade: "strobe", zoom: [1.0, 1.2], flash: true },
  { at: b(30), end: b(31), v: 3, from: 10.9, grade: "fire", zoom: [1.2, 1.0], flash: true },
  { at: b(31), end: b(32), v: 3, from: 4.0, rate: 1.3, grade: "strobe", zoom: [1.0, 1.25], flash: true },
  { at: b(32), end: b(33), v: 1, from: 0.5, grade: "fire", zoom: [1.3, 1.0], flash: true },
  { at: b(33), end: b(33.5), v: 3, from: 6.5, grade: "bw", zoom: [1.1, 1.3], flash: true },
  { at: b(33.5), end: DROP2, v: 2, from: 23.2, grade: "bw", eyeIn: [...EYE.muiBig] as [number, number] },
  // ── DROP 2 (out of the snake's eye), red
  { at: DROP2, end: b(36), v: 3, from: 11.75, grade: "red", eyeOut: [...EYE.snake] as [number, number], flash: true, rgb: true, shake: 26, invert: true },
  { at: b(36), end: b(37), v: 1, from: 3.2, grade: "fire", zoom: [1.3, 1.0], flash: true, shake: 12 },
  { at: b(37), end: b(38), v: 3, from: 8.8, grade: "red", zoom: [1.0, 1.3], focus: [0.64, 0.36], rgb: true },
  { at: b(38), end: b(39), v: 3, from: 9.8, grade: "fire", zoom: [1.25, 1.0], flash: true },
  { at: b(39), end: b(40), v: 1, from: 1.8, grade: "fire", zoom: [1.0, 1.2], shake: 10 },
  { at: b(40), end: b(42), v: 3, from: 14.6, rate: 0.7, grade: "red", zoom: [1.0, 1.25], focus: [0.5, 0.4] },
  { at: b(42), end: b(43), v: 3, from: 2.6, grade: "cold", zoom: [1.2, 1.0], flash: true, rgb: true },
  { at: b(43), end: b(44), v: 1, from: 10.0, grade: "cold", zoom: [1.0, 1.2], focus: [0.55, 0.38] },
  { at: b(44), end: b(45), v: 3, from: 7.0, grade: "fire", zoom: [1.3, 1.0], flash: true, shake: 16 },
  { at: b(45), end: b(46), v: 1, from: 12.0, grade: "fire", zoom: [1.0, 1.2], rgb: true },
  { at: b(46), end: b(47), v: 3, from: 13.9, grade: "red", zoom: [1.2, 1.4], focus: [0.5, 0.35], flash: true },
  // ── calm section 2
  { at: b(47), end: b(49), v: 2, from: 4.7, rate: 0.6, grade: "dream", zoom: [1.0, 1.15], focus: [0.5, 0.42] },
  { at: b(49), end: b(51), v: 2, from: 14.4, rate: 0.75, grade: "warm", zoom: [1.1, 1.0] },
  { at: b(51), end: b(53), v: 1, from: 8.7, rate: 0.6, grade: "dream", zoom: [1.0, 1.15], focus: [0.5, 0.35] },
  { at: b(53), end: b(55), v: 2, from: 9.5, rate: 0.7, grade: "cold", zoom: [1.12, 1.0] },
  { at: b(55), end: b(57), v: 2, from: 20.5, rate: 0.7, grade: "dream", zoom: [1.0, 1.12] },
  { at: b(57), end: b(59), v: 2, from: 0.2, rate: 0.7, grade: "warm", eyeIn: [...EYE.muiSide] as [number, number] },
  // ── outro (out of Muichiro's eye), warm, slow, fade
  { at: b(59), end: b(61), v: 2, from: 22.4, rate: 0.6, grade: "warm", eyeOut: [...EYE.muiBig] as [number, number] },
  { at: b(61), end: b(63), v: 1, from: 6.4, rate: 0.6, grade: "dream", zoom: [1.0, 1.12] },
  { at: b(63), end: b(65), v: 2, from: 7.4, rate: 0.6, grade: "warm", zoom: [1.12, 1.0] },
  { at: b(65), end: b(67), v: 2, from: 2.0, rate: 0.6, grade: "dream", zoom: [1.0, 1.1] },
  { at: b(67), end: DS_S, v: 2, from: 25.3, rate: 0.55, grade: "warm", zoom: [1.0, 1.15], focus: [0.5, 0.4] },
];

const gradeCss = (g: Grade, t: number) => ({
  intro: "saturate(0.55) contrast(1.08) brightness(0.92)",
  bw: "grayscale(1) contrast(1.6) brightness(1.05)",
  fire: "saturate(1.5) contrast(1.25) brightness(1.05)",
  red: "saturate(1.4) contrast(1.35) sepia(0.25) hue-rotate(-18deg)",
  dream: "saturate(1.15) contrast(0.98) brightness(1.08)",
  cold: "saturate(1.2) contrast(1.2) hue-rotate(8deg)",
  warm: "saturate(1.25) contrast(1.05) sepia(0.15) brightness(1.04)",
  strobe: Math.floor(t * 15) % 2 ? "grayscale(1) contrast(1.8)" : "saturate(1.6) contrast(1.4)",
}[g]);
const gradeOverlay = (g: Grade) => ({
  intro: "linear-gradient(180deg, rgba(40,80,110,0.25), rgba(10,20,30,0.25))", bw: "transparent", fire: "linear-gradient(180deg, rgba(255,120,30,0.10), rgba(255,40,0,0.12))",
  red: "radial-gradient(ellipse at 50% 50%, rgba(255,0,20,0.12), rgba(120,0,0,0.35))", dream: "linear-gradient(180deg, rgba(255,200,230,0.12), rgba(160,200,255,0.12))",
  cold: "linear-gradient(180deg, rgba(0,120,160,0.16), rgba(0,30,60,0.2))", warm: "linear-gradient(180deg, rgba(255,170,90,0.14), rgba(255,90,60,0.1))", strobe: "transparent",
}[g]);

const Shot: React.FC<{ c: Clip; t: number }> = ({ c, t }) => {
  const k = pr(t, c.at, c.end); const d = c.end - c.at;
  let s = 1, ox = 50, oy = 50;
  if (c.zoom) { s = lerp(c.zoom[0], c.zoom[1], eio(k)); [ox, oy] = (c.focus ?? [0.5, 0.5]).map((v) => v * 100); }
  if (c.eyeIn) { const z = eio(pr(t, c.end - Math.min(0.32, d * 0.9), c.end)); s = lerp(1.05, 14, Math.pow(z, 1.6)); [ox, oy] = c.eyeIn.map((v) => v * 100); }
  if (c.eyeOut) { const z = eo(pr(t, c.at, c.at + Math.min(0.55, d * 0.7))); s = lerp(14, 1.0, z) * (1 + 0.06 * (1 - z)); [ox, oy] = c.eyeOut.map((v) => v * 100); }
  // camera shake on cut + on kicks inside drop sections
  const sk = (c.shake ?? 0) * hit(t, c.at, 0.35) + (c.grade === "fire" || c.grade === "red" ? KICKS.reduce((a, q) => a + (t >= q && t < q + 0.2 ? Math.exp(-(t - q) * 18) : 0), 0) * 6 : 0);
  const sx = Math.sin(t * 97) * sk, sy = Math.cos(t * 83) * sk; const punch = c.flash ? 1 + 0.06 * hit(t, c.at, 0.2) : 1;
  const rgb = c.rgb ? hit(t, c.at, 0.35) : 0; const inv = c.invert && t - c.at < 0.07;
  const vid = (extra?: React.CSSProperties) => (
    <OffthreadVideo src={staticFile(SRC[c.v])} startFrom={Math.round(c.from * FPS)} playbackRate={c.rate ?? 1} muted
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...extra }} />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", filter: `${gradeCss(c.grade, t)}${inv ? " invert(1)" : ""}` }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px,${sy}px) scale(${s * punch})`, transformOrigin: `${ox}% ${oy}%` }}>
        {vid()}
        {rgb > 0.02 && <AbsoluteFill style={{ transform: `translateX(${14 * rgb}px)`, mixBlendMode: "screen", opacity: 0.7 * rgb, filter: "url(#onlyRed)" }}>{vid()}</AbsoluteFill>}
        {rgb > 0.02 && <AbsoluteFill style={{ transform: `translateX(${-14 * rgb}px)`, mixBlendMode: "screen", opacity: 0.7 * rgb, filter: "url(#onlyCyan)" }}>{vid()}</AbsoluteFill>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: gradeOverlay(c.grade), mixBlendMode: "overlay" }} />
    </AbsoluteFill>
  );
};

type W = { w: string; s: number; e: number };
const WORDS = (wordsJson as { words: W[] }[]).slice(0, 2).flatMap((seg) => seg.words).filter((w) => w.s < 7.5);
const Lyrics: React.FC<{ t: number }> = ({ t }) => {
  const line2 = t >= 3.15; const ws = WORDS.filter((w) => (line2 ? w.s >= 3.2 : w.s < 3.2)); const out = line2 ? eo(pr(t, 6.9, 7.5)) : eo(pr(t, 2.95, 3.2));
  if (t > 7.6) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", flexWrap: "wrap", columnGap: 22, padding: "0 160px", opacity: 1 - out, filter: out ? `blur(${out * 10}px)` : undefined }}>
      {ws.map((w, i) => { const k = eo(pr(t, w.s - 0.12, w.s + 0.25)); const word = w.w.trim().replace(/^-/, "");
        return <span key={i} style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 76, color: "#fff", opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: k < 1 ? `blur(${(1 - k) * 8}px)` : undefined,
          textShadow: "0 0 24px rgba(120,200,255,0.55), 0 4px 18px rgba(0,0,0,0.7)", display: "inline-block" }}>{word}</span>; })}
    </div>
  );
};

export const DsEdit: React.FC = () => {
  const t = useT();
  const bars = 1 - eio(pr(t, DROP - 0.05, DROP + 0.25)); // cinematic bars during the intro
  const flash = CLIPS.reduce((a, c) => a + (c.flash ? hit(t, c.at, 0.12) : 0), 0) + hit(t, DROP, 0.35) * 1.2 + hit(t, DROP2, 0.35) * 1.2;
  const fadeOut = eo(pr(t, DS_S - 2.2, DS_S));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("ds/song.mp3")} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="onlyRed"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="onlyCyan"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={Math.round(c.at * FPS)} durationInFrames={Math.max(1, Math.round((c.end - c.at) * FPS))}>
          <Shot c={c} t={t} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(0.9, flash), pointerEvents: "none" }} />
      <Lyrics t={t} />
      {bars > 0 && <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 130 * bars, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 130 * bars, background: "#000" }} /></>}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "#000", opacity: fadeOut }} />
      <div style={{ position: "absolute", left: 40, bottom: 30, fontFamily: SANS, fontSize: 28, fontWeight: 600, color: "rgba(255,255,255,0.5)", textShadow: "0 2px 10px rgba(0,0,0,0.7)", opacity: 1 - fadeOut }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
