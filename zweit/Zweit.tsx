// Music-video edit (9:16, 1080×1920 @ 60 fps) of the user's own performance clip (blue hour, city by the water). Original sound only.
// Song: a love that broke – strangers stirred up Fitna (Zwietracht), she is missing now. Mood > flash: soft, filmic grading that
// glides between cool blue (now), warm film (memories) and black/white (loss) – no hard colour switches. Person matte (MODNet)
// → the motifs live in the sky BEHIND him: gossip bubbles · waves out of sync · the user's own photos as polaroids ·
// split-heart pendant (Doppelpack) · CV „Berufserfahrung –“ + TRAPMONEY stamp · messages · a world with orbiting 3D euro/dollar
// notes and E-pills · her sealed letter under the bed · the moon photo where she fades away. Watermark @visualx.mp4.
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, spring, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const WS = (i: number, j: number) => LY[i].words[j].s;
const LS = (i: number) => LY[i].words[0].s;
const KICKS = (analysis as { kicks: number[] }).kicks;
export const ZWEIT_S = 25.3;
const W = 1080, H = 1920, CX = 540;
const SERIF = '"Instrument Serif", Georgia, serif', MONO = '"JetBrains Mono", monospace';
const WARM = "#ffcf9a", ROSE = "#ffb3b8", ICE = "#cfe3ff";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const win = (t: number, a: number, b: number, fi = 0.35, fo = 0.4) => eo(pr(t, a - fi, a)) * (1 - eio(pr(t, b - fo, b)));

/* ───── grading: keyframes of CSS filter values, interpolated smoothly ───── */
type Gr = { g: number; s: number; sat: number; c: number; b: number; h: number };
const COOL: Gr = { g: 0, s: 0, sat: 0.92, c: 1.08, b: 0.98, h: 0 }, GREY: Gr = { g: 0.85, s: 0.05, sat: 1, c: 1.14, b: 0.95, h: 0 }, MEM: Gr = { g: 0, s: 0.45, sat: 1.08, c: 1.04, b: 1.04, h: -6 },
  SOFT: Gr = { g: 0.25, s: 0, sat: 0.95, c: 1.05, b: 1.0, h: 4 }, RICH: Gr = { g: 0, s: 0.12, sat: 1.15, c: 1.12, b: 1.0, h: 0 }, LAMP: Gr = { g: 0.1, s: 0.3, sat: 1.0, c: 1.1, b: 0.86, h: 0 }, BW: Gr = { g: 1, s: 0, sat: 1, c: 1.2, b: 0.92, h: 0 };
const KEYS: [number, Gr][] = [[0, COOL], [WS(0, 6), COOL], [WS(0, 9), GREY], [LS(1) - 0.2, GREY], [WS(1, 2), MEM], [LS(2) + 1, MEM], [LS(3) - 0.2, COOL], [LS(4), SOFT], [LS(5), GREY], [LS(6) - 0.1, GREY], [WS(6, 1), RICH],
  [LS(7), LAMP], [LS(8), SOFT], [LS(9), SOFT], [WS(9, 6), GREY], [WS(9, 9), BW], [99, BW]];
const gradeAt = (t: number): string => { let i = 0; while (i < KEYS.length - 2 && t >= KEYS[i + 1][0]) i++; const [a, A] = KEYS[i], [b, B] = KEYS[i + 1]; const k = eio(pr(t, a, b)); const m = (x: keyof Gr) => lerp(A[x], B[x], k);
  return `grayscale(${m("g")}) sepia(${m("s")}) saturate(${m("sat")}) contrast(${m("c")}) brightness(${m("b")}) hue-rotate(${m("h")}deg)`; };

