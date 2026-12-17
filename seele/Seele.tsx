// Lyric video „Seele“ (9:16, 1080×1920 @ 60 fps), MP3 only, watermark @azadivx.
// Story: a break-up song. Two souls (light orbs) run through the video: together, roped together, then apart. The colours go from warm
// memory (gold: hair, hotel night, „meine Eins“) to the cold present (ice: alone at the roulette table, −8 °C, Tequila instead of her hand).
// Meanings: „Casinos reich machen“ = gambling the money away (generic, no brands) · „Beamer“ = BMW (the user's logo, unblurred on request).
// Transitions: zoom-through + light leak instead of hard cuts; kick punch on the beat.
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
export const SEELE_S = 28.08;
const W = 1080, H = 1920, CX = 540;
const UNB = '"Unbounded", sans-serif', MONO = '"JetBrains Mono", monospace', SERIF = '"Instrument Serif", Georgia, serif';
const GOLD = "#ffcf7a", WARM = "#ff9e5e", ICE = "#9fd8ff", ROSE = "#ff6b8a";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const key = (w: string) => w.replace(/[^\p{L}\d']/gu, "").toLowerCase();

/* ───── lyrics: words sharpen out of a blur on their syllable; accents become large italic serif ───── */
const ACC: Record<number, Record<string, string>> = {
  0: { haare: GOLD, streif: GOLD }, 1: { hotel: GOLD, abend: WARM }, 2: { "seel'n": GOLD, angeseilt: WARM }, 3: { zeit: GOLD, begreifst: WARM },
  4: { eins: GOLD, nie: ROSE }, 5: { allein: ICE, casinos: ICE }, 6: { morgen: ICE, wieder: ROSE }, 7: { schmerz: ROSE, niemand: ICE },
  8: { minus: ICE, acht: ICE, beamer: ICE }, 9: { hand: GOLD, tequila: WARM }, 10: { "trän'n": ICE, lieder: GOLD }, 11: { anderes: ICE, lieber: ROSE },
};
const Lyric: React.FC<{ t: number; i: number; op: number }> = ({ t, i, op }) => {
  const ws = LY[i].words; const longest = Math.max(...ws.map((q) => key(q.w).length)); const sz = Math.min(88, 860 / (longest * 0.62)); const acc = ACC[i] ?? {};
  return <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: sz * 0.26, alignItems: "baseline", opacity: op }}>
    {ws.map((q, j) => { const k = eo(pr(t, q.s - 0.1, q.s + 0.15)); const c = acc[key(q.w)]; const glow = hit(t, q.s - 0.1, 0.5);
      return <span key={j} style={{ display: "inline-block", fontFamily: c ? SERIF : SANS, fontStyle: c ? "italic" : "normal", fontWeight: c ? 400 : 800, fontSize: c ? sz * 1.25 : sz, letterSpacing: c ? "-0.01em" : "-0.035em", lineHeight: 1.05,
        color: c ?? "#fff", opacity: lerp(0.16, 1, k), filter: `blur(${(1 - k) * 6}px)`, transform: `translateY(${(1 - k) * 16}px)`,
        textShadow: c ? `0 0 ${20 + glow * 40}px ${c}${k > 0.5 ? "cc" : "00"}` : "0 4px 24px rgba(0,0,0,0.7)" }}>{q.w}</span>; })}
  </div>; };

/* ───── shared pieces ───── */
const Bg: React.FC<{ a: string; b?: string }> = ({ a, b = "#000" }) => <AbsoluteFill style={{ background: `radial-gradient(95% 65% at 50% 60%, ${a}, ${b})` }} />;
const Orb: React.FC<{ x: number; y: number; r: number; c: string; t: number; seed?: string }> = ({ x, y, r, c, t, seed = "o" }) => (<>
  <div style={{ position: "absolute", left: x - r * 3, top: y - r * 3, width: r * 6, height: r * 6, borderRadius: "50%", background: `radial-gradient(circle, ${c}66, transparent 62%)` }} />
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(circle at 40% 38%, #fff, ${c} 45%, ${c}00 72%)`, boxShadow: `0 0 ${r}px ${c}` }} />
  {Array.from({ length: 6 }, (_, i) => { const a = t * (1.4 + random(`${seed}a${i}`)) + i; const d = r * (1.4 + random(`${seed}d${i}`) * 0.8); return <div key={i} style={{ position: "absolute", left: x + Math.cos(a) * d - 3, top: y + Math.sin(a) * d * 0.6 - 3, width: 6, height: 6, borderRadius: 3, background: "#fff", boxShadow: `0 0 10px ${c}`, opacity: 0.7 }} />; })}
</>);
const Dust: React.FC<{ t: number; c: string; n?: number; snow?: boolean; speed?: number }> = ({ t, c, n = 40, snow, speed = 1 }) => <>{Array.from({ length: n }, (_, i) => {
  const r = random(`du${i}`), p = (t * (snow ? 0.08 + r * 0.08 : 0.02 + r * 0.03) * speed + random(`dp${i}`)) % 1; const s = 2 + random(`ds${i}`) * (snow ? 7 : 4);
  const x = random(`dx${i}`) * W + Math.sin(t * (0.5 + r) + i) * 30, y = snow ? p * (H + 40) - 20 : H - p * (H + 40);
  return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: snow ? "#eaf6ff" : c, boxShadow: `0 0 ${s * 3}px ${c}`, opacity: (snow ? 0.75 : 0.55) * Math.sin(p * Math.PI) }} />; })}</>;

