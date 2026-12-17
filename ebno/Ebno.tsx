// Music-video edit (9:16, 1080×1920 @ 60 fps) of the user's own black-and-white performance clip. Original sound only.
// Person matte (MODNet) → graphics live BETWEEN the background and the crew. Every line gets its own colour grade
// (duotone on the b/w footage, switched hard on the line starts like a drop) and its own word-synced motif:
// Jeps (Gras) smoke · connect network · lasers · STRADA · Skunk haze · SANQA street sign · CLUB off · SILAH crosshair · Coupé ·
// LAN glitch · „schief guckt“ tilt + target lock · „gar nix“ calm · Drive-by Benz pass + muzzle flashes · METALLIC chrome ·
// Booth mic + VU · the shot → freeze → Younes Ebnoutalib (Eintracht Frankfurt, #11) in red/black with his name behind him.
// Real logos (club crest, shirt sponsor, car badge) are blurred out. Watermark @visualx.mp4.
import "@fontsource/unbounded/900.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const WS = (i: number, j: number) => LY[i].words[j].s;
const KICKS = (analysis as { kicks: number[] }).kicks;
export const EBNO_S = 19.3;
const W = 1080, H = 1920, CX = 540;
const UNB = '"Unbounded", sans-serif', SERIF = '"Instrument Serif", Georgia, serif', MONO = '"JetBrains Mono", monospace';
const GREEN = "#4dff8a", RED = "#ff2b3a", GOLD = "#ffcf5a", CHROME = "#dfe9ff";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.3) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const win = (t: number, a: number, b: number, fi = 0.2, fo = 0.25) => eo(pr(t, a - fi, a)) * (1 - eio(pr(t, b - fo, b)));
const FREEZE = WS(5, 9) - 0.04; // „Younes“

/* ───── colour grades: duotone/tritone on the b/w footage, one per line ───── */
type G = { id: string; s: string; m: string; h: string; c: number };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
const GRADES: G[] = [
  { id: "gGreen", s: "#010805", m: "#2f6a4c", h: "#d8ffe6", c: 1.2 },
  { id: "gRed", s: "#0a0102", m: "#7a1a20", h: "#ffd9d2", c: 1.25 },
  { id: "gToxic", s: "#020a01", m: "#4f9a1a", h: "#eaffb0", c: 1.3 },
  { id: "gSodium", s: "#0c0602", m: "#8a4a16", h: "#ffe2b0", c: 1.2 },
  { id: "gBlood", s: "#000000", m: "#5a0006", h: "#ff9a8a", c: 1.45 },
  { id: "gCold", s: "#04070c", m: "#56606e", h: "#eef3ff", c: 1.05 },
  { id: "gChrome", s: "#02040a", m: "#4a5a7a", h: "#f2f7ff", c: 1.3 },
  { id: "gStudio", s: "#07020c", m: "#5a2a7a", h: "#ffd6f4", c: 1.2 },
  { id: "gFrank", s: "#000000", m: "#8a0010", h: "#ffe4dc", c: 1.5 },
];
const SEG: [number, string][] = [[0, "gGreen"], [WS(1, 0) - 0.06, "gRed"], [WS(1, 9) - 0.06, "gToxic"], [WS(2, 0) - 0.02, "gSodium"], [WS(3, 0) - 0.06, "gBlood"],
  [WS(4, 3) - 0.06, "gCold"], [WS(4, 10) - 0.06, "gChrome"], [WS(5, 0) - 0.06, "gStudio"], [FREEZE, "gFrank"]];
