// „sadiq“ – lyric video in the reference style: every lyric lives INSIDE an iOS-like interface
// (upcoming words light grey → sung words black/white, typing cursor, close crops, smooth camera moves).
// 1920×1080 @ 60 fps. Only the song as audio. Own recreation – no Apple assets, no brand logos, no people.
import "@fontsource/instrument-serif/400-italic.css";
import React from "react";
import { AbsoluteFill, Audio, random, staticFile } from "remotion";
import lyricsJson from "./lyrics/lyrics.json";
import { SANS, cl, pr, eo, lerp, spring, useT, Grain } from "../viral/shared/StoryKit";

type Wd = { w: string; s: number; e: number };
type Ln = { line: number; text: string; start: number; end: number; words: Wd[] };
const LY = lyricsJson as Ln[];
const LS = (i: number) => LY[i].start, WS = (i: number, j: number) => LY[i].words[j].s;
export const SADIQ_S = 21.9;

const SERIF = '"Instrument Serif", Georgia, serif';
const L = { bg: "#f2f2f7", card: "#ffffff", fill: "#f2f2f7", ink: "#1c1c1e", up: "#c7c7cc", grey: "#8e8e93", sep: "#e5e5ea", blue: "#007aff", green: "#34c759", red: "#ff3b30", orange: "#ff9500" };
const D = { bg: "#000000", card: "#1c1c1e", card2: "#2c2c2e", card3: "#3a3a3c", sep: "#38383a", ink: "#ffffff", up: "#48484a", grey: "#8e8e93", red: "#ff453a", green: "#30d158", blue: "#0a84ff" };
const SH = "0 30px 90px rgba(0,0,0,0.10), 0 8px 22px rgba(0,0,0,0.06)";
const SHD = "0 40px 120px rgba(0,0,0,0.65), 0 10px 30px rgba(0,0,0,0.4)";
const eio = (x: number) => { const k = cl(x); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const hex = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * cl(k))).join(",")})`; };
const key = (w: string) => w.replace(/[^\p{L}\d'-]/gu, "").toLowerCase();

/* ───────── camera: focus point (x,y) of the 1920×1080 world at scale s ───────── */
type CK = [number, number, number, number]; // time, scale, x, y
const camAt = (t: number, k: CK[]) => {
  if (t <= k[0][0]) return k[0];
  for (let i = 0; i < k.length - 1; i++) if (t < k[i + 1][0]) { const a = k[i], b = k[i + 1]; const e = eio((t - a[0]) / (b[0] - a[0])); return [t, lerp(a[1], b[1], e), lerp(a[2], b[2], e), lerp(a[3], b[3], e)] as CK; }
  return k[k.length - 1];
};
const Cam: React.FC<{ t: number; k: CK[]; children: React.ReactNode }> = ({ t, k, children }) => {
  const [, s, x, y] = camAt(t, k);
  return <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(960px,540px) scale(${s}) translate(${-x}px,${-y}px)` }}>{children}</div>;
};

/* ───────── lyric text inside UI ─────────
   preview: whole line visible light grey, each word turns ink when sung.
   type:    characters are typed while sung (+ blinking cursor); the rest waits as a grey ghost (or invisible). */
