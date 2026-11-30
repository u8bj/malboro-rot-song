// „Hotline Bling“ (mos) – vertical 9:16 lyric video in the iOS-UI style: every lyric lives INSIDE an interface,
// upcoming words grey → sung words black/white, typing cursor, close crops & smooth camera moves.
// The song cover becomes the incoming call at the end („mein Handy qualmt wie bei Hotline Bling“) and opens the video
// as an Apple-Music-style „Now Playing“ with living smoke, flare and ring.
// 1080×1920 @ 60 fps. Only the song as audio. Own recreation – no Apple assets, no brand logos, no people.
import "@fontsource/instrument-serif/400-italic.css";
import React from "react";
import { AbsoluteFill, Audio, Img, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import { SANS, cl, pr, eo, lerp, spring, useT, Grain } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const LS = (i: number) => LY[i].start, WS = (i: number, j: number) => LY[i].words[j].s;
export const MOS_S = 32.0;
const W = 1080, H = 1920, CX = 540;

const SERIF = '"Instrument Serif", Georgia, serif';
const L = { card: "#ffffff", fill: "#f2f2f7", ink: "#1c1c1e", up: "#c7c7cc", grey: "#8e8e93", sep: "#e5e5ea", blue: "#007aff", green: "#34c759", red: "#ff3b30", orange: "#ff9500", pink: "#ff2d55", purple: "#af52de" };
const D = { card: "#1c1c1e", card2: "#2c2c2e", card3: "#3a3a3c", sep: "#38383a", ink: "#ffffff", up: "#4a4a4e", grey: "#8e8e93", red: "#ff453a", green: "#30d158", blue: "#0a84ff" };
const SH = "0 30px 90px rgba(0,0,0,0.12), 0 8px 22px rgba(0,0,0,0.07)";
const SHD = "0 40px 120px rgba(0,0,0,0.65), 0 10px 30px rgba(0,0,0,0.4)";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * cl(k))).join(",")})`; };
const key = (w: string) => w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase();
const hitShake = (t: number, t0: number, amp = 16, dur = 0.45) => { const k = t >= t0 ? Math.exp(-(t - t0) * (6 / dur)) : 0; return [Math.sin(t * 97) * amp * k, Math.cos(t * 83) * amp * k]; };

/* ───────── camera ───────── */
type CK = [number, number, number, number]; // time, scale, focus x, focus y
const camAt = (t: number, k: CK[]) => {
  if (t <= k[0][0]) return k[0];
  for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) { const a = k[i], b = k[i + 1]; const e = eio((t - a[0]) / (b[0] - a[0])); return [t, lerp(a[1], b[1], e), lerp(a[2], b[2], e), lerp(a[3], b[3], e)] as CK; }
  return k[k.length - 1];
};
const Cam: React.FC<{ t: number; k: CK[]; children: React.ReactNode }> = ({ t, k, children }) => {
  const [, s, x, y] = camAt(t, k);
  return <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transformOrigin: "0 0", transform: `translate(${W / 2}px,${H / 2}px) scale(${s}) translate(${-x}px,${-y}px)` }}>{children}</div>;
};

/* ───────── lyric text inside UI (preview / type) ───────── */
type Acc = { color?: string; italic?: boolean };
const Words: React.FC<{ t: number; i: number; from?: number; to?: number; size: number; dark?: boolean; mode?: "preview" | "type"; ghost?: boolean; ink?: string; up?: string;
  acc?: Record<string, Acc>; cursor?: boolean; style?: React.CSSProperties; weight?: number }> = ({ t, i, from = 0, to, size, dark, mode = "preview", ghost = true, ink, up, acc = {}, cursor = true, style, weight = 700 }) => {
  const ws = LY[i].words.slice(from, to);
  const fin0 = ink ?? (dark ? D.ink : L.ink), up0 = up ?? (dark ? D.up : L.up);
  const typed = ws.map((w) => { const d = Math.max(0.1, Math.min(0.28, w.e - w.s)); return Math.round(w.w.length * cl((t - (w.s - 0.1)) / d)); });
  let cur = -1; typed.forEach((n, j) => { if (n > 0) cur = j; });
  const typing = cur >= 0 && typed[cur] < ws[cur].w.length;
  const blink = typing || Math.floor(t * 2.4) % 2 === 0 ? 1 : 0;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: size * 0.25, rowGap: size * 0.04, fontFamily: SANS, fontSize: size, fontWeight: weight, letterSpacing: "-0.022em", lineHeight: 1.12, ...style }}>
      {ws.map((w, j) => {
        const adlib = w.w.startsWith("(");
        const a = acc[key(w.w)]; const fin = a?.color ?? (adlib ? (dark ? D.grey : L.grey) : fin0);
        const it = a?.italic || adlib;
        const fs: React.CSSProperties = { fontFamily: it ? SERIF : SANS, fontStyle: it ? "italic" : "normal", fontWeight: it ? 400 : weight, fontSize: adlib ? size * 0.8 : it ? size * 1.12 : size, letterSpacing: it ? "0" : undefined };
        if (mode === "preview") {
          const sung = cl((t - (w.s - 0.1)) / 0.18); const pop = sung > 0 && sung < 1 ? Math.sin(sung * Math.PI) : 0;
          return <span key={j} style={{ ...fs, display: "inline-block", color: mix(up0, fin, sung), transform: `translateY(${-pop * size * 0.06}px)` }}>{w.w}</span>;
        }
        const n = typed[j];
        return (
          <span key={j} style={{ ...fs, display: "inline-block", whiteSpace: "pre" }}>
            <span style={{ color: fin }}>{w.w.slice(0, n)}</span>
            {cursor && j === cur && <span style={{ display: "inline-block", width: 0, position: "relative" }}><span style={{ position: "absolute", left: 1, top: -size * 0.86, width: Math.max(3, size * 0.055), height: size * 1.02, borderRadius: 3, background: dark ? D.blue : L.blue, opacity: blink }} /></span>}
            <span style={{ color: ghost ? up0 : "transparent" }}>{w.w.slice(n)}</span>
          </span>
        );
      })}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; r?: number; dark?: boolean; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, r = 48, dark, bg, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, overflow: "hidden", fontFamily: SANS, color: dark ? D.ink : L.ink,
    background: bg ?? (dark ? D.card : L.card), boxShadow: dark ? SHD : SH, border: dark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(0,0,0,0.04)", ...style }}>{children}</div>
);
const Lbl: React.FC<{ children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({ children, dark, style }) => (
  <div style={{ fontFamily: SANS, fontSize: 24, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", color: dark ? D.grey : L.grey, ...style }}>{children}</div>
);
const Ico: React.FC<{ size?: number; bg: string; children: React.ReactNode; r?: number }> = ({ size = 72, bg, children, r }) => (
  <div style={{ width: size, height: size, borderRadius: r ?? size * 0.24, background: bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24">{children}</svg>
  </div>
);
const Check: React.FC<{ c?: string }> = ({ c = "#fff" }) => <path d="M5 12.5l4.5 4.5L19 7" stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />;

/* ───────── smoke: deterministic particle field through a turbulence warp ───────── */
const Smoke: React.FC<{ t: number; x: number; y: number; w: number; h: number; n?: number; amt?: number; seed?: string; spread?: number; color?: string }> = ({ t, x, y, w, h, n = 34, amt = 1, seed = "s", spread = 120, color = "255,255,255" }) => {
  const id = `warp-${seed}`;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h, width: w, height: h, pointerEvents: "none", filter: `url(#${id}) blur(5px)`, opacity: Math.min(1, amt) }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.006" numOctaves={2} seed={7} /><feDisplacementMap in="SourceGraphic" scale={70} /></filter></svg>
      {Array.from({ length: n }, (_, i) => {
        const r1 = random(`${seed}a${i}`), r2 = random(`${seed}b${i}`), r3 = random(`${seed}c${i}`);
        const life = 2.6 + r1 * 1.6; const ph = ((t + r2 * life * 3) / life) % 1;
        const px = w / 2 + (r3 - 0.5) * spread + Math.sin(ph * 4 + r1 * 9) * 60 * ph + ph * ph * (r2 - 0.4) * 160;
        const py = h - ph * h * 0.95; const rad = 30 + ph * 150 * (0.6 + r1 * 0.6);
        const op = Math.min(0.55, Math.sin(Math.PI * Math.min(1, ph * 1.4)) * (0.16 + r2 * 0.14) * Math.max(1, amt));
        return <div key={i} style={{ position: "absolute", left: px - rad, top: py - rad, width: rad * 2, height: rad * 2, borderRadius: "50%", background: `radial-gradient(circle, rgba(${color},${op}) 0%, rgba(${color},${op * 0.45}) 40%, transparent 70%)` }} />;
      })}
    </div>
  );
};

