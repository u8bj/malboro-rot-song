"""BATAL premium ad – original score (synthesised, no samples) + sound design + ElevenLabs VO, mixed to one master.
Everything is placed from viral/batal2/timeline.json so sound and picture share one clock.
Writes audio/batal2/master.mp3 (-14 LUFS, true peak -1 dBTP)."""
import json, numpy as np, soundfile as sf, librosa, subprocess, os
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; T = json.load(open("viral/batal2/timeline.json")); END = T["end"]; N = int(END * SR); B = T["beat"]
S = T["scenes"]; VO = T["vo"]; rng = np.random.default_rng(11)
def lp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), "high", output="sos"), x)
def bp(x, a, b): return sosfilt(butter(2, [a / (SR / 2), b / (SR / 2)], "band", output="sos"), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def st(): return np.zeros((N, 2))
def add(buf, t0, sig, g=1.0, pan=0.0):
    if sig.ndim == 1: sig = np.stack([sig * np.sqrt((1 - pan) / 2) * 1.414, sig * np.sqrt((1 + pan) / 2) * 1.414], 1)
    i = int(round(t0 * SR)); j = min(N, i + len(sig))
    if i < 0: sig = sig[-i:]; i = 0; j = min(N, len(sig))
    if i < N: buf[i:j] += sig[: j - i] * g
def saw(f, n, ph=0.0): p = (np.arange(n) * f / SR + ph) % 1; return 2 * p - 1
def env_adsr(n, a, d, s, r):
    e = np.full(n, float(s)); ia, idd, ir = int(a * SR), int(d * SR), int(r * SR)
    e[:ia] = np.linspace(0, 1, ia); e[ia:ia + idd] = np.linspace(1, s, len(e[ia:ia + idd])); e[-ir:] *= np.linspace(1, 0, ir); return e
def reverb(x, sec=2.4, wet=0.3):
    n = int(sec * SR); ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n)); ir = lp(ir, 6000)
    l = fftconvolve(x, ir)[: len(x)]; r = fftconvolve(x, np.roll(ir, 113))[: len(x)]
    return np.stack([x, x], 1) * (1 - wet) + np.stack([l, r], 1) / np.abs(ir).sum() * 18 * wet
tt = np.arange(N) / SR
def ramp(points):  # piecewise-linear automation [(t, v), ...]
    xs, ys = zip(*points); return np.interp(tt, xs, ys)

# ───────── SCORE ─────────
music = st()
# 1 · dark pad, D minor (add9) – lowpass opens through the film, swells at reveals
chord = [38, 45, 50, 53, 57, 64]
padL = sum(saw(hz(m) * (1 - 0.003), N, 0.1 * k) for k, m in enumerate(chord)); padR = sum(saw(hz(m) * (1 + 0.003), N, 0.37 * k) for k, m in enumerate(chord))
cut = ramp([(0, 250), (2.3, 600), (6.6, 900), (23.4, 1600), (29, 1100), (37.4, 2000), (END, 600)])
def tv_lp(x):  # time-varying lowpass in blocks
    out = np.zeros_like(x); blk = 4800
    for i in range(0, len(x), blk): out[i:i + blk] = lp(x[max(0, i - 4800):i + blk], float(cut[i]))[-len(x[i:i + blk]):]
    return out
pad = np.stack([tv_lp(padL), tv_lp(padR)], 1) * 0.035
pad *= ramp([(0, 0), (1.5, 0.5), (2.3, 1), (6.6, 0.9), (37.4, 1.1), (END - 1.5, 0.8), (END, 0)])[:, None]
music += pad
# 2 · sub drone + beam hum
music += np.stack([np.sin(2 * np.pi * hz(26) * tt)] * 2, 1) * 0.06 * ramp([(0, 0), (2, 0.6), (2.3, 1), (END - 1, 1), (END, 0)])[:, None]
# 3 · pulse bass (8ths) from the Galaxy reveal, sidechained by the kick
bassline = [38, 38, 41, 36]  # D D F C per bar
def bass_note(m, n):
    s = saw(hz(m), n) * 0.6 + np.sin(2 * np.pi * hz(m - 12) * np.arange(n) / SR)
    return lp(s, 420) * env_adsr(n, 0.005, 0.12, 0.6, 0.06)