type Acc = { color?: string; italic?: boolean };
const Words: React.FC<{ t: number; i: number; from?: number; to?: number; size: number; dark?: boolean; mode?: "preview" | "type"; ghost?: boolean; ink?: string; up?: string;
  acc?: Record<string, Acc>; cursor?: boolean; style?: React.CSSProperties; weight?: number }> = ({ t, i, from = 0, to, size, dark, mode = "preview", ghost = true, ink, up, acc = {}, cursor = true, style, weight = 700 }) => {
  const ws = LY[i].words.slice(from, to);
  const fin0 = ink ?? (dark ? D.ink : L.ink), up0 = up ?? (dark ? D.up : L.up);
  const typed = ws.map((w) => { const d = Math.max(0.12, Math.min(0.32, w.e - w.s)); return Math.round(w.w.length * cl((t - (w.s - 0.1)) / d)); });
  let cur = -1; typed.forEach((n, j) => { if (n > 0) cur = j; });
  const typing = cur >= 0 && typed[cur] < ws[cur].w.length;
  const blink = typing || Math.floor(t * 2.4) % 2 === 0 ? 1 : 0;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: size * 0.25, rowGap: size * 0.04, fontFamily: SANS, fontSize: size, fontWeight: weight, letterSpacing: "-0.022em", lineHeight: 1.14, ...style }}>
      {ws.map((w, j) => {
        const a = acc[key(w.w)]; const fin = a?.color ?? fin0;
        const fs: React.CSSProperties = { fontFamily: a?.italic ? SERIF : SANS, fontStyle: a?.italic ? "italic" : "normal", fontWeight: a?.italic ? 400 : weight, fontSize: a?.italic ? size * 1.12 : size, letterSpacing: a?.italic ? "0" : undefined };
        if (mode === "preview") {
          const sung = cl((t - (w.s - 0.08)) / 0.2); const pop = sung > 0 && sung < 1 ? Math.sin(sung * Math.PI) : 0;
          return <span key={j} style={{ ...fs, display: "inline-block", color: mix(up0, fin, sung), transform: `translateY(${-pop * size * 0.05}px)` }}>{w.w}</span>;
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
      {cursor && mode === "type" && cur < 0 && <span style={{ display: "inline-block", width: Math.max(3, size * 0.055), height: size * 1.02, borderRadius: 3, background: dark ? D.blue : L.blue, opacity: Math.floor(t * 2.4) % 2 === 0 ? 1 : 0, alignSelf: "center" }} />}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; r?: number; dark?: boolean; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, r = 44, dark, bg, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: r, overflow: "hidden", fontFamily: SANS, color: dark ? D.ink : L.ink,
    background: bg ?? (dark ? D.card : L.card), boxShadow: dark ? SHD : SH, border: dark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(0,0,0,0.04)", ...style }}>{children}</div>
);
const Lbl: React.FC<{ children: React.ReactNode; dark?: boolean; style?: React.CSSProperties }> = ({ children, dark, style }) => (
  <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", fontFamily: SANS, color: dark ? D.grey : L.grey, ...style }}>{children}</div>
);

/* ═════════════ scenes ═════════════ */

// 1 · „Verlor mein Nur in den Augen durch Last, die ich trag'“ → dark display brightness drains, the eye closes, the card sinks under the weight
const S0: React.FC<{ t: number }> = ({ t }) => {
  const steps = [WS(0, 0), WS(0, 2), WS(0, 5), WS(0, 7), WS(0, 10)]; const lv = [1, 0.78, 0.52, 0.28, 0.14, 0.06];
  let v = 1; steps.forEach((s, i) => { v = lerp(v, lv[i + 1], eo(pr(t, s - 0.05, s + 0.35))); });
  const shut = eo(pr(t, WS(0, 5) - 0.05, WS(0, 5) + 0.3));
  const sink = spring(t, WS(0, 7) - 0.05, 0.6) * 26 + spring(t, WS(0, 10) - 0.05, 0.6) * 18;
  return (<>
    <div style={{ position: "absolute", left: 960 - 900, top: 540 - 700, width: 1800, height: 1400, background: `radial-gradient(closest-side, rgba(255,250,235,${0.32 * v}), transparent)` }} />
    <Box x={300} y={260 + sink} w={1320} h={560} dark>
      <div style={{ position: "absolute", left: 56, top: 46, display: "flex", alignItems: "center", gap: 18 }}>
        <svg width={54} height={54} viewBox="-12 -12 24 24">
          <path d={`M-10 0 Q0 ${-9 * (1 - shut)} 10 0 Q0 9 -10 0Z`} fill="none" stroke="#fff" strokeWidth={1.8} strokeLinejoin="round" />
          {shut < 0.9 && <circle r={3.2 * (1 - shut)} fill="#fff" />}
          <line x1={-9} y1={-9} x2={9 * (2 * shut - 1)} y2={9 * (2 * shut - 1)} stroke="#fff" strokeWidth={1.8} strokeLinecap="round" opacity={shut} />
        </svg>
        <div><div style={{ fontSize: 34, fontWeight: 800 }}>Helligkeit</div><div style={{ fontSize: 22, color: D.grey, fontWeight: 500 }}>Anzeige · Live-Text</div></div>
      </div>
      <div style={{ position: "absolute", right: 56, top: 58, fontSize: 30, fontWeight: 700, color: D.grey, fontVariantNumeric: "tabular-nums" }}>{Math.round(v * 100)} %</div>
      <Words t={t} i={0} size={66} dark style={{ position: "absolute", left: 56, top: 170, width: 1180 }} acc={{ augen: { italic: true }, last: { italic: true } }} />
      <div style={{ position: "absolute", left: 56, right: 56, bottom: 56, height: 74, borderRadius: 37, background: D.card3, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${v * 100}%`, background: "#fff", borderRadius: 37 }} />
        <svg width={40} height={40} viewBox="-12 -12 24 24" style={{ position: "absolute", left: 22, top: 17 }}>
          <circle r={4.5} fill={v > 0.06 ? "#000" : "#888"} />
          {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <line key={i} x1={Math.cos(a) * 7} y1={Math.sin(a) * 7} x2={Math.cos(a) * 10} y2={Math.sin(a) * 10} stroke={v > 0.06 ? "#000" : "#888"} strokeWidth={2} strokeLinecap="round" />; })}
        </svg>
      </div>
    </Box>
    <AbsoluteFill style={{ background: "#000", opacity: (1 - v) * 0.35 }} />
  </>);
};
const C0: CK[] = [[0, 1.42, 760, 470], [1.2, 1.2, 860, 500], [2.45, 1.0, 960, 560], [2.8, 0.97, 960, 560]];

// 2 · „Deshalb lauf' ich bedeckt mit der Jacques Marie Mage“ → luxury eyewear order: lenses darken on „bedeckt“, numbered frame
const Glasses: React.FC<{ tint: number; tilt: number }> = ({ tint, tilt }) => {
  const lens = (cx: number) => `M${cx - 112} ${70} Q${cx - 118} ${40} ${cx - 80} ${36} L${cx + 80} ${36} Q${cx + 118} ${40} ${cx + 112} ${80} Q${cx + 100} ${190} ${cx} ${196} Q${cx - 100} ${190} ${cx - 112} ${70}Z`;
  return (
    <svg width={560} height={240} viewBox="0 0 600 240" style={{ transform: `perspective(900px) rotateY(${tilt}deg) rotateX(${tilt * 0.25}deg)`, overflow: "visible" }}>
      <defs>
        <linearGradient id="lz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`rgba(30,32,36,${lerp(0.25, 0.96, tint)})`} /><stop offset="1" stopColor={`rgba(10,10,12,${lerp(0.15, 0.9, tint)})`} /></linearGradient>
        <linearGradient id="fr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a2a2c" /><stop offset="1" stopColor="#0b0b0c" /></linearGradient>
      </defs>
      <ellipse cx={300} cy={232} rx={250} ry={10} fill="rgba(0,0,0,0.12)" />
      {[160, 440].map((cx) => <g key={cx}>
        <path d={lens(cx)} fill="url(#lz)" stroke="url(#fr)" strokeWidth={24} strokeLinejoin="round" />
        <path d={`M${cx - 70} 60 L${cx - 20} 60 L${cx - 70} 150 Z`} fill="#fff" opacity={0.18 + 0.1 * tint} />
        <circle cx={cx + (cx < 300 ? -100 : 100)} cy={56} r={6} fill="#b9b9bd" />
      </g>)}
      <path d="M262 64 Q300 38 338 64" stroke="url(#fr)" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M36 58 L-10 52 M564 58 L610 52" stroke="#151516" strokeWidth={16} strokeLinecap="round" />
    </svg>
  );
};
const S1: React.FC<{ t: number }> = ({ t }) => {
  const a = LS(1); const tint = eo(pr(t, WS(1, 3) - 0.1, WS(1, 3) + 0.4)); const tilt = Math.sin(t * 1.3) * 9 - 6;
  const ordered = eo(pr(t, WS(1, 8) + 0.05, WS(1, 8) + 0.3));
  const rows: [string, string, number][] = [["Nummeriert", "Nr. 047 / 500", WS(1, 6)], ["Auflage", "Limitiert", WS(1, 7)], ["Fertigung", "Handgefertigt", WS(1, 8)]];
  return (
    <Box x={210} y={190} w={1500} h={700} r={52}>
      <div style={{ position: "absolute", left: 40, top: 40, width: 640, height: 620, borderRadius: 36, background: "linear-gradient(160deg,#f7f7f9,#e9e9ee)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: `scale(${lerp(0.96, 1.04, spring(t, a, 0.8))})` }}><Glasses tint={tint} tilt={tilt} /></div>
        <div style={{ position: "absolute", left: 28, top: 24, padding: "8px 16px", borderRadius: 14, background: "rgba(0,0,0,0.06)", fontSize: 20, fontWeight: 700, color: L.grey }}>Sonnenbrille</div>
      </div>
      <div style={{ position: "absolute", left: 730, top: 52, right: 50 }}>
        <Lbl>Bestellung · Brillen</Lbl>
        <div style={{ fontSize: 40, fontWeight: 800, marginTop: 6, letterSpacing: "-0.02em" }}>Dunkle Gläser</div>
        <div style={{ marginTop: 26, borderRadius: 28, background: L.fill, padding: "24px 28px", minHeight: 200 }}>
          <Lbl style={{ fontSize: 18, marginBottom: 8 }}>Notiz</Lbl>
          <Words t={t} i={1} size={50} mode="type" acc={{ jacques: { italic: true }, marie: { italic: true }, mage: { italic: true } }} />
        </div>
        <div style={{ marginTop: 22 }}>
          {rows.map(([l, v, ts], i) => { const k = eo(pr(t, ts - 0.1, ts + 0.2)); return (
            <div key={i} style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${L.sep}`, fontSize: 26, opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
              <span style={{ color: L.grey, fontWeight: 500 }}>{l}</span><span style={{ fontWeight: 700 }}>{v}</span></div>); })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 76, borderRadius: 38, background: mix("#1c1c1e", "#34c759", ordered), color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, transform: `scale(${1 - 0.04 * Math.sin(ordered * Math.PI)})` }}>
          {ordered > 0.5 ? "✓  Bestellt" : "In den Warenkorb"}</div>
      </div>
    </Box>
  );
};
const C1: CK[] = [[2.5, 1.5, 560, 540], [3.3, 1.45, 560, 520], [3.9, 1.1, 820, 520], [4.3, 1.28, 1210, 450], [4.95, 1.22, 1230, 520], [5.3, 1.18, 1230, 560]];