const gradeAt = (t: number) => SEG.reduce((a, [s, g]) => (t >= s ? g : a), "gGreen");
const Grades: React.FC = () => (<svg width={0} height={0} style={{ position: "absolute" }}>
  {GRADES.map((g) => { const [s, m, h] = [hex(g.s), hex(g.m), hex(g.h)]; const tv = (k: number) => `${s[k]} ${m[k]} ${h[k]}`;
    return <filter key={g.id} id={g.id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
      <feComponentTransfer><feFuncR type="linear" slope={g.c} intercept={-(g.c - 1) / 2} /><feFuncG type="linear" slope={g.c} intercept={-(g.c - 1) / 2} /><feFuncB type="linear" slope={g.c} intercept={-(g.c - 1) / 2} /></feComponentTransfer>
      <feComponentTransfer><feFuncR type="table" tableValues={tv(0)} /><feFuncG type="table" tableValues={tv(1)} /><feFuncB type="table" tableValues={tv(2)} /><feFuncA type="identity" /></feComponentTransfer></filter>; })}
  <filter id="eRed"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
  <filter id="eCyan"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
</svg>);

/* ───── generic giant word ───── */
const Big: React.FC<{ t: number; a: number; b: number; text: string; y: number; size: number; color?: string; mode?: "outline" | "fill" | "serif" | "chrome"; x?: number }> = ({ t, a, b, text, y, size, color = "#fff", mode = "outline", x }) => {
  size = Math.min(size, 900 / (text.length * (mode === "serif" ? 0.46 : 0.82)));
  const k = win(t, a, b, 0.12, 0.2); if (k <= 0) return null; const fill = eio(pr(t, a, a + 0.3)); const sc = lerp(1.1, 1, eo(pr(t, a - 0.1, a + 0.25))) * (1 + 0.04 * pr(t, a, b));
  const st: React.CSSProperties = { position: "absolute", left: x ?? 0, right: x === undefined ? 0 : undefined, top: y, textAlign: x === undefined ? "center" : "left", fontFamily: mode === "serif" ? SERIF : UNB, fontStyle: mode === "serif" ? "italic" : "normal", fontWeight: mode === "serif" ? 400 : 900, fontSize: size, lineHeight: 0.9, whiteSpace: "nowrap", letterSpacing: mode === "serif" ? "-0.01em" : "-0.04em" };
  return (<div style={{ opacity: k, transform: `scale(${sc})`, transformOrigin: `50% ${y + size / 2}px`, filter: k < 1 ? `blur(${(1 - k) * 10}px)` : undefined }}>
    {(mode === "outline" || mode === "fill") && <div style={{ ...st, color: "transparent", WebkitTextStroke: `4px ${color}` }}>{text}</div>}
    {mode === "chrome" ? <div style={{ ...st, background: `linear-gradient(${170 + (t - a) * 60}deg, #6a7488 10%, #ffffff 38%, #8a96b0 50%, #f4f8ff 62%, #4a5468 90%)`, WebkitBackgroundClip: "text", color: "transparent", filter: "drop-shadow(0 0 30px rgba(200,220,255,0.45))" }}>{text}</div>
      : <div style={{ ...st, color, clipPath: mode === "serif" ? undefined : `inset(${100 - fill * 100}% 0 0 0)`, opacity: mode === "outline" ? 0.28 : 0.95, textShadow: `0 0 50px ${color}88` }}>{text}</div>}
  </div>);
};

/* ═════ motifs BEHIND the crew ═════ */
// „Bude voll mit Jeps“ (Jeps = Joints/Gras/Ware): thick green haze rising
const Haze: React.FC<{ t: number; a: number; b: number; color: string; n?: number; front?: boolean }> = ({ t, a, b, color, n = 16, front }) => { const k = win(t, a, b, 0.4, 0.5); if (k <= 0) return null;
  return <>{Array.from({ length: n }, (_, i) => { const p = ((t - a) * (0.18 + random(`hz${i}`) * 0.15) + random(`hy${i}`)) % 1; const sz = 380 + random(`hs${i}`) * 420;
    return <div key={i} style={{ position: "absolute", left: random(`hx${i}`) * W - sz / 2 + Math.sin(t * 0.7 + i) * 60, top: lerp(H * (front ? 1.05 : 0.95), H * 0.05, p) - sz / 2, width: sz, height: sz, borderRadius: "50%", background: `radial-gradient(circle, ${color}, transparent 68%)`, opacity: k * Math.sin(p * Math.PI) * (front ? 0.35 : 0.6), filter: "blur(18px)" }} />; })}</>; };
// „connect, mein Akh fast überall“: a network of brothers in cities, lighting up node by node
const NODES: [number, number, string][] = [[540, 560, "HIER"], [180, 330, "AMSTERDAM"], [880, 300, "PARIS"], [130, 760, "BRÜSSEL"], [930, 760, "MARSEILLE"], [330, 180, "BERLIN"], [760, 120, "ISTANBUL"], [560, 930, "CASABLANCA"]];
const Net: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.1, 0.25); if (k <= 0) return null;
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: k }}>
    {NODES.slice(1).map(([x, y, n], i) => { const at = a + i * 0.11; const d = eio(pr(t, at, at + 0.3)); const [x0, y0] = NODES[0]; const ping = pr(t, at + 0.3, at + 0.8);
      return <g key={n}><path d={`M${x0} ${y0} Q${(x0 + x) / 2} ${Math.min(y0, y) - 140} ${x} ${y}`} fill="none" stroke={GREEN} strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} style={{ filter: `drop-shadow(0 0 8px ${GREEN})` }} />
        {d >= 1 && <><circle cx={x} cy={y} r={9} fill={GREEN} /><circle cx={x} cy={y} r={10 + ping * 50} fill="none" stroke={GREEN} strokeWidth={3} opacity={1 - ping} />
          <text x={x} y={y - 24} textAnchor="middle" fontFamily={MONO} fontSize={24} fill="#eafff0" letterSpacing="2">AKH · {n}</text></>}</g>; })}
    <circle cx={NODES[0][0]} cy={NODES[0][1]} r={14 + Math.sin(t * 12) * 3} fill="#fff" />
  </svg>; };