/* ═════ scenes (one per line) ═════ */
// 0 · „durch die Haare streif“ – warm silk strands flow across, a light runs through them on the stroke
const S0: React.FC<{ t: number }> = ({ t }) => { const sw = eio(pr(t, 0.05, WS(0, 11) + 0.3));
  return (<><Bg a="#3a2210" /><Dust t={t} c={GOLD} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><defs><linearGradient id="hg" x1="0" x2="1"><stop offset="0" stopColor="#7a4a20" stopOpacity={0} /><stop offset="0.4" stopColor={GOLD} /><stop offset="1" stopColor="#ffe8c0" stopOpacity={0.2} /></linearGradient></defs>
      {Array.from({ length: 22 }, (_, i) => { const y0 = 760 + i * 34, ph = t * 0.9 + i * 0.35; const d = `M -80 ${y0} C 260 ${y0 - 160 + Math.sin(ph) * 90}, 700 ${y0 + 220 + Math.cos(ph * 0.8) * 90}, 1160 ${y0 + 40 + Math.sin(ph * 1.2) * 60}`;
        return <g key={i}><path d={d} fill="none" stroke="url(#hg)" strokeWidth={1.5 + random(`hw${i}`) * 3} opacity={0.75} />
          <path d={d} fill="none" stroke="#fff6e0" strokeWidth={3} pathLength={1} strokeDasharray="0.12 1" strokeDashoffset={0.12 - sw * 1.12 + i * 0.008} style={{ filter: "drop-shadow(0 0 8px #ffd890)" }} /></g>; })}</svg>
  </>); };
// 1 · „im Hotel den ganzen Abend“ – the camera glides down a hotel corridor to room 204, the keycard turns green, the clock races to 04:00
const P = (X: number, Y: number, Z: number) => `${CX + (X * 1.3) / Z},${1080 + (Y * 1.3) / Z}`;
const S1: React.FC<{ t: number }> = ({ t }) => { const cz = (t - LS(1) + 0.3) * 1.5; const ok = t > WS(1, 5); const hr = lerp(20 * 60, 28 * 60, eio(pr(t, WS(1, 7), WS(1, 9) + 0.4)));
  const hh = String(Math.floor(hr / 60) % 24).padStart(2, "0"), mm = String(Math.floor(hr % 60)).padStart(2, "0"); const ZE = 9 - cz;
  return (<><Bg a="#1e130a" />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <polygon points={`${P(-480, 420, 0.25)} ${P(480, 420, 0.25)} ${P(480, 420, ZE)} ${P(-480, 420, ZE)}`} fill="#3a1a14" />
      <polygon points={`${P(-480, -380, 0.25)} ${P(480, -380, 0.25)} ${P(480, -380, ZE)} ${P(-480, -380, ZE)}`} fill="#140e0a" />
      {[-1, 1].map((s) => <polygon key={s} points={`${P(480 * s, -380, 0.2)} ${P(480 * s, 420, 0.2)} ${P(480 * s, 420, ZE)} ${P(480 * s, -380, ZE)}`} fill="#2a1c12" />)}
      {Array.from({ length: 30 }, (_, k) => { const z = 0.6 + k * 0.45 - (cz % 0.45); if (z > ZE) return null; return <line key={k} x1={P(-480, 420, z).split(",")[0]} y1={P(-480, 420, z).split(",")[1]} x2={P(480, 420, z).split(",")[0]} y2={P(480, 420, z).split(",")[1]} stroke="#5a2a20" strokeWidth={2} opacity={0.5} />; })}
      {Array.from({ length: 8 }, (_, k) => { const z = 1.4 + k * 1.6 - cz; if (z < 0.35 || z > ZE - 1) return null; return [-1, 1].map((s) => <g key={`${k}${s}`}>
        <polygon points={`${P(480 * s, -120, z)} ${P(480 * s, -120, z + 0.9)} ${P(480 * s, 420, z + 0.9)} ${P(480 * s, 420, z)}`} fill="#4a2e1a" stroke="#000" strokeWidth={2} />
        <circle cx={+P(480 * s, -190, z + 0.45).split(",")[0]} cy={+P(480 * s, -190, z + 0.45).split(",")[1]} r={Math.max(2, 2600 / (z * 100))} fill={GOLD} style={{ filter: "drop-shadow(0 0 8px #ffb050)" }} /></g>); })}
      {Array.from({ length: 7 }, (_, k) => { const z = 1 + k * 2 - (cz % 2); if (z < 1.1 || z > ZE) return null; const [x, y] = P(0, -380, z).split(",").map(Number); return <ellipse key={k} cx={x} cy={y} rx={240 / z} ry={60 / z} fill="#fff1d0" opacity={0.9} />; })}
      <polygon points={`${P(-480, -380, ZE)} ${P(480, -380, ZE)} ${P(480, 420, ZE)} ${P(-480, 420, ZE)}`} fill="#24170e" />
      <polygon points={`${P(-110, -150, ZE)} ${P(110, -150, ZE)} ${P(110, 420, ZE)} ${P(-110, 420, ZE)}`} fill="#5a3418" stroke={GOLD} strokeWidth={2} />
      {(() => { const [x, y] = P(0, -230, ZE).split(",").map(Number); const [lx, ly] = P(80, 120, ZE).split(",").map(Number); const s = 1.3 / ZE;
        return <><text x={x} y={y} textAnchor="middle" fontFamily={UNB} fontSize={s * 60} fill={GOLD} style={{ filter: "drop-shadow(0 0 10px #ffb050)" }}>204</text>
          <rect x={lx - s * 12} y={ly - s * 26} width={s * 24} height={s * 52} rx={s * 4} fill="#111" /><circle cx={lx} cy={ly - s * 12} r={s * 6} fill={ok ? "#3dff7a" : "#ff3b3b"} style={{ filter: `drop-shadow(0 0 ${s * 8}px ${ok ? "#3dff7a" : "#ff3b3b"})` }} /></>; })()}</svg>
    <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 56%, rgba(255,180,90,0.16), transparent)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1440, textAlign: "center", fontFamily: MONO, fontSize: 88, color: "#ffe2b0", letterSpacing: "0.06em", textShadow: "0 0 30px #ff9e5e", opacity: eo(pr(t, WS(1, 7) - 0.3, WS(1, 7))) }}>{hh}:{mm}</div>
  </>); };
