// „cap blog“ – FREIER FALL. One continuous fall down a shaft (9:16). A depth meter counts how deep she has fallen,
// an ECG line at the bottom is her life: it races, stumbles at „Schuss“ and flatlines on „tiefer geht's nicht“.
// Every lyric line rushes up past the camera; each line gets its own symbol. Only the song as audio.
// Nothing is glamorised: drugs/prostitution are shown as abstract symbols only (capsule, white lines, neon, dialog, debt).
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/instrument-serif/400-italic.css";
import React from "react";
import { AbsoluteFill, Audio, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import analysis from "./lyrics/analysis.json";
import { SANS, cl, pr, eo, lerp, spring, useT } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const LS = (i: number) => LY[i].start, WS = (i: number, j: number) => LY[i].words[j].s;
const KICKS = (analysis as { kicks: number[] }).kicks;
export const CAPBLOG_S = 35.4;
const W = 1080, H = 1920, CX = 540;
const MONO = '"JetBrains Mono", monospace', SERIF = '"Instrument Serif", Georgia, serif';
const RED = "#ff1e2d", BONE = "#f2efe9";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.35) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);
const END_T = WS(11, 7); // „nicht“ – impact at the bottom

/* ───────── the fall: speed profile → depth (pure function of t) ───────── */
const speed = (t: number) => {
  let v = 260 + 40 * t;                                                         // slowly accelerating
  v += 2600 * hit(t, WS(2, 5), 1.4);                                            // „tief fall'n“ – the drop
  v = lerp(v, 25, eio(pr(t, LS(4) - 0.3, LS(4) + 0.3)) * (1 - eio(pr(t, LS(5) - 0.15, LS(5) + 0.1))));  // flashback: almost still
  v += 900 * eio(pr(t, LS(8), LS(10)));                                         // spiralling faster
  v += 2600 * eio(pr(t, LS(11), END_T)) ;                                       // terminal velocity
  if (t >= END_T) v = 0;                                                        // the bottom
  return v;
};
const depthAt = (t: number) => { let d = 0; const dt = 1 / 60; for (let x = 0; x < t; x += dt) d += speed(x) * dt; return d; };

/* ───────── shaft walls: streaming ticks + depth labels ───────── */
const Shaft: React.FC<{ t: number; depth: number; ink: string; v: number }> = ({ t, depth, ink, v }) => {
  const gap = 120; const off = depth % gap; const blur = Math.min(14, v / 280);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: blur > 0.5 ? `blur(${blur * 0.25}px)` : undefined }}>
      {Array.from({ length: 19 }, (_, i) => {
        const y = i * gap - off; const idx = Math.floor((depth + y) / gap); const big = idx % 5 === 0;
        return <g key={i} opacity={0.5}>
          <line x1={0} x2={big ? 60 : 30} y1={y} y2={y + Math.min(80, v / 30)} stroke={ink} strokeWidth={big ? 3 : 1.5} />
          <line x1={W} x2={W - (big ? 60 : 30)} y1={y} y2={y + Math.min(80, v / 30)} stroke={ink} strokeWidth={big ? 3 : 1.5} />
          {big && <text x={W - 72} y={y + 8} textAnchor="end" fontFamily={MONO} fontSize={20} fill={ink}>{`-${Math.round((depth + y) / 40)} m`}</text>}
        </g>;
      })}
      {Array.from({ length: 50 }, (_, i) => { const y = ((random(`p${i}`) * 3000 - depth * (0.6 + random(`q${i}`) * 0.8)) % H + H) % H; const len = Math.min(220, 2 + v / 18 * random(`l${i}`));
        return <line key={`p${i}`} x1={random(`x${i}`) * W} x2={random(`x${i}`) * W} y1={y} y2={y + len} stroke={ink} strokeWidth={1.2} opacity={0.25 + 0.3 * random(`o${i}`)} />; })}
    </svg>
  );
};

