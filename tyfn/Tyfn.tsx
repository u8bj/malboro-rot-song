// Lyric video (9:16, 1080×1920 @ 60 fps), MP3 only. Style „KAMERAROLLE“: the whole night shot raw on a phone – „alles echt, ohne Filter“.
// A camera viewfinder frames everything (corners, ISO/shutter, photo counter); every line is its own shot, cut by a shutter blink on the
// beat (~152 BPM). Motifs follow the meaning: wall breaks („mit dem Kopf durch die Wand“) · bank vault · night drive with the boys ·
// ECG flatline → pulse („gestern fast tot“) · gin bottle raised · camera filters thrown out · a profile nobody can read · gas station at
// night + the user's Mirinda bottle (orange soda, PepsiCo; wordmark softened – no real logos) · balance drops to 0, but „der, der ich bin“
// stays · thousands of photos. Watermark @tyfn.60488.
import "@fontsource/unbounded/900.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/instrument-serif/400-italic.css";
import React from "react";
import { AbsoluteFill, Audio, Img, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, spring, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const WS = (i: number, j: number) => LY[i].words[j].s;
const LS = (i: number) => LY[i].words[0].s;
const KICKS = (analysis as { kicks: number[] }).kicks;
export const TYFN_S = 16.75;
const W = 1080, H = 1920, CX = 540;
const UNB = '"Unbounded", sans-serif', MONO = '"JetBrains Mono", monospace', SERIF = '"Instrument Serif", Georgia, serif';
const OR = "#ff8a1f", OR2 = "#ffc06a", RED = "#ff3b3b", GRN = "#38e07b";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const key = (w: string) => w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase();

/* ───── lyrics: heavy white type, words slam in on their syllable, accents in orange ───── */
const Lyric: React.FC<{ t: number; i: number; y?: number; acc?: Record<string, string>; size?: number }> = ({ t, i, y = 300, acc = {}, size = 100 }) => {
  const ws = LY[i].words; const longest = Math.max(...ws.map((q) => q.w.length)); const sz = Math.min(size, 900 / (longest * 0.62));
  return <div style={{ position: "absolute", left: 70, right: 70, top: y, display: "flex", flexWrap: "wrap", columnGap: sz * 0.24, rowGap: 0, alignItems: "baseline" }}>
    {ws.map((q, j) => { const k = pr(t, q.s - 0.1, q.s + 0.06); const c = acc[key(q.w)]; const sl = hit(t, q.s - 0.1, 0.18);
      return <span key={j} style={{ display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: sz, letterSpacing: "-0.045em", lineHeight: 0.98, textTransform: "uppercase", color: c ?? "#fff", opacity: k > 0 ? 1 : 0.14,
        transformOrigin: "0% 80%", transform: `scale(${k > 0 ? 1 + sl * 0.12 : 1}) translateY(${k > 0 ? 0 : 10}px)`, textShadow: c && k > 0 ? `0 0 34px ${c}aa` : "0 4px 20px rgba(0,0,0,0.6)" }}>{q.w}</span>; })}
  </div>; };

/* ───── viewfinder overlay (persistent) ───── */
const Finder: React.FC<{ t: number; shots: number }> = ({ t, shots }) => (<>
  {[[50, 180, 1, 1], [1030, 180, -1, 1], [50, 1640, 1, -1], [1030, 1640, -1, -1]].map(([x, y, sx, sy], i) => <div key={i} style={{ position: "absolute", left: x - (sx < 0 ? 70 : 0), top: y - (sy < 0 ? 70 : 0), width: 70, height: 70, borderLeft: sx > 0 ? "4px solid rgba(255,255,255,0.85)" : undefined, borderRight: sx < 0 ? "4px solid rgba(255,255,255,0.85)" : undefined, borderTop: sy > 0 ? "4px solid rgba(255,255,255,0.85)" : undefined, borderBottom: sy < 0 ? "4px solid rgba(255,255,255,0.85)" : undefined }} />)}
  <div style={{ position: "absolute", left: 80, top: 1580, fontFamily: MONO, fontSize: 26, color: "rgba(255,255,255,0.75)", letterSpacing: "0.12em" }}>ISO 3200 · 1/60 · f1.8</div>
  <div style={{ position: "absolute", right: 80, top: 1580, fontFamily: MONO, fontSize: 26, color: "rgba(255,255,255,0.75)", letterSpacing: "0.12em" }}><span style={{ color: RED, opacity: Math.floor(t * 2) % 2 ? 1 : 0.3 }}>●</span> {String(shots).padStart(4, "0")}</div>
  <div style={{ position: "absolute", left: CX - 30, top: 930, width: 60, height: 60, border: "2px solid rgba(255,255,255,0.18)", borderRadius: 6 }} />
</>);

/* ═════ shots ═════ */
const Dark: React.FC<{ c?: string }> = ({ c = "#0b0b0e" }) => <AbsoluteFill style={{ background: `radial-gradient(90% 60% at 50% 55%, ${c}, #000)` }} />;
// 0 · „Mit dem Kopf durch die Wand“ – concrete cracks and bursts · „gehen rein in die Bank“ – the vault door turns open
const S0: React.FC<{ t: number }> = ({ t }) => { const crack = pr(t, WS(0, 2) - 0.05, WS(0, 5)); const burst = pr(t, WS(0, 5), WS(0, 5) + 0.7); const bank = WS(0, 10); const vk = eo(pr(t, bank - 0.35, bank)); const open = eio(pr(t, bank, bank + 0.35));
  const cracks = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2 + random(`ca${i}`) * 0.5; let x = CX, y = 1100; let d = `M${x} ${y}`; for (let s = 0; s < 6; s++) { x += Math.cos(a + (random(`cs${i}${s}`) - 0.5) * 0.9) * 70; y += Math.sin(a + (random(`ct${i}${s}`) - 0.5) * 0.9) * 70; d += ` L${x} ${y}`; } return d; });
  return (<><AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, #4a4a4c 0 118px, #3a3a3c 118px 122px), #444", opacity: 1 - eo(pr(t, bank - 0.4, bank - 0.1)) }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent 0 238px, rgba(0,0,0,0.35) 238px 242px)", opacity: 0.8 }} />
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 57%, transparent, rgba(0,0,0,0.6))" }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>{cracks.map((d, i) => <path key={i} d={d} fill="none" stroke="#111" strokeWidth={6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - eo(crack)} />)}</svg>
      {burst > 0 && <><div style={{ position: "absolute", left: CX - 260, top: 840, width: 520, height: 520, borderRadius: "50%", background: "radial-gradient(circle, #fff6e0, rgba(255,160,60,0.6) 40%, transparent 70%)", transform: `scale(${lerp(0.2, 1.8, eo(burst))})`, opacity: 1 - burst }} />
        {Array.from({ length: 26 }, (_, i) => { const a = random(`sa${i}`) * Math.PI * 2, v = 600 + random(`sv${i}`) * 900; const p = eo(burst); return <div key={i} style={{ position: "absolute", left: CX + Math.cos(a) * v * p - 20, top: 1100 + Math.sin(a) * v * p + 500 * burst * burst - 20, width: 30 + random(`sw${i}`) * 50, height: 24 + random(`sh${i}`) * 40, background: "#5a5a5c", transform: `rotate(${p * 600 * (random(`sr${i}`) - 0.5)}deg)`, clipPath: "polygon(0 20%, 70% 0, 100% 60%, 30% 100%)" }} />; })}</>}
    </AbsoluteFill>
    {vk > 0 && <AbsoluteFill style={{ opacity: vk }}><Dark c="#1a1408" />
      <div style={{ position: "absolute", left: CX - 380, top: 760, width: 760, height: 760, borderRadius: "50%", background: "radial-gradient(circle, #fff2c8, #ffb84a 30%, rgba(255,140,30,0.3) 60%, transparent 70%)", opacity: open }} />
      <svg width={760} height={760} viewBox="-100 -100 200 200" style={{ position: "absolute", left: CX - 380, top: 760, transform: `perspective(900px) rotateY(${-open * 70}deg)`, transformOrigin: "0% 50%" }}>
        <circle r={96} fill="#5c5f66" stroke="#2a2c30" strokeWidth={4} /><circle r={80} fill="#7a7e86" stroke="#3a3c42" strokeWidth={3} />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={Math.cos((i / 12) * Math.PI * 2) * 88} cy={Math.sin((i / 12) * Math.PI * 2) * 88} r={4} fill="#2a2c30" />)}
        <g transform={`rotate(${eo(pr(t, bank - 0.3, bank)) * 300})`}><circle r={30} fill="#3a3c42" />{[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={-4} y={-62} width={8} height={36} rx={3} fill="#b8bcc4" transform={`rotate(${a})`} />)}<circle r={10} fill="#d8dce4" /></g></svg>
    </AbsoluteFill>}
    <Lyric t={t} i={0} acc={{ wand: OR, bank: OR2, kopf: OR }} />
  </>); };