// 2 · „Unsre Seel'n sind miteinander angeseilt“ – two souls bound by a glowing rope; on „angeseilt“ it pulls taut and knots
const S2: React.FC<{ t: number }> = ({ t }) => { const tie = eio(pr(t, WS(2, 4) - 0.1, WS(2, 4) + 0.35)); const g = eo(pr(t, LS(2) - 0.3, WS(2, 1)));
  const xa = lerp(180, 330, g) + tie * 40, xb = lerp(900, 750, g) - tie * 40, y = 1180 + Math.sin(t * 2) * 14; const sag = lerp(260, 20, tie);
  const rope = (o: number) => `M ${xa} ${y} Q ${CX} ${y + sag + Math.sin(t * 5 + o) * 30 * (1 - tie)} ${xb} ${y}`;
  return (<><Bg a="#2a1830" b="#05030a" /><Dust t={t} c={GOLD} n={30} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><defs><linearGradient id="rp" x1="0" x2="1"><stop offset="0" stopColor={GOLD} /><stop offset="1" stopColor={ROSE} /></linearGradient></defs>
      {[0, 1, 2].map((o) => <path key={o} d={rope(o * 1.3)} fill="none" stroke="url(#rp)" strokeWidth={o ? 2 : 6} opacity={o ? 0.5 : 1} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - eo(pr(t, WS(2, 1), WS(2, 3)))} style={{ filter: "drop-shadow(0 0 12px #ffb07a)" }} />)}
      {tie > 0 && <g transform={`translate(${CX} ${y + sag / 2}) rotate(${t * 90}) scale(${tie})`}><ellipse rx={34} ry={20} fill="none" stroke="#fff" strokeWidth={5} /><ellipse rx={34} ry={20} fill="none" stroke="#fff" strokeWidth={5} transform="rotate(90)" /></g>}</svg>
    <div style={{ position: "absolute", left: CX - 300, top: y + sag / 2 - 300, width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,240,210,0.7), transparent 60%)", opacity: hit(t, WS(2, 4), 0.6) }} />
    <Orb x={xa} y={y} r={56} c={GOLD} t={t} seed="a" /><Orb x={xb} y={y} r={56} c={ROSE} t={t} seed="b" />
  </>); };
