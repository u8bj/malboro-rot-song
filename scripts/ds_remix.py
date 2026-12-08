"""Montage remix of the user's song (Fortnite-montage / anime-edit style). All edits are quantised to the song's own grid:
132 BPM (beat 0.4545 s), bar 1.818 s, first drop downbeat 9.579 s. Output timeline == source timeline from the drop on,
so picture and sound share one clock. Writes audio/ds/remix.mp3 and ds/remix_events.json (for the video)."""
import json, numpy as np, librosa, soundfile as sf, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; BEAT = 0.4545; BAR = 4 * BEAT; D0 = 9.579
y, _ = librosa.load("audio/ds/song.mp3", sr=SR, mono=False)
if y.ndim == 1: y = np.stack([y, y])
src = y.copy(); out = y.copy(); N = out.shape[1]; L = N / SR
bar = lambda n: D0 + n * BAR                      # bar n downbeat (bar 0 = first drop)
ev = []                                            # events for the video
rng = np.random.default_rng(5)

def S(t): return int(round(t * SR))
def seg(a, b, x=src): return x[:, S(a):S(b)].copy()
def lp(x, f, o=4): return sosfilt(butter(o, min(f, SR / 2 - 100) / (SR / 2), output="sos"), x, axis=-1)
def hp(x, f, o=4): return sosfilt(butter(o, max(f, 20) / (SR / 2), "high", output="sos"), x, axis=-1)
def fade(x, ms=4):
    n = min(int(ms / 1000 * SR), x.shape[1] // 2)
    if n > 0: x[:, :n] *= np.linspace(0, 1, n); x[:, -n:] *= np.linspace(1, 0, n)
    return x
def put(t0, x, mode="replace", g=1.0):
    i = S(t0); j = min(N, i + x.shape[1]); x = x[:, : j - i]
    if mode == "replace": out[:, i:j] = x * g
    else: out[:, i:j] += x * g
def sweep(x, f0, f1, kind="lp", blk=1024):  # time-varying filter, exponential sweep
    o = np.zeros_like(x); n = x.shape[1]
    for i in range(0, n, blk):
        f = f0 * (f1 / f0) ** (i / max(1, n)); a = max(0, i - 4096)
        o[:, i:i + blk] = (lp if kind == "lp" else hp)(x[:, a:i + blk], f)[:, i - a:]
    return o
def varispeed(x, rate):  # tape-style: speed and pitch together
    n = int(x.shape[1] / rate); idx = np.arange(n) * rate
    return np.stack([np.interp(idx, np.arange(x.shape[1]), c) for c in x])
def ramp_speed(x, r0, r1, n_out):  # speed changes linearly over the output length (tape stop / spin up)
    r = np.linspace(r0, r1, n_out); pos = np.cumsum(r); pos = pos - pos[0]; pos = np.clip(pos, 0, x.shape[1] - 1)
    return np.stack([np.interp(pos, np.arange(x.shape[1]), c) for c in x])
def reverb(x, sec=2.2, wet=0.5):
    n = int(sec * SR); ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 6, n)); ir = lp(ir, 5000, 2)
    ir /= np.sqrt(np.sum(ir ** 2))
    return np.stack([fftconvolve(c, ir * (1 if k == 0 else -1) )[: x.shape[1] + n] for k, c in enumerate(x)]) * wet
def echo(x, delay, fb=0.45, taps=5):
    d = int(delay * SR); o = np.zeros((2, x.shape[1] + d * taps))
    for k in range(taps): o[:, k * d:k * d + x.shape[1]] += x * (fb ** k) * (1 if k == 0 else 0.9)
    return o
def sub808(dur=0.9, f0=62, f1=38, drive=3.0):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-tt * 18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2); s = np.tanh(s * drive) / np.tanh(drive)
    click = hp(rng.standard_normal(int(0.012 * SR)), 2000, 2) * np.linspace(1, 0, int(0.012 * SR)) * 0.4
    s[: len(click)] += click; return np.stack([s, s])

# ═════ 1 · INTRO (0 → 7.70): filter opens, reverb throws on line ends ═════
ints = seg(0, 2.2); put(0, sweep(ints, 700, 18000, "lp"))
for w_end, w_start in [(3.05, 2.86), (7.2, 6.76)]:
    tail = reverb(seg(w_start, w_end), 2.6, 0.55); put(w_start, tail, "add"); ev.append({"t": w_start, "type": "reverbThrow"})

# ═════ 2 · BUILD (bar -1: 7.761 → 9.579): stutter on „wärst“, pitch rising, HPF opening, reverse swell, gap ═════
b0 = bar(-1); chunk_src = 6.76  # „wärst“
pattern = [(0.5, 2), (0.25, 4), (0.125, 4), (0.0625, 4)]  # (beat fraction, repeats)
t = b0; k = 0; total = sum(f * r for f, r in pattern) * BEAT
for frac, reps in pattern:
    for r in range(reps):
        d = frac * BEAT; c = seg(chunk_src, chunk_src + d)
        semis = 9 * (t - b0) / total
        c = np.stack([librosa.effects.pitch_shift(ch, sr=SR, n_steps=semis) for ch in c]) if semis > 0.3 else c
        c = hp(c, 150 * (1 + 12 * (t - b0) / total)); c = fade(c, 3)
        put(t, c); ev.append({"t": round(t, 4), "type": "stutter", "len": round(d, 4), "i": k, "src": chunk_src}); t += d; k += 1