/* ───────── ECG: her heartbeat along the bottom ───────── */
const ecgY = (x: number, beat: number) => { // one beat shape on [0,1)
  const p = ((x % 1) + 1) % 1;
  if (p < 0.08) return Math.sin(p / 0.08 * Math.PI) * 10 * beat;
  if (p < 0.12) return -((p - 0.08) / 0.04) * 14 * beat;
  if (p < 0.16) return lerp(-14, 90, (p - 0.12) / 0.04) * beat;
  if (p < 0.2) return lerp(90, -30, (p - 0.16) / 0.04) * beat;
  if (p < 0.24) return lerp(-30, 0, (p - 0.2) / 0.04) * beat;
  if (p > 0.4 && p < 0.55) return Math.sin((p - 0.4) / 0.15 * Math.PI) * 18 * beat;
  return 0;
};
const Ecg: React.FC<{ t: number; ink: string }> = ({ t, ink }) => {
  const bpm = lerp(72, 150, eio(pr(t, LS(5), LS(10)))) * (t > WS(10, 2) && t < LS(11) ? 1.4 : 1);
  const chaos = eio(pr(t, WS(10, 2), WS(10, 2) + 0.4)) * (1 - pr(t, LS(11), LS(11) + 1));
  const flat = eio(pr(t, WS(11, 5), END_T + 0.2)); const pts: string[] = []; const span = 2.4; // seconds visible
  for (let i = 0; i <= 160; i++) {
    const x = i / 160; const tt = t - span + x * span; const ph = tt * bpm / 60;
    const fade = tt > WS(11, 5) ? 1 - eio(pr(tt, WS(11, 5), END_T + 0.2)) : 1;
    const y = ecgY(ph, 1) * fade + chaos * Math.sin(tt * 53 + i) * 22 * random(`c${i}-${Math.floor(t * 20)}`);
    pts.push(`${40 + x * 1000},${1700 - y}`);
  }
  return (<>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <polyline points={pts.join(" ")} fill="none" stroke={flat > 0.5 ? RED : ink} strokeWidth={4} strokeLinejoin="round" style={{ filter: `drop-shadow(0 0 8px ${flat > 0.5 ? RED : "rgba(255,255,255,0.6)"})` }} />
      <circle cx={1040} cy={pts[160].split(",")[1]} r={8} fill={flat > 0.5 ? RED : ink} />
    </svg>
    <div style={{ position: "absolute", right: 48, top: 1600, fontFamily: MONO, fontSize: 24, color: flat > 0.5 ? RED : ink, opacity: 0.8, letterSpacing: "0.1em" }}>{flat > 0.98 ? "— BPM" : `${Math.round(bpm)} BPM`}</div>
  </>);
};

/* ───────── typography: each word drops in with gravity when sung; the line rushes upward when we fall past ───────── */
type Acc = Record<string, string>;
const key = (w: string) => w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase();
const Line: React.FC<{ t: number; i: number; ink: string; acc?: Acc; y?: number; timid?: boolean; maxH?: number }> = ({ t, i, ink, acc = {}, y = 330, timid, maxH = 900 }) => {
  const L = LY[i]; const next = i + 1 < LY.length ? LS(i + 1) : 99; const out = eio(pr(t, next - 0.18, next + 0.12));
  if (t < L.words[0].s - 0.3 || out >= 1) return null;
  const longest = Math.max(...L.words.map((w) => w.w.length)); let sz = timid ? 70 : Math.min(250, 960 / (longest * 0.64));
  const rows = Math.ceil(L.words.reduce((a, w) => a + w.w.length * sz * 0.64 + sz * 0.25, 0) / 960); if (!timid && rows * sz * 1.0 > maxH) sz *= maxH / (rows * sz);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", flexWrap: "wrap", justifyContent: timid ? "center" : "flex-start", alignContent: "flex-start", columnGap: sz * 0.22, rowGap: 0,
      transform: `translateY(${-out * 1400}px) scaleY(${1 + out * 0.6})`, filter: out > 0 ? `blur(${out * 18}px)` : undefined, opacity: 1 - out * 0.8 }}>
      {L.words.map((w, j) => {
        const f = pr(t, w.s - 0.1, w.s + 0.25); if (f <= 0) return <span key={j} style={{ fontFamily: SANS, fontWeight: 900, fontSize: sz, lineHeight: 0.95, opacity: 0 }}>{w.w}</span>;
        const drop = f < 0.6 ? -(1 - (f / 0.6) ** 2) * 160 : Math.sin((f - 0.6) / 0.4 * Math.PI) * -14; // fall + small bounce
        const a = acc[key(w.w)]; const sung = cl((t - w.s) / 0.15);
        return <span key={j} style={{ display: "inline-block", fontFamily: timid ? SERIF : SANS, fontStyle: timid ? "italic" : "normal", fontWeight: timid ? 400 : 900, fontSize: sz, lineHeight: 0.95, letterSpacing: timid ? "0" : "-0.045em",
          textTransform: timid ? "none" : "uppercase", color: a && sung > 0.5 ? a : ink, transform: `translateY(${drop}px) ${timid ? `translateX(${Math.sin(t * 23 + j) * 1.5}px)` : ""}`, opacity: cl(f * 3) }}>{w.w}</span>;
      })}
    </div>
  );
};

