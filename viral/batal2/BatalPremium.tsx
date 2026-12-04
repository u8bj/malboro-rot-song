// BATAL – premium vertical ad (1080×1920 @ 60 fps, 42 s). Apple-keynote language, BATAL identity: black, deep red, white.
// Everything is timed from timeline.json + the ElevenLabs line timestamps, the master audio (score + SFX + VO) is mixed by
// scripts/batal2_mix.py on the same clock. Product images = the shop's own banners (cropped), texts = the shop's own facts.
import "@fontsource/jetbrains-mono/600.css";
import React from "react";
import { AbsoluteFill, Audio, Img, random, staticFile } from "remotion";
import TL from "./timeline.json";
import linesJson from "./vo_lines.json";
import { SANS, cl, pr, eo, lerp, spring, useT } from "../shared/StoryKit";

type Wd = { w: string; s: number; e: number };
const LINES = Object.fromEntries((linesJson as { id: string; words: Wd[] }[]).map((l) => [l.id, l.words]));
const VO = TL.vo as Record<string, number>; const S = TL.scenes;
const wt = (id: string, i: number) => VO[id] + LINES[id][i].s; // absolute time of word i of line id
export const BATAL_PREMIUM_S = TL.end;
const W = 1080, H = 1920, CX = 540;
const MONO = '"JetBrains Mono", monospace';
const R = { red: "#e3192f", red2: "#ff3346", deep: "#4a050c", grey: "#8b8b90", white: "#ffffff" };
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hit = (t: number, t0: number, d = 0.35) => (t >= t0 ? Math.exp(-(t - t0) * (3 / d)) : 0);