/* ───────── the cover: blurred living backdrop + sharp artwork with flare, ring and smoke ───────── */
const CoverBackdrop: React.FC<{ t: number; dim?: number }> = ({ t, dim = 0.35 }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Img src={staticFile("mos_cover_blur.png")} style={{ position: "absolute", left: CX - 1500, top: 960 - 1500, width: 3000, height: 3000, transform: `rotate(${t * 7}deg) scale(1.1)` }} />
    <Img src={staticFile("mos_cover_blur.png")} style={{ position: "absolute", left: CX - 1300, top: 700 - 1300, width: 2600, height: 2600, transform: `rotate(${-t * 11 + 120}deg)`, mixBlendMode: "screen", opacity: 0.45 }} />
    <AbsoluteFill style={{ background: `rgba(0,0,0,${dim})` }} />
  </AbsoluteFill>
);
// ring pattern: two short bursts per ring cycle, like an old bell phone
const ringAmt = (t: number, t0: number) => { if (t < t0) return 0; const c = (t - t0) % 1.4; return (c < 0.32 || (c > 0.42 && c < 0.74)) ? 1 : 0; };
const Cover: React.FC<{ t: number; size: number; ring?: number; flare?: number; smoke?: number; r?: number }> = ({ t, size, ring = 0, flare = 0.6, smoke = 0.6, r = 34 }) => {
  const sx = ring * Math.sin(t * 120) * size * 0.006, rot = ring * Math.sin(t * 95) * 0.7;
  const fx = size * 0.37, fy = size * 0.595; // blue lens flare position inside the artwork
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ position: "absolute", inset: -size * 0.12, borderRadius: r * 2, background: `radial-gradient(closest-side, rgba(200,30,20,${0.35 + 0.25 * ring}), transparent)`, filter: "blur(30px)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", boxShadow: "0 50px 120px rgba(0,0,0,0.6)", transform: `translateX(${sx}px) rotate(${rot}deg)` }}>
        <Img src={staticFile("mos_cover.png")} style={{ width: size, height: size, display: "block", transform: `scale(${1.04 + Math.sin(t * 0.4) * 0.01})` }} />
        {/* anamorphic flare breathing over the dial */}
        <div style={{ position: "absolute", left: fx - size * 0.5, top: fy - 6, width: size, height: 12, background: `linear-gradient(90deg, transparent, rgba(90,160,255,${0.55 * flare}), rgba(220,240,255,${0.9 * flare}), rgba(90,160,255,${0.55 * flare}), transparent)`, filter: "blur(3px)", mixBlendMode: "screen" }} />
        <div style={{ position: "absolute", left: fx - 60, top: fy - 60, width: 120, height: 120, borderRadius: "50%", background: `radial-gradient(circle, rgba(200,230,255,${0.7 * flare}), transparent 65%)`, mixBlendMode: "screen" }} />
        {/* slow light sweep across the glossy bakelite */}
        <div style={{ position: "absolute", top: 0, bottom: 0, width: size * 0.25, left: ((t * 0.35) % 1.6 - 0.3) * size, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.10), transparent)", transform: "skewX(-15deg)", mixBlendMode: "screen" }} />
      </div>
      {/* smoke continues out of the artwork, from the ashtray (right) and above the phone */}
      <Smoke t={t} x={size * 0.86} y={size * 0.72} w={size * 0.7} h={size * 1.2} amt={smoke} seed="ash" spread={60} />
      <Smoke t={t + 1.3} x={size * 0.5} y={size * 0.5} w={size * 0.9} h={size * 0.9} amt={smoke * 0.7} seed="top" n={24} spread={260} />
    </div>
  );
};

/* ═════════════ scenes ═════════════ */

// INTRO · Now Playing: the cover rises out of its own blurred colours, smoke drifts, the phone rings once before the drop
const Intro: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, 0.05, 0.9); const prog = t / 30.53;
  const ring = ringAmt(t, 1.6) * (t < 3.0 ? 1 : 0) * 0.8;
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (<>
    <CoverBackdrop t={t} dim={0.4} />
    <div style={{ position: "absolute", left: CX - 440, top: 300, transform: `translateY(${(1 - cl(k)) * 160}px) scale(${lerp(0.86, 1, cl(k))}) perspective(1600px) rotateX(${(1 - cl(k)) * 14}deg)`, opacity: cl(k * 1.5), transformOrigin: "50% 100%" }}>
      <Cover t={t} size={880} ring={ring} flare={0.5 + 0.3 * Math.sin(t * 2)} smoke={0.8} />
    </div>
    <div style={{ position: "absolute", left: 100, right: 100, top: 1270, fontFamily: SANS, color: "#fff", opacity: eo(pr(t, 0.5, 1.1)) }}>
      <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: "-0.02em" }}>Hotline Bling</div>
      <div style={{ fontSize: 34, fontWeight: 500, color: "rgba(255,255,255,0.6)", marginTop: 4 }}>Jetzt läuft</div>
      <div style={{ marginTop: 46, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.25)", overflow: "hidden" }}><div style={{ width: `${prog * 100}%`, height: "100%", background: "rgba(255,255,255,0.9)" }} /></div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontSize: 24, fontWeight: 600, color: "rgba(255,255,255,0.55)", fontVariantNumeric: "tabular-nums" }}><span>{mm(t)}</span><span>-{mm(30.53 - t)}</span></div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 150, marginTop: 40 }}>
        <svg width={80} height={60} viewBox="0 0 40 30"><path d="M20 4v22L6 15zM36 4v22L22 15z" fill="#fff" /></svg>
        <svg width={70} height={80} viewBox="0 0 28 32"><rect x={3} y={2} width={8} height={28} rx={2} fill="#fff" /><rect x={17} y={2} width={8} height={28} rx={2} fill="#fff" /></svg>
        <svg width={80} height={60} viewBox="0 0 40 30"><path d="M4 4v22l14-11zM20 4v22l14-11z" fill="#fff" /></svg>
      </div>
    </div>
  </>);
};
const CI: CK[] = [[0, 1.08, CX, 820], [2.6, 1.0, CX, 900], [3.4, 1.35, CX, 760]];