// 3 · „Es wurde Zeit, dass du das begreifst“ – the clock races, stops at twelve on „begreifst“ and cracks
const S3: React.FC<{ t: number }> = ({ t }) => { const b = WS(3, 6); const run = Math.min(t, b) - LS(3) + 0.2; const st = t > b; const cr = eo(pr(t, b, b + 0.3)); const cy = 1150;
  const mA = st ? 0 : run * 1100, hA = st ? 0 : run * 92;
  return (<><Bg a="#24180e" /><Dust t={t} c={GOLD} n={25} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 520, color: "rgba(255,207,122,0.06)" }}>Zeit</div>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, transform: `scale(${1 + hit(t, b, 0.3) * 0.06})`, transformOrigin: `${CX}px ${cy}px` }}>
      <circle cx={CX} cy={cy} r={360} fill="#140c06" stroke={GOLD} strokeWidth={6} style={{ filter: "drop-shadow(0 0 30px rgba(255,180,80,0.5))" }} />
      {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * Math.PI * 2; const l = i % 5 ? 14 : 40; return <line key={i} x1={CX + Math.sin(a) * 340} y1={cy - Math.cos(a) * 340} x2={CX + Math.sin(a) * (340 - l)} y2={cy - Math.cos(a) * (340 - l)} stroke={GOLD} strokeWidth={i % 5 ? 2 : 6} opacity={i % 5 ? 0.5 : 1} />; })}
      <line x1={CX} y1={cy} x2={CX + Math.sin((hA * Math.PI) / 180) * 180} y2={cy - Math.cos((hA * Math.PI) / 180) * 180} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      <line x1={CX} y1={cy} x2={CX + Math.sin((mA * Math.PI) / 180) * 290} y2={cy - Math.cos((mA * Math.PI) / 180) * 290} stroke={WARM} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${WARM})` }} />
      <circle cx={CX} cy={cy} r={16} fill="#fff" />
      {cr > 0 && Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + random(`k${i}`) * 0.4; let x = CX + Math.cos(a) * 30, y = cy + Math.sin(a) * 30; let d = `M${x} ${y}`; for (let s = 0; s < 5; s++) { x += Math.cos(a + (random(`kx${i}${s}`) - 0.5)) * 70; y += Math.sin(a + (random(`ky${i}${s}`) - 0.5)) * 70; d += ` L${x} ${y}`; }
        return <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - cr} style={{ filter: "drop-shadow(0 0 6px #fff)" }} />; })}</svg>
  </>); };
// 4 · „Du warst meine Eins, doch ich hab es dir nie gezeigt“ – a huge golden 3D „1“ … and a dark veil falls over it: never shown
const S4: React.FC<{ t: number }> = ({ t }) => { const e = spring(t, WS(4, 3) - 0.25, 0.6); const veil = eio(pr(t, WS(4, 9) - 0.1, WS(4, 10) + 0.3)); const ry = Math.sin(t * 0.9) * 18;
  return (<><Bg a="#2a1a08" /><Dust t={t} c={GOLD} n={30} />
    <div style={{ position: "absolute", left: CX - 450, top: 1180 - 450, width: 900, height: 900, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,190,90,0.45), transparent 60%)", opacity: cl(e) * (1 - veil * 0.7) }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 1000, perspective: 1400, opacity: cl(e * 2) }}>
      <div style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d", transform: `rotateY(${ry}deg) scale(${lerp(0.6, 1, cl(e))})` }}>
        {Array.from({ length: 22 }, (_, i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 860, lineHeight: 1.1,
          color: i === 21 ? "transparent" : `rgb(${90 + i * 4},${55 + i * 3},${20 + i})`, transform: `translateZ(${i * 3}px)`,
          ...(i === 21 ? { backgroundImage: "linear-gradient(160deg,#fff4d0,#ffcf7a 35%,#c88a2a 70%,#ffe6a8)", WebkitBackgroundClip: "text", backgroundClip: "text" } : {}) }}>1</div>)}</div></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, height: 1240 * veil, background: "linear-gradient(#050302 80%, rgba(5,3,2,0))", backdropFilter: "blur(14px)" }} />
    {veil > 0.6 && <div style={{ position: "absolute", left: 0, right: 0, top: 1460, textAlign: "center", fontFamily: MONO, fontSize: 32, letterSpacing: "0.5em", color: ROSE, opacity: eo(pr(veil, 0.6, 1)) }}>NIE GEZEIGT</div>}
  </>); };
// 5 · „Deshalb sitz ich heut allein und mach Casinos reich“ – cold now: a roulette wheel spins, his chips slide into the house
const S5: React.FC<{ t: number }> = ({ t }) => { const s0 = LS(5) - 0.2; const rot = (t - s0) * 70; const ba = -(1 - Math.exp(-(t - s0) * 0.9)) * 900 + rot; const cy = 1220, R = 390;
  const seg = (i: number) => { const a0 = (i / 37) * Math.PI * 2, a1 = ((i + 1) / 37) * Math.PI * 2; return `M0 0 L${Math.sin(a0) * R} ${-Math.cos(a0) * R} A${R} ${R} 0 0 1 ${Math.sin(a1) * R} ${-Math.cos(a1) * R} Z`; };
  return (<><Bg a="#06202a" b="#010508" /><Dust t={t} c={ICE} n={30} snow speed={0.4} />
    <div style={{ position: "absolute", left: CX - 520, top: cy - 520, width: 1040, height: 1040, borderRadius: "50%", background: "radial-gradient(circle, rgba(160,216,255,0.18), transparent 65%)" }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><g transform={`translate(${CX} ${cy})`}>
      <circle r={R + 46} fill="#3a2414" stroke="#8a6a3a" strokeWidth={6} />
      <g transform={`rotate(${rot})`}>{Array.from({ length: 37 }, (_, i) => <path key={i} d={seg(i)} fill={i === 0 ? "#0c7a3a" : i % 2 ? "#b01a24" : "#141414"} stroke="#d8c08a" strokeWidth={1.5} />)}
        {Array.from({ length: 37 }, (_, i) => { const a = ((i + 0.5) / 37) * 360; return <text key={i} transform={`rotate(${a}) translate(0 ${-R + 28})`} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={20} fill="#f4e6c8">{(i * 13) % 37}</text>; })}
        <circle r={R * 0.62} fill="#2a1a10" stroke="#d8c08a" strokeWidth={3} /><circle r={R * 0.5} fill="url(#cone)" />
        {[0, 90, 180, 270].map((a) => <rect key={a} x={-8} y={-R * 0.48} width={16} height={R * 0.42} rx={8} fill="#e8d6a8" transform={`rotate(${a})`} />)}</g>
      <defs><radialGradient id="cone"><stop offset="0" stopColor="#f4e2b0" /><stop offset="1" stopColor="#6a4a24" /></radialGradient></defs>
      <circle cx={Math.sin((ba * Math.PI) / 180) * (R - 70)} cy={-Math.cos((ba * Math.PI) / 180) * (R - 70)} r={14} fill="#fff" style={{ filter: "drop-shadow(0 0 10px #fff)" }} /></g></svg>
    {Array.from({ length: 14 }, (_, i) => { const at = WS(5, 6) + i * 0.05; const p = eio(pr(t, at, at + 0.6)); const c = ["#e8e8e8", "#c01a24", "#1a4ac0", "#111"][i % 4];
      const x0 = 160 + (i % 7) * 125, y0 = 1700 + Math.floor(i / 7) * 60; return <div key={i} style={{ position: "absolute", left: lerp(x0, CX, p) - 40, top: lerp(y0, cy, p) - 40, width: 80, height: 80, borderRadius: "50%", background: c, border: "8px dashed #f4f4f4", transform: `scale(${lerp(1, 0.2, p)}) rotate(${p * 360}deg)`, opacity: 1 - pr(p, 0.85, 1), boxShadow: "0 8px 20px rgba(0,0,0,0.6)" }} />; })}
  </>); };
// 6 · „Vielleicht seh'n wir uns morgen, doch vielleicht nie wieder“ – a split-flap board: WIEDERSEHEN → MORGEN? → NIE WIEDER
const Flap: React.FC<{ t: number; text: string; at: number; color: string; y: number }> = ({ t, text, at, color, y }) => (
  <div style={{ position: "absolute", left: 60, top: y, display: "flex", gap: 8 }}>{Array.from({ length: 10 }, (_, i) => { const ch = text[i] ?? " "; const settle = at + i * 0.045 + 0.2; const flipping = t >= at - 0.05 && t < settle;
    const shown = flipping ? "ABCDEFGHIJKLMNOPRSTUVWZ?"[Math.floor(random(`fl${i}${Math.floor(t * 24)}`) * 24)] : t >= settle ? ch : " ";
    return <div key={i} style={{ width: 88, height: 130, borderRadius: 10, background: "linear-gradient(#1c2228 50%, #12161a 50%)", boxShadow: "inset 0 -2px 0 rgba(255,255,255,0.05), 0 10px 20px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 82, color: flipping ? "#9aa8b4" : color, position: "relative", textShadow: !flipping && ch !== " " ? `0 0 18px ${color}` : undefined }}>
      {shown}<div style={{ position: "absolute", left: 0, right: 0, top: 64, height: 2, background: "#000" }} /></div>; })}</div>);
const S6: React.FC<{ t: number }> = ({ t }) => { const nie = WS(6, 7);
  return (<><Bg a="#0a1620" b="#010307" /><Dust t={t} c={ICE} n={40} snow speed={0.6} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 860, height: 560, borderRadius: 30, background: "#080b0e", border: "2px solid #26313a" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 900, textAlign: "center", fontFamily: MONO, fontSize: 30, letterSpacing: "0.4em", color: "#7f93a4" }}>NÄCHSTES WIEDERSEHEN</div>
    <Flap t={t} text="VIELLEICHT" at={LS(6)} color={ICE} y={980} />
    <Flap t={t} text={t < nie - 0.05 ? "  MORGEN? " : "NIE WIEDER"} at={t < nie - 0.05 ? WS(6, 4) - 0.25 : nie - 0.05} color={t < nie - 0.05 ? ICE : ROSE} y={1150} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1330, textAlign: "center", fontFamily: MONO, fontSize: 28, letterSpacing: "0.3em", color: t > nie ? ROSE : "#5a6a78", opacity: Math.floor(t * 3) % 2 || t < nie ? 1 : 0.4 }}>{t > nie ? "● GESTRICHEN" : "● UNBESTÄTIGT"}</div>
  </>); };
// 7 · „diesen Schmerz wünscht mir niemand“ – a glass heart beats on the kick, cracks on „Schmerz“, breaks apart on „niemand“
const HEART = "M0 -120 C 0 -200 -150 -230 -200 -130 C -250 -30 -150 80 0 200 C 150 80 250 -30 200 -130 C 150 -230 0 -200 0 -120 Z";
const S7: React.FC<{ t: number }> = ({ t }) => { const cr = eo(pr(t, WS(7, 6) - 0.05, WS(7, 6) + 0.35)); const br = eio(pr(t, WS(7, 9) - 0.05, WS(7, 9) + 0.6));
  const beat = KICKS.reduce((a, q) => a + hit(t, q, 0.25), 0); const sc = 1.9 * (1 + Math.min(1, beat) * 0.06 * (1 - br));
  const half = (side: -1 | 1) => <g transform={`translate(${CX + side * br * 90} ${1170 + br * 40}) rotate(${side * br * 14}) scale(${sc})`} clipPath={`url(#hc${side})`}>
    <path d={HEART} fill="url(#hgl)" stroke="rgba(255,255,255,0.8)" strokeWidth={2} /><path d="M-150 -130 C -170 -60 -120 0 -60 40" fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.6} /></g>;
  return (<><Bg a="#2a0812" b="#050104" /><Dust t={t} c={ROSE} n={25} />
    <div style={{ position: "absolute", left: CX - 450, top: 720, width: 900, height: 900, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,80,120,${0.4 * (1 - br * 0.6)}), transparent 60%)` }} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><defs>
      <linearGradient id="hgl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffb3c6" stopOpacity={0.9} /><stop offset="0.5" stopColor={ROSE} stopOpacity={0.65} /><stop offset="1" stopColor="#7a0a2a" stopOpacity={0.9} /></linearGradient>
      <clipPath id="hc-1"><polygon points="-400,-400 0,-400 20,-130 -25,-40 25,50 -15,140 0,400 -400,400" /></clipPath>
      <clipPath id="hc1"><polygon points="400,-400 0,-400 20,-130 -25,-40 25,50 -15,140 0,400 400,400" /></clipPath></defs>
      {half(-1)}{half(1)}
      {cr > 0 && br < 0.2 && <g transform={`translate(${CX} 1170) scale(${sc})`}>{[[0, -120, 20, -130, -25, -40, 25, 50, -15, 140, 0, 200], [-25, -40, -110, -60, -150, -20], [25, 50, 110, 20, 160, 60]].map((pts, i) => <polyline key={i} points={pts.join(" ")} fill="none" stroke="#fff" strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - cr} style={{ filter: "drop-shadow(0 0 6px #fff)" }} />)}</g>}
      {br > 0 && Array.from({ length: 22 }, (_, i) => { const a = random(`sh${i}`) * Math.PI * 2, v = 200 + random(`sv${i}`) * 500; return <polygon key={i} points="0,-14 12,8 -10,10" fill="#ffc0d0" opacity={1 - br} transform={`translate(${CX + Math.cos(a) * v * br} ${1170 + Math.sin(a) * v * br + br * br * 300}) rotate(${br * 400 * (random(`sr${i}`) - 0.5)}) scale(${1 + random(`ss${i}`)})`} />; })}</svg>
  </>); };
// 8 · „Minus acht, kaltes Klima, Sitzheizung, steig in Beamer“ – frost creeps in, −8 °C, the seat heating glows level 1-2-3, then the BMW badge with headlights in the snow
const S8: React.FC<{ t: number }> = ({ t }) => { const tmp = Math.round(lerp(3, -8, eio(pr(t, LS(8) - 0.1, WS(8, 1) + 0.1)))); const frost = eio(pr(t, LS(8) - 0.2, WS(8, 3) + 0.4));
  const lv = t < WS(8, 4) ? 0 : Math.min(3, 1 + Math.floor((t - WS(8, 4)) / 0.14)); const bm = WS(8, 7); const swap = eio(pr(t, WS(8, 5) - 0.1, bm)); const b = spring(t, bm - 0.25, 0.6);
  const sweep = pr(t, bm, bm + 0.9);
  return (<><Bg a="#0a1a2a" b="#01040a" /><Dust t={t} c={ICE} n={90} snow speed={1.4} />
    <div style={{ opacity: 1 - swap, transform: `translateY(${swap * 120}px)` }}>
      <div style={{ position: "absolute", left: 90, right: 90, top: 800, height: 560, borderRadius: 40, background: "linear-gradient(#111a24,#070b10)", border: "2px solid #2a3a4a", boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }} />
      <div style={{ position: "absolute", left: 140, top: 850, fontFamily: MONO, fontSize: 28, letterSpacing: "0.3em", color: "#6f8aa0" }}>AUSSEN</div>
      <div style={{ position: "absolute", left: 130, top: 890, fontFamily: UNB, fontWeight: 900, fontSize: 190, color: tmp < 0 ? ICE : "#fff", letterSpacing: "-0.04em", textShadow: tmp < 0 ? `0 0 40px ${ICE}` : undefined }}>{tmp < 0 ? "−" : ""}{Math.abs(tmp)}°</div>
      <div style={{ position: "absolute", left: 140, top: 1140, fontFamily: MONO, fontSize: 30, letterSpacing: "0.2em", color: ICE, opacity: eo(pr(t, WS(8, 2) - 0.1, WS(8, 2) + 0.1)) }}>❄ GLATTEISGEFAHR</div>
      <svg width={260} height={300} viewBox="0 0 130 150" style={{ position: "absolute", left: 700, top: 880 }}>
        <path d="M40 20 Q30 20 32 34 L42 96 L100 96 Q110 96 108 108 L106 116 L36 116 Q26 116 24 104 L16 34 Q14 20 28 20 Z" fill="none" stroke={lv ? WARM : "#5a6a78"} strokeWidth={5} style={{ filter: lv ? `drop-shadow(0 0 8px ${WARM})` : undefined }} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${54 + i * 16} 84 q-6 -10 0 -20 q6 -10 0 -20`} fill="none" stroke={lv > i ? WARM : "#3a4a58"} strokeWidth={4} strokeLinecap="round" style={{ filter: lv > i ? `drop-shadow(0 0 8px ${WARM})` : undefined }} />)}
        {[0, 1, 2].map((i) => <rect key={i} x={40 + i * 22} y={132} width={16} height={8} rx={3} fill={lv > i ? WARM : "#2a3440"} />)}</svg>
    </div>
    {b > 0.01 && <>
      {[-1, 1].map((s) => <div key={s} style={{ position: "absolute", left: CX + s * 260 - 500, top: 1000, width: 1000, height: 900, background: "conic-gradient(from 160deg at 50% 100%, transparent 0deg, rgba(220,240,255,0.22) 20deg, transparent 40deg)", opacity: cl(b), transform: `rotate(${s * -8}deg)` }} />)}
      <div style={{ position: "absolute", left: CX - 300, top: 1130 - 300, width: 600, height: 600, borderRadius: "50%", transform: `scale(${lerp(0.3, 1, cl(b))}) rotateY(${(1 - cl(b)) * 180}deg)`, boxShadow: `0 0 90px rgba(159,216,255,${0.55 * cl(b)}), 0 30px 60px rgba(0,0,0,0.7)`, overflow: "hidden" }}>
        <Img src={staticFile("seele_img/bmw_logo.png")} style={{ width: "100%", height: "100%" }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(115deg, transparent 40%, rgba(255,255,255,0.75) 50%, transparent 60%)", transform: `translateX(${lerp(-110, 110, sweep)}%)`, mixBlendMode: "screen" }} /></div></>}
    <AbsoluteFill style={{ background: "radial-gradient(70% 55% at 50% 50%, transparent 55%, rgba(210,235,255,0.55) 100%)", opacity: frost * (1 - swap * 0.5), mixBlendMode: "screen" }} />
    <AbsoluteFill style={{ opacity: frost * 0.5, WebkitMaskImage: "radial-gradient(70% 55% at 50% 52%, transparent 60%, #000 100%)", maskImage: "radial-gradient(70% 55% at 50% 52%, transparent 60%, #000 100%)" }}>
      <svg width="100%" height="100%"><filter id="fr"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves={4} seed={3} /><feColorMatrix values="0 0 0 0 0.85 0 0 0 0 0.93 0 0 0 0 1 0 0 0 2.4 -1" /></filter><rect width="100%" height="100%" filter="url(#fr)" /></svg></AbsoluteFill>
  </>); };