/* ───────── type ───────── */
// line of words, each word rises from behind a mask exactly when it is spoken (or at `at` for silent text)
const Say: React.FC<{ t: number; id?: string; text?: string; at?: number; size: number; color?: string; weight?: number; accent?: Record<number, string>; align?: "left" | "center"; track?: string; style?: React.CSSProperties; lead?: number; gap?: number }> =
  ({ t, id, text, at = 0, size, color = R.white, weight = 800, accent = {}, align = "center", track = "-0.04em", style, lead = 0.08, gap = 0.06 }) => {
  const words = id ? LINES[id].map((w, i) => ({ w: w.w, s: wt(id, i) })) : (text ?? "").split(" ").map((w, i) => ({ w, s: at + i * gap }));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: align === "center" ? "center" : "flex-start", columnGap: size * 0.26, fontFamily: SANS, fontWeight: weight, fontSize: size, letterSpacing: track, lineHeight: 1.06, ...style }}>
      {words.map((w, i) => { const k = eio(pr(t, w.s - lead, w.s - lead + 0.42));
        return <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.08, marginBottom: -size * 0.08 }}>
          <span style={{ display: "inline-block", color: accent[i] ?? color, transform: `translateY(${(1 - k) * 110}%)`, filter: k < 1 ? `blur(${(1 - k) * 6}px)` : undefined }}>{w.w}</span></span>; })}
    </div>
  );
};
const Chip: React.FC<{ t: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, at, children, style }) => { const k = spring(t, at, 0.5);
  return <div style={{ display: "inline-block", padding: "10px 24px", borderRadius: 10, background: R.red, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.04em", transform: `scale(${lerp(0.6, 1, cl(k))})`, opacity: cl(k * 2), boxShadow: "0 10px 40px rgba(227,25,47,0.45)", ...style }}>{children}</div>; };
const Mono: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <div style={{ fontFamily: MONO, fontWeight: 600, fontSize: 24, letterSpacing: "0.22em", color: R.grey, textTransform: "uppercase", ...style }}>{children}</div>;

/* ───────── light & atmosphere ───────── */
const Dust: React.FC<{ t: number; n?: number; color?: string; op?: number; seed?: string }> = ({ t, n = 70, color = "255,60,80", op = 0.6, seed = "d" }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => { const r1 = random(`${seed}${i}a`), r2 = random(`${seed}${i}b`), r3 = random(`${seed}${i}c`);
      const y = (((r1 * H - t * (14 + r2 * 40)) % H) + H) % H; const x = r3 * W + Math.sin(t * 0.6 + i) * 20; const s = 1 + r2 * 2.6;
      return <circle key={i} cx={x} cy={y} r={s} fill={`rgba(${color},${op * (0.25 + 0.75 * r1) * (0.6 + 0.4 * Math.sin(t * 2 + i))})`} />; })}
  </svg>
);
const Glow: React.FC<{ x: number; y: number; r: number; color?: string; op?: number }> = ({ x, y, r, color = "227,25,47", op = 0.5 }) =>
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${color},${op}), transparent)`, pointerEvents: "none" }} />;
// keynote floor: a red horizon line + reflection fade
const Floor: React.FC<{ y: number; k?: number }> = ({ y, k = 1 }) => (<>
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 2, background: `linear-gradient(90deg, transparent, rgba(255,51,70,${0.7 * k}), transparent)`, boxShadow: `0 0 30px rgba(255,51,70,${0.6 * k})` }} />
  <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 500, background: `linear-gradient(180deg, rgba(74,5,12,${0.55 * k}), transparent)` }} />
</>);

/* ───────── logo (shop identity: red rounded tile, white B) ───────── */
const Logo: React.FC<{ t: number; size: number; sweep?: number }> = ({ t, size, sweep = 0 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, position: "relative", overflow: "hidden", background: "linear-gradient(155deg, #ff4152 0%, #e3192f 45%, #a10d1c 100%)",
    boxShadow: `0 ${size * 0.12}px ${size * 0.45}px rgba(227,25,47,0.55), inset 0 ${size * 0.02}px 0 rgba(255,255,255,0.35), inset 0 -${size * 0.03}px 0 rgba(0,0,0,0.25)` }}>
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: size * 0.66, color: "#fff", letterSpacing: "-0.02em", textShadow: `0 ${size * 0.02}px ${size * 0.05}px rgba(0,0,0,0.25)` }}>B</div>
    <div style={{ position: "absolute", top: -size, bottom: -size, width: size * 0.35, left: lerp(-size * 0.6, size * 1.3, sweep), background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "rotate(20deg)" }} />
  </div>
);

/* ───────── product stage: masked banner image on a light plinth with reflection, 3D float, light sweep ───────── */
const Product: React.FC<{ t: number; src: string; w: number; h: number; x: number; y: number; t0: number; dir: number; halo?: string; tilt?: number }> = ({ t, src, w, h, x, y, t0, dir, halo = "227,25,47", tilt = 10 }) => {
  const k = spring(t, t0 + 0.05, 0.9); const fl = Math.sin((t - t0) * 1.3) * 10; const ry = Math.sin((t - t0) * 0.7) * tilt + (1 - cl(k)) * 40 * dir;
  const mask = "radial-gradient(ellipse 50% 50% at 50% 50%, #000 62%, transparent 100%)";
  const sweep = ((t - t0) * 0.45) % 1.6 - 0.3;
  return (
    <div style={{ position: "absolute", left: x - w / 2, top: y - h / 2, width: w, height: h, perspective: 1800, transform: `translateX(${(1 - cl(k)) * 500 * dir}px) scale(${lerp(0.82, 1, cl(k))})`, opacity: cl(k * 2) }}>
      <Glow x={w / 2} y={h * 0.48} r={w * 0.75} color={halo} op={0.55} />
      <div style={{ position: "absolute", left: w * 0.1, right: w * 0.1, top: h * 0.97, height: 60, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(255,51,70,0.55), transparent)", filter: "blur(6px)" }} />
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `translateY(${fl}px) rotateY(${ry}deg)` }}>
        <Img src={staticFile(src)} style={{ position: "absolute", inset: 0, width: w, height: h, objectFit: "contain", maskImage: mask, WebkitMaskImage: mask, filter: "contrast(1.06) saturate(1.08)" }} />
        <div style={{ position: "absolute", inset: 0, maskImage: mask, WebkitMaskImage: mask, background: `linear-gradient(105deg, transparent ${sweep * 100 - 12}%, rgba(255,255,255,0.22) ${sweep * 100}%, transparent ${sweep * 100 + 12}%)`, mixBlendMode: "screen" }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: h * 0.98 + fl * 0.5, width: w, height: h * 0.4, overflow: "hidden", opacity: 0.22 }}>
        <Img src={staticFile(src)} style={{ width: w, height: h, objectFit: "contain", transform: "scaleY(-1)", transformOrigin: "50% 0", maskImage: "linear-gradient(0deg, transparent 55%, #000 100%)", WebkitMaskImage: "linear-gradient(0deg, transparent 55%, #000 100%)", filter: "blur(2px)" }} />
      </div>
    </div>
  );
};
// product title block: category chip, two-tone name, spoken sub-line
const Title: React.FC<{ t: number; chip: string; chipAt: number; a: string; b: string; nameAt: number; sub?: string; y: number }> = ({ t, chip, chipAt, a, b, nameAt, sub, y }) => (
  <div style={{ position: "absolute", left: 70, right: 70, top: y, textAlign: "center" }}>
    <Chip t={t} at={chipAt}>{chip}</Chip>
    <div style={{ marginTop: 26 }}><Say t={t} text={b ? `${a} ${b}` : a} at={nameAt} gap={0.12} size={128} weight={900} accent={{ [a.split(" ").length]: R.red2 }} style={{ textTransform: "uppercase" }} /></div>
    {sub && <div style={{ marginTop: 22 }}><Say t={t} id={sub} size={46} weight={600} color="rgba(255,255,255,0.82)" track="-0.01em" /></div>}
  </div>
);

/* ═════════════ scenes ═════════════ */
// 1 · Intro: black → a red light line opens → vertical sweep → logo hit (shock ring, particles) → BATAL
const Intro: React.FC<{ t: number }> = ({ t }) => {
  const line = eio(pr(t, 0.3, 1.6)); const vert = eio(pr(t, 1.4, 2.25)); const L0 = TL.logo; const lk = spring(t, L0 - 0.05, 0.6);
  const ring = pr(t, L0, L0 + 0.9); const word = wt("l1", 2);
  return (<>
    <div style={{ position: "absolute", left: CX - 540 * line, top: 960, width: 1080 * line, height: 3, background: `linear-gradient(90deg, transparent, ${R.red2}, #fff, ${R.red2}, transparent)`, boxShadow: `0 0 40px 8px rgba(255,51,70,0.6)`, opacity: 1 - pr(t, L0 - 0.1, L0 + 0.2) }} />
    <div style={{ position: "absolute", left: CX - 2, top: 960 - 960 * vert, width: 4, height: 1920 * vert, background: `linear-gradient(180deg, transparent, ${R.red2}, transparent)`, boxShadow: "0 0 40px 10px rgba(255,51,70,0.5)", opacity: (1 - pr(t, L0 - 0.1, L0 + 0.2)) * vert }} />
    <Glow x={CX} y={900} r={700 * cl(lk)} op={0.45} />
    {ring > 0 && ring < 1 && <div style={{ position: "absolute", left: CX - 900 * ring, top: 820 - 900 * ring, width: 1800 * ring, height: 1800 * ring, borderRadius: "50%", border: `${6 * (1 - ring)}px solid rgba(255,80,95,${1 - ring})` }} />}
    {Array.from({ length: 36 }, (_, i) => { const k2 = pr(t, L0, L0 + 1.4); if (k2 <= 0 || k2 >= 1) return null; const a = random(`ip${i}`) * Math.PI * 2; const d = eo(k2) * (200 + random(`id${i}`) * 520);
      return <div key={i} style={{ position: "absolute", left: CX + Math.cos(a) * d, top: 820 + Math.sin(a) * d, width: 4, height: 4, borderRadius: 2, background: R.red2, boxShadow: `0 0 8px ${R.red2}`, opacity: 1 - k2 }} />; })}
    <div style={{ position: "absolute", left: CX - 150, top: 670, transform: `scale(${lerp(0.4, 1, cl(lk))}) rotateX(${(1 - cl(lk)) * 50}deg)`, opacity: cl(lk * 3) }}><Logo t={t} size={300} sweep={pr(t, L0 + 0.1, L0 + 0.9)} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", gap: 18 }}>
      {"BATAL".split("").map((c, i) => { const k = eio(pr(t, word - 0.05 + i * 0.05, word + 0.35 + i * 0.05)); return <span key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, color: "#fff", letterSpacing: "0.04em", opacity: k, transform: `translateY(${(1 - k) * 40}px)`, filter: `blur(${(1 - k) * 12}px)` }}>{c}</span>; })}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1250, textAlign: "center", opacity: eo(pr(t, word + 0.4, word + 0.9)) }}><Mono style={{ color: R.red2, letterSpacing: "0.6em" }}>SHOP</Mono></div>
  </>);
};
// 2 · Brand: the line „The Fortnite account shop.“ under a slow rotating red halo
const Brand: React.FC<{ t: number }> = ({ t }) => (<>
  <div style={{ position: "absolute", left: CX - 520, top: 440, width: 1040, height: 1040, borderRadius: "50%", border: "2px solid rgba(255,51,70,0.35)", transform: `rotate(${t * 18}deg)`, borderTopColor: R.red2, boxShadow: "inset 0 0 120px rgba(227,25,47,0.15)" }} />
  <div style={{ position: "absolute", left: CX - 400, top: 560, width: 800, height: 800, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.12)", transform: `rotate(${-t * 30}deg)`, borderRightColor: "rgba(255,255,255,0.6)" }} />
  <Glow x={CX} y={960} r={600} op={0.35} />
  <div style={{ position: "absolute", left: 60, right: 60, top: 760 }}>
    <Mono style={{ textAlign: "center", opacity: eo(pr(t, S.brand + 0.1, S.brand + 0.5)), marginBottom: 30 }}>Introducing</Mono>
    <Say t={t} id="n2" size={118} weight={900} accent={{ 1: R.red2 }} />
  </div>
  <div style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", opacity: eo(pr(t, wt("n2", 3), wt("n2", 3) + 0.5)) }}><Mono>4 Products · 1 Shop</Mono></div>
</>);
// 3 · Galaxy skin – starfield in violet and red
const Stars: React.FC<{ t: number; seed: string; color: string; n?: number }> = ({ t, seed, color, n = 90 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => { const r1 = random(`${seed}${i}`), r2 = random(`${seed}${i}y`), r3 = random(`${seed}${i}s`); const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (1 + r3 * 3) + i));
      return <circle key={i} cx={r1 * W + Math.sin(t * 0.2 + i) * 6} cy={r2 * H} r={0.8 + r3 * 2.4} fill={color} opacity={tw * (0.3 + r3 * 0.7)} />; })}
  </svg>
);
const Galaxy: React.FC<{ t: number }> = ({ t }) => (<>
  <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 50% 58%, rgba(110,40,190,0.35), transparent 70%)" }} />
  <Stars t={t} seed="gs" color="#d9c8ff" />
  <Floor y={1560} />
  <Product t={t} src="batal2/new/galaxy.png" w={560} h={1100} x={CX} y={1010} t0={S.galaxy} dir={-1} halo="150,60,230" />
  <Title t={t} chip="OUTFIT" chipAt={S.galaxy + 0.25} a="GALAXY" b="SKIN" nameAt={wt("g1", 1) - 0.05} sub="g2" y={250} />