// 1 · Nordafrique, Maghreb, warmes Blut … haut dich tot → weather: heat climbs per word, extreme-heat alert slams on „tot“
const S0: React.FC<{ t: number }> = ({ t }) => {
  const tempK = eo(pr(t, WS(0, 0), WS(0, 7) + 0.2)); const temp = Math.round(lerp(31, 47, tempK));
  const hit = WS(0, 10); const [dx, dy] = hitShake(t, hit, 26); const alert = spring(t, hit - 0.05, 0.45); const flash = t >= hit ? Math.exp(-(t - hit) * 9) : 0;
  const rows: [string, string, number][] = [["Maghreb", "39°", WS(0, 1)], ["Niger", "44°", WS(0, 7)]];
  return (<>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix("#ff9f43", "#ff6b2c", tempK)} 0%, ${mix("#e8590c", "#c92a2a", tempK)} 55%, ${mix("#a61e4d", "#5c0b0b", tempK)} 100%)` }} />
    <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `translate(${dx}px,${dy}px)`, fontFamily: SANS, color: "#fff" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center" }}>
        <div style={{ fontSize: 44, fontWeight: 600 }}>Nordafrique</div>
        <div style={{ fontSize: 260, fontWeight: 200, letterSpacing: "-0.05em", lineHeight: 1, marginTop: 6, fontVariantNumeric: "tabular-nums" }}>{temp}°</div>
        <div style={{ fontSize: 36, fontWeight: 600, opacity: 0.85 }}>Sonnig · Hitze steigt</div>
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 760, padding: "34px 40px", borderRadius: 44, background: "rgba(90,15,0,0.28)", border: "1px solid rgba(255,255,255,0.22)" }}>
        <Lbl style={{ color: "rgba(255,255,255,0.7)" }}>Live · Wetterbericht</Lbl>
        <Words t={t} i={0} size={70} ink="#ffffff" up="#d9774f" style={{ marginTop: 16 }} acc={{ nordafrique: { italic: true }, blut: { italic: true }, tot: { color: "#ffffff" } }} />
      </div>
      {rows.map(([n, v, ts], i) => { const k = spring(t, ts - 0.1, 0.5); return (
        <div key={i} style={{ position: "absolute", left: 70, right: 70, top: 1300 + i * 140, height: 120, borderRadius: 34, background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.2)", display: "flex", alignItems: "center", padding: "0 40px", fontSize: 40, fontWeight: 700,
          opacity: cl(k * 2), transform: `translateX(${(1 - cl(k)) * 120}px)` }}>
          <svg width={52} height={52} viewBox="0 0 24 24" style={{ marginRight: 22 }}><circle cx={12} cy={12} r={5} fill="#ffd43b" />{Array.from({ length: 8 }, (_, j) => { const a = j * Math.PI / 4; return <line key={j} x1={12 + Math.cos(a) * 8} y1={12 + Math.sin(a) * 8} x2={12 + Math.cos(a) * 10.5} y2={12 + Math.sin(a) * 10.5} stroke="#ffd43b" strokeWidth={2} strokeLinecap="round" />; })}</svg>
          {n}<span style={{ marginLeft: "auto", fontSize: 52, fontWeight: 300 }}>{v}</span></div>); })}
      <div style={{ position: "absolute", left: 60, right: 60, top: 140, padding: "26px 32px", borderRadius: 36, background: "rgba(30,0,0,0.82)", display: "flex", gap: 22, alignItems: "center", transform: `translateY(${(1 - cl(alert)) * -260}px) scale(${lerp(1.08, 1, cl(alert))})`, opacity: cl(alert * 2) }}>
        <Ico bg={D.red} size={70}><path d="M12 3 2 21h20zM12 10v5M12 18v.5" stroke="#fff" strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Ico>
        <div><div style={{ fontSize: 34, fontWeight: 800 }}>Extreme Hitze</div><div style={{ fontSize: 26, opacity: 0.75 }}>Warnung · jetzt</div></div>
      </div>
    </div>
    <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.5 }} />
  </>);
};
const C0: CK[] = [[3.3, 1.25, CX, 900], [4.6, 1.15, CX, 1000], [5.7, 1.0, CX, 960], [6.9, 1.04, CX, 930]];

// 2 · Jag' durch dein'n Kopf ein Katana, Knarre aus Kandahar → dark note sliced in half by a blade of light, Kandahar appears beneath
const S1: React.FC<{ t: number }> = ({ t }) => {
  const cut = WS(1, 5); const sl = pr(t, cut - 0.12, cut + 0.08); const sep = eo(pr(t, cut + 0.05, cut + 0.7)); const fl = t >= cut ? Math.exp(-(t - cut) * 7) : 0;
  const pin = spring(t, WS(1, 8) - 0.1, 0.5); // pin drops on „Kandahar“ 
  const card = (clip: string, dx: number, dy: number, rot: number) => (
    <div style={{ position: "absolute", left: 70, top: 560, width: 940, height: 620, clipPath: clip, transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)` }}>
      <Box x={0} y={0} w={940} h={620} dark>
        <div style={{ position: "absolute", left: 50, top: 44, display: "flex", gap: 18, alignItems: "center" }}>
          <Ico bg="#ffd60a" size={62}><path d="M5 4h14v16H5zM8 9h8M8 13h8M8 17h5" stroke="#000" strokeWidth={2} fill="none" strokeLinecap="round" /></Ico>
          <div><div style={{ fontSize: 34, fontWeight: 800 }}>Notiz</div><div style={{ fontSize: 24, color: D.grey }}>Heute · 03:12</div></div>
        </div>
        <Words t={t} i={1} to={6} size={80} dark style={{ position: "absolute", left: 50, top: 190, width: 840 }} acc={{ katana: { italic: true }, kandahar: { italic: true, color: "#ffb340" }, knarre: { color: D.red } }} />
      </Box>
    </div>
  );
  return (<>
    {/* what lies beneath: dark terrain with Kandahar pin */}
    <div style={{ position: "absolute", left: 0, top: 380, width: W, height: 1000, opacity: sep }}>
      <svg width={W} height={1000} viewBox="0 0 1080 1000">
        {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M-50 ${120 + i * 62} ${Array.from({ length: 14 }, (_, j) => `L${j * 90} ${120 + i * 62 + Math.sin(j * 0.9 + i * 0.7) * 26 + Math.sin(j * 2.1 + i) * 9}`).join(" ")}`} fill="none" stroke="rgba(255,179,64,0.22)" strokeWidth={2} />)}
      </svg>
      <div style={{ position: "absolute", left: CX - 34, top: 420, transform: `translateY(${(1 - cl(pin)) * -140}px) scale(${pin})`, transformOrigin: "50% 100%", opacity: cl(pin * 3) }}>
        <svg width={68} height={100} viewBox="0 0 60 92"><path d="M30 2a26 26 0 0 0-26 26c0 19 26 42 26 42s26-23 26-42A26 26 0 0 0 30 2z" fill="#ffb340" /><circle cx={30} cy={28} r={10} fill="#1c1c1e" /></svg>
      </div>
      <div style={{ position: "absolute", left: 90, top: 570, width: 900, padding: "34px 40px", borderRadius: 40, background: "rgba(44,44,46,0.94)", fontFamily: SANS, color: "#fff", transform: `translateY(${(1 - sep) * 60}px)` }}>
        <Words t={t} i={1} from={6} size={76} dark acc={{ kandahar: { italic: true, color: "#ffb340" }, knarre: { color: D.red } }} />
        <div style={{ fontSize: 28, color: D.grey, marginTop: 14, opacity: cl(pin * 2) }}>Afghanistan · 5.214 km</div>
      </div>
    </div>
    {card("polygon(0 0, 100% 0, 100% 38%, 0 72%)", -sep * 260, -sep * 560, -sep * 9)}
    {card("polygon(0 72%, 100% 38%, 100% 100%, 0 100%)", sep * 260, sep * 560, sep * 8)}
    {/* the blade of light */}
    {sl > 0 && sl < 1 && <div style={{ position: "absolute", left: lerp(-400, 1100, sl) - 300, top: 560 + 620 * 0.55 - 3 + (lerp(-400, 1100, sl) - 540) * -0.36, width: 600, height: 6, background: "linear-gradient(90deg, transparent, #fff, transparent)", boxShadow: "0 0 30px 8px rgba(255,255,255,0.7)", transform: "rotate(-19.8deg)" }} />}
    <div style={{ position: "absolute", left: 70, top: 560 + 620 * 0.55 - 2, width: 940, height: 4, background: "#fff", transform: "rotate(-19.8deg)", boxShadow: "0 0 40px 10px rgba(255,255,255,0.8)", opacity: fl }} />
      </>);
};
const C1: CK[] = [[6.6, 1.3, CX, 820], [7.6, 1.18, CX, 860], [8.15, 1.0, CX, 900], [8.7, 1.1, CX, 1000], [10.2, 1.14, CX, 1000]];

// 3 · Tasche LV und die Hose Supreme (Ha), ja, ich hab' mich verliebt → shopping bag fills, paid with a heart burst
const S2: React.FC<{ t: number }> = ({ t }) => {
  const items: [string, string, string, number, React.ReactNode][] = [
    ["Tasche", "Monogramm-Canvas · Braun", "2.150 €", WS(2, 0), <div style={{ width: 150, height: 150, borderRadius: 26, background: "repeating-linear-gradient(45deg,#6b4a2b 0 14px,#7d5733 14px 28px)", position: "relative", overflow: "hidden" }}><div style={{ position: "absolute", left: 30, top: 50, width: 90, height: 70, borderRadius: 12, border: "4px solid #d9b77a" }} /><div style={{ position: "absolute", left: 52, top: 26, width: 46, height: 34, borderRadius: "23px 23px 0 0", border: "4px solid #d9b77a", borderBottom: "none" }} /></div>],
    ["Hose", "Streetwear · Rot", "348 €", WS(2, 4), <div style={{ width: 150, height: 150, borderRadius: 26, background: "#f2f2f7", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={100} height={120} viewBox="0 0 40 48"><path d="M8 2h24l3 44h-11l-4-28-4 28H5z" fill="#e03131" /><path d="M8 2h24v5H8z" fill="#b02525" /></svg></div>],
  ];
  const paid = spring(t, WS(2, 10) - 0.05, 0.5); const ha = eo(pr(t, WS(2, 6) - 0.05, WS(2, 6) + 0.2));
  const total = items.filter((it) => t > it[3]).length;
  return (<>
    <Box x={60} y={180} w={960} h={1560} r={56}>
      <div style={{ position: "absolute", left: 50, top: 50, right: 50 }}>
        <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: "-0.03em" }}>Einkaufstasche</div>
        <div style={{ marginTop: 26, padding: "30px 34px", borderRadius: 34, background: L.fill }}>
          <Lbl>Notiz zur Bestellung</Lbl>
          <Words t={t} i={2} size={70} mode="type" style={{ marginTop: 12 }} acc={{ lv: { color: "#7d5733" }, supreme: { color: L.red }, verliebt: { italic: true, color: L.pink } }} />
        </div>
        {items.map(([n, d, p, ts, img], i) => { const k = spring(t, ts - 0.1, 0.5); return (
          <div key={i} style={{ marginTop: 26, display: "flex", gap: 30, alignItems: "center", opacity: cl(k * 2), transform: `translateY(${(1 - cl(k)) * 80}px)`, paddingBottom: 26, borderBottom: `1px solid ${L.sep}` }}>
            {img}<div style={{ flex: 1 }}><div style={{ fontSize: 42, fontWeight: 800 }}>{n}</div><div style={{ fontSize: 28, color: L.grey, marginTop: 4 }}>{d}</div></div>
            <div style={{ fontSize: 38, fontWeight: 700 }}>{p}</div></div>); })}
        <div style={{ marginTop: 34, display: "flex", justifyContent: "space-between", fontSize: 40, fontWeight: 800 }}><span>Gesamt</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{total === 0 ? "0 €" : total === 1 ? "2.150 €" : "2.498 €"}</span></div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 50, height: 120, borderRadius: 60, background: paid > 0.5 ? L.pink : "#000", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 40, fontWeight: 700, transform: `scale(${1 - 0.05 * Math.sin(cl(paid) * Math.PI)})` }}>
        {paid > 0.5 ? <><svg width={46} height={46} viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#fff" /></svg>Bezahlt</> : "Kaufen"}
      </div>
    </Box>
    {/* (Ha) – a small laugh reaction bubble */}
    <div style={{ position: "absolute", right: 90, top: 140, padding: "14px 26px", borderRadius: 30, background: "#e9e9eb", fontFamily: SANS, fontSize: 34, fontWeight: 800, color: L.ink, opacity: ha * (1 - pr(t, WS(2, 7) + 0.4, WS(2, 7) + 0.7)), transform: `scale(${lerp(0.5, 1, ha)})` }}>Ha</div>
    {/* heart burst on „verliebt“ */}
    {paid > 0 && Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2 + random(`h${i}`); const d = eo(pr(t, WS(2, 10), WS(2, 10) + 1.1)) * (220 + random(`hd${i}`) * 260); const s = 30 + random(`hs${i}`) * 40;
      return <svg key={i} width={s} height={s} viewBox="0 0 24 24" style={{ position: "absolute", left: CX + Math.cos(a) * d - s / 2, top: 1640 + Math.sin(a) * d * 0.8 - s / 2 - d * 0.4, opacity: 1 - pr(t, WS(2, 10) + 0.6, WS(2, 10) + 1.2) }}><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill={L.pink} /></svg>; })}
  </>);
};
const C2: CK[] = [[10.0, 1.35, CX, 560], [11.0, 1.2, CX, 760], [12.2, 1.0, CX, 960], [13.7, 1.08, CX, 1150]];

// 4 · Mosquito und Kouba sind Jungs aus der Wüste und mein Bro sitzt in Haps … → group chat „Jungs aus der Wüste“: members join, the bro is unreachable
const Dunes: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ borderRadius: "50%", display: "block" }}>
    <rect width={100} height={100} fill="#ffb26b" /><circle cx={70} cy={30} r={12} fill="#fff1c1" />
    <path d="M0 62 Q30 40 60 60 T100 56 V100 H0z" fill="#e8893a" /><path d="M0 78 Q40 60 75 78 T100 74 V100 H0z" fill="#c96a24" />
  </svg>
);
const S3: React.FC<{ t: number }> = ({ t }) => {
  const g = eo(pr(t, WS(3, 7) - 0.1, WS(3, 7) + 0.3)); const fail = eo(pr(t, WS(3, 13) - 0.05, WS(3, 13) + 0.25));
  const sys = (txt: string, ts: number) => { const k = eo(pr(t, ts - 0.1, ts + 0.2)); return <div style={{ alignSelf: "center", fontSize: 26, color: L.grey, fontWeight: 600, margin: "10px 0", opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>{txt}</div>; };
  const av = (l: string, c: string, ts: number) => { const k = spring(t, ts - 0.1, 0.45); return <div style={{ width: 96, height: 96, borderRadius: 48, background: c, color: "#fff", fontWeight: 800, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", border: "4px solid #fff", marginLeft: -18, transform: `scale(${cl(k)})` }}>{l}</div>; };
  return (
    <Box x={60} y={140} w={960} h={1640} r={56}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, background: "#f9f9fb", borderBottom: `1px solid ${L.sep}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", paddingLeft: 18 }}>
          <div style={{ width: 130, height: 130, borderRadius: 65, overflow: "hidden", background: L.sep, border: "4px solid #fff", position: "relative" }}><div style={{ opacity: g }}><Dunes size={130} /></div></div>
          {av("M", "linear-gradient(160deg,#5e5ce6,#3634a3)", WS(3, 0))}{av("K", "linear-gradient(160deg,#ff9f0a,#c76a00)", WS(3, 2))}
        </div>
        <div style={{ fontSize: 38, fontWeight: 800, marginTop: 16, opacity: 0.25 + 0.75 * g }}>Jungs aus der Wüste ›</div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 360, bottom: 50, display: "flex", flexDirection: "column" }}>
        {sys("Mosquito ist beigetreten", WS(3, 0))}
        {sys("Kouba ist beigetreten", WS(3, 2))}
        <div style={{ marginTop: 18, padding: "30px 34px", borderRadius: 36, background: L.fill }}>
          <Words t={t} i={3} size={64} acc={{ mosquito: { italic: true }, kouba: { italic: true }, wüste: { italic: true, color: "#c96a24" }, haps: { color: L.red } }} />
        </div>
        <div style={{ alignSelf: "flex-end", marginTop: 34, padding: "20px 32px", borderRadius: 40, background: L.blue, color: "#fff", fontSize: 40, fontWeight: 600, opacity: eo(pr(t, WS(3, 10) - 0.1, WS(3, 10) + 0.15)) }}>Bro?</div>
        <div style={{ alignSelf: "flex-end", marginTop: 10, display: "flex", alignItems: "center", gap: 10, fontSize: 26, fontWeight: 700, color: L.red, opacity: fail }}>
          Nicht zugestellt <div style={{ width: 34, height: 34, borderRadius: 17, background: L.red, color: "#fff", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>!</div></div>
        <div style={{ marginTop: 26, padding: "22px 28px", borderRadius: 30, border: `2px solid ${L.sep}`, display: "flex", alignItems: "center", gap: 20, opacity: fail }}>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: "linear-gradient(160deg,#8e8e93,#48484a)", color: "#fff", fontWeight: 800, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center" }}>B</div>
          <div><div style={{ fontSize: 34, fontWeight: 800 }}>Bro</div><div style={{ fontSize: 26, color: L.grey }}>Nicht erreichbar · in Haft</div></div>
          <svg width={44} height={44} viewBox="0 0 24 24" style={{ marginLeft: "auto" }}><rect x={5} y={10} width={14} height={11} rx={2} fill={L.grey} /><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke={L.grey} strokeWidth={2.4} fill="none" /></svg>
        </div>
      </div>
    </Box>
  );
};
const C3: CK[] = [[13.5, 1.28, CX, 520], [14.7, 1.12, CX, 760], [15.7, 1.0, CX, 960], [17.1, 1.04, CX, 1000]];