// 3 · „Fick auf dein'n Deal, ich wollt nie Rapper sein“ → mail: record contract offer, reply typed, contract struck & declined
const S2: React.FC<{ t: number }> = ({ t }) => {
  const strike = eo(pr(t, WS(2, 3) - 0.05, WS(2, 3) + 0.3)); const sent = eo(pr(t, WS(2, 8) + 0.1, WS(2, 8) + 0.35));
  return (
    <Box x={310} y={110} w={1300} h={860} r={52}>
      <div style={{ position: "absolute", left: 56, top: 40, right: 56, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: L.blue, fontSize: 28, fontWeight: 600 }}>‹ Eingang</span>
        <span style={{ fontSize: 22, color: L.grey, fontWeight: 600 }}>09:41</span>
      </div>
      <div style={{ position: "absolute", left: 56, top: 100, right: 56 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: "linear-gradient(160deg,#a1a1a6,#6e6e73)", color: "#fff", fontWeight: 800, fontSize: 26, display: "flex", alignItems: "center", justifyContent: "center" }}>ML</div>
          <div><div style={{ fontSize: 28, fontWeight: 700 }}>Musiklabel · A&R</div><div style={{ fontSize: 22, color: L.grey }}>An: mich</div></div>
        </div>
        <div style={{ fontSize: 46, fontWeight: 800, marginTop: 24, letterSpacing: "-0.02em" }}>Plattenvertrag – Angebot</div>
        <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 16, width: 520, padding: "16px 20px", borderRadius: 20, background: L.fill, position: "relative" }}>
          <div style={{ width: 48, height: 60, borderRadius: 8, background: "#fff", border: `2px solid ${L.sep}`, display: "flex", alignItems: "flex-end", justifyContent: "center", fontSize: 13, fontWeight: 800, color: L.red, paddingBottom: 6 }}>PDF</div>
          <div><div style={{ fontSize: 24, fontWeight: 700 }}>Vertrag_Kuenstler.pdf</div><div style={{ fontSize: 20, color: L.grey }}>12 Seiten · 2,4 MB</div></div>
          <div style={{ position: "absolute", left: 14, top: "50%", height: 5, borderRadius: 3, width: `${strike * 92}%`, background: L.red }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 470, bottom: 40, borderRadius: 34, background: L.fill, padding: "28px 34px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Lbl>Antwort · Re: Plattenvertrag</Lbl>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: sent > 0.5 ? L.green : L.blue, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - 0.15 * Math.sin(sent * Math.PI)})` }}>
            <svg width={30} height={30} viewBox="0 0 24 24">{sent > 0.5 ? <path d="M5 12l5 5 9-10" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</svg>
          </div>
        </div>
        <Words t={t} i={2} size={72} mode="type" style={{ marginTop: 20, width: 1120 }} acc={{ deal: { color: L.red }, nie: { italic: true } }} />
      </div>
      <div style={{ position: "absolute", right: 90, top: 250, padding: "10px 26px", borderRadius: 16, border: `4px solid ${L.red}`, color: L.red, fontSize: 34, fontWeight: 900, letterSpacing: "0.12em", transform: `rotate(-8deg) scale(${lerp(1.6, 1, eo(pr(t, WS(2, 6) - 0.05, WS(2, 6) + 0.2)))})`, opacity: pr(t, WS(2, 6) - 0.05, WS(2, 6) + 0.1) }}>ABGELEHNT</div>
    </Box>
  );
};
const C2: CK[] = [[5.0, 1.32, 760, 330], [5.75, 1.25, 820, 380], [6.3, 1.12, 960, 690], [7.0, 1.05, 960, 640], [7.7, 1.0, 960, 560]];

