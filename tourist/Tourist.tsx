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
  <div style={{ position: "absolute", left: 70, top: 290, fontFamily: MONO, fontSize: 36, color: label.includes("REC") ? "#ff3b30" : "#fff", textShadow: "0 0 8px rgba(0,0,0,0.6)", opacity: label.includes("REC") && Math.floor(t * 2) % 2 ? 0.35 : 1 }}>{label}</div>
  <div style={{ position: "absolute", right: 70, top: 290, fontFamily: MONO, fontSize: 32, color: "#fff", textShadow: "0 0 8px rgba(0,0,0,0.7)" }}>{date}</div>
  {[[60, 210, 1, 1], [1020, 210, -1, 1], [60, 1660, 1, -1], [1020, 1660, -1, -1]].map(([x, y, sx, sy], i) => <div key={i} style={{ position: "absolute", left: x - (sx < 0 ? 60 : 0), top: y - (sy < 0 ? 60 : 0), width: 60, height: 60, borderLeft: sx > 0 ? "4px solid #fff" : undefined, borderRight: sx < 0 ? "4px solid #fff" : undefined, borderTop: sy > 0 ? "4px solid #fff" : undefined, borderBottom: sy < 0 ? "4px solid #fff" : undefined, opacity: 0.8 }} />)}
</>);

/* ═════ scenes ═════ */
// 0 · split: 2013 notebook on top, today below – „derselbe Junge“ in both worlds
const S0: React.FC<{ t: number }> = ({ t }) => { const open = eio(pr(t, 0.0, 0.7));
  return (<>
    <AbsoluteFill style={{ clipPath: `inset(0 0 ${lerp(100, 50, open)}% 0)` }}><Paper /><Say t={t} i={0} ink y={330} w={900} x={150} acc={{ derselbe: RED }} /><div style={{ position: "absolute", left: 150, top: 840, fontFamily: MONO, fontSize: 30, color: INK }}>2013</div></AbsoluteFill>
    <AbsoluteFill style={{ clipPath: `inset(${lerp(100, 50, open)}% 0 0 0)` }}><Now t={t} /><Say t={t} i={0} y={1080} acc={{ derselbe: GOLD, dieselben: GOLD }} /><div style={{ position: "absolute", left: 80, top: 1560, fontFamily: MONO, fontSize: 30, color: GOLD }}>2026</div></AbsoluteFill>
    <div style={{ position: "absolute", left: 0, right: 0, top: 958, height: 4, background: GOLD, boxShadow: `0 0 30px ${GOLD}`, transform: `scaleX(${open})` }} />
  </>); };
// 1 · today: „heute mach' ich Geld daraus“ – a gold counter climbs, notes fall
const S1: React.FC<{ t: number }> = ({ t }) => { const g = WS(1, 7); const n = Math.round(lerp(0, 48300, eio(pr(t, g - 0.1, g + 1.0))));
  return (<><Now t={t} />
    {t > g - 0.1 && Array.from({ length: 22 }, (_, i) => { const st = g + random(`n${i}`) * 0.6; const p = pr(t, st, st + 1.6); return <div key={i} style={{ position: "absolute", left: random(`nx${i}`) * 960, top: lerp(-200, 1950, p), width: 170, height: 84, borderRadius: 8, background: "linear-gradient(135deg,#d8c27a,#a88d3e)", border: "3px solid #f6e3a4", transform: `rotate(${(random(`nr${i}`) - 0.5) * 140 * p}deg) rotateX(${p * 360}deg)`, opacity: 0.85, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 40, color: "#5a4718" }}>€</div>; })}
    <Say t={t} i={1} y={330} acc={{ unterschied: GOLD, heute: GOLD, geld: GOLD2 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 150, color: GOLD2, textShadow: `0 0 50px ${GOLD}`, opacity: pr(t, g - 0.1, g + 0.1) }}>+{n.toLocaleString("de-DE")} €</div>
  </>); };