// 5 · Zwei Junior-Suites im Adina Frankfurt, nur fürs Team 'ne Party im Penthouse → hotel pass, then the penthouse scene „Party“ lights up
const Skyline: React.FC<{ on: number; t: number }> = ({ on, t }) => (
  <svg width={960} height={360} viewBox="0 0 960 360" style={{ position: "absolute", left: 0, bottom: 0 }}>
    {[[40, 180], [120, 240], [190, 150], [260, 300], [330, 210], [400, 330], [470, 190], [540, 270], [610, 320], [690, 220], [760, 280], [830, 170], [900, 230]].map(([x, h], i) => <g key={i}>
      <rect x={x} y={360 - h} width={58} height={h} fill="#14142a" />
      {Array.from({ length: Math.floor(h / 26) }, (_, j) => <rect key={j} x={x + 10 + (j % 2) * 22} y={360 - h + 14 + j * 24} width={14} height={10} fill={random(`w${i}-${j}`) < 0.25 + on * 0.5 ? (on > 0.5 ? (random(`c${i}${j}`) < 0.5 ? "#bf5af2" : "#ff375f") : "#ffd27a") : "#26264a"} opacity={0.6 + 0.4 * Math.sin(t * 6 + i + j)} />)}
    </g>)}
  </svg>
);
const S4: React.FC<{ t: number }> = ({ t }) => {
  const party = eo(pr(t, WS(4, 9) - 0.1, WS(4, 9) + 0.3)); const pass = spring(t, LS(4) - 0.1, 0.6);
  const tiles: [string, string][] = [["Licht", "Lila · 100 %"], ["Musik", "Wohnzimmer"], ["Nebel", "Ein"], ["Bar", "Kühlung an"]];
  return (<>
    <div style={{ position: "absolute", left: 60, top: 150, width: 960, height: 760, borderRadius: 48, overflow: "hidden", background: "linear-gradient(160deg,#1f2a44,#0d1424)", color: "#fff", fontFamily: SANS, boxShadow: SHD, transform: `translateY(${(1 - cl(pass)) * 300}px)`, opacity: cl(pass * 2) }}>
      <div style={{ position: "absolute", left: 50, top: 44, right: 50, display: "flex", justifyContent: "space-between" }}>
        <div><Lbl dark style={{ color: "rgba(255,255,255,0.55)" }}>Hotel · Buchung</Lbl><div style={{ fontSize: 46, fontWeight: 800, marginTop: 6 }}>Adina Frankfurt</div></div>
        <div style={{ fontSize: 30, fontWeight: 700, color: "#ffd27a" }}>2 ×</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 190 }}>
        <Words t={t} i={4} size={66} dark style={{}} up="#3d4a6b" acc={{ "junior-suites": { italic: true, color: "#ffd27a" }, penthouse: { italic: true, color: "#ff6bd6" } }} />
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 44, display: "flex", gap: 40, fontSize: 26 }}>
        {[["Zimmer", "Junior-Suite"], ["Check-in", "Heute 15:00"], ["Gäste", "Team"]].map(([a, b], i) => <div key={i}><div style={{ color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>{a}</div><div style={{ fontWeight: 800, fontSize: 32 }}>{b}</div></div>)}
      </div>
    </div>
    <Box x={60} y={960} w={960} h={820} r={48} dark bg={mix("#1c1c1e", "#2a0f3a", party)}>
      <div style={{ position: "absolute", left: 50, top: 40 }}><div style={{ fontSize: 46, fontWeight: 800 }}>Penthouse</div><div style={{ fontSize: 26, color: D.grey }}>Zuhause · Szenen</div></div>
      <div style={{ position: "absolute", right: 50, top: 46, padding: "16px 30px", borderRadius: 30, background: party > 0.5 ? "linear-gradient(90deg,#bf5af2,#ff375f)" : D.card3, fontSize: 30, fontWeight: 800 }}>Party</div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 170, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {tiles.map(([a, b], i) => { const k = eo(pr(t, WS(4, 9) + i * 0.08, WS(4, 9) + 0.25 + i * 0.08)); return (
          <div key={i} style={{ height: 130, borderRadius: 30, padding: "22px 26px", background: k > 0.5 ? "#fff" : D.card2, color: k > 0.5 ? L.ink : "#fff", transform: `scale(${1 - 0.05 * Math.sin(k * Math.PI)})` }}>
            <div style={{ fontSize: 32, fontWeight: 800 }}>{a}</div><div style={{ fontSize: 24, color: k > 0.5 ? L.grey : D.grey, marginTop: 4 }}>{k > 0.5 ? b : "Aus"}</div></div>); })}
      </div>
      <Skyline on={party} t={t} />
      <AbsoluteFill style={{ background: `radial-gradient(60% 40% at 50% 100%, rgba(191,90,242,${0.45 * party * (0.7 + 0.3 * Math.sin(t * 8))}), transparent)` }} />
    </Box>
  </>);
};
const C4: CK[] = [[16.9, 1.2, CX, 560], [18.4, 1.08, CX, 600], [19.4, 1.0, CX, 1000], [20.5, 1.12, CX, 1230]];