// 9 · „Jemand hält deine Hand, mich hält der Tequila“ – her soul now held by another light; his soul sinks into a tequila bottle that „holds“ him
const S9: React.FC<{ t: number }> = ({ t }) => { const hd = eio(pr(t, WS(9, 3) - 0.3, WS(9, 3) + 0.2)); const tq = spring(t, WS(9, 7) - 0.3, 0.6); const sink = eio(pr(t, WS(9, 7) - 0.1, WS(9, 7) + 0.5));
  const by = lerp(1900, 1020, cl(tq)); const liq = 150 + Math.sin(t * 3) * 4;
  return (<><Bg a="#1a1208" b="#030202" /><Dust t={t} c={WARM} n={30} />
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={250} y1={880} x2={250 + 150 * hd} y2={880} stroke="#fff" strokeWidth={4} opacity={hd} style={{ filter: "drop-shadow(0 0 10px #fff)" }} /></svg>
    <Orb x={250} y={880} r={44} c={GOLD} t={t} seed="h" />
    {hd > 0.02 && <div style={{ opacity: hd }}><Orb x={lerp(470, 400, hd)} y={880} r={44} c="#d8e8ff" t={t} seed="o" /></div>}
    <div style={{ position: "absolute", left: 160, top: 960, fontFamily: MONO, fontSize: 24, letterSpacing: "0.3em", color: "rgba(255,255,255,0.5)", opacity: hd }}>NICHT MEHR ICH</div>
    {tq > 0.01 && <svg width={420} height={760} viewBox="0 0 200 360" style={{ position: "absolute", left: 520, top: by, filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.7)) drop-shadow(0 0 30px rgba(255,170,80,0.35))" }}>
      <defs><linearGradient id="tg" x1="0" x2="1"><stop offset="0" stopColor="#ffffff" stopOpacity={0.25} /><stop offset="0.25" stopColor="#ffffff" stopOpacity={0.6} /><stop offset="0.45" stopColor="#ffffff" stopOpacity={0.1} /><stop offset="1" stopColor="#ffffff" stopOpacity={0.3} /></linearGradient>
        <linearGradient id="lq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc46a" /><stop offset="1" stopColor="#b8661a" /></linearGradient>
        <clipPath id="bt"><path d="M80 70 L120 70 L120 96 Q174 104 174 140 L174 330 Q174 350 154 350 L46 350 Q26 350 26 330 L26 140 Q26 104 80 96 Z" /></clipPath></defs>
      <rect x={76} y={6} width={48} height={40} rx={20} fill="#6a4424" /><rect x={84} y={44} width={32} height={26} fill="#c8a060" />
      <g clipPath="url(#bt)"><rect x={0} y={liq} width={200} height={220} fill="url(#lq)" opacity={0.85} />
        <ellipse cx={100} cy={liq} rx={80} ry={5} fill="#ffe0a0" opacity={0.8} />
        <circle cx={100} cy={lerp(liq - 40, 250, sink)} r={22} fill="#fff" opacity={sink > 0 ? 0.95 : 0} style={{ filter: `drop-shadow(0 0 12px ${ROSE})` }} />
        <rect x={0} y={0} width={200} height={360} fill="url(#tg)" /></g>
      <path d="M80 70 L120 70 L120 96 Q174 104 174 140 L174 330 Q174 350 154 350 L46 350 Q26 350 26 330 L26 140 Q26 104 80 96 Z" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={2} />
      <rect x={44} y={190} width={112} height={110} rx={8} fill="#f3ead6" />
      {[-40, -20, 0, 20, 40].map((a) => <path key={a} d="M100 260 L96 222 L100 208 L104 222 Z" fill="#3a6a4a" transform={`rotate(${a} 100 260)`} />)}
      <text x={100} y={286} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={20} fill="#3a2a14">Añejo</text></svg>}
    {sink < 1 && <div style={{ opacity: 1 - sink }}><Orb x={730} y={lerp(1250, by + 330, sink)} r={44 * (1 - sink * 0.5)} c={ROSE} t={t} seed="m" /></div>}
  </>); };