</>);
// 4 · Travis Scott – the Astronomical event: a planet horizon and orbit rings
const Travis: React.FC<{ t: number }> = ({ t }) => (<>
  <div style={{ position: "absolute", left: CX - 1100, top: 1250, width: 2200, height: 2200, borderRadius: "50%", background: "radial-gradient(circle at 50% 0%, rgba(255,80,95,0.55), rgba(74,5,12,0.9) 18%, #050102 45%)", boxShadow: "0 -20px 120px rgba(255,51,70,0.45)" }} />
  {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: CX - 520 - i * 90, top: 820 - i * 40, width: 1040 + i * 180, height: 300 + i * 60, borderRadius: "50%", border: `2px solid rgba(255,${90 + i * 40},${100 + i * 40},${0.45 - i * 0.12})`, transform: `rotate(${-12 + Math.sin(t * 0.5 + i) * 3}deg)` }} />)}
  <Stars t={t} seed="ts" color="#ffd6db" n={60} />
  <Product t={t} src="batal2/new/travis.png" w={500} h={1180} x={CX} y={1050} t0={S.travis} dir={1} />
  <Title t={t} chip="OUTFIT" chipAt={S.travis + 0.25} a="TRAVIS" b="SCOTT" nameAt={wt("t1", 0) - 0.05} sub="t2" y={250} />
  <div style={{ position: "absolute", left: 0, right: 0, top: 1720, textAlign: "center", opacity: eo(pr(t, wt("t2", 3), wt("t2", 3) + 0.4)) }}><Mono style={{ color: R.red2 }}>Icon Series</Mono></div>