t0 = S["galaxy"]
while t0 < S["outro"] - 0.01:
    bar = int((t0 - S["galaxy"]) / (8 * B)) % 4
    for k in range(8):
        if S["how"] <= t0 < S["outro"] and k % 2: continue
        add(music, t0 + k * B / 2, bass_note(bassline[bar], int(B / 2 * SR * 0.9)), 0.09)
    t0 += 4 * B
# 4 · arpeggio (16ths), ping-pong, enters 12.2 (travis), brighter at mystery
arp_notes = [62, 65, 69, 72, 74, 72, 69, 65]
t0 = S["travis"]; i = 0
while t0 < S["outro"] - 0.01:
    n = int(B / 4 * SR); m = arp_notes[i % 8] + (12 if S["mystery"] <= t0 < S["how"] and i % 4 == 0 else 0)
    s = (saw(hz(m), n) * 0.5 + np.sin(2 * np.pi * hz(m) * np.arange(n) / SR)) * np.exp(-np.arange(n) / SR * 14)
    s = lp(s, 2400 if t0 < S["mystery"] else 4200)
    add(music, t0, s, 0.028, pan=-0.45 if i % 2 else 0.45); add(music, t0 + B * 0.75, s, 0.011, pan=0.45 if i % 2 else -0.45)
    t0 += B / 4; i += 1
# 5 · drums
def kick():
    n = int(0.5 * SR); f = 42 + 110 * np.exp(-np.arange(n) / SR * 32); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-np.arange(n) / SR * 7)
    return np.tanh(s * 1.6)
def clap():
    n = int(0.35 * SR); nz = bp(rng.standard_normal(n), 900, 4000); e = np.zeros(n)
    for o in (0, 0.012, 0.024): e[int(o * SR):] += np.exp(-np.arange(n - int(o * SR)) / SR * 22)
    return nz * e * 0.6
def hat(open_=False):
    n = int((0.25 if open_ else 0.06) * SR); return hp(rng.standard_normal(n), 7000) * np.exp(-np.arange(n) / SR * (9 if open_ else 60))
drums = st(); t0 = S["galaxy"]; b = 0
while t0 < S["outro"] - 0.01:
    sec_full = t0 >= S["travis"]; peak = S["mystery"] <= t0 < S["how"]; calm = t0 >= S["how"]
    if b % 2 == 0 or peak: add(drums, t0, kick(), 0.5)
    if sec_full and b % 2 == 1 and not calm: add(drums, t0, clap(), 0.22, pan=0.05)
    if sec_full: add(drums, t0 + B / 2, hat(b % 4 == 3), 0.06 if not peak else 0.09, pan=0.3)
    if peak: add(drums, t0 + B / 4, hat(), 0.035, pan=-0.3); add(drums, t0 + 3 * B / 4, hat(), 0.035, pan=-0.3)
    t0 += B; b += 1
music += drums
# sidechain pump on music from kicks
kicks = [S["galaxy"] + k * B for k in range(int((S["outro"] - S["galaxy"]) / B)) if (k % 2 == 0 or S["mystery"] <= S["galaxy"] + k * B < S["how"])]
pump = np.ones(N)
for k in kicks:
    i = int(k * SR); n = int(0.28 * SR); pump[i:i + n] = np.minimum(pump[i:i + n], 0.55 + 0.45 * np.linspace(0, 1, len(pump[i:i + n])) ** 1.5)
music[:, :] *= pump[:, None] ** 0.6
# 6 · risers + reverse swells into the big moments (part of the score)
def noise_riser(d):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); blk = 2400
    for i in range(0, n, blk): out[i:i + blk] = bp(x[max(0, i - 2400):i + blk], 300 + 6000 * (i / n) ** 2, 1200 + 9000 * (i / n) ** 2)[-len(x[i:i + blk]):]
    return out * np.linspace(0, 1, n) ** 2.5