/* ═════ motifs in the sky (BEHIND him) ═════ */
// 0 · „Fremde machen Fitna“ – whispers drift in · „nicht mehr im Einklang“ – two waves fall out of sync
const Whispers: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.3, 0.4); if (k <= 0) return null;
  const q: [number, number, string][] = [[50, 330, "hast du gehört…?"], [500, 420, "sie hat gesagt, er…"], [60, 600, "glaub mir, der…"], [600, 700, "ich sag nur…"], [330, 840, "psst."]];
  return <>{q.map(([x, y, s], i) => { const kk = spring(t, a + i * 0.12, 0.5); return <div key={i} style={{ position: "absolute", left: x + Math.sin(t * 0.8 + i) * 14, top: y + Math.cos(t * 0.7 + i) * 10, padding: "16px 26px", borderRadius: 28, background: "rgba(20,24,34,0.45)", border: "1px solid rgba(255,255,255,0.18)", backdropFilter: "blur(10px)", fontFamily: SERIF, fontStyle: "italic", fontSize: 58, color: "rgba(255,255,255,0.9)", opacity: k * cl(kk * 2), transform: `scale(${lerp(0.8, 1, cl(kk))})`, filter: `blur(${(1 - cl(kk)) * 6}px)` }}>{s}</div>; })}</>; };
const Waves: React.FC<{ t: number; a: number; split: number; b: number }> = ({ t, a, split, b }) => { const k = win(t, a, b, 0.3, 0.4); if (k <= 0) return null; const d = eio(pr(t, split - 0.2, split + 0.5));
  const path = (ph: number, amp: number, f: number) => "M" + Array.from({ length: 120 }, (_, i) => { const x = i * 9.1; return `${x} ${300 + Math.sin(i * f + t * 3 + ph) * amp}`; }).join(" L");
  return <svg width={W} height={600} style={{ position: "absolute", left: 0, top: 260, opacity: k }}>
    <path d={path(0, 60, 0.11)} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={7} style={{ filter: "drop-shadow(0 0 14px rgba(255,255,255,0.7))" }} />
    <path d={path(d * 2.6, lerp(60, 22, d), lerp(0.11, 0.19, d))} fill="none" stroke={ROSE} strokeWidth={7} opacity={lerp(1, 0.6, d)} style={{ filter: `drop-shadow(0 0 10px ${ROSE})` }} />
    <text x={CX} y={560} textAnchor="middle" fontFamily={MONO} fontSize={34} fill="rgba(255,255,255,0.85)" letterSpacing="6">{d > 0.5 ? "NICHT MEHR SYNCHRON" : "IM EINKLANG"}</text></svg>; };
// 1 · „zurück … zu zweit“ – the user's own photos as polaroids, warm light leak
const Pola: React.FC<{ src: string; x: number; y: number; w: number; h: number; r: number; k: number; crop?: [number, number, number, number]; label?: string; fadeRight?: number }> = ({ src, x, y, w, h, r, k, crop, label, fadeRight = 0 }) => {
  if (k <= 0) return null; const [cx, cy, cw, ch] = crop ?? [0, 0, 1, 1];
  return <div style={{ position: "absolute", left: x, top: y, width: w + 36, padding: "18px 18px 70px", background: "#f6f2ea", boxShadow: "0 30px 60px rgba(0,0,0,0.55)", transform: `rotate(${r}deg) translateY(${(1 - k) * 160}px) scale(${lerp(0.9, 1, k)})`, opacity: cl(k * 1.5) }}>
    <div style={{ width: w, height: h, overflow: "hidden", position: "relative", background: "#111" }}>
      <Img src={staticFile(src)} style={{ position: "absolute", width: w / cw, height: h / ch, left: (-cx * w) / cw, top: (-cy * h) / ch, objectFit: "cover", filter: "sepia(0.25) contrast(1.05)" }} />
      {fadeRight > 0 && <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: "52%", backdropFilter: `blur(${fadeRight * 18}px) grayscale(${fadeRight})`, background: `rgba(20,20,24,${fadeRight * 0.65})` }} />}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 30% 20%, rgba(255,200,140,0.25), transparent 60%)" }} /></div>
    {label && <div style={{ position: "absolute", left: 22, bottom: 16, fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: "#2a2a3a" }}>{label}</div>}</div>; };