// „SANQA“ (Darija zanqa = Straße): an enamel street sign swings in
const Sign: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.12, 0.25); if (k <= 0) return null; const sw = Math.exp(-(t - a) * 3) * Math.sin((t - a) * 12) * 14;
  return <div style={{ position: "absolute", left: CX - 380, top: 260, width: 760, opacity: k, transform: `rotate(${sw}deg)`, transformOrigin: "50% -60px" }}>
    <div style={{ height: 250, borderRadius: 26, background: "linear-gradient(180deg,#1d4fa8,#123a80)", border: "12px solid #f2f2f2", boxShadow: "0 30px 70px rgba(0,0,0,0.7), inset 0 0 0 4px #123a80", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontFamily: UNB, fontWeight: 900, fontSize: 120, color: "#fff", letterSpacing: "0.02em", lineHeight: 1 }}>SANQA</div>
      <div style={{ fontFamily: MONO, fontSize: 30, color: "rgba(255,255,255,0.8)", letterSpacing: "0.4em", marginTop: 8 }}>= DIE STRASSE</div></div></div>; };
// „nicht im Club“: neon sign flickers and dies, crossed out
const Club: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.08, 0.2); if (k <= 0) return null; const dead = t > a + 0.35; const fl = dead ? 0.12 : (Math.floor(t * 30) % 3 ? 1 : 0.3);
  return <div style={{ position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", opacity: k }}>
    <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 230, color: "#ff5ad8", opacity: fl, textShadow: `0 0 20px #ff5ad8, 0 0 60px #ff2ab8` }}>Club</span>
    <svg width={600} height={260} style={{ position: "absolute", left: CX - 300, top: 0 }}><path d="M40 40 L560 220 M560 40 L40 220" stroke={RED} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - eo(pr(t, a + 0.3, a + 0.5))} /></svg></div>; };