put(t, np.zeros((2, S(bar(0)) - S(t))))  # silence gap before the drop
ev.append({"t": round(t, 4), "type": "gap"})
rev = seg(bar(0), bar(0) + BEAT)[:, ::-1].copy(); rev *= np.linspace(0, 1, rev.shape[1]) ** 2
put(bar(0) - rev.shape[1] / SR, rev, "add", 0.9); ev.append({"t": round(bar(0) - BEAT, 4), "type": "reverse", "len": BEAT})

# ═════ helpers for drop sections ═════
def drop_section(a, b):  # bass boost + sidechain pump + distorted 808 on every bar downbeat
    x = seg(a, b, out); x = x + 0.9 * lp(x, 110, 2)
    n = x.shape[1]; tt = np.arange(n) / SR; env = np.ones(n)
    for kb in range(int((b - a) / BEAT) + 1):
        i = int(kb * BEAT * SR); m = int(0.26 * SR); seg_env = 0.55 + 0.45 * np.linspace(0, 1, m) ** 1.6
        env[i:i + m] = np.minimum(env[i:i + m], seg_env[: len(env[i:i + m])])
    put(a, x * env)
    for kb in range(int(round((b - a) / BAR))): put(a + kb * BAR, sub808(0.9), "add", 0.55); ev.append({"t": round(a + kb * BAR, 4), "type": "bass"})
def beat_repeat(t0, frac, reps, src_t=None, pitch=0.0):
    src_t = t0 if src_t is None else src_t; d = frac * BEAT; tt = t0
    base = seg(src_t, src_t + d, out)
    for r in range(reps):
        c = fade(base.copy(), 3)
        if pitch: c = np.stack([librosa.effects.pitch_shift(ch, sr=SR, n_steps=pitch * r / max(1, reps - 1)) for ch in c])
        put(tt, c); ev.append({"t": round(tt, 4), "type": "repeat", "len": round(d, 4), "i": r, "src": round(src_t, 4)}); tt += d
    return tt

# ═════ 3 · DROP 1 (bars 0–2) ═════
put(bar(0), sub808(1.6, 80, 32, 4.0), "add", 0.95); ev.append({"t": bar(0), "type": "drop"})
drop_section(bar(0), bar(3))
# last beat of bar 2: 1/2-beat repeat ×2 → stutter feel into the muffled part
beat_repeat(bar(3) - BEAT, 0.25, 4, src_t=bar(3) - BEAT)

# ═════ 4 · bar 3: low-pass closes (under water) ═════
x = seg(bar(3), bar(4), out); put(bar(3), sweep(x, 16000, 450, "lp")); ev.append({"t": bar(3), "type": "lpfDown", "len": BAR})
# ═════ 5 · bar 4: HALF-TIME pitch-down (half speed, one octave down), backspin on the last half beat ═════
half = varispeed(seg(bar(4), bar(4) + BAR / 2), 0.5); half = lp(half, 2500, 2) * 1.15
put(bar(4), fade(half[:, : S(BAR - BEAT / 2)], 6)); ev.append({"t": bar(4), "type": "halftime", "len": BAR - BEAT / 2})
bs_src = seg(bar(4) + BAR / 2 - BEAT, bar(4) + BAR / 2)[:, ::-1]
spin = ramp_speed(bs_src, 0.6, 3.5, S(BEAT / 2)); spin *= np.linspace(1, 0.3, spin.shape[1])
put(bar(5) - BEAT / 2, fade(spin, 3)); ev.append({"t": round(bar(5) - BEAT / 2, 4), "type": "backspin", "len": BEAT / 2})
# ═════ 6 · bar 5: comeback ═════
put(bar(5), sub808(1.2, 70, 34, 3.5), "add", 0.8); ev.append({"t": bar(5), "type": "impact"})
drop_section(bar(5), bar(6))
# ═════ 7 · bar 6: high-pass build ═════
x = seg(bar(6), bar(7), out); put(bar(6), sweep(x, 40, 900, "hp")); ev.append({"t": bar(6), "type": "hpfUp", "len": BAR})
# ═════ 8 · bar 7: DOUBLE-TIME (whole bar squeezed into 2 beats), then 1/8 stutter rising, reverse swell, gap ═════
dbl = np.stack([librosa.effects.time_stretch(ch, rate=2.0) for ch in seg(bar(7), bar(8))])
put(bar(7), fade(hp(dbl, 300), 4)[:, : S(2 * BEAT)]); ev.append({"t": bar(7), "type": "doubletime", "len": 2 * BEAT})
t = bar(7) + 2 * BEAT
for r in range(8):  # 1/8-beat stutter climbing
    d = BEAT / 8 if r < 4 else BEAT / 8; c = seg(bar(8) - 3 * BEAT, bar(8) - 3 * BEAT + d)
    c = np.stack([librosa.effects.pitch_shift(ch, sr=SR, n_steps=1.5 * r) for ch in c]); c = fade(hp(c, 400 + 300 * r), 3)
    put(t, c); ev.append({"t": round(t, 4), "type": "stutter", "len": round(d, 4), "i": r, "src": round(bar(8) - 3 * BEAT, 4)}); t += d