const Leak: React.FC<{ t: number; t0: number; color?: string }> = ({ t, t0, color = "255,170,90" }) => { const k = hit(t, t0, 1.1); if (k < 0.02) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(60% 45% at ${lerp(-10, 110, 1 - k)}% 30%, rgba(${color},${0.55 * k}), transparent 70%)`, mixBlendMode: "screen", pointerEvents: "none" }} />; };
// 2 · „im Doppelpack“ – a split-heart pendant pair, fitting perfectly … and drifting apart a little
const HeartHalf: React.FC<{ side: -1 | 1; label: string }> = ({ side, label }) => (<svg width={260} height={260} viewBox="0 0 100 100" style={{ overflow: "visible" }}>
  <defs><linearGradient id={`hs${side}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="0.45" stopColor="#9aa3ae" /><stop offset="0.6" stopColor="#eef2f6" /><stop offset="1" stopColor="#6a7280" /></linearGradient></defs>
  <path d={side < 0 ? "M50 92 C20 70 4 52 4 32 C4 16 16 6 30 6 C40 6 47 12 50 20 L44 34 L54 46 L44 58 L54 70 Z" : "M50 92 C80 70 96 52 96 32 C96 16 84 6 70 6 C60 6 53 12 50 20 L44 34 L54 46 L44 58 L54 70 Z"} fill={`url(#hs${side})`} stroke="#5a6270" strokeWidth={1} />
  <text x={side < 0 ? 26 : 74} y={44} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={17} fill="#3a404a">{label}</text></svg>);
const Pendant: React.FC<{ t: number; a: number; part: number; b: number }> = ({ t, a, part, b }) => { const k = win(t, a, b, 0.35, 0.4); if (k <= 0) return null; const d = eio(pr(t, part - 0.1, part + 0.9)) * 90; const sw = Math.sin(t * 1.6) * 4;
  return <div style={{ position: "absolute", left: CX - 260, top: 330, width: 520, height: 420, opacity: k, transform: "scale(1.9)", transformOrigin: "50% 20%", filter: "drop-shadow(0 0 30px rgba(220,230,255,0.45))" }}>
    {[-1, 1].map((s) => <div key={s} style={{ position: "absolute", left: 130 + s * d, top: 100, transform: `rotate(${sw + s * d * 0.08}deg)`, transformOrigin: "50% -100px" }}>
      <div style={{ position: "absolute", left: 128, top: -100, width: 2, height: 110, background: "linear-gradient(#ccd, #889)" }} /><HeartHalf side={s as -1 | 1} label={s < 0 ? "du" : "ich"} /></div>)}</div>; };
// 3 · „Trapmoney, ich hab' noch nie ein'n Job gemacht“ – a CV with an empty work-experience line, stamped TRAPMONEY
const CV: React.FC<{ t: number; a: number; stamp: number; b: number }> = ({ t, a, stamp, b }) => { const k = win(t, a, b, 0.3, 0.35); if (k <= 0) return null; const st = eo(pr(t, stamp - 0.05, stamp + 0.2));
  return <div style={{ position: "absolute", left: CX - 380, top: 300, width: 760, padding: "34px 40px", background: "#f3f1ec", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.5)", opacity: k, transform: `rotate(-3deg) translateY(${(1 - k) * 80}px)`, fontFamily: SANS, color: "#222" }}>
    <div style={{ fontWeight: 800, fontSize: 40, letterSpacing: "0.12em" }}>LEBENSLAUF</div><div style={{ height: 3, background: "#222", margin: "14px 0 20px" }} />
    <div style={{ fontSize: 26, color: "#666", letterSpacing: "0.15em" }}>BERUFSERFAHRUNG</div>
    <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 64, marginTop: 4 }}>— keine —</div>
    {[0, 1].map((i) => <div key={i} style={{ height: 14, borderRadius: 7, background: "#ddd", width: `${80 - i * 25}%`, marginTop: 18 }} />)}
    <div style={{ position: "absolute", right: 30, top: 120, padding: "8px 22px", border: "7px solid #2e8b57", color: "#2e8b57", fontFamily: SANS, fontWeight: 900, fontSize: 54, borderRadius: 10, transform: `rotate(-12deg) scale(${lerp(2.2, 1, st)})`, opacity: st, mixBlendMode: "multiply" }}>TRAPMONEY</div></div>; };