// „Silah“ (türk. Waffe): only a crosshair + stencil word – no weapon shown
const Reticle: React.FC<{ t: number; a: number; b: number; x?: number; y?: number; label?: string; color?: string }> = ({ t, a, b, x = CX, y = 620, label, color = RED }) => { const k = win(t, a, b, 0.05, 0.2); if (k <= 0) return null; const z = lerp(2.2, 1, eo(pr(t, a, a + 0.25))); const r = (t - a) * 90;
  return <div style={{ position: "absolute", left: x - 230, top: y - 230, width: 460, height: 460, opacity: k, transform: `scale(${z})` }}>
    <svg width={460} height={460} viewBox="-115 -115 230 230" style={{ filter: `drop-shadow(0 0 10px ${color})` }}><g transform={`rotate(${r})`}><circle r={90} fill="none" stroke={color} strokeWidth={3} strokeDasharray="30 12" /></g><circle r={56} fill="none" stroke={color} strokeWidth={2.5} />
      {[0, 90, 180, 270].map((a2) => <line key={a2} x1={0} y1={-110} x2={0} y2={-66} stroke={color} strokeWidth={4} transform={`rotate(${a2})`} />)}<circle r={4} fill={color} /></svg>
    {label && <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", fontFamily: MONO, fontSize: 34, letterSpacing: "0.5em", color }}>{label}</div>}</div>; };
// „Coup“ = Coupé: a line drawing of a coupé draws itself
const Coupe: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.05, 0.2); if (k <= 0) return null; const d = eio(pr(t, a, a + 0.35));
  return <svg width={900} height={340} viewBox="0 0 300 110" style={{ position: "absolute", left: CX - 450, top: 330, opacity: k, filter: `drop-shadow(0 0 12px ${GOLD})` }}>
    <path d="M10 80 L22 62 Q60 56 90 42 Q130 22 175 24 Q215 26 245 52 L285 60 Q294 64 292 80 L268 82 M222 82 L88 82 M44 82 L10 80" fill="none" stroke={GOLD} strokeWidth={2.6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} strokeLinejoin="round" />
    <path d="M98 44 Q135 28 170 30 L176 52 L94 54 Z M184 30 Q210 34 232 52 L186 52 Z" fill="none" stroke={GOLD} strokeWidth={2} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />
    {[66, 245].map((cx) => <circle key={cx} cx={cx} cy={82} r={20} fill="none" stroke={GOLD} strokeWidth={2.6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />)}</svg>; };
// „Macher in der Booth“: studio mic + REC + VU meter pumping on the kicks
const Booth: React.FC<{ t: number; a: number; b: number; kick: number }> = ({ t, a, b, kick }) => { const k = win(t, a, b, 0.15, 0.2); if (k <= 0) return null;
  return <div style={{ position: "absolute", inset: 0, opacity: k }}>
    <svg width={420} height={760} viewBox="0 0 140 250" style={{ position: "absolute", left: CX - 210, top: 150, filter: "drop-shadow(0 0 30px rgba(255,120,220,0.5))" }}>
      <rect x={40} y={10} width={60} height={110} rx={30} fill="#1a1420" stroke="#ffd6f4" strokeWidth={3} />{Array.from({ length: 9 }, (_, i) => <line key={i} x1={44} x2={96} y1={22 + i * 10} y2={22 + i * 10} stroke="#ffd6f4" strokeWidth={1.4} opacity={0.6} />)}
      <path d="M26 80 Q26 140 70 140 Q114 140 114 80" fill="none" stroke="#ffd6f4" strokeWidth={4} /><line x1={70} y1={140} x2={70} y2={230} stroke="#ffd6f4" strokeWidth={5} /><line x1={40} y1={232} x2={100} y2={232} stroke="#ffd6f4" strokeWidth={6} strokeLinecap="round" />
      <circle cx={70} cy={65} r={78} fill="none" stroke="#ffd6f4" strokeWidth={2} strokeDasharray="4 6" opacity={0.5} /></svg>
    <div style={{ position: "absolute", left: 90, top: 240, display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 34, color: "#fff" }}><span style={{ width: 26, height: 26, borderRadius: 13, background: RED, boxShadow: `0 0 20px ${RED}`, opacity: Math.floor(t * 3) % 2 ? 1 : 0.35 }} />REC</div>
    <div style={{ position: "absolute", right: 90, top: 200, display: "flex", gap: 10, alignItems: "flex-end", height: 360 }}>{Array.from({ length: 2 }, (_, c) => <div key={c} style={{ width: 34, height: 360, display: "flex", flexDirection: "column-reverse", gap: 6 }}>
      {Array.from({ length: 16 }, (_, i) => { const lvl = 7 + 8 * kick + 2 * Math.sin(t * 17 + c * 2); return <div key={i} style={{ height: 17, borderRadius: 3, background: i > 12 ? RED : i > 9 ? GOLD : "#7dff9a", opacity: i < lvl ? 1 : 0.12 }} />; })}</div>)}</div>
  </div>; };
// the shot → Younes Ebnoutalib (Eintracht Frankfurt, #11): floodlights, giant name, number
const Flood: React.FC<{ t: number; a: number }> = ({ t, a }) => { const k = eo(pr(t, a, a + 0.25)); if (k <= 0) return null;
  return <>{[-1, 1].map((s) => <div key={s} style={{ position: "absolute", left: s < 0 ? -380 : W - 520, top: -200, width: 900, height: 2000, opacity: 0.5 * k, transformOrigin: s < 0 ? "0 0" : "100% 0", transform: `rotate(${s * (18 + Math.sin(t * 2) * 3)}deg)`, background: "linear-gradient(180deg, rgba(255,240,230,0.85), transparent 70%)", clipPath: "polygon(45% 0, 55% 0, 100% 100%, 0 100%)", mixBlendMode: "screen" }} />)}
    {Array.from({ length: 2 }, (_, s) => <div key={s} style={{ position: "absolute", left: s ? W - 250 : 50, top: 60, width: 200, height: 70, borderRadius: 12, background: "repeating-linear-gradient(90deg,#fff 0 20px,#ddd 20px 26px)", boxShadow: "0 0 80px 30px rgba(255,255,255,0.6)", opacity: k }} />)}</>; };
const Name: React.FC<{ t: number; a: number }> = ({ t, a }) => { const k = eo(pr(t, a + 0.05, a + 0.35)); if (k <= 0) return null; const n1 = "YOUNES", n2 = "EBNOUTALIB";
  return <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 760, lineHeight: 1, color: "transparent", WebkitTextStroke: `6px ${RED}`, opacity: 0.55 * k, transform: `scale(${lerp(1.4, 1, k)})` }}>11</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: MONO, fontSize: 40, letterSpacing: "0.6em", color: "#fff", opacity: k }}>{n1.split("").map((c, i) => <span key={i} style={{ opacity: cl(pr(t, a + i * 0.03, a + 0.1 + i * 0.03) * 2) }}>{c}</span>)}</div>
    <div style={{ position: "absolute", left: -40, right: -40, top: 300, textAlign: "center", fontFamily: UNB, fontWeight: 900, fontSize: 108, letterSpacing: "-0.04em", color: "#fff", textShadow: `0 0 40px ${RED}, 0 8px 0 ${RED}`, transform: `translateX(${(1 - k) * -300}px) skewX(${(1 - k) * -20}deg)`, opacity: k }}>{n2}</div>
  </>; };