</>);
// 5 · V-Bucks – coins on the plinth, falling coins, counter 5,000 → 13,500
const Coin: React.FC<{ s: number; rot: number }> = ({ s, rot }) => (
  <div style={{ width: s, height: s, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, #f4f8fb, #a9b6c2 55%, #5e6b78)", border: `${s * 0.08}px solid #c9d4de`, boxShadow: "0 0 12px rgba(150,220,255,0.6)", transform: `rotateY(${rot}deg)` }} />
);
const VBucks: React.FC<{ t: number }> = ({ t }) => {
  const c0 = wt("v2", 1), c1 = wt("v2", 9) + 0.3; const n = Math.round(lerp(5000, 13500, eio(pr(t, c0 + 0.3, c1)))); const show = eo(pr(t, c0 - 0.1, c0 + 0.3));
  return (<>
    {Array.from({ length: 26 }, (_, i) => { const ph = ((t - S.vbucks) * (0.35 + random(`cf${i}`) * 0.3) + random(`cg${i}`)) % 1; if (t < S.vbucks + 0.2) return null;
      return <div key={i} style={{ position: "absolute", left: random(`cx${i}`) * W, top: ph * (H + 200) - 100, opacity: 0.35 + 0.4 * random(`co${i}`), filter: random(`cb${i}`) < 0.5 ? "blur(3px)" : undefined }}><Coin s={20 + random(`cs${i}`) * 40} rot={t * 300 + i * 40} /></div>; })}
    <Floor y={1400} />
    <Product t={t} src="batal2/new/vbucks.png" w={900} h={680} x={CX} y={1060} t0={S.vbucks} dir={-1} halo="120,200,255" tilt={14} />
    <Title t={t} chip="CURRENCY" chipAt={S.vbucks + 0.25} a="V-BUCKS" b="" nameAt={wt("v1", 0) - 0.05} y={250} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1480, textAlign: "center", opacity: show, transform: `translateY(${(1 - show) * 30}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: "-0.05em", color: "#fff", fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("en-US")}</div>
      <Mono style={{ marginTop: 6 }}>V-Bucks · 5K – 13,5K</Mono>
    </div>
  </>);
};
// 6 · OG Mystery Box – a glossy box turns, the lid opens on „Mystery“, light pours out and the example skins rise
const Mystery: React.FC<{ t: number }> = ({ t }) => {
  const open = eio(pr(t, wt("m1", 2) - 0.05, wt("m1", 2) + 0.6)); const rise = eio(pr(t, wt("m1", 2) + 0.2, wt("m1", 2) + 1.2)); const spin = (t - S.mystery) * 40 * (1 - open) + 25;
  const bx = 380; const face = (tr: string, c: string, children?: React.ReactNode) => <div style={{ position: "absolute", width: bx, height: bx, background: c, border: `3px solid ${R.red2}`, boxShadow: "inset 0 0 60px rgba(227,25,47,0.35)", transform: tr, display: "flex", alignItems: "center", justifyContent: "center", backfaceVisibility: "hidden" }}>{children}</div>;
  const q = <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 220, color: R.red2, textShadow: "0 0 40px rgba(255,51,70,0.7)" }}>?</span>;
  return (<>
    <Floor y={1560} />
    <div style={{ position: "absolute", left: CX - 300, top: 1000 - 330 * rise, width: 600, height: 560, opacity: rise }}>
      <Product t={t} src="batal2/new/mystery.png" w={600} h={560} x={300} y={280} t0={wt("m1", 2) + 0.2} dir={0} />
    </div>
    <div style={{ position: "absolute", left: CX - 40, top: 1180 - 900 * open, width: 80, height: 900 * open, background: "linear-gradient(0deg, rgba(255,90,100,0.9), transparent)", filter: "blur(18px)", opacity: open * (1 - rise * 0.6), transform: `scaleX(${1 + 4 * open})` }} />
    <div style={{ position: "absolute", left: CX - bx / 2, top: 1160, width: bx, height: bx, perspective: 1600 }}>
      <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateX(-18deg) rotateY(${spin}deg)` }}>
        {face(`translateZ(${bx / 2}px)`, "#0b0405", q)}{face(`rotateY(90deg) translateZ(${bx / 2}px)`, "#090304", q)}{face(`rotateY(180deg) translateZ(${bx / 2}px)`, "#0b0405", q)}{face(`rotateY(-90deg) translateZ(${bx / 2}px)`, "#090304", q)}
        {face(`rotateX(90deg) translateZ(${bx / 2}px) translateY(${-open * 260}px) rotateX(${open * -60}deg)`, "#1a0507")}
        {face(`rotateX(-90deg) translateZ(${bx / 2}px)`, "#050102")}
      </div>
    </div>
    <Title t={t} chip="OG ACCOUNT" chipAt={S.mystery + 0.3} a="MYSTERY" b="BOX" nameAt={wt("m1", 2) - 0.05} sub="m2" y={250} />
    <div style={{ position: "absolute", left: 90, right: 90, top: 1700, textAlign: "center", opacity: eo(pr(t, wt("m2", 3), wt("m2", 3) + 0.5)) }}><Mono style={{ fontSize: 20, letterSpacing: "0.12em" }}>Skins shown are examples, not a guarantee.</Mono></div>
  </>);
};
// 7 · How it works – three steps, payment chips click in on the spoken names, 24/7 badge
const Step: React.FC<{ t: number; at: number; n: string; title: string; children?: React.ReactNode; active: number }> = ({ t, at, n, title, children, active }) => { const k = spring(t, at, 0.55);
  return (
    <div style={{ position: "relative", padding: "44px 46px", borderRadius: 40, background: `linear-gradient(160deg, ${active ? "rgba(227,25,47,0.18)" : "rgba(255,255,255,0.05)"}, rgba(255,255,255,0.02))`, border: `1.5px solid ${active ? "rgba(255,51,70,0.7)" : "rgba(255,255,255,0.1)"}`,
      transform: `translateY(${(1 - cl(k)) * 120}px)`, opacity: cl(k * 2), boxShadow: active ? "0 20px 80px rgba(227,25,47,0.25)" : undefined, marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
        <span style={{ fontFamily: MONO, fontWeight: 600, fontSize: 30, color: R.red2 }}>{n}</span>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 66, letterSpacing: "-0.03em", color: "#fff" }}>{title}</span>
      </div>
      {children && <div style={{ marginTop: 18 }}>{children}</div>}
    </div>);
};
const How: React.FC<{ t: number }> = ({ t }) => {
  const pay = [["PayPal", wt("h1", 2)], ["Skrill", wt("h1", 3)], ["Litecoin", wt("h1", 5)], ["Balance", VO.h1 + 2.0]] as [string, number][];
  const act = t < VO.h2 - 0.2 ? 0 : t < VO.h3 - 0.15 ? 1 : 2; const badge = spring(t, VO.h4 - 0.05, 0.5);
  return (<>
    <Glow x={CX} y={1000} r={700} op={0.22} />
    <div style={{ position: "absolute", left: 70, width: 940, top: 280, transform: "scale(1.0)" }}>
      <Mono style={{ opacity: eo(pr(t, S.how, S.how + 0.4)) }}>How it works</Mono>
      <div style={{ marginTop: 14, marginBottom: 46 }}><Say t={t} text="3 steps and you're playing." at={S.how + 0.1} gap={0.07} size={92} weight={900} align="left" accent={{ 0: R.red2 }} /></div>
      <Step t={t} at={VO.h1 - 0.2} n="01" title="Pay" active={act === 0 ? 1 : 0}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 14 }}>
          {pay.map(([p, at], i) => { const k = spring(t, at - 0.05, 0.4); return <div key={i} style={{ padding: "12px 24px", borderRadius: 999, border: "1.5px solid rgba(255,255,255,0.25)", background: k > 0.5 && at <= t ? "rgba(255,255,255,0.1)" : "transparent", fontFamily: SANS, fontWeight: 700, fontSize: 38, color: "#fff", transform: `scale(${lerp(0.7, 1, cl(k))})`, opacity: cl(k * 2) }}>{p}</div>; })}
        </div>
        <Mono style={{ marginTop: 16, fontSize: 20, letterSpacing: "0.12em" }}>Secure checkout</Mono>
      </Step>
      <Step t={t} at={VO.h2 - 0.25} n="02" title="Open a Discord ticket" active={act === 1 ? 1 : 0}>
        <div style={{ fontFamily: MONO, fontSize: 32, color: "rgba(255,255,255,0.8)" }}>#open-a-ticket → “Account delivery”</div>
      </Step>
      <Step t={t} at={VO.h3 - 0.2} n="03" title="Play" active={act === 2 ? 1 : 0}>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 38, color: "rgba(255,255,255,0.8)" }}>Your login arrives in the ticket.</div>
      </Step>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "18px 34px", borderRadius: 999, background: R.red, fontFamily: SANS, fontWeight: 800, fontSize: 36, color: "#fff", transform: `scale(${lerp(0.6, 1, cl(badge))})`, opacity: cl(badge * 2), boxShadow: "0 16px 60px rgba(227,25,47,0.5)" }}>
          <span style={{ width: 16, height: 16, borderRadius: 8, background: "#fff", opacity: 0.6 + 0.4 * Math.sin(t * 6) }} />Online 24/7</div>
      </div>
    </div>
  </>);
};
// 8 · Outro – logo impact, wordmark, „Discover it today.“, CTA button pressed with the click
const Outro: React.FC<{ t: number }> = ({ t }) => {
  const L0 = TL.logo2; const lk = spring(t, L0 - 0.05, 0.6); const ring = pr(t, L0, L0 + 0.9); const cta = spring(t, VO.l7b + 0.9, 0.5); const press = hit(t, VO.l7b + 1.3, 0.25);
  return (<>
    <Glow x={CX} y={800} r={760 * cl(lk)} op={0.5} />
    {ring > 0 && ring < 1 && <div style={{ position: "absolute", left: CX - 900 * ring, top: 760 - 900 * ring, width: 1800 * ring, height: 1800 * ring, borderRadius: "50%", border: `${6 * (1 - ring)}px solid rgba(255,80,95,${1 - ring})` }} />}
    <div style={{ position: "absolute", left: CX - 160, top: 600, transform: `scale(${lerp(0.4, 1, cl(lk))})`, opacity: cl(lk * 3) }}><Logo t={t} size={320} sweep={pr(t, L0 + 0.1, L0 + 1.0)} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center" }}>
      <Say t={t} text="BATAL" at={VO.l7} size={150} weight={900} track="0.04em" />
      <Mono style={{ color: R.red2, letterSpacing: "0.6em", marginTop: 10, opacity: eo(pr(t, VO.l7 + 0.3, VO.l7 + 0.8)) }}>SHOP</Mono>
      <div style={{ marginTop: 60 }}><Say t={t} id="l7b" size={70} weight={700} color="rgba(255,255,255,0.9)" track="-0.02em" /></div>
    </div>
    <div style={{ position: "absolute", left: CX - 330, top: 1440, width: 660, height: 120, borderRadius: 60, background: R.red, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff", letterSpacing: "-0.01em",
      transform: `scale(${lerp(0.7, 1, cl(cta)) * (1 - 0.06 * press)})`, opacity: cl(cta * 2), boxShadow: `0 20px 70px rgba(227,25,47,${0.5 + 0.4 * press})` }}>batal.mysellauth.com</div>
  </>);
};