// 4/8 · „Ich hoff', dass du mich irgendwann verstehst“ – his message, delivered … never read
const Msg: React.FC<{ t: number; a: number; b: number; text: string; status: string; mine?: boolean; y?: number; typing?: boolean }> = ({ t, a, b, text, status, mine = true, y = 260, typing }) => { const k = win(t, a, b, 0.3, 0.4); if (k <= 0) return null; const kk = spring(t, a, 0.5);
  const shown = text.slice(0, Math.ceil(text.length * cl((t - a) / 0.9)));
  return <div style={{ position: "absolute", left: mine ? 590 : 36, right: mine ? 36 : 590, top: y, opacity: k, transform: `translateY(${(1 - cl(kk)) * 60}px)` }}>
    <div style={{ marginLeft: mine ? "auto" : 0, width: "fit-content", maxWidth: 454, padding: "26px 34px", borderRadius: mine ? "38px 38px 10px 38px" : "38px 38px 38px 10px", background: mine ? "rgba(70,120,255,0.82)" : "rgba(60,60,66,0.82)", backdropFilter: "blur(8px)", fontFamily: SANS, fontSize: 60, color: "#fff", boxShadow: "0 20px 40px rgba(0,0,0,0.35)" }}>{typing ? <span style={{ letterSpacing: 6 }}>{".".repeat(1 + (Math.floor(t * 3) % 3))}</span> : shown}</div>
    <div style={{ textAlign: mine ? "right" : "left", fontFamily: SANS, fontSize: 32, color: "rgba(255,255,255,0.8)", marginTop: 10 }}>{status}</div></div>; };
// 5 · „Keine Zeit, mich mal zu fragen, wie's dir geht“ – her question, unanswered for weeks; a clock rushing past
const Clock: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.3, 0.4); if (k <= 0) return null; const sp = (t - a) * 2200;
  return <svg width={400} height={400} viewBox="-100 -100 200 200" style={{ position: "absolute", left: 60, top: 560, opacity: 0.85 * k }}><circle r={92} fill="rgba(0,0,0,0.25)" stroke="rgba(255,255,255,0.8)" strokeWidth={3} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-84} x2={0} y2={-74} stroke="#fff" strokeWidth={3} transform={`rotate(${i * 30})`} />)}
    <line y2={-50} stroke="#fff" strokeWidth={6} strokeLinecap="round" transform={`rotate(${sp / 12})`} /><line y2={-76} stroke={ROSE} strokeWidth={3} strokeLinecap="round" transform={`rotate(${sp})`} /></svg>; };
// 6 · „Meine Welt dreht sich um Euro, Dollar, E's“ – a wire globe, orbited by 3D notes and pills
const Note: React.FC<{ kind: "eur" | "usd" }> = ({ kind }) => { const eur = kind === "eur";
  const face = (back: boolean) => <div style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: back ? "rotateY(180deg)" : undefined, borderRadius: 8, overflow: "hidden",
    background: eur ? "linear-gradient(120deg,#f6b26b,#e98a3a 45%,#f3c690)" : "linear-gradient(120deg,#d9e3cf,#a9bf9a 50%,#dfe8d4)", border: `3px solid ${eur ? "#b8611f" : "#3d5a36"}`, boxShadow: "inset 0 0 18px rgba(0,0,0,0.25)" }}>
    <svg width="100%" height="100%" viewBox="0 0 300 150" style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={back ? 220 : 80} cy={75} r={14 + i * 7} fill="none" stroke={eur ? "rgba(140,60,10,0.18)" : "rgba(30,60,30,0.16)"} strokeWidth={1.4} />)}
      {eur && Array.from({ length: 12 }, (_, i) => <text key={i} x={(back ? 220 : 80) + Math.cos((i / 12) * Math.PI * 2) * 34} y={80 + Math.sin((i / 12) * Math.PI * 2) * 34} textAnchor="middle" fontSize={10} fill="#ffe14a">★</text>)}
      {!eur && <ellipse cx={back ? 220 : 80} cy={75} rx={36} ry={44} fill="rgba(40,70,40,0.25)" stroke="#3d5a36" strokeWidth={2} />}
      <text x={back ? 26 : 274} y={48} textAnchor={back ? "start" : "end"} fontFamily={SANS} fontWeight={900} fontSize={40} fill={eur ? "#7a3608" : "#24401f"}>{eur ? "50" : "100"}</text>
      <text x={back ? 26 : 274} y={128} textAnchor={back ? "start" : "end"} fontFamily={SANS} fontWeight={900} fontSize={56} fill={eur ? "#7a3608" : "#24401f"}>{eur ? "€" : "$"}</text>
      <text x={back ? 220 : 80} y={140} textAnchor="middle" fontFamily={MONO} fontSize={13} fill={eur ? "#7a3608" : "#24401f"} letterSpacing="3">{eur ? "EURO" : "DOLLARS"}</text></svg></div>;
  return <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d" }}>{face(false)}{face(true)}</div>; };