// 4 · „Denn mein Traum war, zu fall'n in Bergen Afghanistans“ → maps terrain, the view dives on „fall'n“, pin on the Hindu Kush
const RIDGE = ["#ebdfc7", "#e2d1b0", "#d6c095", "#c8ac7c", "#b59565", "#9b7c52"];
const ridgePath = (li: number) => {
  const base = 330 + li * 120; const pts: string[] = [];
  for (let x = -200; x <= 2120; x += 40) {
    const n = Math.sin(x * 0.004 + li * 1.7) * 70 + Math.sin(x * 0.011 + li * 4.1) * 34 + Math.sin(x * 0.027 + li) * 12 + (random(`r${li}-${x}`) - 0.5) * 18;
    pts.push(`${x},${base - Math.abs(n) * (1.4 - li * 0.12)}`);
  }
  return `M-200,1300 L${pts.join(" L")} L2120,1300Z`;
};
const RIDGES = RIDGE.map((_, i) => ridgePath(i));
const S3: React.FC<{ t: number }> = ({ t }) => {
  const dive = eio(pr(t, WS(3, 5) - 0.1, WS(3, 5) + 0.9)); const pin = spring(t, WS(3, 8) - 0.05, 0.45); const card = spring(t, WS(3, 8) + 0.1, 0.6);
  return (<>
    <AbsoluteFill style={{ perspective: 1500, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -200, top: -150, width: 2320, height: 1380, transformOrigin: "50% 60%", transform: `rotateX(${dive * 34}deg) scale(${lerp(1, 1.5, dive)}) translateY(${dive * -40}px)`, background: "linear-gradient(180deg,#f3ecdf,#e8dcc4)" }}>
        <svg width={2320} height={1380} viewBox="-200 -150 2320 1380">
          {RIDGES.map((d, i) => <g key={i}>
            <path d={d} fill={RIDGE[i]} />
            <path d={d} fill="none" stroke="rgba(110,80,40,0.16)" strokeWidth={2} transform="translate(0,26)" />
            <path d={d} fill="none" stroke="rgba(110,80,40,0.10)" strokeWidth={2} transform="translate(0,52)" />
            {i < 2 && <path d={d} fill="none" stroke="#fff" strokeWidth={10} opacity={0.75} strokeLinejoin="round" />}
          </g>)}
          <path d="M-200 1100 C 300 980, 700 1120, 1000 900 S 1600 760, 2100 820" fill="none" stroke="#fff" strokeWidth={9} strokeDasharray="1 0" opacity={0.85} />
          <path d="M-200 1100 C 300 980, 700 1120, 1000 900 S 1600 760, 2100 820" fill="none" stroke="#f5b942" strokeWidth={4} />
        </svg>
        <div style={{ position: "absolute", left: 1160 + 200 - 30, top: 520 + 150 - 92, transform: `translateY(${(1 - cl(pin)) * -120}px) scale(${pin})`, transformOrigin: "50% 100%", opacity: cl(pin * 3) }}>
          <svg width={60} height={92} viewBox="0 0 60 92"><path d="M30 2a26 26 0 0 0-26 26c0 19 26 42 26 42s26-23 26-42A26 26 0 0 0 30 2z" fill={L.red} /><circle cx={30} cy={28} r={10} fill="#fff" /><ellipse cx={30} cy={86} rx={12} ry={4} fill="rgba(0,0,0,0.25)" /></svg>
        </div>
      </div>
    </AbsoluteFill>
    <Box x={110} y={90} w={920} h={250} r={40} bg="rgba(255,255,255,0.92)">
      <div style={{ position: "absolute", left: 34, top: 34, right: 34, display: "flex", gap: 20 }}>
        <svg width={40} height={40} viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 8 }}><circle cx={10} cy={10} r={6.5} stroke={L.grey} strokeWidth={2.6} fill="none" /><path d="M15 15l5.5 5.5" stroke={L.grey} strokeWidth={2.6} strokeLinecap="round" /></svg>
        <Words t={t} i={3} size={56} mode="type" ghost={false} acc={{ afghanistans: { italic: true }, "fall'n": { italic: true } }} style={{ width: 800 }} />
      </div>
    </Box>
    <Box x={1150} y={lerp(1100, 700, cl(card))} w={660} h={290} r={40}>
      <div style={{ position: "absolute", left: 36, top: 30, right: 36 }}>
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-0.02em" }}>Hindukusch</div>
        <div style={{ fontSize: 24, color: L.grey, fontWeight: 500, marginTop: 4 }}>Gebirge · Afghanistan</div>
        <div style={{ display: "flex", gap: 14, marginTop: 26 }}>
          {[["Noshaq", "7.492 m"], ["Höchster Berg", "Afghanistans"]].map(([a2, b2], i) => <div key={i} style={{ flex: 1, padding: "14px 18px", borderRadius: 20, background: L.fill }}><div style={{ fontSize: 20, color: L.grey, fontWeight: 600 }}>{a2}</div><div style={{ fontSize: 28, fontWeight: 800 }}>{b2}</div></div>)}
        </div>
      </div>
    </Box>
  </>);
};
const C3: CK[] = [[7.4, 1.3, 600, 260], [8.4, 1.18, 640, 300], [9.3, 1.0, 960, 540]];