/* ═════ motifs IN FRONT of the crew ═════ */
const Lasers: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.05, 0.25); if (k <= 0) return null;
  const src: [number, number][] = [[-40, 300], [1120, 420], [-40, 1250], [1120, 1100], [300, -40], [800, 1960]];
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>{src.map(([sx, sy], i) => { const on = eo(pr(t, a + i * 0.12, a + 0.12 + i * 0.12)); if (on <= 0) return null;
    const tx = 220 + random(`lx${i}`) * 640 + Math.sin(t * (1.6 + i * 0.3) + i) * 70 + (random(`j${Math.floor(t * 30)}${i}`) - 0.5) * 6, ty = 620 + random(`ly${i}`) * 520 + Math.cos(t * (1.3 + i * 0.2) + i) * 60;
    return <g key={i} opacity={k * on}><line x1={sx} y1={sy} x2={tx} y2={ty} stroke="#ff2030" strokeWidth={2.4} opacity={0.75} style={{ filter: "drop-shadow(0 0 6px #ff2030)" }} /><circle cx={tx} cy={ty} r={9} fill="#ff6070" /><circle cx={tx} cy={ty} r={22} fill="rgba(255,40,60,0.35)" /></g>; })}</svg>; };
const Lock: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { const k = win(t, a, b, 0.05, 0.2); if (k <= 0) return null;
  const tg: [number, number][] = [[250, 720], [560, 640], [860, 700]];
  return <>{tg.map(([x, y], i) => { const s = eo(pr(t, a + i * 0.08, a + 0.2 + i * 0.08)); const sz = lerp(320, 190, s); const c = (dx: number, dy: number) => <div style={{ position: "absolute", left: dx < 0 ? 0 : undefined, right: dx > 0 ? 0 : undefined, top: dy < 0 ? 0 : undefined, bottom: dy > 0 ? 0 : undefined, width: 40, height: 40, borderLeft: dx < 0 ? `5px solid ${RED}` : undefined, borderRight: dx > 0 ? `5px solid ${RED}` : undefined, borderTop: dy < 0 ? `5px solid ${RED}` : undefined, borderBottom: dy > 0 ? `5px solid ${RED}` : undefined }} />;
    return <div key={i} style={{ position: "absolute", left: x - sz / 2, top: y - sz / 2, width: sz, height: sz, opacity: k * cl(s * 3), filter: `drop-shadow(0 0 8px ${RED})` }}>{c(-1, -1)}{c(1, -1)}{c(-1, 1)}{c(1, 1)}
      <div style={{ position: "absolute", left: 0, top: sz + 8, fontFamily: MONO, fontSize: 22, color: RED, whiteSpace: "nowrap", opacity: s >= 1 ? 1 : 0 }}>LOCKED · {String(i + 1).padStart(2, "0")}</div></div>; })}</>; };
const Car: React.FC<{ t: number; a: number; b: number; park: number }> = ({ t, a, b, park }) => { const k = win(t, a, b, 0.02, 0.3); if (k <= 0) return null;
  const pass = pr(t, a, a + 0.55); const parked = eio(pr(t, park - 0.1, park + 0.35)); const passing = t < park - 0.1;
  const x = passing ? lerp(1300, -1500, eio(pass)) : lerp(1300, 90, parked); const y = passing ? 900 : 820; const sc = passing ? 2.1 : 1.6; const blur = passing ? Math.abs(Math.sin(pass * Math.PI)) * 26 : (1 - parked) * 20;
  const shine = pr(t, park + 0.2, park + 0.9);
  return <div style={{ position: "absolute", left: x, top: y, width: 576 * sc, height: 347 * sc, opacity: k }}>
    {(passing || parked < 1) && Array.from({ length: 5 }, (_, i) => <div key={i} style={{ position: "absolute", left: 300 + i * 80, top: 120 * sc + i * 70, width: 900, height: 6, background: "linear-gradient(90deg, transparent, rgba(220,235,255,0.7))", filter: "blur(2px)", opacity: blur / 26 }} />)}
    <div style={{ position: "absolute", inset: 0, filter: `blur(${blur}px) drop-shadow(0 30px 40px rgba(0,0,0,0.8))`, transform: `skewX(${passing ? 8 : 0}deg)` }}>
      <Img src={staticFile("ebno/car_cut.png")} style={{ width: "100%", height: "100%" }} />
      {/* badge + plate blurred out (no real logos) */}
      {[[447, 195, 26], [493, 161, 14], [443, 229, 34]].map(([cx, cy, r], i) => <div key={i} style={{ position: "absolute", left: (cx - r) * sc, top: (cy - r * 0.7) * sc, width: 2 * r * sc, height: 1.4 * r * sc, borderRadius: r * sc, backdropFilter: "blur(9px)", background: "rgba(40,44,52,0.55)" }} />)}
      <div style={{ position: "absolute", inset: 0, WebkitMaskImage: `url(${staticFile("ebno/car_cut.png")})`, WebkitMaskSize: "100% 100%", background: `linear-gradient(105deg, transparent ${lerp(-30, 110, shine) - 12}%, rgba(255,255,255,0.85) ${lerp(-30, 110, shine)}%, transparent ${lerp(-30, 110, shine) + 12}%)`, mixBlendMode: "screen" }} />
    </div></div>; };