// 2 · no alarm clock: alarms switch off one after another
const S2: React.FC<{ t: number }> = ({ t }) => { const w = WS(2, 5);
  return (<><Now t={t} tint="140,170,255" />
    <Say t={t} i={2} y={330} acc={{ wecker: "#9fb4ff" }} />
    <div style={{ position: "absolute", left: 90, right: 90, top: 820 }}>
      {["06:00", "06:15", "06:30", "07:00"].map((h, i) => { const k = spring(t, LS(2) + i * 0.1, 0.5); const off = t > w - 0.1 + i * 0.12;
        return <div key={i} style={{ height: 150, marginBottom: 18, borderRadius: 34, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px", transform: `translateX(${(1 - cl(k)) * 600}px)`, opacity: cl(k * 2) }}>
          <span style={{ fontFamily: SANS, fontWeight: 300, fontSize: 92, color: off ? "rgba(255,255,255,0.3)" : "#fff", letterSpacing: "-0.03em" }}>{h}</span>
          <div style={{ width: 120, height: 70, borderRadius: 35, background: off ? "#3a3a3c" : "#34c759", position: "relative" }}><div style={{ position: "absolute", top: 5, left: off ? 5 : 55, width: 60, height: 60, borderRadius: 30, background: "#fff" }} /></div></div>; })}
    </div>
  </>); };
// 3 · 2013 night: „Kindheit verpennt“ – moon, stars, drowsy ink
const S3: React.FC<{ t: number }> = ({ t }) => (<><Night t={t} />
  <div style={{ position: "absolute", left: 640, top: 1050, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle at 35% 35%, #fffbe8, #e9dfb8)", boxShadow: "0 0 120px rgba(255,245,200,0.5)" }}><div style={{ position: "absolute", left: 90, top: -30, width: 260, height: 260, borderRadius: "50%", background: "#1a2350" }} /></div>
  {["Z", "z", "z"].map((z, i) => { const p = ((t * 0.5 + i * 0.33) % 1); return <div key={i} style={{ position: "absolute", left: 300 + i * 70 + p * 80, top: 1450 - p * 300, fontFamily: SERIF, fontStyle: "italic", fontSize: 90 - i * 18, color: "#cfd8ff", opacity: Math.sin(p * Math.PI) }}>{z}</div>; })}
  <Say t={t} i={3} ink y={330} color="#e8ecff" acc={{ kindheit: GOLD2, verpennt: "#9fb4ff" }} drowsy />
  <Cam t={t} date="12.03.2013  23:47" />
</>);
// 4 · REWIND to 2013: VHS tracking lines, year counter spins back, 03:12 – still awake
const S4: React.FC<{ t: number }> = ({ t }) => { const r = eio(pr(t, LS(4) - 0.1, WS(4, 3) + 0.25)); const yr = Math.round(lerp(2026, 2013, r)); const awake = pr(t, WS(4, 4), WS(4, 4) + 0.2);
  return (<><AbsoluteFill style={{ background: `linear-gradient(180deg, #111, #1d1d1d)` }} />
    {r < 1 && Array.from({ length: 10 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((t * 2400 + i * 230) % H), height: 18 + (i % 3) * 12, background: "rgba(255,255,255,0.12)", filter: "blur(2px)" }} />)}
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: MONO, fontSize: 260, color: "#fff", letterSpacing: "0.04em", textShadow: `${6 * (1 - r)}px 0 #ff2a6d, ${-6 * (1 - r)}px 0 #2af0ff`, transform: `skewX(${(1 - r) * -8}deg)` }}>{yr}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: MONO, fontSize: 70, color: "#ff6b6b", opacity: awake }}>03:12 · wach</div>
    <Say t={t} i={4} y={330} acc={{ "2013": "#2af0ff", zurück: "#2af0ff", nicht: "#ff6b6b" }} />
    <Cam t={t} date={`--.--.${yr}  03:12`} label={r < 1 ? "◀◀ REW" : "● REC"} />
  </>); };