// 6 · Schlaf' ein, schlaf' aus, wach' auf, Rotterdam, Studio-Session im nhow → night alarm rings into a sunrise, calendar event at the De-Rotterdam towers
const Towers: React.FC<{ k: number }> = ({ k }) => (
  <svg width={300} height={300} viewBox="0 0 300 300">
    {[[40, 120, 70, 170], [120, 60, 70, 230], [200, 100, 70, 190]].map(([x, y, w, h], i) => { const d = eo(cl(k * 1.6 - i * 0.25)); return <g key={i} opacity={d}>
      <rect x={x} y={y + (1 - d) * 60} width={w} height={h * 0.5} fill="#cfd6e2" stroke="#8792a8" strokeWidth={2} />
      <rect x={x + 10} y={y + h * 0.5 + (1 - d) * 60} width={w} height={h * 0.5} fill="#e5eaf2" stroke="#8792a8" strokeWidth={2} />
      {Array.from({ length: 8 }, (_, j) => <line key={j} x1={x} x2={x + w} y1={y + 12 + j * (h * 0.5 / 8) + (1 - d) * 60} y2={y + 12 + j * (h * 0.5 / 8) + (1 - d) * 60} stroke="#8792a8" strokeWidth={1} />)}
    </g>; })}
    <line x1={0} y1={290} x2={300} y2={290} stroke="#8792a8" strokeWidth={3} />
  </svg>
);
const S5: React.FC<{ t: number }> = ({ t }) => {
  const wake = WS(5, 4); const day = eio(pr(t, wake - 0.1, wake + 0.6)); const ring = t >= wake && t < wake + 0.7 ? Math.sin(t * 90) * 4 : 0;
  const ev = spring(t, WS(5, 6) - 0.1, 0.6); const hh = t < WS(5, 2) ? "23:58" : t < wake ? "04:12" : "07:00";
  return (<>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${mix("#05060f", "#ffd8a8", day)}, ${mix("#0b1030", "#fff4e6", day)})` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 200, textAlign: "center", fontFamily: SANS, color: mix("#ffffff", "#1c1c1e", day), transform: `rotate(${ring}deg)` }}>
      <Lbl style={{ color: day > 0.5 ? L.grey : D.grey }}>{day > 0.5 ? "Wecker" : "Schlafenszeit"}</Lbl>
      <div style={{ fontSize: 230, fontWeight: 200, letterSpacing: "-0.04em", lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>{hh}</div>
    </div>
    <div style={{ position: "absolute", left: 70, right: 70, top: 600, padding: "36px 40px", borderRadius: 44, background: day > 0.5 ? "rgba(255,255,255,0.75)" : "rgba(255,255,255,0.07)", border: `1px solid ${day > 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)"}` }}>
      <Words t={t} i={5} size={70} ink={mix("#ffffff", "#1c1c1e", day)} up={day > 0.5 ? "#c7c7cc" : "#3b3f5c"} acc={{ "rotterdam,": { italic: true }, rotterdam: { italic: true, color: day > 0.5 ? L.orange : "#ffffff" }, nhow: { italic: true, color: day > 0.5 ? L.blue : "#ffffff" } }} />
    </div>
    {t >= wake - 0.05 && t < WS(5, 6) + 0.3 && <div style={{ position: "absolute", left: 70, right: 70, top: 1100, height: 130, borderRadius: 65, background: L.orange, color: "#fff", fontFamily: SANS, fontSize: 44, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - pr(t, WS(5, 6), WS(5, 6) + 0.3) }}>Stopp</div>}
    <Box x={70} y={lerp(1950, 1080, cl(ev))} w={940} h={600} r={46}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 14, background: L.purple }} />
      <div style={{ position: "absolute", left: 50, top: 40 }}><Lbl>Kalender · Heute</Lbl><div style={{ fontSize: 50, fontWeight: 800, marginTop: 8 }}>Studio-Session</div><div style={{ fontSize: 30, color: L.grey, marginTop: 6 }}>14:00 – open end</div>
        <div style={{ marginTop: 30, fontSize: 30, fontWeight: 700 }}>nhow Rotterdam</div><div style={{ fontSize: 26, color: L.grey }}>De Rotterdam · Wilhelminakade</div></div>
      <div style={{ position: "absolute", right: 30, bottom: 30 }}><Towers k={pr(t, WS(5, 7), WS(5, 7) + 0.9)} /></div>
    </Box>
  </>);
};
const C5: CK[] = [[20.3, 1.15, CX, 700], [21.3, 1.08, CX, 760], [22.2, 1.0, CX, 960], [23.7, 1.06, CX, 1100]];