// 10 · „Für dich vergieß ich Trän'n, für dich schreib ich die Lieder“ – tears fall onto a sheet and turn into ink, notes write themselves
const S10: React.FC<{ t: number }> = ({ t }) => { const drops = [WS(10, 2) - 0.2, WS(10, 4) - 0.1, WS(10, 5)]; const wr = eio(pr(t, WS(10, 7), WS(10, 10) + 0.4));
  return (<><Bg a="#0c1622" b="#020407" /><Dust t={t} c={ICE} n={25} snow speed={0.3} />
    <div style={{ position: "absolute", left: 140, top: 1060, width: 800, height: 560, background: "linear-gradient(#f4eee2,#e4dccb)", transform: "rotate(-3deg)", boxShadow: "0 30px 70px rgba(0,0,0,0.7)", borderRadius: 6, overflow: "hidden" }}>
      {drops.map((d, i) => { const k = eo(pr(t, d + 0.35, d + 1.1)); return <div key={i} style={{ position: "absolute", left: 160 + i * 230 - 70 * k, top: 120 + (i % 2) * 120 - 70 * k, width: 140 * k, height: 140 * k, borderRadius: "50%", background: "radial-gradient(circle, rgba(40,70,120,0.45), rgba(40,70,120,0.1) 70%, transparent)" }} />; })}
      <div style={{ position: "absolute", left: 50, top: 40, fontFamily: SERIF, fontStyle: "italic", fontSize: 110, color: "#1a2a4a", whiteSpace: "nowrap", width: 700 * cl(wr * 1.6), overflow: "hidden" }}>für dich</div>
      <svg width={800} height={560} style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={50} y1={260 + i * 22} x2={50 + 700 * cl(wr * 2)} y2={260 + i * 22} stroke="#2a3a5a" strokeWidth={2} />)}
        {Array.from({ length: 10 }, (_, i) => { const k = pr(wr, 0.3 + i * 0.06, 0.36 + i * 0.06); const y = 260 + ((i * 3) % 5) * 22 + 11 * (i % 2); return k > 0 && <g key={i} opacity={k}><ellipse cx={120 + i * 62} cy={y} rx={14} ry={10} transform={`rotate(-20 ${120 + i * 62} ${y})`} fill="#1a2a4a" /><line x1={133 + i * 62} y1={y} x2={133 + i * 62} y2={y - 70} stroke="#1a2a4a" strokeWidth={3} /></g>; })}
        <text x={50} y={480} fontFamily={SERIF} fontStyle="italic" fontSize={46} fill="#3a4a6a" opacity={pr(wr, 0.8, 1)}>— für dich schreib ich die Lieder</text></svg></div>
    {drops.map((d, i) => { const p = pr(t, d, d + 0.4); return p > 0 && p < 1 && <svg key={i} width={40} height={60} viewBox="0 0 20 30" style={{ position: "absolute", left: 300 + i * 230, top: lerp(700, 1200 + (i % 2) * 120, p * p), filter: `drop-shadow(0 0 10px ${ICE})` }}><path d="M10 0 Q20 16 18 22 A8 8 0 0 1 2 22 Q0 16 10 0 Z" fill={ICE} opacity={0.9} /></svg>; })}
    {wr > 0.4 && Array.from({ length: 8 }, (_, i) => { const p = ((t - WS(10, 7)) * 0.4 + random(`mn${i}`)) % 1; return <div key={i} style={{ position: "absolute", left: 200 + random(`mx${i}`) * 680, top: 1100 - p * 380, fontSize: 44 + random(`ms${i}`) * 30, color: GOLD, opacity: Math.sin(p * Math.PI) * pr(wr, 0.4, 0.7), textShadow: `0 0 16px ${GOLD}` }}>{i % 2 ? "♪" : "♫"}</div>; })}
  </>); };