// 1 · „Mit den Jungs, sitz' im Nissan“ – night drive: tunnel lights streak over a coupé silhouette, the boys = 4 seats lit
const S1: React.FC<{ t: number }> = ({ t }) => { const sp = (t - LS(1)) * 2600;
  return (<><Dark c="#0a0e18" />
    {Array.from({ length: 14 }, (_, i) => { const z = ((sp / 1000 + i / 14) % 1); const s = lerp(0.2, 3, z * z); return [-1, 1].map((side) => <div key={`${i}${side}`} style={{ position: "absolute", left: CX + side * lerp(60, 900, z * z) - 60 * s, top: lerp(1000, 300, z * z), width: 120 * s, height: 14 * s, borderRadius: 8, background: "#ffd9a0", boxShadow: `0 0 ${30 * s}px #ffb050`, opacity: z }} />); })}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, height: 920, background: "linear-gradient(#141820, #05070a)" }} />
    {Array.from({ length: 6 }, (_, i) => { const z = ((sp / 700 + i / 6) % 1); return <div key={i} style={{ position: "absolute", left: CX - lerp(4, 40, z), top: lerp(1010, 1900, z * z), width: lerp(8, 80, z), height: lerp(20, 220, z), background: "#e8e8e8", opacity: 0.7 }} />; })}
    <svg width={900} height={330} viewBox="0 0 300 110" style={{ position: "absolute", left: CX - 450, top: 1160, filter: "drop-shadow(0 20px 30px rgba(0,0,0,0.8))", transform: `translateY(${Math.sin(t * 30) * 2}px)` }}>
      <path d="M8 82 L20 64 Q58 58 92 42 Q132 24 176 26 Q214 28 244 52 L284 60 Q294 64 292 82 Z" fill="#14161c" stroke="#3a4050" strokeWidth={1.5} />
      <path d="M98 46 Q136 30 170 32 L174 54 L94 56 Z M180 32 Q208 36 230 54 L182 54 Z" fill="#20283a" />
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={110 + i * 30} cy={46} r={6} fill={OR2} opacity={eo(pr(t, WS(1, 2) - 0.1 + i * 0.06, WS(1, 2) + 0.1 + i * 0.06))} />)}
      <path d="M286 66 L300 64 L298 72 Z" fill="#fff" /><path d="M300 66 L380 50 L380 90 Z" fill="rgba(255,255,230,0.25)" />
      {[66, 245].map((cx) => <g key={cx}><circle cx={cx} cy={84} r={20} fill="#0a0a0c" stroke="#555" strokeWidth={2} /><g transform={`rotate(${t * 2000} ${cx} 84)`}>{[0, 72, 144, 216, 288].map((a) => <line key={a} x1={cx} y1={84} x2={cx} y2={70} stroke="#888" strokeWidth={2} transform={`rotate(${a} ${cx} 84)`} />)}</g></g>)}</svg>
    <Lyric t={t} i={1} acc={{ jungs: OR2, nissan: OR }} />
  </>); };