// 7 · Bro-Bro, was für Montpellier? Miskin will ein Prada-Ting → the question arrives as a banner, then an „Ask to Buy“ request gets declined
const S6: React.FC<{ t: number }> = ({ t }) => {
  const ban = spring(t, LS(6) - 0.15, 0.5); const req = spring(t, WS(6, 4) - 0.15, 0.55); const no = eo(pr(t, WS(6, 7) + 0.15, WS(6, 7) + 0.4));
  return (<>
    <div style={{ position: "absolute", left: 50, right: 50, top: 170, padding: "30px 34px", borderRadius: 44, background: "rgba(255,255,255,0.95)", boxShadow: SH, fontFamily: SANS, transform: `translateY(${(1 - cl(ban)) * -400}px)` }}>
      <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
        <Ico bg="linear-gradient(180deg,#5ef08a,#28c34f)" size={70}><path d="M12 4C7 4 3 7.3 3 11.3c0 2.3 1.3 4.3 3.4 5.6L5.6 20l3.7-2a10.8 10.8 0 0 0 2.7.3c5 0 9-3.3 9-7.3S17 4 12 4z" fill="#fff" /></Ico>
        <div style={{ flex: 1 }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: L.grey, fontWeight: 600 }}><span>NACHRICHTEN</span><span>jetzt</span></div><div style={{ fontSize: 34, fontWeight: 800 }}>Bro-Bro</div></div>
      </div>
      <Words t={t} i={6} to={4} size={66} style={{ marginTop: 18 }} acc={{ "montpellier?": { italic: true }, montpellier: { italic: true } }} />
    </div>
    <Box x={70} y={lerp(1950, 720, cl(req))} w={940} h={1000} r={50}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center" }}><Lbl>Kaufanfrage</Lbl></div>
      <div style={{ position: "absolute", left: CX - 70 - 150, top: 120, width: 300, height: 300, borderRadius: 40, background: "linear-gradient(160deg,#2c2c2e,#0a0a0a)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={200} height={200} viewBox="0 0 60 60"><path d="M12 22h36l-3 30H15z" fill="#111" stroke="#3a3a3c" strokeWidth={1.4} /><path d="M22 22v-6a8 8 0 0 1 16 0v6" stroke="#8e8e93" strokeWidth={2.2} fill="none" /><path d="M20 30h20" stroke="#2c2c2e" strokeWidth={2} /></svg>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 460, textAlign: "center" }}>
        <Words t={t} i={6} from={4} size={70} style={{ justifyContent: "center" }} acc={{ miskin: { italic: true }, "prada-ting": { italic: true } }} />
        <div style={{ fontSize: 28, color: L.grey, marginTop: 14 }}>Nylon-Tasche · Schwarz · 1.900 €</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 50, display: "flex", gap: 20 }}>
        <div style={{ flex: 1, height: 110, borderRadius: 55, background: no > 0.5 ? L.red : L.fill, color: no > 0.5 ? "#fff" : L.red, fontSize: 36, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.06 * Math.sin(no * Math.PI)})` }}>{no > 0.5 ? "Abgelehnt" : "Ablehnen"}</div>
        <div style={{ flex: 1, height: 110, borderRadius: 55, background: L.fill, color: L.blue, fontSize: 36, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", opacity: 1 - no * 0.6 }}>Erlauben</div>
      </div>
    </Box>
  </>);
};
const C6: CK[] = [[23.7, 1.25, CX, 420], [24.9, 1.15, CX, 520], [25.6, 1.0, CX, 960], [27.8, 1.05, CX, 1050]];

// 8 · VS-Bataillon, mein Team und mein Handy qualmt wie bei Hotline Bling → team tiles, then the cover becomes the incoming call: rings, smokes, blings
const S7: React.FC<{ t: number }> = ({ t }) => {
  const call = WS(7, 5) - 0.15; const ck = eio(pr(t, call, call + 0.6)); const q = eo(pr(t, WS(7, 6) - 0.1, WS(7, 6) + 0.8));
  const ring = ringAmt(t, call + 0.2) * (0.6 + 0.4 * q); const bling = WS(7, 10); const bl = t >= bling ? Math.exp(-(t - bling) * 4) : 0;
  const team = ["V", "S", "A", "M", "K", "B"]; const pulse = 1 + 0.06 * Math.sin(t * 9);
  return (<>
    {/* team grid (fades as the call takes over) */}
    <div style={{ opacity: 1 - ck, transform: `scale(${lerp(1, 0.9, ck)})`, position: "absolute", inset: 0 }}>
      <AbsoluteFill style={{ background: "#0b0b0d" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 220, fontFamily: SANS, color: "#fff" }}>
        <Lbl dark>Gruppe · 6 Mitglieder</Lbl>
        <Words t={t} i={7} to={4} size={84} dark style={{ marginTop: 14 }} acc={{ "vs-bataillon,": { italic: true }, team: { color: D.red } }} />
      </div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 640, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 22 }}>
        {team.map((l, i) => { const k = spring(t, LS(7) + i * 0.07, 0.45); const lit = eo(pr(t, WS(7, 2) - 0.1 + i * 0.03, WS(7, 2) + 0.2 + i * 0.03)); return (
          <div key={i} style={{ height: 300, borderRadius: 36, background: D.card, border: `3px solid ${lit > 0.5 ? D.red : "transparent"}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${cl(k)})` }}>
            <div style={{ width: 130, height: 130, borderRadius: 65, background: `linear-gradient(160deg, ${["#ff453a", "#ff9f0a", "#30d158", "#0a84ff", "#bf5af2", "#ff375f"][i]}, #1c1c1e)`, color: "#fff", fontFamily: SANS, fontSize: 56, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{l}</div>
          </div>); })}
      </div>
    </div>
    {/* incoming call built from the cover */}
    {ck > 0 && <div style={{ position: "absolute", inset: 0, opacity: ck }}>
      <CoverBackdrop t={t} dim={0.5 - 0.15 * ring} />
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 55%, rgba(220,20,10,${0.25 * ring + 0.15}), transparent)` }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 150, fontFamily: SANS, color: "#fff" }}>
        <Words t={t} i={7} from={4} size={80} dark up="rgba(255,255,255,0.35)" style={{}} acc={{ qualmt: { italic: true }, hotline: { italic: true, color: "#ff6b5e" }, bling: { italic: true, color: "#ff6b5e" } }} />
      </div>
      <div style={{ position: "absolute", left: CX - 400, top: 560, transform: `scale(${lerp(0.82, 1, ck)})`, transformOrigin: "50% 50%" }}>
        <Cover t={t} size={800} ring={ring} flare={0.5 + 0.5 * bl + 0.2 * ring} smoke={0.5 + q * 1.1} r={60} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1400, textAlign: "center", fontFamily: SANS, color: "#fff" }}>
        <div style={{ fontSize: 64, fontWeight: 800, letterSpacing: "-0.02em" }}>Hotline Bling</div>
        <div style={{ fontSize: 32, color: "rgba(255,255,255,0.65)", marginTop: 6 }}>{ring > 0.5 ? "klingelt …" : "Mobil"}</div>
      </div>
      <div style={{ position: "absolute", left: 150, right: 150, top: 1600, display: "flex", justifyContent: "space-between" }}>
        {[["#ff3b30", "M4 13c5-5 11-5 16 0l-2.5 2.5-3-1.5v-2.5a9 9 0 0 0-5 0V14l-3 1.5z", "Ablehnen"], ["#34c759", "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z", "Annehmen"]].map(([c, d, l], i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, fontFamily: SANS, color: "#fff", fontSize: 28, fontWeight: 600 }}>
            <div style={{ width: 150, height: 150, borderRadius: 75, background: c, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${i === 1 ? pulse : 1})`, boxShadow: i === 1 ? `0 0 ${40 * ring}px rgba(52,199,89,0.8)` : undefined }}>
              <svg width={70} height={70} viewBox="0 0 24 24"><path d={d} fill="#fff" /></svg></div>{l}</div>))}
      </div>
      {/* bling: star glints on the dial */}
      {bl > 0.01 && [[0, 0, 1], [120, -80, 0.6], [-90, 60, 0.5]].map(([ox, oy, s], i) => { const sz = 220 * s * (0.6 + bl); return (
        <svg key={i} width={sz} height={sz} viewBox="-50 -50 100 100" style={{ position: "absolute", left: CX - 400 + 800 * 0.53 + ox - sz / 2, top: 560 + 800 * 0.61 + oy - sz / 2, opacity: bl, mixBlendMode: "screen", transform: `rotate(${t * 60}deg)` }}>
          <path d="M0 -50 L6 -6 L50 0 L6 6 L0 50 L-6 6 L-50 0 L-6 -6Z" fill="#fff" /><circle r={10} fill="#fff" /></svg>); })}
    </div>}
  </>);
};
const C7: CK[] = [[27.6, 1.15, CX, 700], [28.8, 1.0, CX, 960], [30.2, 1.05, CX, 980], [31.0, 1.1, CX, 1000]];