// 11 · „Jemand anderes zu sein, wär mir wirklich lieber“ – in the mirror his soul becomes someone else (glitch) … and the mirror breaks
const S11: React.FC<{ t: number }> = ({ t }) => { const an = WS(11, 1); const other = eio(pr(t, an - 0.05, an + 0.3)); const gl = hit(t, an - 0.05, 0.5); const brk = eo(pr(t, WS(11, 7) - 0.05, WS(11, 7) + 0.3)); const cy = 1150;
  return (<><Bg a="#0c0c18" b="#020205" /><Dust t={t} c={ICE} n={30} />
    <div style={{ position: "absolute", left: CX - 300, top: cy - 420, width: 600, height: 840, borderRadius: "50%", border: "18px solid #b8944a", boxShadow: "0 0 0 6px #6a4a1a, 0 0 80px rgba(255,200,120,0.25), inset 0 0 60px rgba(0,0,0,0.8)", overflow: "hidden", background: "linear-gradient(160deg,#2a3040,#0c0e16 60%,#1a1e2a)" }}>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, transparent 30%, rgba(255,255,255,0.12) 40%, transparent 50%)" }} />
      {[-1, 0, 1].map((sl) => <div key={sl} style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, clipPath: `inset(${33 * (sl + 1)}% 0 ${100 - 33 * (sl + 2)}% 0)`, transform: `translateX(${sl * gl * 40}px)` }}>
        <div style={{ opacity: 1 - other }}><Orb x={282} y={402} r={70} c={ROSE} t={t} seed="r" /></div>
        <div style={{ position: "absolute", left: 282 - 70, top: 402 - 70, width: 140, height: 140, background: `linear-gradient(135deg,#fff,${ICE})`, transform: `rotate(${45 + t * 40}deg) scale(${other})`, boxShadow: `0 0 70px ${ICE}`, opacity: other }} /></div>)}
      {brk > 0 && <svg width={600} height={840} style={{ position: "absolute", inset: -18 }}>{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2 + random(`mc${i}`) * 0.3; let x = 300, y = 380; let d = `M${x} ${y}`; for (let s = 0; s < 6; s++) { x += Math.cos(a + (random(`mx${i}${s}`) - 0.5)) * 80; y += Math.sin(a + (random(`my${i}${s}`) - 0.5)) * 80; d += ` L${x} ${y}`; } return <path key={i} d={d} fill="none" stroke="#fff" strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - brk} style={{ filter: "drop-shadow(0 0 6px #fff)" }} />; })}</svg>}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: cy + 460, textAlign: "center", fontFamily: MONO, fontSize: 28, letterSpacing: "0.35em", color: ICE, opacity: other }}>{other > 0.5 ? "JEMAND ANDERES" : ""}</div>
    <AbsoluteFill style={{ background: "#fff", opacity: hit(t, WS(11, 7), 0.25) * 0.6 }} />
  </>); };

