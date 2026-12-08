"""Clean master for the Demon Slayer edit: the user's song untouched (no pitch, no stutter, no speed changes),
only a gentle low-end lift from the first drop on and a clean sub impact on the two drops. Writes audio/ds/master.mp3."""
import numpy as np, librosa, soundfile as sf, subprocess
from scipy.signal import butter, sosfilt
SR = 44100; BEAT = 0.4545; BAR = 4 * BEAT; D0 = 9.579
y, _ = librosa.load("audio/ds/song.mp3", sr=SR, mono=False)
if y.ndim == 1: y = np.stack([y, y])
low = sosfilt(butter(2, 100 / (SR / 2), output="sos"), y, axis=-1)
g = np.zeros(y.shape[1]); i0 = int((D0 - 0.05) * SR); g[i0:] = 1; g = np.convolve(g, np.ones(2000) / 2000, mode="same")
y = y + 0.45 * low * g                                   # +~3 dB low end after the drop
def sub(dur=1.4, f0=70, f1=36):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-tt * 14)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 2.6) * np.minimum(1, tt / 0.004); return np.stack([s, s])
for t0, gain in [(D0, 0.42), (D0 + 8 * BAR, 0.42)]:     # drop 1 + drop 2
    s = sub(); i = int(t0 * SR); y[:, i:i + s.shape[1]] += s[:, : y.shape[1] - i] * gain
y = np.tanh(y * 1.05) / np.tanh(1.05)
sf.write("audio/ds/master_pre.wav", y.T.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "audio/ds/master_pre.wav", "-af", "loudnorm=I=-11.5:TP=-1.0:LRA=9", "-ar", "48000", "-c:a", "libmp3lame", "-b:a", "320k", "audio/ds/master.mp3"], check=True)
print("ok", y.shape[1] / SR)