put(t, np.zeros((2, S(bar(8)) - S(t)))); ev.append({"t": round(t, 4), "type": "gap"})
rev = seg(bar(8), bar(8) + BEAT)[:, ::-1].copy(); rev *= np.linspace(0, 1, rev.shape[1]) ** 2
put(bar(8) - rev.shape[1] / SR, rev, "add", 0.9); ev.append({"t": round(bar(8) - BEAT, 4), "type": "reverse", "len": BEAT})

# ═════ 9 · DROP 2 (bars 8–10): bass, pump, rhythmic 16th gate in bar 9, musical repeat in bar 10 ═════
put(bar(8), sub808(1.6, 85, 30, 4.5), "add", 1.0); ev.append({"t": bar(8), "type": "drop"})
drop_section(bar(8), bar(11))
gate = [1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1]
x = seg(bar(9), bar(10), out); n16 = x.shape[1] // 16; env = np.ones(x.shape[1])
for i, gv in enumerate(gate):
    if not gv: env[i * n16:(i + 1) * n16] = 0.04; ev.append({"t": round(bar(9) + i * BEAT / 4, 4), "type": "chop", "len": BEAT / 4})
env = np.convolve(env, np.ones(200) / 200, mode="same"); put(bar(9), x * env)
# bar 10: beats 3–4 repeat beats 1–2 (a musical repeat), last half beat 1/16 roll
rep = seg(bar(10), bar(10) + 2 * BEAT, out); put(bar(10) + 2 * BEAT, fade(rep.copy(), 4)); ev.append({"t": round(bar(10) + 2 * BEAT, 4), "type": "phraseRepeat", "src": bar(10), "len": 2 * BEAT})
beat_repeat(bar(11) - BEAT / 2, 0.0625, 8, src_t=bar(10), pitch=-5)

# ═════ 10 · bars 11–13: calm – echo throws, slow low-pass breathing, VINYL STOP into the outro ═════
x = seg(bar(11), bar(13), out); put(bar(11), sweep(x, 2500, 16000, "lp")); ev.append({"t": bar(11), "type": "lpfUp", "len": 2 * BAR})
for tw in [bar(11) + 2.2 * BEAT, bar(12) + 2.9 * BEAT]:  # echo throws on vocal phrase ends
    put(tw, echo(seg(tw, tw + BEAT / 2, out), BEAT / 2, 0.5, 5)[:, S(BEAT / 2):] * 0.8, "add"); ev.append({"t": round(tw, 4), "type": "echoThrow"})
vs = ramp_speed(seg(bar(14) - BEAT * 1.5, bar(14), out), 1.0, 0.0, S(BEAT * 1.5)); vs = lp(vs, 3000, 2)
put(bar(14) - BEAT * 1.5, fade(vs, 3)); ev.append({"t": round(bar(14) - BEAT * 1.5, 4), "type": "vinylStop", "len": BEAT * 1.5})
# ═════ 11 · OUTRO (bar 14 → end): comeback hit, bass, last word echo, gentle end ═════
put(bar(14), sub808(1.4, 75, 32, 3.5), "add", 0.85); ev.append({"t": bar(14), "type": "impact"})
drop_section(bar(14), bar(17))
lw = 38.06; put(lw, echo(seg(lw, lw + 0.5, out), BEAT, 0.5, 6)[:, S(0.5):] * 0.7, "add"); ev.append({"t": lw, "type": "echoThrow"})
tail_n = S(1.2); out = np.concatenate([out, np.zeros((2, tail_n))], axis=1); N = out.shape[1]
put(lw + 0.5, reverb(seg(lw, lw + 0.6, src), 2.5, 0.35), "add")
out[:, -S(2.0):] *= np.linspace(1, 0, S(2.0)) ** 1.5

# ═════ master: glue + soft clip + loudness ═════
out = np.tanh(out * 1.15) / np.tanh(1.15)
sf.write("audio/ds/remix_pre.wav", out.T.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "audio/ds/remix_pre.wav", "-af", "loudnorm=I=-11:TP=-1.0:LRA=8", "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "320k", "audio/ds/remix.mp3"], check=True)
json.dump({"beat": BEAT, "bar": BAR, "d0": D0, "len": round(out.shape[1] / SR, 3), "events": sorted(ev, key=lambda e: e["t"])}, open("ds/remix_events.json", "w"), indent=1)
print("remix ok", round(out.shape[1] / SR, 2), "s,", len(ev), "events")