/* ═════════════ per-line symbols (screen space, below the text) ═════════════ */
// 0 · no YouTube-glam in her world: a video player whose picture dies into static on „keine“
const Player: React.FC<{ t: number }> = ({ t }) => { const dead = pr(t, WS(0, 4) - 0.05, WS(0, 4) + 0.2); const k = eo(pr(t, 0, 0.5));
  return (
    <div style={{ position: "absolute", left: 90, top: 1010, width: 900, height: 506, borderRadius: 26, overflow: "hidden", background: "#111", opacity: k * (1 - pr(t, LS(1) - 0.1, LS(1) + 0.2)), boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}>
      {dead < 1 && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#ff7ab6,#ffd36e 50%,#6ee7ff)", opacity: 1 - dead }} />}
      {dead > 0 && <svg width={900} height={506} style={{ position: "absolute", inset: 0, opacity: dead }}>{Array.from({ length: 220 }, (_, i) => <rect key={i} x={random(`n${i}-${Math.floor(t * 30)}`) * 900} y={random(`m${i}-${Math.floor(t * 30)}`) * 506} width={4 + random(`w${i}`) * 30} height={3} fill="#fff" opacity={random(`o${i}-${Math.floor(t * 30)}`)} />)}</svg>}
      <div style={{ position: "absolute", left: 410, top: 213, width: 80, height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={80} height={80} viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="#fff" opacity={0.9} /></svg></div>
      <div style={{ position: "absolute", left: 24, right: 24, bottom: 22, height: 6, background: "rgba(255,255,255,0.3)" }}><div style={{ width: `${(1 - dead) * 40}%`, height: "100%", background: "#fff" }} /></div>
      {dead > 0.5 && <div style={{ position: "absolute", left: 0, right: 0, top: 220, textAlign: "center", fontFamily: MONO, fontSize: 40, color: "#fff", letterSpacing: "0.2em" }}>KEIN SIGNAL</div>}
    </div>);
};
// 1 · a capsule tumbles past in slow motion
const Capsule: React.FC<{ t: number }> = ({ t }) => { const k = pr(t, LS(1) - 0.2, LS(2) + 0.2); if (k <= 0 || k >= 1) return null;
  return (<div style={{ position: "absolute", left: CX - 90, top: lerp(1950, -300, k), transform: `rotate(${k * 300}deg)` }}>
    <div style={{ width: 180, height: 420, borderRadius: 90, overflow: "hidden", boxShadow: "0 0 60px rgba(255,255,255,0.25)" }}>
      <div style={{ height: "50%", background: "linear-gradient(90deg,#9a9a9a,#f5f5f5 40%,#bdbdbd)" }} />
      <div style={{ height: "50%", background: `linear-gradient(90deg,#7a0010,${RED} 40%,#8a0012)` }} />
    </div></div>);
};
// 2 · three razor-thin white lines slice across, then the drop
const Lines: React.FC<{ t: number }> = ({ t }) => (<>
  {[0, 1, 2].map((i) => { const k = eo(pr(t, WS(2, 2) - 0.05 + i * 0.08, WS(2, 2) + 0.3 + i * 0.08)); const o = 1 - pr(t, WS(2, 5), WS(2, 5) + 0.4);
    return <div key={i} style={{ position: "absolute", left: 120, top: 1200 + i * 90, width: 840 * k, height: 6, background: "#fff", boxShadow: "0 0 18px rgba(255,255,255,0.9)", opacity: o }} />; })}
</>);
// 3 · five heart outlines – none of them fills
const Heart: React.FC<{ s: number; c: string; crack: number }> = ({ s, c, crack }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="none" stroke={c} strokeWidth={1.6} />
    {crack > 0 && <path d={`M12 7.5 l-1.5 3 2.5 2 -2 3 1 ${3 * crack}`} fill="none" stroke={c} strokeWidth={1.4} opacity={crack} />}</svg>
);
const Hearts: React.FC<{ t: number }> = ({ t }) => { const crack = eo(pr(t, WS(3, 6) - 0.05, WS(3, 6) + 0.3)); const fall = eio(pr(t, WS(3, 6) + 0.4, LS(4)));
  return (<div style={{ position: "absolute", left: 60, right: 60, top: 1260, display: "flex", justifyContent: "space-between" }}>
    {[0, 1, 2, 3, 4].map((i) => { const k = spring(t, WS(3, 2) + i * 0.08, 0.45); return <div key={i} style={{ transform: `scale(${cl(k)}) translateY(${fall * (300 + i * 80)}px) rotate(${fall * (i - 2) * 25}deg)`, opacity: 1 - fall }}><Heart s={170} c={crack > 0.5 ? RED : "#fff"} crack={crack} /></div>; })}
  </div>);
};
// 4 · flashback: years run backwards, soft light
const Years: React.FC<{ t: number }> = ({ t }) => { const k = eo(pr(t, LS(4) - 0.2, LS(4) + 0.6)); const yr = Math.round(lerp(2026, 2019, eio(pr(t, LS(4), WS(4, 7)))));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 330, color: "rgba(90,60,70,0.18)", opacity: k }}>{yr}</div>; };
// 5 · sober counter hits zero
const Sober: React.FC<{ t: number }> = ({ t }) => { const k = spring(t, WS(5, 7) - 0.1, 0.4); const n = Math.max(0, Math.round(lerp(1460, 0, eio(pr(t, LS(5), WS(5, 7))))));
  return <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: MONO, color: "#fff" }}>
    <div style={{ fontSize: 28, letterSpacing: "0.3em", opacity: 0.6 }}>TAGE NÜCHTERN</div>
    <div style={{ fontSize: 260, fontWeight: 600, color: n === 0 ? RED : "#fff", transform: `scale(${1 + 0.15 * hit(t, WS(5, 7), 0.3)})`, opacity: cl(k * 2) + (n > 0 ? 1 : 0) }}>{n}</div></div>; };