// 2 · „Gestern fast tot“ – ECG flatlines … and jumps back · „heb' die Gin-Flasche hoch“ – a gin bottle raised into the light
const S2: React.FC<{ t: number }> = ({ t }) => { const tot = WS(2, 2); const back = WS(2, 3) - 0.05; const gin = WS(2, 5); const g = eo(pr(t, gin - 0.15, gin + 0.35));
  const flat = t > tot - 0.05 && t < back; const path = "M0 120 " + Array.from({ length: 60 }, (_, i) => { const x = i * 18; const ph = (x / 1080 + t * 1.2) % 1; const beat = !flat && ph % 0.33 < 0.04; return `L${x} ${beat ? 120 - Math.sin((ph % 0.33) / 0.04 * Math.PI) * 110 : 120}`; }).join(" ");
  return (<><Dark c={flat ? "#1a0505" : "#06120a"} />
    <div style={{ position: "absolute", left: 60, right: 60, top: 720, height: 260, borderRadius: 26, background: "rgba(0,0,0,0.6)", border: `2px solid ${flat ? RED : GRN}55`, opacity: 1 - g * 0.7 }}>
      <svg width={960} height={240} style={{ position: "absolute", left: 0, top: 10 }}><path d={path} fill="none" stroke={flat ? RED : GRN} strokeWidth={5} style={{ filter: `drop-shadow(0 0 10px ${flat ? RED : GRN})` }} /></svg>
      <div style={{ position: "absolute", right: 28, top: 18, fontFamily: MONO, fontSize: 44, color: flat ? RED : GRN }}>{flat ? "0" : t < tot ? "38" : String(110 + Math.round(Math.sin(t * 7) * 6))} BPM</div></div>
    <svg width={260} height={720} viewBox="0 0 100 280" style={{ position: "absolute", left: CX - 130, top: lerp(1700, 860, g), opacity: g, filter: `drop-shadow(0 0 40px rgba(180,230,255,${0.5 * g}))`, transform: `rotate(${(1 - g) * 12}deg)` }}>
      <defs><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stopColor="#9fc6d8" stopOpacity={0.5} /><stop offset="0.3" stopColor="#ffffff" stopOpacity={0.85} /><stop offset="0.5" stopColor="#c7e2ee" stopOpacity={0.4} /><stop offset="1" stopColor="#7aa6ba" stopOpacity={0.6} /></linearGradient></defs>
      <rect x={40} y={0} width={20} height={14} rx={3} fill="#c9a24a" /><path d="M42 14 L58 14 L58 70 Q86 92 86 130 L86 266 Q86 278 74 278 L26 278 Q14 278 14 266 L14 130 Q14 92 42 70 Z" fill="url(#gl)" stroke="rgba(255,255,255,0.7)" strokeWidth={1.2} />
      <rect x={20} y={160} width={60} height={70} rx={4} fill="#f4efe2" /><text x={50} y={188} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={16} fill="#1a3a4a">Dry</text><text x={50} y={210} textAnchor="middle" fontFamily={UNB} fontSize={16} fill="#1a3a4a">GIN</text>
      {[0, 1, 2].map((i) => <circle key={i} cx={30 + i * 18} cy={250 - ((t * 60 + i * 30) % 90)} r={2.5} fill="#fff" opacity={0.6} />)}</svg>
    {g > 0.5 && Array.from({ length: 16 }, (_, i) => { const p = ((t - gin) * 0.8 + random(`sp${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: CX - 300 + random(`sx${i}`) * 600, top: 1100 - p * 400, width: 8, height: 8, borderRadius: 4, background: "#fff", boxShadow: "0 0 12px #fff", opacity: Math.sin(p * Math.PI) }} />; })}
    <Lyric t={t} i={2} acc={{ tot: RED, "gin-flasche": "#bfe6ff", hoch: "#bfe6ff" }} />
  </>); };
// 3 · „Alles echt, ohne Filter“ – the camera's filter wheel; every filter is struck out, ORIGINAL stays
const S3: React.FC<{ t: number }> = ({ t }) => { const f = WS(3, 3); const names = ["VIVID", "NOIR", "MONO", "BEAUTY", "GLOW", "ORIGINAL"]; const sel = Math.min(5, Math.floor(pr(t, LS(3), f + 0.1) * 6)); const kill = eo(pr(t, f - 0.05, f + 0.25));
  return (<><Dark c="#101014" />
    <div style={{ position: "absolute", left: 90, right: 90, top: 720, height: 600, borderRadius: 40, overflow: "hidden", background: "linear-gradient(135deg,#2a2016,#0e0c0a)", border: "3px solid rgba(255,255,255,0.2)" }}>
      <div style={{ position: "absolute", inset: 0, background: sel < 5 ? ["linear-gradient(135deg,#ff4fd8,#4fd8ff)", "#111", "linear-gradient(#777,#222)", "linear-gradient(135deg,#ffd0e0,#ffe8d0)", "radial-gradient(#fff6c8,#ff9a3a)"][sel] : "linear-gradient(135deg,#2a2016,#0e0c0a)", opacity: sel < 5 ? 0.45 : 0, mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 160, color: sel === 5 ? "#fff" : "rgba(255,255,255,0.75)", letterSpacing: "-0.04em" }}>ECHT</div>
      {sel === 5 && <div style={{ position: "absolute", left: 0, right: 0, top: 400, textAlign: "center", fontFamily: MONO, fontSize: 30, color: OR2, letterSpacing: "0.3em" }}>KEIN FILTER · 100 %</div>}</div>
    <div style={{ position: "absolute", left: -21, top: 1370, height: 120, display: "flex", justifyContent: "center", gap: 18, width: 1122, transform: `translateX(${(2.5 - sel) * 190}px)` }}>
      {names.map((n, i) => <div key={i} style={{ width: 172, height: 110, borderRadius: 22, border: `3px solid ${i === sel ? OR : "rgba(255,255,255,0.25)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 24, color: i === sel ? "#fff" : "rgba(255,255,255,0.55)", position: "relative", background: i === 5 ? "rgba(255,138,31,0.15)" : "rgba(255,255,255,0.05)" }}>{n}
        {i < 5 && kill > 0 && <svg width={172} height={110} style={{ position: "absolute", inset: 0 }}><path d="M14 14 L158 96 M158 14 L14 96" stroke={RED} strokeWidth={6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - kill} /></svg>}</div>)}</div>
    <Lyric t={t} i={3} acc={{ echt: OR, filter: OR2 }} />
  </>); };
// 4 · „Kein Plan, was du willst, wer du bist“ – a profile that can't be read: glitching name, empty avatar, question marks
const S4: React.FC<{ t: number }> = ({ t }) => { const k = spring(t, LS(4) - 0.05, 0.45); const gl = Math.floor(t * 18); const chars = "AБ#?%XØ¿&@".split("");
  const name = Array.from({ length: 8 }, (_, i) => chars[Math.floor(random(`n${gl}${i}`) * chars.length)]).join("");
  return (<><Dark c="#0e0e16" />
    <div style={{ position: "absolute", left: 120, right: 120, top: 740, height: 760, borderRadius: 44, background: "rgba(30,30,40,0.85)", border: "1px solid rgba(255,255,255,0.12)", transform: `scale(${lerp(0.85, 1, cl(k))}) translateX(${Math.sin(t * 40) * 4 * hit(t, WS(4, 7), 0.3)}px)`, opacity: cl(k * 2) }}>
      <div style={{ position: "absolute", left: CX - 120 - 120, top: 70, width: 240, height: 240, borderRadius: 120, background: "linear-gradient(135deg,#3a3a48,#1e1e28)", border: "3px dashed rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: UNB, fontWeight: 900, fontSize: 120, color: "rgba(255,255,255,0.35)" }}>?</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 350, textAlign: "center", fontFamily: MONO, fontSize: 64, color: "#fff", letterSpacing: "0.1em", textShadow: `3px 0 ${RED}, -3px 0 #3af` }}>{name}</div>
      {[["WILLST", WS(4, 4)], ["BIST", WS(4, 7)]].map(([l, at], i) => <div key={i} style={{ position: "absolute", left: 60, right: 60, top: 480 + i * 110, height: 90, borderRadius: 20, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px", fontFamily: MONO, fontSize: 30, color: "rgba(255,255,255,0.6)", opacity: eo(pr(t, (at as number) - 0.15, (at as number) + 0.1)) }}>
        <span>{l}</span><span style={{ fontFamily: UNB, fontSize: 42, color: OR }}>???</span></div>)}</div>
    {Array.from({ length: 12 }, (_, i) => { const p = ((t - LS(4)) * 0.5 + random(`q${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: random(`qx${i}`) * 980, top: 1650 - p * 1000, fontFamily: UNB, fontWeight: 900, fontSize: 40 + random(`qs${i}`) * 60, color: "rgba(255,255,255,0.12)" }}>?</div>; })}
    <Lyric t={t} i={4} acc={{ plan: OR, bist: OR2 }} />
  </>); };
// 5 · „Geh, hol mir an der Tanke Mirinda“ – gas station canopy at night, price board, the bottle drops in (user's photo)
const S5: React.FC<{ t: number }> = ({ t }) => { const tk = WS(5, 5), mi = WS(5, 6); const b = spring(t, mi - 0.12, 0.5); const sc = 760 / 1066;
  return (<><Dark c="#0a0a12" />
    <div style={{ position: "absolute", left: 30, right: 30, top: 660, height: 70, borderRadius: 8, background: "linear-gradient(#f4f4f4,#c8c8c8)", boxShadow: "0 0 80px rgba(255,255,255,0.35)", opacity: eo(pr(t, tk - 0.3, tk)) }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: -10, height: 10, background: OR, boxShadow: `0 0 30px ${OR}` }} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 730, height: 600, background: "linear-gradient(180deg, rgba(255,255,255,0.18), transparent)", opacity: eo(pr(t, tk - 0.3, tk)) }} />
    <div style={{ position: "absolute", left: 70, top: 800, width: 280, padding: "18px 22px", borderRadius: 14, background: "#0c0c10", border: "3px solid #333", opacity: eo(pr(t, tk - 0.2, tk + 0.1)) }}>
      {[["SUPER", "1,89"], ["DIESEL", "1,74"], ["LIMO", "2,49"]].map(([n, p], i) => <div key={i} style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 30, color: i === 2 ? OR2 : "#ff4a3a", marginTop: i ? 10 : 0, textShadow: "0 0 10px currentColor" }}><span style={{ color: "#bbb", textShadow: "none" }}>{n}</span>{p}</div>)}</div>
    <div style={{ position: "absolute", left: CX - 350, top: 940, width: 700, height: 700, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,150,40,${0.55 * cl(b)}), transparent 65%)` }} />
    {b > 0.01 && <div style={{ position: "absolute", left: CX - (1025 * sc) / 2 + 120, top: lerp(-900, 880, cl(b)) + Math.sin(t * 2) * 6, width: 1025 * sc, height: 760, transform: `rotate(${(1 - cl(b)) * -25 + Math.sin(t * 1.5) * 2}deg)`, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.7))" }}>
      <Img src={staticFile("tyfn_img/bottle_cut.png")} style={{ width: "100%", height: "100%" }} />
      <div style={{ position: "absolute", left: 415 * sc, top: 540 * sc, width: 230 * sc, height: 170 * sc, borderRadius: 40, backdropFilter: "blur(7px)", background: "rgba(255,120,20,0.25)" }} />
      {Array.from({ length: 18 }, (_, i) => <div key={i} style={{ position: "absolute", left: (400 + random(`dx${i}`) * 230) * sc, top: (260 + random(`dy${i}`) * 700) * sc + ((t * 30 * random(`dv${i}`)) % 40), width: 7, height: 10, borderRadius: "50%", background: "rgba(255,255,255,0.65)" }} />)}</div>}
    <Lyric t={t} i={5} acc={{ tanke: OR2, mirinda: OR }} />
  </>); };
// 6 · „Wenn ich morgen nix hab'“ – the balance drops to 0,00 € · „bleib' ich der, der ich bin“ – the name stays, unbroken
const S6: React.FC<{ t: number }> = ({ t }) => { const nx = WS(6, 3); const drop = eio(pr(t, nx - 0.1, nx + 0.4)); const v = Math.round(lerp(84250, 0, drop)); const st = spring(t, WS(6, 5) - 0.05, 0.45);
  return (<><Dark c={v === 0 ? "#160606" : "#0c0c0c"} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 760, textAlign: "center", fontFamily: MONO, fontSize: 28, color: "rgba(255,255,255,0.5)", letterSpacing: "0.3em" }}>KONTOSTAND · MORGEN</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 810, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 130, color: v === 0 ? RED : "#fff", letterSpacing: "-0.04em", transform: `translateY(${drop * 30}px)`, textShadow: v === 0 ? `0 0 40px ${RED}88` : undefined }}>{v.toLocaleString("de-DE")} €</div>
    {st > 0.01 && <div style={{ position: "absolute", left: 80, right: 80, top: 1120, padding: "40px 0", borderRadius: 30, border: `4px solid ${OR}`, background: "rgba(255,138,31,0.08)", textAlign: "center", transform: `scale(${lerp(1.4, 1, cl(st))})`, opacity: cl(st * 2) }}>
      <div style={{ fontFamily: MONO, fontSize: 26, color: OR2, letterSpacing: "0.4em" }}>ICH BLEIB</div>
      <div style={{ fontFamily: UNB, fontWeight: 900, fontSize: 92, color: "#fff", letterSpacing: "-0.04em", marginTop: 10 }}>DER, DER<br />ICH BIN</div></div>}
    <Lyric t={t} i={6} acc={{ nix: RED, bin: OR }} />
  </>); };
// 7 · „Und mach' tausende Bilder“ – flashes burst, then the camera roll zooms out: thousands of photos, counter racing
const S7: React.FC<{ t: number }> = ({ t }) => { const ta = WS(7, 2), bi = WS(7, 3); const z = eio(pr(t, ta, TYFN_S - 0.3)); const cols = Math.round(lerp(3, 40, z)); const cell = 980 / cols; const n = Math.round(lerp(3, 9999, z));
  const flashes = [ta, ta + 0.14, ta + 0.28, bi, bi + 0.12];
  return (<><Dark c="#0a0a0a" />
    <div style={{ position: "absolute", left: 50, top: 700, width: 980, height: 860, overflow: "hidden", borderRadius: 24 }}>
      {Array.from({ length: Math.min(cols * Math.ceil(860 / cell), 1400) }, (_, i) => { const x = (i % cols) * cell, y = Math.floor(i / cols) * cell; const h = random(`ph${i}`);
        return <div key={i} style={{ position: "absolute", left: x + 1, top: y + 1, width: cell - 2, height: cell - 2, background: `linear-gradient(${Math.round(h * 360)}deg, hsl(${20 + h * 30},${40 + h * 40}%,${18 + h * 30}%), hsl(${210 + h * 40},30%,${10 + h * 20}%))`, opacity: cl((t - ta + 0.2) * 6 - i * 0.002) }} />; })}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1500, textAlign: "center", fontFamily: MONO, fontSize: 40, color: "#fff", letterSpacing: "0.1em" }}><span style={{ color: OR2 }}>{n.toLocaleString("de-DE")}</span> FOTOS</div>
    <AbsoluteFill style={{ background: "#fff", opacity: Math.min(0.9, flashes.reduce((a, f) => a + hit(t, f, 0.12), 0)) }} />
    <Lyric t={t} i={7} acc={{ tausende: OR2, bilder: OR }} />
  </>); };

/* ───── master: shutter cuts on line starts, kick punch, viewfinder, grain ───── */
const SC = [S0, S1, S2, S3, S4, S5, S6, S7];
const cut = (i: number) => (i === 0 ? -1 : LS(i) - 0.12);
export const Tyfn: React.FC = () => {
  const t = useT();
  const cur = SC.reduce((a, _, i) => (t >= cut(i) ? i : a), 0); const C = SC[cur];
  const kick = KICKS.reduce((a, q) => a + (t >= q && t < q + 0.2 ? Math.exp(-(t - q) * 16) : 0), 0);
  const blink = Math.max(...SC.map((_, i) => (i ? Math.max(0, 1 - Math.abs(t - cut(i)) / 0.09) : 0)));
  const end = eio(pr(t, TYFN_S - 0.4, TYFN_S));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("tyfn.mp3")} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.018 * kick}) translate(${Math.sin(t * 83) * 3 * kick}px, ${Math.cos(t * 71) * 3 * kick}px)` }}><C t={t} /></AbsoluteFill>
      {/* shutter blink between shots */}
      {blink > 0 && <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: (H / 2) * blink, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: (H / 2) * blink, background: "#000" }} /></>}
      <Finder t={t} shots={cur * 3 + 1 + Math.floor((t - Math.max(0, cut(cur))) * 4)} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 48%, transparent 55%, rgba(0,0,0,0.6) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.2 }}><svg width="100%" height="100%"><filter id={`tg${Math.floor(t * 30) % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves={2} seed={Math.floor(t * 30) % 8} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#tg${Math.floor(t * 30) % 8})`} /></svg></AbsoluteFill>
      <div style={{ position: "absolute", right: 80, top: 205, fontFamily: SANS, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.6)", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>@tyfn.60488</div>
      <AbsoluteFill style={{ background: "#000", opacity: end }} />
    </AbsoluteFill>
  );
};