const Muzzle: React.FC<{ t: number; times: number[] }> = ({ t, times }) => <>{times.map((m, i) => { const h = hit(t, m, 0.12); if (h < 0.03) return null; const x = 200 + random(`mx${i}`) * 680, y = 1000 + random(`my${i}`) * 220;
  return <div key={i} style={{ position: "absolute", left: x - 160, top: y - 160, width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle, #fff 0%, #ffe9a0 18%, rgba(255,140,40,0.7) 38%, transparent 70%)", opacity: h, transform: `scale(${lerp(0.6, 1.4, 1 - h)})`, mixBlendMode: "screen" }} />; })}</>;
const Ball: React.FC<{ t: number; a: number; b: number }> = ({ t, a, b }) => { if (t < a || t > b) return null; const p = pr(t, a, b); const z = Math.pow(p, 2.2); const sz = lerp(70, 1700, z);
  return <svg width={sz} height={sz} viewBox="-50 -50 100 100" style={{ position: "absolute", left: lerp(300, CX, p) - sz / 2, top: lerp(1500, 800, p) - sz / 2, transform: `rotate(${t * 900}deg)`, filter: `blur(${z * 4}px)` }}>
    <circle r={48} fill="#f4f4f4" stroke="#111" strokeWidth={2} /><polygon points="0,-17 16,-5 10,14 -10,14 -16,-5" fill="#111" />
    {[0, 72, 144, 216, 288].map((r) => <g key={r} transform={`rotate(${r})`}><line x1={0} y1={-17} x2={0} y2={-38} stroke="#111" strokeWidth={2} /><polygon points="0,-48 11,-40 7,-32 -7,-32 -11,-40" fill="#111" /></g>)}</svg>; };
const Player: React.FC<{ t: number; a: number }> = ({ t, a }) => { const k = eo(pr(t, a + 0.08, a + 0.45)); if (k <= 0) return null; const sc = 1340 / 992; const w = 992 * sc, h = 661 * sc; const drift = (t - a) * 18;
  return <div style={{ position: "absolute", left: CX - w / 2, top: 1560 - h + (1 - k) * 500 - drift * 0.4, width: w, height: h, transform: `scale(${1 + (t - a) * 0.03})`, transformOrigin: "50% 100%", filter: `drop-shadow(0 0 40px rgba(255,40,50,0.6)) drop-shadow(0 30px 40px rgba(0,0,0,0.8))` }}>
    <Img src={staticFile("ebno/player_cut.png")} style={{ width: "100%", height: "100%", filter: "url(#gFrank) contrast(1.05)" }} />
    {/* club crest, shirt sponsor, sleeve patch blurred out (no real logos) */}
    {[[528, 375, 44, 44], [475, 488, 112, 42], [236, 425, 42, 52], [668, 297, 30, 22]].map(([cx, cy, rx, ry], i) => <div key={i} style={{ position: "absolute", left: (cx - rx) * sc, top: (cy - ry) * sc, width: 2 * rx * sc, height: 2 * ry * sc, borderRadius: 30, backdropFilter: "blur(14px)", background: "rgba(30,0,4,0.45)" }} />)}
  </div>; };

/* ───── word-synced subtitles (bottom, above the TikTok UI) ───── */
const ACC: Record<string, string> = { jeps: GREEN, connect: GREEN, überall: GREEN, laserpointer: RED, strada: GOLD, skunk: "#b6ff4a", sanqa: "#6aa8ff", club: "#ff5ad8", silah: RED, coup: GOLD, lan: RED, schief: RED, guckt: RED, nix: "#c8d4e8", "drive-by": RED, benz: CHROME, metallic: CHROME, booth: "#ff9ae8", scharf: RED, younes: RED, ebnoutalib: RED };
const key = (w: string) => w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase().replace(/^.*'/, "");
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const i = LY.findIndex((l, n) => t >= l.words[0].s - 0.25 && t < (n + 1 < LY.length ? LY[n + 1].words[0].s - 0.15 : 99)); if (i < 0) return null;
  const L = LY[i]; const inK = eo(pr(t, L.words[0].s - 0.25, L.words[0].s)); let ad = false;
  return (<div style={{ position: "absolute", left: 60, right: 150, bottom: 330, display: "flex", flexWrap: "wrap", columnGap: 16, rowGap: 2, alignItems: "baseline", opacity: inK, transform: `translateY(${(1 - inK) * 24}px)` }}>
    {L.words.map((w, j) => { if (w.w.startsWith("(")) ad = true; const isAd = ad; if (w.w.endsWith(")")) ad = false;
      const sung = t >= w.s - 0.1; const pop = hit(t, w.s - 0.1, 0.2); const c = ACC[key(w.w)];
      return <span key={j} style={{ fontFamily: isAd ? SERIF : SANS, fontStyle: isAd ? "italic" : "normal", fontWeight: isAd ? 400 : 900, fontSize: isAd ? 50 : 64, letterSpacing: "-0.02em", lineHeight: 1.08, color: sung ? (c && !isAd ? c : "#fff") : "rgba(255,255,255,0.3)", transform: `translateY(${-pop * 10}px) scale(${1 + pop * 0.12})`, display: "inline-block", textShadow: `0 3px 18px rgba(0,0,0,0.9)${c && sung ? `, 0 0 28px ${c}99` : ""}` }}>{w.w}</span>; })}
  </div>);
};

/* ───── master ───── */
const Video: React.FC<{ src: string; transparent?: boolean; style: React.CSSProperties; frz: boolean }> = ({ src, transparent, style, frz }) => <Freeze frame={Math.round(FREEZE * 60)} active={frz}><OffthreadVideo src={staticFile(src)} transparent={transparent} muted style={style} /></Freeze>;
export const Ebno: React.FC = () => {
  const t = useT();
  const g = gradeAt(t); const gSwitch = SEG.reduce((a, [s]) => a + (s > 0 ? hit(t, s, 0.22) : 0), 0);
  const kick = KICKS.reduce((a, q) => a + (t >= q && t < q + 0.3 ? Math.exp(-(t - q) * 12) : 0), 0);
  const frz = t >= FREEZE; const fHit = hit(t, FREEZE, 0.35);
  const aggro = t >= WS(3, 0) - 0.06 && t < WS(4, 0) - 0.1; // „Lan, dine mok …“
  const tilt = eio(pr(t, WS(3, 8) - 0.05, WS(3, 9) + 0.15)) * (1 - eio(pr(t, WS(4, 0) - 0.2, WS(4, 0)))) * -7;
  const calm = t >= WS(4, 3) - 0.06 && t < WS(4, 10) - 0.06; // „tu' so als wär hier gar nix“
  const shake = (aggro ? 9 : 4) * kick + 14 * gSwitch + (t > WS(4, 10) && t < WS(4, 13) ? 10 : 0) + 18 * fHit;
  const s = (frz ? 1.08 + (t - FREEZE) * 0.06 : 1.03 + 0.03 * kick + 0.05 * gSwitch) + (calm ? 0.02 * Math.sin(t) : 0);
  const tf = `translate(${Math.sin(t * 91) * shake}px, ${Math.cos(t * 77) * shake}px) scale(${s}) rotate(${tilt}deg)`;
  const vf = `url(#${g})${calm ? " blur(1.5px)" : ""}`;
  const vid: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", filter: vf };
  const rgb = 10 * kick * (aggro ? 2 : 1) + 24 * gSwitch + 30 * fHit + (aggro ? 4 + 6 * Math.abs(Math.sin(t * 23)) : 0);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Grades />
      <Audio src={staticFile("ebno/song.mp3")} />
      <AbsoluteFill style={{ transform: tf }}>
        <Video frz={frz} src="ebno/base.mp4" style={vid} />
        {/* BEHIND the crew */}
        <Haze t={t} a={WS(0, 3) - 0.2} b={WS(0, 8)} color="rgba(90,255,140,0.55)" />
        <Big t={t} a={WS(0, 6)} b={WS(0, 7) + 0.05} text="JEPS" y={300} size={330} color={GREEN} mode="fill" />
        <Net t={t} a={WS(0, 7) - 0.05} b={WS(1, 0) - 0.1} />
        <Big t={t} a={WS(1, 1)} b={WS(1, 4) - 0.05} text="AKTIV" y={330} size={290} color={RED} />
        <Big t={t} a={WS(1, 6) - 0.05} b={WS(1, 9) - 0.05} text="Strada" y={260} size={330} color="#ffe0b0" mode="serif" />
        <Big t={t} a={WS(1, 9) - 0.04} b={WS(2, 0) - 0.05} text="SKUNK" y={330} size={260} color="#b6ff4a" mode="fill" />
        <Sign t={t} a={WS(2, 3) - 0.08} b={WS(2, 6) - 0.02} />
        <Club t={t} a={WS(2, 5) - 0.05} b={WS(2, 9) - 0.05} />
        <Reticle t={t} a={WS(2, 10) - 0.05} b={WS(2, 13) - 0.05} label="SILAH" y={560} />
        <Coupe t={t} a={WS(2, 13) - 0.08} b={WS(3, 0) - 0.05} />
        <Big t={t} a={WS(3, 0) - 0.04} b={WS(3, 3) - 0.05} text="LAN" y={240} size={460} color={RED} mode="fill" />
        <Big t={t} a={WS(3, 8) - 0.05} b={WS(4, 0) - 0.1} text="SCHIEF?" y={300} size={210} color={RED} />
        <Big t={t} a={WS(4, 8) - 0.05} b={WS(4, 10) - 0.06} text="gar nix." y={320} size={250} color="#eef3ff" mode="serif" />
        <Big t={t} a={WS(4, 10) - 0.04} b={WS(4, 13) - 0.05} text="DRIVE-BY" y={330} size={200} color={RED} mode="fill" />
        <Big t={t} a={WS(4, 13) - 0.05} b={WS(5, 0) - 0.06} text="METALLIC" y={340} size={176} mode="chrome" />
        <Booth t={t} a={WS(5, 0) - 0.06} b={WS(5, 6) - 0.05} kick={kick} />
        <Big t={t} a={WS(5, 6) - 0.04} b={FREEZE} text="SCHARF" y={330} size={250} color={RED} mode="fill" />
        {frz && <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 30%, rgba(255,40,50,${0.35 * eo(pr(t, FREEZE, FREEZE + 0.3))}), transparent 70%)` }} />}
        <Flood t={t} a={FREEZE} />
        <Name t={t} a={FREEZE} />
        {/* the crew (matte) */}
        <Video frz={frz} src="ebno/fg.webm" transparent style={{ ...vid, filter: `${vf} drop-shadow(0 0 22px rgba(0,0,0,0.6))` }} />
        {/* IN FRONT of the crew */}
        <Haze t={t} a={WS(1, 9) - 0.15} b={WS(2, 0) + 0.3} color="rgba(170,255,60,0.6)" n={10} front />
        <Lasers t={t} a={WS(1, 3) - 0.1} b={WS(1, 6)} />
        <Lock t={t} a={WS(3, 8) - 0.05} b={WS(4, 0) - 0.1} />
        <Car t={t} a={WS(4, 10) - 0.08} b={WS(5, 0) - 0.06} park={WS(4, 13) - 0.05} />
        <Muzzle t={t} times={KICKS.filter((q) => q > WS(4, 10) && q < WS(4, 13)).concat([WS(4, 10) + 0.1, WS(4, 11) + 0.05, WS(4, 12) + 0.02])} />
        <Ball t={t} a={WS(5, 6) - 0.05} b={FREEZE} />
        <Player t={t} a={FREEZE} />
      </AbsoluteFill>
      {/* film finish: rgb split, line-start flash, red strobe (aggro), vignette, grain */}
      {rgb > 1 && <><AbsoluteFill style={{ transform: `translateX(${rgb}px) ${'scale(1.01)'}`, mixBlendMode: "screen", opacity: 0.45 }}><Video frz={frz} src="ebno/base.mp4" style={{ ...vid, filter: `${vf} url(#eRed)` }} /></AbsoluteFill>
        <AbsoluteFill style={{ transform: `translateX(${-rgb}px)`, mixBlendMode: "screen", opacity: 0.3 }}><Video frz={frz} src="ebno/base.mp4" style={{ ...vid, filter: `${vf} url(#eCyan)` }} /></AbsoluteFill></>}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.min(0.85, 0.6 * gSwitch + 0.8 * fHit) }} />
      {aggro && <AbsoluteFill style={{ background: RED, mixBlendMode: "multiply", opacity: Math.floor(t * 8) % 2 ? 0.25 : 0 }} />}
      {aggro && Math.floor(t * 20) % 7 === 0 && <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0 3px, transparent 3px 9px)", transform: `translateY(${random(`gl${Math.floor(t * 20)}`) * 40}px)` }} />}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 50%, rgba(0,0,0,0.7) 100%)" }} />
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.18 }}><svg width="100%" height="100%"><filter id={`eg${Math.floor(t * 30) % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={Math.floor(t * 30) % 8} /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter={`url(#eg${Math.floor(t * 30) % 8})`} /></svg></AbsoluteFill>
      <Subs t={t} />
      <div style={{ position: "absolute", right: 48, top: 190, fontFamily: SANS, fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.6)", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