// 5 · „Wir sind auf Jagd, mit Verrätern im Krieg“ → dark radar search, targets lock, everything turns red on „Krieg“
const TGT: [number, number][] = [[-160, -170], [210, -60], [60, 230]];
const S4: React.FC<{ t: number }> = ({ t }) => {
  const a = LS(4); const lock = pr(t, WS(4, 5) - 0.05, WS(4, 5) + 0.25); const war = eo(pr(t, WS(4, 7) - 0.05, WS(4, 7) + 0.3));
  const red = mix("#30d158", "#ff453a", war); const ang = (t - a) * 240;
  return (<>
    <div style={{ position: "absolute", left: 1240 - 420, top: 540 - 420, width: 840, height: 840, borderRadius: "50%", overflow: "hidden", background: "radial-gradient(circle, #0c1410, #050806 70%)", boxShadow: `0 0 0 2px rgba(255,255,255,0.08), 0 0 ${120 * war}px rgba(255,69,58,${0.35 * war})` }}>
      <div style={{ position: "absolute", inset: 0, background: `conic-gradient(from ${ang}deg, ${war > 0.5 ? "rgba(255,69,58,0.45)" : "rgba(48,209,88,0.40)"}, transparent 60deg, transparent)` }} />
      <svg width={840} height={840} viewBox="-420 -420 840 840" style={{ position: "absolute", inset: 0 }}>
        {[130, 260, 390].map((r) => <circle key={r} r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={2} />)}
        <path d="M-420 0H420M0 -420V420" stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
        {TGT.map(([x, y], i) => { const ts = WS(4, 3) + i * 0.16; const k = spring(t, ts, 0.4); if (k <= 0) return null; const pulse = (t * 1.6 + i * 0.3) % 1;
          return <g key={i} transform={`translate(${x},${y})`}>
            <circle r={12 + pulse * 46} fill="none" stroke={lock > 0 ? D.red : red} strokeWidth={3} opacity={(1 - pulse) * 0.8} />
            <circle r={13 * cl(k)} fill={lock > 0 ? D.red : red} />
            {lock > 0 && <rect x={-34} y={-34} width={68} height={68} rx={10} fill="none" stroke={D.red} strokeWidth={3} strokeDasharray="18 14" transform={`scale(${lerp(1.8, 1, eo(lock))})`} opacity={eo(lock)} />}
          </g>; })}
        <circle r={10} fill="#fff" />
      </svg>
    </div>
    <Box x={110} y={200} w={760} h={680} r={48} dark>
      <div style={{ position: "absolute", left: 44, top: 40, right: 44 }}>
        <Lbl dark>Suche · Live</Lbl>
        <Words t={t} i={4} size={70} dark style={{ marginTop: 14 }} acc={{ jagd: { color: D.red }, krieg: { italic: true, color: D.red }, verrätern: { color: D.red } }} />
      </div>
      <div style={{ position: "absolute", left: 30, right: 30, bottom: 34, borderRadius: 28, background: D.card2, padding: "0 26px" }}>
        {["Ziel 1 · 0,4 km", "Ziel 2 · 1,1 km", "Ziel 3 · 2,7 km"].map((n, i) => { const k = eo(pr(t, WS(4, 3) + i * 0.16, WS(4, 3) + i * 0.16 + 0.25)); return (
          <div key={i} style={{ height: 74, display: "flex", alignItems: "center", gap: 18, fontSize: 28, fontWeight: 600, borderBottom: i < 2 ? `1px solid ${D.sep}` : "none", opacity: 0.25 + 0.75 * k }}>
            <div style={{ width: 18, height: 18, borderRadius: 9, background: lock > 0 ? D.red : red }} />{n}
            <span style={{ marginLeft: "auto", fontSize: 22, color: lock > 0 ? D.red : D.grey, fontWeight: 700 }}>{lock > 0 ? "ERFASST" : "suche …"}</span></div>); })}
      </div>
    </Box>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 70% at 50% 50%, transparent 45%, rgba(255,40,30,${0.4 * war * (0.8 + 0.2 * Math.sin(t * 9))}) 100%)` }} />
  </>);
};
const C4: CK[] = [[10.1, 1.08, 900, 540], [11.2, 1.04, 960, 540], [12.2, 1.1, 1000, 540], [12.9, 1.12, 1010, 540]];

const Suv: React.FC = () => (
  <svg width={360} height={170} viewBox="0 0 360 170">
    <path d="M28 118 L28 66 Q28 56 38 54 L78 50 L96 18 Q100 12 108 12 L268 12 Q278 12 280 20 L290 52 L322 56 Q334 58 334 70 L334 118 Z" fill="none" stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
    <path d="M108 22 L100 50 L186 50 L186 22 Z M196 22 L196 50 L280 50 L272 22 Z" fill="rgba(255,255,255,0.16)" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <rect x={8} y={74} width={22} height={40} rx={8} fill="none" stroke="#fff" strokeWidth={5} />
    {[96, 270].map((x) => <g key={x}><circle cx={x} cy={124} r={30} fill="#000" stroke="#fff" strokeWidth={6} /><circle cx={x} cy={124} r={11} fill="#fff" /></g>)}
  </svg>
);
// 6 · „Mit Metall in Jeans in den G-Klassen-Jeeps“ (Rap-Slang: Metall in Jeans = Waffe im Hosenbund)
//     → security scanner: X-ray of a pair of jeans, the scan line finds a pistol in the waistband on „Metall“,
//       then the car key (generic boxy SUV, no logo) slides in on „G-Klassen-Jeeps“ and unlocks.
const JEANS = "M70 40 H330 L352 520 Q352 540 332 540 H232 Q214 540 212 522 L200 210 L188 522 Q186 540 168 540 H68 Q48 540 48 520 Z";
const S5: React.FC<{ t: number }> = ({ t }) => {
  const tM = WS(5, 1), tJ = WS(5, 3), tK = WS(5, 6);
  const scanY = lerp(-20, 560, pr(t, tM - 0.25, tM + 0.75)); const found = eo(pr(t, tM - 0.02, tM + 0.2));
  const denim = eo(pr(t, tJ - 0.1, tJ + 0.3)); const kc = spring(t, tK - 0.12, 0.55); const unlock = eo(pr(t, tK + 0.35, tK + 0.6));
  const blink = 0.55 + 0.45 * Math.sin(t * 14);
  return (<>
    <div style={{ position: "absolute", left: 140, top: 200, width: 760, fontFamily: SANS, color: L.ink }}>
      <div style={{ fontSize: 60, fontWeight: 800, letterSpacing: "-0.03em" }}>Scanner</div>
      <Lbl style={{ marginTop: 26 }}>Kontrolle · Live</Lbl>
      <Words t={t} i={5} size={74} style={{ marginTop: 14 }} acc={{ metall: { italic: true, color: L.red }, jeans: { italic: true, color: "#34588c" } }} />
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 16, fontSize: 28, fontWeight: 700, color: unlock > 0.5 ? L.green : L.red, opacity: found }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: unlock > 0.5 ? L.green : L.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={24} height={24} viewBox="0 0 24 24">{unlock > 0.5 ? <path d="M5 12l5 5 9-10" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" /> : <path d="M12 6v8M12 18v.5" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" />}</svg>
        </div>
        {unlock > 0.5 ? "Fahrzeug entriegelt" : "Metall erkannt · Hosenbund"}
      </div>
    </div>
    <div style={{ position: "absolute", left: 1040, top: 110, width: 700, height: 820, borderRadius: 40, overflow: "hidden", background: "linear-gradient(180deg,#0b1a2b,#06101c)", boxShadow: "0 30px 80px rgba(0,0,0,0.25)", fontFamily: SANS }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(100,210,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(100,210,255,0.07) 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
      <div style={{ position: "absolute", left: 34, top: 28, fontSize: 22, fontWeight: 700, letterSpacing: "0.14em", color: "rgba(100,210,255,0.8)" }}>RÖNTGEN · DURCHLEUCHTUNG</div>
      <svg width={400} height={560} viewBox="0 0 400 560" style={{ position: "absolute", left: 150, top: 150 }}>
        <defs><pattern id="dn" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#34588c" /><rect width="4" height="8" fill="#2c4b78" /></pattern></defs>
        <path d={JEANS} fill="rgba(100,210,255,0.10)" stroke="rgba(100,210,255,0.75)" strokeWidth={3} />
        <path d={JEANS} fill="url(#dn)" opacity={denim} />
        <path d={JEANS} fill="none" stroke="#e2b35a" strokeWidth={2.5} strokeDasharray="7 6" opacity={denim * 0.9} transform="translate(200 290) scale(0.95) translate(-200 -290)" />
        <path d="M70 40 H330 V78 H70 Z" fill="none" stroke={denim > 0.5 ? "#e2b35a" : "rgba(100,210,255,0.75)"} strokeWidth={2.5} />
        {[110, 170, 230, 290].map((x) => <rect key={x} x={x} y={34} width={10} height={50} rx={3} fill="none" stroke="rgba(100,210,255,0.6)" strokeWidth={2} />)}
        <path d="M200 78 V200" stroke="rgba(100,210,255,0.6)" strokeWidth={2.5} />
        {/* pistol tucked in the right side of the waistband: grip above the belt, barrel down */}
        <g transform="translate(312 100) rotate(80) translate(-40 -40)" opacity={0.35 + 0.65 * found}>
          {(() => { const c = found > 0.5 ? L.red : "rgba(220,240,255,0.9)", f = found > 0.5 ? "rgba(255,59,48,0.35)" : "rgba(220,240,255,0.45)"; return <>
            <rect x={0} y={0} width={150} height={28} rx={5} fill={f} stroke={c} strokeWidth={3} />
            <path d="M8 28 H42 L36 108 Q35 114 28 114 H6 Q0 114 1 108 Z" fill={f} stroke={c} strokeWidth={3} strokeLinejoin="round" />
            <path d="M42 34 Q44 60 70 58 Q78 56 76 28" fill="none" stroke={c} strokeWidth={3} />
            <path d="M52 30 L56 46" stroke={c} strokeWidth={3} strokeLinecap="round" />
            {[12, 20, 28].map((x) => <path key={x} d={`M${x + 100} 4 V24`} stroke={c} strokeWidth={2} opacity={0.6} />)}
          </>; })()}
        </g>
        {found > 0 && <rect x={226} y={10} width={130} height={170} rx={14} fill="none" stroke={L.red} strokeWidth={4} strokeDasharray="22 12" opacity={found * blink} transform={`translate(291 95) scale(${lerp(1.5, 1, found)}) translate(-291 -95)`} />}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150 + scanY, height: 4, background: "rgba(100,210,255,0.95)", boxShadow: "0 0 30px 8px rgba(100,210,255,0.45)", opacity: scanY < 560 ? 1 : 0 }} />
      {found > 0 && <div style={{ position: "absolute", right: 30, top: 80, padding: "10px 20px", borderRadius: 16, background: L.red, color: "#fff", fontSize: 24, fontWeight: 800, letterSpacing: "0.08em", opacity: found, transform: `scale(${lerp(1.3, 1, found)})` }}>METALL</div>}
    </div>
    {kc > 0 && <div style={{ position: "absolute", left: 1080, top: lerp(1150, 560, cl(kc)), width: 620, height: 390, borderRadius: 32, background: "linear-gradient(160deg,#1c1c1e,#000)", boxShadow: "0 30px 80px rgba(0,0,0,0.4)", overflow: "hidden", color: "#fff", fontFamily: SANS }}>
      <div style={{ position: "absolute", left: 36, top: 28, fontSize: 30, fontWeight: 800 }}>Autoschlüssel</div>
      <div style={{ position: "absolute", left: 36, top: 70, fontSize: 22, color: "rgba(255,255,255,0.55)", fontWeight: 600 }}>Geländewagen · Schwarz</div>
      <div style={{ position: "absolute", left: 130, top: 170 }}><Suv /></div>
      {unlock > 0 && <div style={{ position: "absolute", left: 310 - 300 * unlock, top: 220 - 300 * unlock, width: 600 * unlock, height: 600 * unlock, borderRadius: "50%", border: "4px solid rgba(48,209,88,0.8)", opacity: 1 - unlock }} />}
    </div>}
  </>);
};
const C5: CK[] = [[12.5, 1.3, 600, 420], [12.95, 1.25, 1340, 380], [13.6, 1.0, 960, 520], [14.1, 1.0, 960, 540], [14.9, 1.04, 980, 560]];

// 7 · „Eine Frage der Zeit, bis der Täter dich sieht“ → messages typed & sent in two bubbles, „Gelesen“ on „sieht“
const S6: React.FC<{ t: number }> = ({ t }) => {
  const send1 = WS(6, 4) - 0.12, send2 = WS(6, 8) + 0.22;
  const b1 = spring(t, send1, 0.45), b2 = spring(t, send2, 0.45); const read = pr(t, send2 + 0.15, send2 + 0.3);
  const phase2 = t >= send1;
  const Bub: React.FC<{ k: number; from: number; to?: number }> = ({ k, from, to }) => (
    <div style={{ alignSelf: "flex-end", maxWidth: 820, padding: "20px 32px", borderRadius: 40, background: L.blue, transform: `translateY(${(1 - cl(k)) * 70}px) scale(${lerp(0.85, 1, cl(k))})`, transformOrigin: "100% 100%", opacity: cl(k * 3), marginTop: 12 }}>
      <Words t={99} i={6} from={from} to={to} size={50} ink="#ffffff" acc={{ täter: { italic: true, color: "#ffffff" } }} />
    </div>
  );
  return (
    <Box x={360} y={70} w={1200} h={940} r={56}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 170, borderBottom: `1px solid ${L.sep}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f9f9fb" }}>
        <div style={{ width: 76, height: 76, borderRadius: 38, background: "linear-gradient(160deg,#c7c7cc,#8e8e93)", color: "#fff", fontWeight: 800, fontSize: 34, display: "flex", alignItems: "center", justifyContent: "center" }}>?</div>
        <div style={{ fontSize: 24, fontWeight: 600, marginTop: 8 }}>Unbekannt ›</div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, bottom: 170, display: "flex", flexDirection: "column" }}>
        <div style={{ alignSelf: "center", fontSize: 20, color: L.grey, fontWeight: 600, marginBottom: 16 }}>Heute 23:58</div>
        {b1 > 0 && <Bub k={b1} from={0} to={4} />}
        {b2 > 0 && <Bub k={b2} from={4} />}
        <div style={{ alignSelf: "flex-end", fontSize: 20, color: L.grey, fontWeight: 600, marginTop: 8, height: 26, opacity: b2 > 0 ? 1 : 0 }}>{read > 0 ? "Gelesen 23:59" : "Zugestellt"}</div>
        <div style={{ alignSelf: "flex-start", marginTop: 6, padding: "18px 26px", borderRadius: 34, background: "#e9e9eb", display: "flex", gap: 10, opacity: read }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 8, background: "#8e8e93", opacity: 0.4 + 0.6 * Math.max(0, Math.sin(t * 8 - i * 0.9)) }} />)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, bottom: 40, minHeight: 96, borderRadius: 48, border: `2px solid ${L.sep}`, padding: "18px 110px 18px 36px", display: "flex", alignItems: "center" }}>
        {phase2 ? (t < send2 ? <Words t={t} i={6} from={4} size={50} mode="type" acc={{ täter: { italic: true, color: L.red } }} /> : <span style={{ fontSize: 40, color: L.up, fontWeight: 500 }}>Nachricht</span>)
          : <Words t={t} i={6} to={4} size={50} mode="type" />}
        <div style={{ position: "absolute", right: 14, top: "50%", marginTop: -34, width: 68, height: 68, borderRadius: 34, background: L.blue, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
    </Box>
  );
};
const C6: CK[] = [[14.9, 1.55, 860, 950], [15.8, 1.5, 880, 945], [16.2, 1.12, 960, 760], [16.6, 1.4, 860, 950], [17.2, 1.4, 880, 945], [17.6, 1.15, 1000, 700]];