/* ───────── master ───────── */
type Sc = { C: React.FC<{ t: number }>; a: number; dir: number };
const SC: Sc[] = [
  { C: Intro, a: 0, dir: 0 }, { C: Brand, a: S.brand, dir: -1 }, { C: Galaxy, a: S.galaxy, dir: 1 }, { C: Travis, a: S.travis, dir: -1 },
  { C: VBucks, a: S.vbucks, dir: 1 }, { C: Mystery, a: S.mystery, dir: 0 }, { C: How, a: S.how, dir: -1 }, { C: Outro, a: S.outro, dir: 0 },
];
const N = SC.length; const nextA = (i: number) => (i + 1 < N ? SC[i + 1].a : 99);

export const BatalPremium: React.FC = () => {
  const t = useT();
  const flash = SC.reduce((a, s, i) => a + (i > 0 ? hit(t, s.a, 0.35) : 0), 0);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Audio src={staticFile("batal2/master.mp3")} />
      <AbsoluteFill style={{ background: `radial-gradient(70% 45% at 50% 50%, rgba(74,5,12,${0.55 + 0.1 * Math.sin(t * 0.8)}), transparent 75%)` }} />
      {SC.map((s, i) => {
        const a = s.a - 0.25, b = nextA(i) + 0.25; if (t < a || t >= b) return null;
        const inK = i === 0 ? 1 : eio(pr(t, a, a + 0.5)); const out = eio(pr(t, b - 0.5, b)); const nd = i + 1 < N ? SC[i + 1].dir : 0;
        // directional whip (matches the panned whoosh): in from `dir`, out towards the next scene's direction; zoom-through for dir 0
        const tx = (1 - inK) * 700 * s.dir - out * 700 * nd; const sc = (s.dir === 0 && i > 0 ? lerp(1.25, 1, inK) : 1) * (nd === 0 ? lerp(1, 0.85, out) : 1);
        const blur = ((1 - inK) + out) * 30;
        return (
          <AbsoluteFill key={i} style={{ opacity: Math.min(1, inK * 1.4) * (1 - out * 0.95), transform: `translateX(${tx}px) scale(${sc * (1 + 0.012 * Math.sin(t * 0.5))})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
            <s.C t={t} />
          </AbsoluteFill>
        );
      })}
      <Dust t={t} />
      <AbsoluteFill style={{ background: `radial-gradient(50% 30% at 50% 50%, rgba(255,60,80,${0.35 * Math.min(1, flash)}), transparent)`, mixBlendMode: "screen", pointerEvents: "none" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, transparent 60%, rgba(0,0,0,0.75) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