// 5 · 2013 notebook: lyrics being written, the timetable gets a red stamp – first period missed
const S5: React.FC<{ t: number }> = ({ t }) => { const st = eo(pr(t, WS(5, 7) - 0.05, WS(5, 7) + 0.2)); const write = pr(t, LS(5), WS(5, 6));
  return (<><Paper />
    <Say t={t} i={5} ink y={300} x={150} w={860} acc={{ texte: RED, stunde: RED }} />
    <svg width={W} height={520} style={{ position: "absolute", left: 0, top: 820 }}>{Array.from({ length: 6 }, (_, i) => { const d = cl(write * 6 - i); return <path key={i} d={`M160 ${40 + i * 70} ${Array.from({ length: 14 }, (_, j) => `q 28 ${-22 + ((i + j) % 3) * 9} 56 0`).join(" ")}`} fill="none" stroke={INK} strokeWidth={4} strokeDasharray={900} strokeDashoffset={900 * (1 - d)} />; })}</svg>
    <div style={{ position: "absolute", left: 160, top: 1320, width: 760, background: "#fff", border: `3px solid ${INK}`, fontFamily: MONO, fontSize: 30, color: INK, transform: "rotate(-2deg)" }}>
      <div style={{ padding: "12px 20px", borderBottom: `3px solid ${INK}`, letterSpacing: "0.2em" }}>STUNDENPLAN · MONTAG</div>
      {["1. Stunde  ·  07:55", "2. Stunde  ·  08:40", "3. Stunde  ·  09:45"].map((r, i) => <div key={i} style={{ padding: "10px 20px", borderBottom: i < 2 ? `2px solid rgba(31,63,160,0.3)` : undefined, textDecoration: i === 0 && st > 0.5 ? "line-through" : undefined }}>{r}</div>)}
      <div style={{ position: "absolute", right: -20, top: 40, padding: "8px 22px", border: `6px solid ${RED}`, color: RED, fontFamily: UNB, fontWeight: 900, fontSize: 50, transform: `rotate(-14deg) scale(${lerp(2.2, 1, st)})`, opacity: st }}>VERPASST</div>
    </div>
    <Cam t={t} date="13.03.2013  07:58" />
  </>); };
// 6 · FAST-FORWARD to today: a message from his little one
const S6: React.FC<{ t: number }> = ({ t }) => { const ff = 1 - eio(pr(t, LS(6) - 0.05, LS(6) + 0.6)); const nk = spring(t, WS(6, 5) - 0.1, 0.5);
  return (<><Now t={t} />
    {ff > 0.02 && Array.from({ length: 10 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: ((t * 3000 + i * 210) % H), height: 14, background: `rgba(255,255,255,${0.14 * ff})` }} />)}
    {ff > 0.02 && <div style={{ position: "absolute", left: 70, top: 230, fontFamily: MONO, fontSize: 36, color: "#fff", opacity: ff }}>▶▶ FF</div>}
    <Say t={t} i={6} y={330} acc={{ gelohnt: GOLD, heute: GOLD, junge: GOLD2 }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 900, padding: "30px 34px", borderRadius: 40, background: "rgba(40,40,44,0.92)", border: "1px solid rgba(255,255,255,0.12)", fontFamily: SANS, color: "#fff", transform: `translateY(${(1 - cl(nk)) * -300}px)`, opacity: cl(nk * 2) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}><div style={{ width: 80, height: 80, borderRadius: 40, background: `linear-gradient(135deg, ${GOLD}, #c07a20)`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 36, color: "#000" }}>K</div>
        <div><div style={{ fontSize: 36, fontWeight: 800 }}>Mein Kleiner</div><div style={{ fontSize: 26, color: "#aaa" }}>Nachricht · jetzt</div></div></div>
      <div style={{ marginTop: 18, fontSize: 36, color: "#ddd" }}>schreibt …</div>
    </div>
  </>); };