for tgt, d in [(S["galaxy"], 2.4), (S["mystery"], 3.2), (S["outro"], 2.6)]: add(music, tgt - d, noise_riser(d), 0.05)
# outro: music stops on the logo, final chord tail
music[int(S["outro"] * SR):] *= np.linspace(1, 0.0, N - int(S["outro"] * SR))[:, None] ** 0.15
tail = np.zeros(N - int(S["outro"] * SR))
for m in [26, 38, 45, 50, 57, 62]: tail += np.sin(2 * np.pi * hz(m) * np.arange(len(tail)) / SR) * 0.05
tail = lp(tail, 1200) * np.exp(-np.arange(len(tail)) / SR * 0.55) * env_adsr(len(tail), 0.02, 0.1, 1, 0.8)
add(music, S["outro"], reverb(tail, 3.0, 0.5), 0.9)

# ───────── SOUND DESIGN (ElevenLabs studio SFX) ─────────
def load(name):
    y, _ = librosa.load(f"audio/batal2/sfx/{name}.mp3", sr=SR, mono=True)
    y = y / (np.sqrt(np.mean(y[np.abs(y) > 0.02 * np.abs(y).max()] ** 2)) + 1e-9) * 0.12  # loudness-normalise every effect
    if name in ("boom", "logo_impact"):  # keep the hit, tame the long tail
        p = int((PEAK[name] + 1.2) * SR); y[p:] *= np.exp(-np.arange(len(y) - p) / SR * 3.0)
    return y
PEAK = {"boom": 0.71, "reverse": 1.42, "whoosh_deep": 0.41, "swoosh_fast": 0.08, "air_sweep": 0.44, "swish": 0.17, "bass_impact": 1.51, "metal_hit": 0.05,
        "click": 0.05, "ui": 0.15, "riser": 1.8, "bass_drop": 1.78, "metal_res": 0.33, "logo_impact": 0.15, "coins": 0.13, "beam": 2.3}
sfx = st()
def place(name, at, g=1.0, pan=0.0, sweep=None):
    y = load(name)
    if sweep:  # auto-pan through the stereo field in the direction of the on-screen motion
        a, b2 = sweep; p = np.linspace(a, b2, len(y)); sig = np.stack([y * np.sqrt((1 - p) / 2) * 1.414, y * np.sqrt((1 + p) / 2) * 1.414], 1); add(sfx, at - PEAK[name], sig, g)
    else: add(sfx, at - PEAK[name], y, g, pan)
L = S
# intro: beam hum → reverse → logo impact + boom + metallic resonance → text air sweeps
place("beam", 1.9, 0.8); place("reverse", T["logo"], 0.9); place("logo_impact", T["logo"], 1.0); place("boom", T["logo"], 0.7); place("metal_res", T["logo"] + 0.05, 0.6)
place("air_sweep", VO["l1"] + 0.4, 0.9, sweep=(-0.4, 0.4))
# brand: whoosh in (camera pushes right→left), soft clicks on the words
place("whoosh_deep", L["brand"], 0.7, sweep=(0.7, -0.7)); place("air_sweep", VO["n2"] + 0.2, 0.8, sweep=(-0.3, 0.3)); place("click", VO["n2"] + 1.1, 0.7)
# product reveals: reverse whoosh before, deep whoosh on the cut, bass impact on the reveal, metallic hit on the name
dirs = {"galaxy": (-0.8, 0.8), "travis": (0.8, -0.8), "vbucks": (-0.8, 0.8), "mystery": (0.0, 0.0)}
for k in ["galaxy", "travis", "vbucks", "mystery"]:
    t0 = L[k]; place("reverse", t0, 0.55); place("whoosh_deep", t0, 1.2, sweep=dirs[k]); place("bass_impact", t0 + 0.15, 1.6)