const Pill: React.FC<{ c: string }> = ({ c }) => <div style={{ width: 70, height: 70, borderRadius: 35, background: `radial-gradient(circle at 35% 30%, #fff, ${c} 55%, ${c})`, boxShadow: "0 8px 18px rgba(0,0,0,0.35), inset 0 -6px 10px rgba(0,0,0,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 34, color: "rgba(0,0,0,0.25)", textShadow: "0 1px 0 rgba(255,255,255,0.6)" }}>E</div>;
const World: React.FC<{ t: number; a: number; b: number; eu: number; us: number; es: number }> = ({ t, a, b, eu, us, es }) => { const k = win(t, a, b, 0.35, 0.4); if (k <= 0) return null; const rot = (t - a) * 70; const R = 430, CY = 600;
  const items: { kind: "eur" | "usd" | "pill"; at: number; ph: number; c?: string; y: number }[] = [
    ...[0, 1, 2, 3].map((i) => ({ kind: "eur" as const, at: eu + i * 0.06, ph: i * 90, y: -60 + (i % 2) * 70 })),
    ...[0, 1, 2, 3].map((i) => ({ kind: "usd" as const, at: us + i * 0.06, ph: 45 + i * 90, y: 40 - (i % 2) * 90 })),
    ...["#ff9ec7", "#8fd3ff", "#ffe27a", "#b9a6ff", "#9ef0c0"].map((c, i) => ({ kind: "pill" as const, at: es + i * 0.05, ph: 20 + i * 72, c, y: -130 + i * 55 }))];
  return <div style={{ position: "absolute", inset: 0, opacity: k, perspective: 1400 }}>
    <svg width={700} height={700} viewBox="-110 -110 220 220" style={{ position: "absolute", left: CX - 350, top: CY - 350, opacity: 0.8 }}>
      <circle r={100} fill="rgba(80,120,200,0.12)" stroke="rgba(200,220,255,0.7)" strokeWidth={1.5} />
      {[-60, -30, 0, 30, 60].map((la) => <ellipse key={la} cx={0} cy={Math.sin((la * Math.PI) / 180) * 100} rx={Math.cos((la * Math.PI) / 180) * 100} ry={Math.cos((la * Math.PI) / 180) * 14} fill="none" stroke="rgba(200,220,255,0.35)" strokeWidth={1} />)}
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={0} cy={0} rx={Math.abs(Math.cos(((rot + i * 30) * Math.PI) / 180)) * 100} ry={100} fill="none" stroke="rgba(200,220,255,0.35)" strokeWidth={1} />)}</svg>
    {items.map((q, i) => { const on = eo(pr(t, q.at - 0.1, q.at + 0.3)); if (on <= 0) return null; const ang = ((rot + q.ph) * Math.PI) / 180; const x = Math.sin(ang) * R * on, z = Math.cos(ang) * R; const front = z > 0;
      const wq = q.kind === "pill" ? 70 : 340, hq = q.kind === "pill" ? 70 : 170;
      return <div key={i} style={{ position: "absolute", left: CX + x - wq / 2, top: CY + q.y - hq / 2, width: wq, height: hq, transform: `translateZ(${z}px) rotateY(${(rot + q.ph) * (q.kind === "pill" ? 0 : 1.6)}deg) rotateX(${Math.sin(t + i) * 15}deg) scale(${on})`, transformStyle: "preserve-3d", zIndex: front ? 2 : 0, scale: q.kind === "pill" ? "1.5" : "1", opacity: front ? 1 : 0.55, filter: front ? "drop-shadow(0 14px 18px rgba(0,0,0,0.45))" : "blur(1.5px)" }}>
        {q.kind === "pill" ? <Pill c={q.c!} /> : <Note kind={q.kind} />}</div>; })}</div>; };