/* ───────── master ───────── */
type Sc = { C: React.FC<{ t: number }>; cam: CK[]; dark: boolean; bg: string; a: number };
const SC: Sc[] = [
  { C: Intro, cam: CI, dark: true, bg: "#0a0606", a: 0 },
  { C: S0, cam: C0, dark: true, bg: "#c2410c", a: LS(0) - 0.15 },
  { C: S1, cam: C1, dark: true, bg: "#050505", a: LS(1) - 0.12 },
  { C: S2, cam: C2, dark: false, bg: "#f6eef0", a: LS(2) - 0.12 },
  { C: S3, cam: C3, dark: false, bg: "#f2ece4", a: LS(3) - 0.12 },
  { C: S4, cam: C4, dark: true, bg: "#0b0c18", a: LS(4) - 0.12 },
  { C: S5, cam: C5, dark: true, bg: "#05060f", a: LS(5) - 0.12 },
  { C: S6, cam: C6, dark: false, bg: "#eef1f6", a: LS(6) - 0.15 },
  { C: S7, cam: C7, dark: true, bg: "#0b0b0d", a: LS(7) - 0.12 },
];
const N = SC.length; const END = 30.9;
const cut = (i: number) => (i >= N ? END : SC[i].a);

export const Mos: React.FC = () => {
  const t = useT();
  let rgb = hex(SC[0].bg), darkW = 1;
  const to = (c: string, k: number) => { const B = hex(c); rgb = rgb.map((v, j) => v + (B[j] - v) * k); };
  for (let i = 1; i < N; i++) { const k = eio(pr(t, cut(i) - 0.2, cut(i) + 0.2)); to(SC[i].bg, k); darkW = lerp(darkW, SC[i].dark ? 1 : 0, k); }
  const endK = eo(pr(t, END, END + 0.5)); to("#000000", endK); darkW = lerp(darkW, 1, endK);
  const bg = `rgb(${rgb.map(Math.round).join(",")})`;
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <Audio src={staticFile("mos.mp3")} />
      {SC.map((s, i) => {
        const a = cut(i) - 0.2, b = cut(i + 1) + 0.2; if (t < a || t >= b) return null;
        const inK = i === 0 ? 1 : eo(pr(t, a, a + 0.4)); const out = i === N - 1 ? eo(pr(t, END - 0.2, END + 0.3)) : eio(pr(t, b - 0.4, b));
        const sc = lerp(0.95, 1, inK) * lerp(1, 1.08, out);
        return (
          <AbsoluteFill key={i} style={{ opacity: inK * (1 - out), filter: (1 - inK) + out > 0.01 ? `blur(${((1 - inK) + out) * 18}px)` : undefined, transform: `scale(${sc})` }}>
            <Cam t={t} k={s.cam}><s.C t={t} /></Cam>
          </AbsoluteFill>
        );
      })}
      {endK > 0 && <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: endK }}>
        <div style={{ position: "relative", width: 420, height: 420, transform: `scale(${lerp(0.9, 1, endK)})` }}>
          <Cover t={t} size={420} flare={0.6} smoke={0.7} r={30} />
        </div>
        <div style={{ marginTop: 80, fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: "-0.05em", color: "#fff", filter: `blur(${(1 - endK) * 10}px)` }}>
          mg<span style={{ background: "linear-gradient(90deg,#ff3b30,#ff6b5e 50%,#ffb3a8)", WebkitBackgroundClip: "text", color: "transparent" }}>.production</span></div>
      </AbsoluteFill>}
      <AbsoluteFill style={{ opacity: lerp(0.35, 1, darkW) }}><Grain /></AbsoluteFill>
      <div style={{ position: "absolute", left: 48, bottom: 64, fontFamily: SANS, fontSize: 34, fontWeight: 600, letterSpacing: "0.01em", color: darkW > 0.5 ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.4)" }}>@mg.production</div>
    </AbsoluteFill>
  );
};