place("metal_hit", VO["g1"] + 0.22, 0.8); place("swish", VO["g2"] - 0.1, 0.5, sweep=(0.5, -0.5)); place("metal_res", VO["g2"] + 0.45, 0.35)
place("metal_hit", VO["t1"] + 0.02, 0.8); place("swish", VO["t2"] - 0.1, 0.5, sweep=(-0.5, 0.5)); place("ui", VO["t2"] + 1.1, 0.5)
place("metal_hit", VO["v1"] + 0.02, 0.8); place("coins", VO["v1"] + 0.1, 0.7); place("coins", VO["v2"] + 1.7, 0.55); place("click", VO["v2"] + 0.33, 0.8); place("click", VO["v2"] + 1.7, 0.8)
place("riser", L["mystery"] - 0.05, 0.55); place("bass_drop", L["mystery"] + 0.05, 0.6); place("metal_hit", VO["m1"] + 0.63, 0.85); place("swoosh_fast", L["mystery"] + 1.2, 0.5, sweep=(0.6, -0.6)); place("ui", VO["m2"] + 0.24, 0.5)
# how it works: whoosh into the steps, click per payment chip, UI chime per step
place("whoosh_deep", L["how"], 0.7, sweep=(0.6, -0.6))
for w in [0.44, 1.07, 1.57]: place("click", VO["h1"] + w, 0.9)
place("click", VO["h1"] + 2.0, 0.7); place("ui", VO["h1"] - 0.05, 0.5); place("swoosh_fast", VO["h2"] - 0.15, 0.5, sweep=(-0.6, 0.6)); place("ui", VO["h2"] + 0.86, 0.5)
place("swoosh_fast", VO["h3"] - 0.12, 0.6, sweep=(0.6, -0.6)); place("bass_impact", VO["h3"] + 0.02, 0.45); place("air_sweep", VO["h4"], 0.8)
# outro: reverse → logo impact + boom + resonance, air sweep on the CTA, click on the button
place("reverse", T["logo2"], 0.9); place("logo_impact", T["logo2"], 1.0); place("boom", T["logo2"], 0.6); place("metal_res", T["logo2"] + 0.05, 0.5)
place("air_sweep", VO["l7b"], 0.8); place("click", VO["l7b"] + 1.3, 0.8); place("ui", VO["l7b"] + 1.35, 0.5)

# ───────── VOICE ─────────
vo = st(); act = np.zeros(N)
for k, t0 in VO.items():
    y, _ = librosa.load(f"audio/batal2/vo/{k}.mp3", sr=SR, mono=True)
    y = hp(y, 70); add(vo, t0, y, 1.0); i = int(t0 * SR); act[i:i + len(y)] = np.maximum(act[i:i + len(y)], np.abs(y) > 0.01)
# smooth VO activity → ducking envelope for music (-7 dB) and SFX (-3 dB)
k = int(0.12 * SR); sm = np.convolve(act.astype(float), np.ones(k) / k, mode="same"); sm = np.convolve((sm > 0.05).astype(float), np.ones(int(0.25 * SR)) / int(0.25 * SR), mode="same")
duck_m = 1 - 0.8 * sm; duck_s = 1 - 0.85 * sm
# carve the speech band (1-4 kHz) out of the music while the voice talks
mid = np.stack([bp(music[:, 0], 900, 4200), bp(music[:, 1], 900, 4200)], 1)
music = music - mid * (0.6 * sm)[:, None]
mix = music * duck_m[:, None] * 0.62 + sfx * duck_s[:, None] * 0.55 + vo * 1.15
mix[: int(0.01 * SR)] *= np.linspace(0, 1, int(0.01 * SR))[:, None]; mix[-int(0.4 * SR):] *= np.linspace(1, 0, int(0.4 * SR))[:, None]
mix = np.tanh(mix * 0.95) / 0.95
os.makedirs("audio/batal2/out", exist_ok=True)
sf.write("audio/batal2/out/premaster.wav", mix.astype(np.float32), SR)
sf.write("audio/batal2/out/music_only.wav", (music * duck_m[:, None] * 0.62 + sfx * duck_s[:, None] * 0.75).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "audio/batal2/out/premaster.wav", "-af", "loudnorm=I=-14:TP=-1.0:LRA=9", "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "320k", "audio/batal2/master.mp3"], check=True)
sf.write("audio/batal2/out/sfx_only.wav", (sfx * duck_s[:, None] * 0.55).astype(np.float32), SR); sf.write("audio/batal2/out/bed_only.wav", (music * duck_m[:, None] * 0.62).astype(np.float32), SR)
print("master ok", END)