// 8 · „Und du auf der Straße stirbst so wie Peter de Vries“ → search; on his name a factual knowledge card:
//     Peter R. de Vries – Dutch crime reporter (1956–2021). No depiction of the person or his death.
const S7: React.FC<{ t: number }> = ({ t }) => {
  const k = spring(t, WS(7, 8) - 0.1, 0.6); const sk = (i: number) => eo(pr(t, LS(7) + 0.1 + i * 0.12, LS(7) + 0.4 + i * 0.12)) * (1 - eo(pr(t, WS(7, 8) - 0.15, WS(7, 8) + 0.1)));
  const rows: [string, string][] = [["Lebensdaten", "1956 – 2021"], ["Bekannt für", "TV-Sendung „Peter R. de Vries, misdaadverslaggever“ (1995–2012)"], ["Recherchen", "Heineken-Entführung · ungelöste Kriminalfälle"], ["Auszeichnung", "International Emmy Award (2008)"]];
  return (<>
    <Box x={210} y={80} w={1500} h={250} r={46}>
      <div style={{ position: "absolute", left: 40, top: 40, right: 40, display: "flex", gap: 24 }}>
        <svg width={46} height={46} viewBox="0 0 24 24" style={{ flexShrink: 0, marginTop: 10 }}><circle cx={10} cy={10} r={6.5} stroke={L.grey} strokeWidth={2.6} fill="none" /><path d="M15 15l5.5 5.5" stroke={L.grey} strokeWidth={2.6} strokeLinecap="round" /></svg>
        <Words t={t} i={7} size={64} style={{ width: 1360 }} acc={{ peter: { italic: true }, de: { italic: true }, vries: { italic: true } }} />
      </div>
    </Box>
    {[0, 1, 2].map((i) => <div key={i} style={{ position: "absolute", left: 210, top: 380 + i * 110, width: 1500, height: 90, borderRadius: 26, background: "#fff", boxShadow: SH, opacity: sk(i), display: "flex", alignItems: "center", gap: 24, padding: "0 30px" }}>
      <div style={{ width: 46, height: 46, borderRadius: 12, background: L.fill }} /><div style={{ height: 18, width: 500 - i * 90, borderRadius: 9, background: L.sep }} /></div>)}
    <Box x={210} y={lerp(1150, 370, cl(k))} w={1500} h={620} r={46} style={{ opacity: cl(k * 2) }}>
      <div style={{ position: "absolute", left: 44, top: 44, width: 250, height: 250, borderRadius: 36, background: "linear-gradient(160deg,#2c2c2e,#000)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={150} height={150} viewBox="0 0 24 24"><rect x={2.5} y={5} width={19} height={13} rx={2.5} stroke="#fff" strokeWidth={1.4} fill="none" /><path d="M8 21h8M12 18v3" stroke="#fff" strokeWidth={1.4} strokeLinecap="round" /><circle cx={12} cy={11.5} r={3.2} stroke="#ff453a" strokeWidth={1.4} fill="none" /><circle cx={18.3} cy={7.6} r={0.9} fill="#ff453a" /></svg>
      </div>
      <div style={{ position: "absolute", left: 340, top: 50, right: 50 }}>
        <div style={{ fontSize: 62, fontWeight: 800, letterSpacing: "-0.03em" }}>Peter R. de Vries</div>
        <div style={{ fontSize: 30, color: L.grey, fontWeight: 500, marginTop: 4 }}>Niederländischer Kriminalreporter</div>
        <div style={{ marginTop: 30 }}>
          {rows.map(([l, v], i) => { const kk = eo(pr(t, WS(7, 8) + 0.15 + i * 0.12, WS(7, 8) + 0.45 + i * 0.12)); return (
            <div key={i} style={{ minHeight: 70, display: "flex", alignItems: "center", gap: 30, borderBottom: i < 3 ? `1px solid ${L.sep}` : "none", fontSize: 28, opacity: kk, transform: `translateY(${(1 - kk) * 16}px)` }}>
              <span style={{ width: 220, flexShrink: 0, color: L.grey, fontWeight: 500 }}>{l}</span><span style={{ fontWeight: 600 }}>{v}</span></div>); })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 44, top: 330, width: 250, fontSize: 22, color: L.grey, fontWeight: 600, lineHeight: 1.35 }}>Investigativ­journalist · Amsterdam</div>
    </Box>
  </>);
};
const C7: CK[] = [[17.3, 1.3, 760, 210], [18.6, 1.22, 860, 230], [19.25, 1.0, 960, 540], [20.6, 1.08, 960, 560]];

/* ───────── master ───────── */
const SC: { C: React.FC<{ t: number }>; cam: CK[]; dark: boolean; bg: string }[] = [
  { C: S0, cam: C0, dark: true, bg: "#000000" },
  { C: S1, cam: C1, dark: false, bg: "#eef0f4" },
  { C: S2, cam: C2, dark: false, bg: "#f2f2f7" },
  { C: S3, cam: C3, dark: false, bg: "#efe6d6" },
  { C: S4, cam: C4, dark: true, bg: "#030504" },
  { C: S5, cam: C5, dark: false, bg: "#f4f1ec" },
  { C: S6, cam: C6, dark: false, bg: "#eaf1fb" },
  { C: S7, cam: C7, dark: false, bg: "#f2f2f7" },
];
const N = SC.length; const END = 20.25;
const cut = (i: number) => (i >= N ? END : LS(i) - 0.12); // scene i lives [cut(i), cut(i+1)], crossfading ±0.2 s

export const Sadiq: React.FC = () => {
  const t = useT();
  // shared background colour (scenes are transparent → transitions really overlap)
  let rgb = hex(SC[0].bg), darkW = 1;
  const to = (c: string, k: number) => { const B = hex(c); rgb = rgb.map((v, j) => v + (B[j] - v) * k); };
  for (let i = 1; i < N; i++) { const k = eio(pr(t, cut(i) - 0.2, cut(i) + 0.2)); to(SC[i].bg, k); darkW = lerp(darkW, SC[i].dark ? 1 : 0, k); }
  const endK = eo(pr(t, END, END + 0.55)); to("#f5f5f7", endK); darkW = lerp(darkW, 0, endK);
  const bg = `rgb(${rgb.map(Math.round).join(",")})`;
  const grey = eo(pr(t, WS(7, 10), WS(7, 10) + 0.9)) * (1 - endK) * 0.85;
  const intro = pr(t, 0, 0.3);
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <Audio src={staticFile("sadiq.mp3")} />
      <AbsoluteFill style={{ filter: grey > 0.01 ? `grayscale(${grey})` : undefined, opacity: intro }}>
        {SC.map((s, i) => {
          const a = cut(i) - 0.2, b = cut(i + 1) + 0.2; if (t < a || t >= b) return null;
          const inK = i === 0 ? 1 : eo(pr(t, a, a + 0.4)); const out = i === N - 1 ? eo(pr(t, END - 0.3, END + 0.1)) : eio(pr(t, b - 0.4, b));
          const sc = lerp(0.96, 1, inK) * lerp(1, 1.07, out);
          return (
            <AbsoluteFill key={i} style={{ opacity: inK * (1 - out), filter: (1 - inK) + out > 0.01 ? `blur(${((1 - inK) + out) * 16}px)` : undefined, transform: `scale(${sc})` }}>
              <Cam t={t} k={s.cam}><s.C t={t} /></Cam>
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
      {endK > 0 && <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", opacity: endK }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 124, letterSpacing: "-0.05em", color: L.ink, transform: `scale(${lerp(0.94, 1, endK)})`, filter: `blur(${(1 - endK) * 10}px)` }}>
          visualx<span style={{ background: "linear-gradient(90deg,#5e5ce6,#0a84ff 35%,#30d158 70%,#ffd60a)", WebkitBackgroundClip: "text", color: "transparent" }}>.mp4</span></div>
      </AbsoluteFill>}
      <AbsoluteFill style={{ opacity: lerp(0.35, 1, darkW) }}><Grain /></AbsoluteFill>
      <div style={{ position: "absolute", left: 44, bottom: 34, fontFamily: SANS, fontSize: 30, fontWeight: 600, letterSpacing: "0.01em", color: darkW > 0.5 ? "rgba(255,255,255,0.45)" : "rgba(0,0,0,0.38)" }}>@visualx.mp4</div>
    </AbsoluteFill>
  );
};