// 7 · „dein Brief unter mein' Bett hab' ich bis heute nicht geseh'n“ – sealed letter in the dust under the bed, a torch finds it
const Letter: React.FC<{ t: number; a: number; b: number; seen: number }> = ({ t, a, b, seen }) => { const k = win(t, a, b, 0.3, 0.4); if (k <= 0) return null; const beam = eo(pr(t, a + 0.2, a + 0.8)); const n = eo(pr(t, seen - 0.1, seen + 0.3));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 300, height: 640, opacity: k, transform: "scale(1.12)", transformOrigin: "50% 0" }}>
    <div style={{ position: "absolute", left: 60, right: 60, top: 110, height: 70, borderRadius: 10, background: "linear-gradient(#3a3440,#1d1a22)", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 60, height: 60, borderRadius: "16px 16px 4px 4px", background: "linear-gradient(#4a4552,#2a2630)", boxShadow: "inset 0 4px 0 rgba(255,255,255,0.12)" }} />
    {[80, W - 140].map((x) => <div key={x} style={{ position: "absolute", left: x, top: 180, width: 22, height: 300, background: "#1d1a22" }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 180, height: 330, background: "linear-gradient(rgba(0,0,0,0.75), rgba(0,0,0,0.35))" }} />
    <div style={{ position: "absolute", left: -100, top: 160, width: 1300, height: 420, background: `conic-gradient(from 95deg at 0% 60%, transparent 0deg, rgba(255,236,190,${0.45 * beam}) 8deg, rgba(255,236,190,${0.12 * beam}) 26deg, transparent 34deg)`, mixBlendMode: "screen" }} />
    <div style={{ position: "absolute", left: 90, top: 330, width: 340, height: 210, transform: `rotate(-6deg) perspective(600px) rotateX(${lerp(40, 25, beam)}deg)`, background: "#efe6d6", borderRadius: 6, boxShadow: "0 10px 30px rgba(0,0,0,0.6)", opacity: lerp(0.4, 1, beam), overflow: "hidden" }}>
      <svg width={340} height={210} style={{ position: "absolute", inset: 0 }}><path d="M0 0 L170 120 L340 0" fill="none" stroke="#c8bba6" strokeWidth={3} /><circle cx={170} cy={118} r={22} fill="#a3262e" /><text x={170} y={126} textAnchor="middle" fontSize={22} fill="#ffd2d2">♥</text></svg>
      <div style={{ position: "absolute", left: 24, bottom: 18, fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: "#3a3550" }}>für dich</div>
      {Array.from({ length: 30 }, (_, i) => <div key={i} style={{ position: "absolute", left: random(`ds${i}`) * 340, top: random(`dy${i}`) * 210, width: 3, height: 3, borderRadius: 2, background: "rgba(90,80,70,0.5)" }} />)}</div>
    {Array.from({ length: 26 }, (_, i) => { const p = ((t - a) * 0.12 + random(`mo${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: 200 + random(`mx${i}`) * 700, top: 250 + p * 300, width: 4, height: 4, borderRadius: 2, background: "#fff6d8", opacity: beam * 0.6 * Math.sin(p * Math.PI) }} />; })}
    <div style={{ position: "absolute", left: 90, width: 360, top: 580, textAlign: "center", fontFamily: MONO, fontSize: 28, letterSpacing: "0.3em", color: "rgba(255,230,200,0.85)", opacity: n }}>UNGEÖFFNET</div></div>; };
// 9 · „Lauf' durch unsre Gegend … dass du fehlst“ – the moon photo: she fades out of the picture
const Moon: React.FC<{ t: number; a: number; fade: number }> = ({ t, a, fade }) => { const k = eo(pr(t, a - 0.3, a + 0.6)); if (k <= 0) return null; const f = eio(pr(t, fade - 0.3, fade + 1.2)); const end = 1 - eio(pr(t, ZWEIT_S - 1.0, ZWEIT_S));
  return <div style={{ opacity: k * end }}><Pola src="zweit/photo_moon_warm.jpg" x={CX - 300} y={170 + (t - a) * 6} w={564} h={560} r={-2} k={k} crop={[0, 0.06, 1, 0.66]} fadeRight={f} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 860, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 56, color: "rgba(255,255,255,0.85)", opacity: f, textShadow: "0 4px 20px rgba(0,0,0,0.8)" }}>…und du fehlst.</div></div>; };

/* ───── subtitles: soft, word by word, blur-in ───── */
const ACC: Record<string, string> = { fitna: ROSE, einklang: ICE, zweit: WARM, doppelpack: WARM, trapmoney: "#a8e6b0", job: "#a8e6b0", verstehst: ICE, zeit: ROSE, geht: ROSE, welt: WARM, euro: "#ffbf80", dollar: "#b6e0a0", "e's": "#f3b4ff", brief: WARM, bett: WARM, "geseh'n": WARM, gegend: ICE, fehlst: "#ffffff" };
const key = (w: string) => w.replace(/[^\p{L}\d']/gu, "").toLowerCase();
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const i = LY.findIndex((l, n) => t >= LS(n) - 0.3 && t < (n + 1 < LY.length ? LS(n + 1) - 0.15 : 99)); if (i < 0) return null;
  const L = LY[i]; const main = L.words.filter((w) => !w.w.startsWith("(") && !w.w.endsWith(")") && !/^(always|have|a)$/.test(w.w)).filter((w, j, arr) => { const st = L.words.findIndex((q) => q.w.startsWith("(")); return st < 0 || L.words.indexOf(w) < st; });
  const inK = eo(pr(t, LS(i) - 0.3, LS(i))); const out = i === LY.length - 1 ? 1 - eio(pr(t, ZWEIT_S - 0.8, ZWEIT_S)) : 1;
  return (<div style={{ position: "absolute", left: 70, right: 150, bottom: 340, display: "flex", flexWrap: "wrap", columnGap: 14, rowGap: 0, alignItems: "baseline", opacity: inK * out }}>
    {main.map((w, j) => { const sung = t >= w.s - 0.1; const kk = eo(pr(t, w.s - 0.15, w.s + 0.15)); const c = ACC[key(w.w)]; const acc = !!c;
      return <span key={j} style={{ fontFamily: acc ? SERIF : SANS, fontStyle: acc ? "italic" : "normal", fontWeight: acc ? 400 : 700, fontSize: acc ? 76 : 56, letterSpacing: acc ? "-0.01em" : "-0.015em", lineHeight: 1.1, color: sung ? (c ?? "#fff") : "rgba(255,255,255,0.28)", filter: `blur(${(1 - kk) * 4}px)`, transform: `translateY(${(1 - kk) * 8}px)`, display: "inline-block", textShadow: `0 3px 18px rgba(0,0,0,0.85)${acc && sung ? `, 0 0 24px ${c}77` : ""}` }}>{w.w}</span>; })}
  </div>);
};
// ad-lib „We always have a choice“ – a quiet line above the lyrics
const Choice: React.FC<{ t: number }> = ({ t }) => { const at = [WS(2, 6) + 0.45, WS(4, 6) + 0.45, WS(6, 7) + 0.25]; const a = at.find((q) => t >= q - 0.2 && t < q + 1.5); if (a === undefined) return null; const k = win(t, a, a + 1.5, 0.2, 0.4);
  return <div style={{ position: "absolute", left: 0, right: 0, bottom: 610, textAlign: "center", fontFamily: MONO, fontSize: 26, letterSpacing: "0.45em", color: "rgba(255,255,255,0.7)", opacity: k, textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>
    {"WE ALWAYS HAVE A CHOICE".split("").map((c, i) => <span key={i} style={{ opacity: cl((t - a) * 18 - i * 0.6) }}>{c}</span>)}</div>; };

/* ───── master ───── */
export const Zweit: React.FC = () => {
  const t = useT();
  const kick = KICKS.reduce((a, q) => a + (t >= q && t < q + 0.4 ? Math.exp(-(t - q) * 8) : 0), 0);
  const li = LY.reduce((a, l, n) => (t >= LS(n) - 0.15 ? n : a), 0);
  const push = pr(t, LS(li) - 0.15, li + 1 < LY.length ? LS(li + 1) - 0.15 : ZWEIT_S); const lineHit = LY.reduce((a, l, n) => a + (n ? hit(t, LS(n) - 0.15, 0.5) : 0), 0);
  const s = 1.02 + 0.045 * eo(push) + 0.006 * kick; const sway = Math.sin(t * 0.5) * 6;
  const tf = `translate(${sway}px, ${Math.cos(t * 0.4) * 4}px) scale(${s})`;
  const vf = gradeAt(t);
  const vid: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", filter: vf };
  const fade0 = 1 - eo(pr(t, 0, 0.5)); const end = eio(pr(t, ZWEIT_S - 0.7, ZWEIT_S));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("zweit/song.mp3")} />
      <AbsoluteFill style={{ transform: tf, filter: lineHit > 0.05 ? `blur(${lineHit * 2.5}px)` : undefined }}>
        <OffthreadVideo src={staticFile("zweit/base.mp4")} muted style={vid} />
        {/* sky motifs, behind him */}
        <div style={{ position: "absolute", inset: 0, filter: vf.replace(/contrast\([^)]*\)/, "") }}>
          <Whispers t={t} a={WS(0, 0) + 0.1} b={WS(0, 6)} />
          <Waves t={t} a={WS(0, 5)} split={WS(0, 9)} b={LS(1) - 0.05} />
          <Pola src="zweit/photo_beach.jpg" x={70} y={170 + (t - LS(1)) * 8} w={360} h={500} r={-7} k={win(t, WS(1, 2), LS(2) + 0.6, 0.4, 0.5) * eo(pr(t, WS(1, 2) - 0.2, WS(1, 2) + 0.4))} label="wir zwei" />
          <Pola src="zweit/photo_moon_blue.jpg" x={540} y={230 + (t - LS(1)) * 6} w={430} h={414} r={6} k={win(t, WS(1, 9), LS(2) + 0.6, 0.4, 0.5) * eo(pr(t, WS(1, 9) - 0.2, WS(1, 9) + 0.4))} label="damals" />
          <Pendant t={t} a={LS(2) + 0.4} part={WS(2, 6) + 0.2} b={LS(3) - 0.05} />
          <CV t={t} a={LS(3) - 0.1} stamp={WS(3, 0) + 0.1} b={LS(4) - 0.05} />
          <Msg t={t} a={LS(4) + 0.1} b={LS(5) - 0.05} text="irgendwann verstehst du's ❤" status="Zugestellt" y={420} />
          <Msg t={t} a={LS(5) - 0.05} b={LS(6) - 0.05} text="wie geht's dir?" status="vor 3 Wochen · keine Antwort" mine={false} y={360} />
          <Clock t={t} a={WS(5, 1) - 0.1} b={LS(6) - 0.05} />
          <World t={t} a={LS(6) - 0.1} b={LS(7) - 0.05} eu={WS(6, 5)} us={WS(6, 6)} es={WS(6, 7)} />
          <Letter t={t} a={LS(7) - 0.1} b={LS(8) - 0.05} seen={WS(7, 11)} />
          <Msg t={t} a={LS(8) + 0.1} b={LS(9) - 0.05} text="ich hoff', du verstehst mich" status="Zugestellt · nicht gelesen" y={420} />
          <Moon t={t} a={LS(9) - 0.1} fade={WS(9, 6)} />
        </div>
        {/* him */}
        <OffthreadVideo src={staticFile("zweit/fg.webm")} transparent muted style={{ ...vid, filter: `${vf} drop-shadow(0 0 24px rgba(0,0,0,0.5))` }} />
      </AbsoluteFill>
      <Leak t={t} t0={WS(1, 2) - 0.2} /><Leak t={t} t0={LS(6) - 0.1} color="255,200,120" /><Leak t={t} t0={LS(7) - 0.1} color="255,220,170" />
      {/* film finish: soft halation tint, vignette, grain, gentle letterbox */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,40,90,0.25), transparent 40%, rgba(10,10,20,0.35))", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 42%, transparent 48%, rgba(0,0,0,0.62) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.16 }}><svg width="100%" height="100%"><filter id={`zg${Math.floor(t * 24) % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 24) % 8} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#zg${Math.floor(t * 24) % 8})`} /></svg></AbsoluteFill>
      <Choice t={t} />
      <Subs t={t} />
      <div style={{ position: "absolute", right: 48, top: 190, fontFamily: SANS, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.6)", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>@visualx.mp4</div>
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(fade0, end) }} />
    </AbsoluteFill>
  );
};