/* ───── master: zoom-through transitions + light leak, kick punch, warm→cold grade, grain, watermark ───── */
const SC = [S0, S1, S2, S3, S4, S5, S6, S7, S8, S9, S10, S11];
const cut = (i: number) => (i === 0 ? -1 : i >= SC.length ? 99 : LS(i) - 0.18);
const TR = 0.22;
export const Seele: React.FC = () => {
  const t = useT();
  const cur = SC.reduce((a, _, i) => (t >= cut(i) ? i : a), 0);
  const kick = KICKS.reduce((a, q) => a + (t >= q && t < q + 0.25 ? Math.exp(-(t - q) * 14) : 0), 0);
  const into = t - cut(cur); const out = cut(cur + 1) - t;
  const layer = (i: number, mode: "in" | "out" | "on", k: number) => { const C = SC[i]; const push = 1 + (t - Math.max(0, cut(i))) * 0.012;
    const s = mode === "in" ? lerp(0.82, 1, eo(k)) : mode === "out" ? lerp(1, 1.3, eio(k)) : 1; const b = mode === "on" ? 0 : (mode === "in" ? 1 - k : k) * 18;
    return <AbsoluteFill key={i} style={{ transform: `scale(${s * push})`, filter: b > 0.2 ? `blur(${b}px)` : undefined, opacity: mode === "in" ? eo(k) : mode === "out" ? 1 - eio(k) : 1 }}><C t={t} /></AbsoluteFill>; };
  const prev = cur > 0 && into < TR ? cur - 1 : -1;
  const lyrOp = Math.min(cl(into / 0.15), cl(out / 0.12));
  const leak = cur > 0 ? Math.max(0, 1 - Math.abs(into) / TR) : 0;
  const cold = eio(pr(t, cut(5) - 0.3, cut(5) + 0.4));
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("seele.mp3")} />
      <AbsoluteFill style={{ transform: `scale(${1 + 0.014 * kick})` }}>
        {prev >= 0 && layer(prev, "out", into / TR)}
        {layer(cur, prev >= 0 ? "in" : "on", cl(into / TR))}
      </AbsoluteFill>
      {/* light leak on each transition, warm before the break, cold after */}
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at ${30 + (cur * 37) % 40}% 45%, ${cur < 5 ? "rgba(255,190,110,0.9)" : "rgba(170,220,255,0.85)"}, transparent 70%)`, opacity: leak * 0.8, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.45) 32%, transparent 42%)` }} />
      <Lyric t={t} i={cur} op={lyrOp} />
      <AbsoluteFill style={{ background: cold > 0 ? `rgba(60,120,200,${0.07 * cold})` : "rgba(255,150,60,0.05)", mixBlendMode: "soft-light" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.65) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.16 }}><svg width="100%" height="100%"><filter id={`sg${Math.floor(t * 30) % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 30) % 6} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#sg${Math.floor(t * 30) % 6})`} /></svg></AbsoluteFill>
      <div style={{ position: "absolute", right: 60, bottom: 150, fontFamily: SANS, fontSize: 32, fontWeight: 600, color: "rgba(255,255,255,0.7)", textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>@azadivx</div>
      <AbsoluteFill style={{ background: "#000", opacity: Math.max(1 - pr(t, 0, 0.25), eio(pr(t, SEELE_S - 0.45, SEELE_S))) }} />
    </AbsoluteFill>
  );
};