// 6 · thousands of problems rain down, glitch on „abfucken“
const Problems: React.FC<{ t: number }> = ({ t }) => { const a = LS(6), g = hit(t, WS(6, 5), 0.4);
  return (<>{Array.from({ length: 90 }, (_, i) => { const st = a + random(`ps${i}`) * 2.2; const k = pr(t, st, st + 1.6); if (k <= 0) return null;
    const txt = ["PROBLEM", "STRESS", "STREIT", "SCHULD", "ANGST", "ZOFF"][i % 6];
    return <div key={i} style={{ position: "absolute", left: random(`px${i}`) * 900, top: lerp(-80, 1900, k) + random(`py${i}`) * 200, padding: "6px 14px", border: `2px solid ${RED}`, color: RED, fontFamily: MONO, fontSize: 22 + random(`pz${i}`) * 18, opacity: 0.35 + 0.5 * random(`po${i}`), transform: `translateX(${g * Math.sin(i) * 60}px)` }}>{txt}</div>; })}
  </>); };
// 7 · neon „LIEBE“ shorts out and re-lights as „LÜGE“, then red street light
const Neon: React.FC<{ t: number }> = ({ t }) => {
  const on = spring(t, WS(7, 3) - 0.15, 0.4); const sw = WS(7, 4); const flick = t > sw - 0.05 && t < sw + 0.45 ? (Math.floor(t * 40) % 3 === 0 ? 0.15 : 1) : 1;
  const word = t < sw + 0.2 ? "LIEBE" : "LÜGE"; const redL = eo(pr(t, WS(7, 9) - 0.1, WS(7, 9) + 0.4));
  return (<>
    <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 70%, rgba(255,20,40,${0.5 * redL}), transparent)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: SERIF, fontStyle: "italic", fontSize: 300, color: "#ffd1da", opacity: cl(on) * flick,
      textShadow: `0 0 20px #ff4d6d, 0 0 60px #ff1e2d, 0 0 120px #ff1e2d` }}>{word}</div>
  </>);
};
// 8 · a choice with no choice: both buttons are locked
const Choice: React.FC<{ t: number }> = ({ t }) => { const k = spring(t, LS(8) + 0.2, 0.5); const lock = eo(pr(t, WS(8, 7) - 0.1, WS(8, 7) + 0.2));
  const Btn: React.FC<{ l: string }> = ({ l }) => <div style={{ flex: 1, height: 150, borderRadius: 30, border: `3px solid ${lock > 0.5 ? RED : "#fff"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: SANS, fontWeight: 900, fontSize: 60, color: lock > 0.5 ? RED : "#fff" }}>
    {lock > 0.5 && <svg width={50} height={50} viewBox="0 0 24 24"><rect x={5} y={10} width={14} height={11} rx={2} fill={RED} /><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke={RED} strokeWidth={2.4} fill="none" /></svg>}{l}</div>;
  return <div style={{ position: "absolute", left: 90, right: 90, top: 1250, display: "flex", gap: 40, transform: `scale(${lerp(0.8, 1, cl(k))}) translateX(${hit(t, WS(8, 7), 0.4) * Math.sin(t * 90) * 20}px)`, opacity: cl(k * 2) }}><Btn l="JA" /><Btn l="NEIN" /></div>; };
// 9 · debt counter climbs, chains rise
const Debt: React.FC<{ t: number }> = ({ t }) => { const n = Math.round(lerp(800, 14750, eio(pr(t, WS(9, 3), LS(10))))); const ch = eo(pr(t, WS(9, 6), WS(9, 6) + 0.6));
  return (<>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, textAlign: "center", fontFamily: MONO, color: RED }}>
      <div style={{ fontSize: 28, letterSpacing: "0.3em", opacity: 0.7, color: "#fff" }}>OFFEN</div>
      <div style={{ fontSize: 180, fontWeight: 600 }}>−{n.toLocaleString("de-DE")} €</div></div>
    <svg width={W} height={400} style={{ position: "absolute", left: 0, top: 1520 + (1 - ch) * 400 }}>
      {Array.from({ length: 11 }, (_, i) => <ellipse key={i} cx={40 + i * 100} cy={200 + (i % 2 ? 0 : 0)} rx={i % 2 ? 60 : 30} ry={i % 2 ? 30 : 60} fill="none" stroke="#9a9a9a" strokeWidth={18} />)}
    </svg>
  </>); };

/* ───────── master ───────── */
export const CapBlog: React.FC = () => {
  const t = useT(); const depth = depthAt(t); const v = speed(t);
  const flash = eio(pr(t, LS(4) - 0.3, LS(4) + 0.3)) * (1 - eio(pr(t, LS(5) - 0.12, LS(5) + 0.05))); // pastel flashback
  const shot = WS(10, 2); const spin = eio(pr(t, shot, LS(11))) * 540 + eio(pr(t, LS(11), END_T)) * 180; const dbl = pr(t, shot, shot + 0.15) * (1 - pr(t, LS(11), LS(11) + 0.5));
  const imp = hit(t, END_T, 0.5); const fin = eo(pr(t, END_T + 0.6, END_T + 1.6));
  const bg = flash > 0.5 ? "#f6e9e6" : "#050505"; const ink = flash > 0.5 ? "#3b2a2e" : BONE;
  const punch = KICKS.reduce((a, k) => a + (t >= k && t < k + 0.25 ? Math.exp(-(t - k) * 14) : 0), 0);
  const shk = imp * 40 + (v > 1500 ? (v - 1500) / 300 : 0);
  const acc: Acc[] = [
    { "youtube-blogger": RED }, { koka: RED, kapsel: RED }, { lines: "#fff", tief: RED, "fall'n": RED }, { "kein'n": RED, fünf: RED }, {},
    { nüchtern: RED }, { tausende: RED, probleme: RED, abfucken: RED }, { liebe: "#ff7a90", anschaffen: RED }, { bastard: RED, wahl: RED },
    { schulden: RED, dealer: RED }, { schuss: RED, dreht: RED }, { tief: RED, tiefer: RED, "gefall'n": RED },
  ];
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <Audio src={staticFile("capblog.mp3")} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg,#f9efe9,#f1dfe0)", opacity: flash }} />
      <AbsoluteFill style={{ transform: `rotate(${spin}deg) scale(${1 + 0.012 * punch + 0.3 * Math.sin(Math.PI * pr(t, shot, END_T))}) translate(${Math.sin(t * 91) * shk}px, ${Math.cos(t * 77) * shk}px)`, opacity: 1 - fin }}>
        <Shaft t={t} depth={depth} ink={ink} v={v} />
        <Player t={t} /><Capsule t={t} /><Lines t={t} /><Hearts t={t} />{flash > 0.02 && <Years t={t} />}
        {t > LS(5) && t < LS(6) + 0.2 && <div style={{ opacity: eo(pr(t, LS(5), LS(5) + 0.25)) }}><Sober t={t} /></div>}
        {t > LS(6) - 0.2 && t < LS(7) + 0.4 && <Problems t={t} />}
        {t > LS(7) - 0.3 && t < LS(8) + 0.2 && <Neon t={t} />}
        {t > LS(8) - 0.2 && t < LS(9) + 0.2 && <Choice t={t} />}
        {t > LS(9) - 0.2 && t < LS(10) + 0.3 && <Debt t={t} />}
        {LY.map((_, i) => <Line key={i} t={t} i={i} ink={i === 4 ? "#3b2a2e" : BONE} acc={acc[i]} timid={i === 4} y={i === 4 ? 560 : 300} />)}
        {dbl > 0 && <AbsoluteFill style={{ transform: `translate(${18 * dbl}px, ${-10 * dbl}px) rotate(${4 * dbl}deg)`, opacity: 0.35 * dbl, mixBlendMode: "screen" }}>{LY.map((_, i) => (i === 10 || i === 11) ? <Line key={i} t={t} i={i} ink={RED} y={300} /> : null)}</AbsoluteFill>}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: 0.9 * hit(t, shot - 0.02, 0.18) + 0.8 * imp }} />
      {fin > 0 && <AbsoluteFill style={{ background: "#000", opacity: fin * 0.85 }} />}
      <Ecg t={t} ink={ink} />
      {/* depth meter */}
      <div style={{ position: "absolute", left: 48, top: 150, fontFamily: MONO, color: t >= END_T ? RED : ink, opacity: 0.85 }}>
        <div style={{ fontSize: 22, letterSpacing: "0.3em", opacity: 0.6 }}>TIEFE</div>
        <div style={{ fontSize: 54, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{t >= END_T ? "−∞" : `−${Math.round(depth / 40).toLocaleString("de-DE")} m`}</div>
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", left: 48, bottom: 64, fontFamily: SANS, fontSize: 34, fontWeight: 600, color: flash > 0.5 ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.5)" }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