// 7 · the message itself, the video card and the crown – „der Coolste aus der Klasse“
const S7: React.FC<{ t: number }> = ({ t }) => { const vid = spring(t, WS(7, 4) - 0.1, 0.5); const crown = spring(t, WS(7, 6) - 0.1, 0.45);
  return (<><Now t={t} />
    <div style={{ position: "absolute", left: 70, right: 160, top: 300, padding: "34px 40px", borderRadius: "44px 44px 44px 10px", background: "#2c2c2e" }}>
      <div style={{ fontFamily: SANS, fontSize: 26, color: GOLD, fontWeight: 700, marginBottom: 10 }}>Mein Kleiner</div>
      <Say t={t} i={7} y={0} x={0} w={760} size={68} acc={{ großvideo: GOLD2, coolste: GOLD, klasse: GOLD }} />
      <div style={{ height: 260 }} />
    </div>
    <div style={{ position: "absolute", left: 160, right: 160, top: 1060, height: 430, borderRadius: 34, overflow: "hidden", background: "linear-gradient(135deg,#2a2a2e,#111)", border: `2px solid ${GOLD}55`, transform: `scale(${lerp(0.7, 1, cl(vid))})`, opacity: cl(vid * 2) }}>
      <div style={{ position: "absolute", left: "50%", top: "40%", width: 130, height: 130, marginLeft: -65, marginTop: -65, borderRadius: 65, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={60} height={60} viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" /></svg></div>
      <div style={{ position: "absolute", left: 30, bottom: 26, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: "#fff" }}>Das Video</div>
      <div style={{ position: "absolute", right: 30, bottom: 30, fontFamily: MONO, fontSize: 28, color: GOLD }}>{Math.round(lerp(0, 1200, eio(pr(t, WS(7, 4), WS(7, 4) + 1.2)))).toLocaleString("de-DE")}K Aufrufe</div>
    </div>
    <svg width={220} height={170} viewBox="0 0 24 18" style={{ position: "absolute", left: 430, top: 960, transform: `translateY(${(1 - cl(crown)) * -200}px) rotate(${(1 - cl(crown)) * 30}deg)`, opacity: cl(crown * 2), filter: `drop-shadow(0 0 20px ${GOLD})` }}><path d="M2 16 L1 4 L7 9 L12 1 L17 9 L23 4 L22 16 Z" fill={GOLD} stroke={GOLD2} strokeWidth={1} /></svg>
  </>); };
// 8 · nostalgia: polaroids of places (schoolyard hoop, bike path, sunset) drift on warm paper
const Polaroid: React.FC<{ x: number; y: number; r: number; k: number; scene: number }> = ({ x, y, r, k, scene }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 380, height: 440, background: "#fff", padding: "22px 22px 80px", boxShadow: "0 20px 50px rgba(80,60,30,0.3)", transform: `rotate(${r}deg) translateY(${(1 - k) * 120}px)`, opacity: k, filter: "sepia(0.45)" }}>
    <svg width={336} height={338} viewBox="0 0 100 100" style={{ display: "block" }}>
      {scene === 0 && <><rect width={100} height={100} fill="#8fc0e8" /><rect y={70} width={100} height={30} fill="#9a9a90" /><rect x={62} y={20} width={4} height={50} fill="#444" /><rect x={50} y={18} width={26} height={16} fill="#fff" stroke="#c33" strokeWidth={1.5} /><circle cx={63} cy={36} r={5} fill="none" stroke="#e06a20" strokeWidth={1.5} /></>}
      {scene === 1 && <><rect width={100} height={100} fill="#a8d8a0" /><path d="M0 100 L40 40 L60 40 L100 100Z" fill="#c9b48a" /><circle cx={42} cy={78} r={9} fill="none" stroke="#222" strokeWidth={2} /><circle cx={64} cy={78} r={9} fill="none" stroke="#222" strokeWidth={2} /><path d="M42 78 L52 64 L64 78 M52 64 L56 60" stroke="#c22" strokeWidth={2} fill="none" /></>}
      {scene === 2 && <><rect width={100} height={100} fill="#ffb27a" /><circle cx={50} cy={62} r={18} fill="#ffe08a" /><rect y={66} width={100} height={34} fill="#3a2a40" /></>}
    </svg>
  </div>
);
const S8: React.FC<{ t: number }> = ({ t }) => (<><Paper sepia={0.35} />
  {[[90, 860, -8, 0], [600, 900, 6, 1], [330, 1180, -2, 2]].map(([x, y, r, s], i) => <Polaroid key={i} x={x} y={y} r={r + Math.sin(t + i) * 1.5} k={eo(pr(t, LS(8) + i * 0.25, LS(8) + 0.5 + i * 0.25))} scene={s} />)}
  <Say t={t} i={8} ink y={330} x={150} w={860} acc={{ früher: RED }} />
  <Cam t={t} date="2013" label="▶ PLAY" />
</>);
// 9 · the childhood wish list – ticked off today
const S9: React.FC<{ t: number }> = ({ t }) => { const items = ["Musik machen", "Davon leben", "Eigenes Studio"]; const base = WS(9, 8);
  return (<><Paper />
    <Say t={t} i={9} y={300} x={150} w={860} ink acc={{ heute: RED, kind: RED }} />
    <div style={{ position: "absolute", left: 170, top: 860, fontFamily: SERIF, fontStyle: "italic", fontSize: 92, color: INK, transform: "rotate(-3deg)" }}>Wunschzettel
      {items.map((it, i) => { const k = pr(t, LS(9) + 0.3 + i * 0.35, LS(9) + 0.7 + i * 0.35); const tick = eo(pr(t, base + i * 0.18, base + 0.25 + i * 0.18));
        return <div key={i} style={{ display: "flex", alignItems: "center", gap: 26, fontSize: 70, marginTop: 26, clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>
          <div style={{ width: 64, height: 64, border: `4px solid ${INK}`, borderRadius: 8, position: "relative" }}>{tick > 0 && <svg width={90} height={90} viewBox="0 0 24 24" style={{ position: "absolute", left: -8, top: -22 }}><path d="M3 13 L9 19 L22 3" fill="none" stroke="#1e9a3a" strokeWidth={3.4} strokeDasharray={40} strokeDashoffset={40 * (1 - tick)} strokeLinecap="round" /></svg>}</div>{it}</div>; })}
    </div>
  </>); };
// 10 · „Sie sagen, ich hätte mich verändert“ – voices pop up around
const S10: React.FC<{ t: number }> = ({ t }) => (<><Now t={t} tint="200,200,220" />
  {[[80, 900, "hat sich verändert…"], [440, 1080, "früher war er anders"], [120, 1260, "verändert?"], [520, 1440, "der ist nicht mehr derselbe"]].map(([x, y, s], i) => { const k = spring(t, WS(10, 1) + i * 0.25, 0.45);
    return <div key={i} style={{ position: "absolute", left: x as number, top: y as number, padding: "22px 30px", borderRadius: 30, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", fontFamily: SANS, fontSize: 38, color: "rgba(255,255,255,0.75)", transform: `scale(${cl(k)})`, opacity: cl(k * 2) }}>{s}</div>; })}
  <Say t={t} i={10} y={330} acc={{ verändert: GOLD }} />
</>);
// 11 · the equation: ICH = ICH · SIE ≠ SIE
const S11: React.FC<{ t: number }> = ({ t }) => { const a = spring(t, WS(11, 2) - 0.1, 0.5), b = spring(t, WS(11, 7) - 0.1, 0.5); const flip = eio(pr(t, WS(11, 10) - 0.1, WS(11, 10) + 0.3));
  return (<><Now t={t} />
    <Say t={t} i={11} y={300} acc={{ einzige: GOLD, anders: GOLD }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 150, color: "#fff", transform: `scale(${cl(a)})`, opacity: cl(a * 2) }}>ICH <span style={{ color: GOLD }}>=</span> ICH</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1200, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 150, color: "rgba(255,255,255,0.85)", transform: `scale(${cl(b)})`, opacity: cl(b * 2) }}>SIE <span style={{ color: RED }}>≠</span> <span style={{ display: "inline-block", transform: `scaleX(${1 - 2 * flip})` }}>SIE</span></div>
  </>); };
// 12 · time passes: calendar pages fly 2013 → 2026, clock hands race
const S12: React.FC<{ t: number }> = ({ t }) => { const p = pr(t, LS(12), NX(12)); const yr = Math.round(lerp(2013, 2026, eio(p)));
  return (<><Now t={t} tint="220,180,120" />
    <svg width={700} height={700} viewBox="-100 -100 200 200" style={{ position: "absolute", left: 190, top: 820, opacity: 0.35 }}><circle r={92} fill="none" stroke="#fff" strokeWidth={2} />{Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-86} x2={0} y2={-78} stroke="#fff" strokeWidth={3} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-55} stroke="#fff" strokeWidth={5} transform={`rotate(${(t - LS(12)) * 400})`} /><line x1={0} y1={0} x2={0} y2={-80} stroke={GOLD} strokeWidth={3} transform={`rotate(${(t - LS(12)) * 4800})`} /></svg>
    {Array.from({ length: 8 }, (_, i) => { const st = LS(12) + i * 0.32; const k = pr(t, st, st + 0.9); if (k <= 0 || k >= 1) return null; return <div key={i} style={{ position: "absolute", left: 330 + Math.sin(i) * 80 + k * (i % 2 ? 300 : -300), top: 900 - k * 500 + k * k * 900, width: 420, height: 460, background: "#f2efe6", borderTop: `60px solid ${RED}`, transform: `rotate(${k * (i % 2 ? 60 : -60)}deg)`, opacity: 1 - k, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 110, color: "#222" }}>{2013 + Math.round(i * 13 / 7)}</div>; })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1460, textAlign: "center", fontFamily: MONO, fontSize: 90, color: GOLD }}>{yr}</div>
    <Say t={t} i={12} y={330} acc={{ zeit: GOLD, vergessen: GOLD2 }} />
  </>); };
// 13 · light & heavy: „leicht“ floats, a heavy gold chain drops on „schwere Ketten“
const S13: React.FC<{ t: number }> = ({ t }) => { const drop = WS(13, 3); const c = t >= drop - 0.15 ? 1 - Math.exp(-(t - drop + 0.15) * 7) * Math.cos((t - drop + 0.15) * 11) : 0;
  return (<><Now t={t} />
    <div style={{ position: "absolute", left: 0, top: lerp(-2000, 0, c), width: W, height: 1700 }}>
      {Array.from({ length: 14 }, (_, i) => <div key={i} style={{ position: "absolute", left: CX - (i % 2 ? 45 : 75), top: 640 + i * 80, width: i % 2 ? 90 : 150, height: i % 2 ? 150 : 90, borderRadius: 60, border: `24px solid transparent`, background: `linear-gradient(#050505,#050505) padding-box, linear-gradient(135deg, ${GOLD2}, ${GOLD} 40%, #8a6420 70%, ${GOLD2}) border-box`, boxShadow: `0 0 30px ${GOLD}55`, transform: `rotate(${Math.sin(t * 3 + i * 0.4) * 4 * (1 - c * 0.5)}deg)` }} />)}
    </div>
    <Say t={t} i={13} y={330} acc={{ leicht: "#bfe8ff", schwere: GOLD, ketten: GOLD2 }} />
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
