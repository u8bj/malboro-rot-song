"""Person matte for the music video: MODNet (Apache-2.0) per frame at 60 fps, temporally smoothed.
usage: python scripts/mv_segment.py <model.onnx> <src.mp4> <mask_out.mp4> [W H]  (portrait sources: 1080 1920)"""
import onnxruntime as ort, numpy as np, subprocess, sys
from PIL import Image
M, SRC, OUT = sys.argv[1:4]; W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1920, 1080)
IW, IH = (896, 512) if W > H else (512, 896)
sess = ort.InferenceSession(M, providers=["CPUExecutionProvider"]); name = sess.get_inputs()[0].name
dec = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", SRC, "-vf", f"fps=60,scale={IW}:{IH}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-r", "60", "-i", "-", "-c:v", "libx264", "-crf", "8", "-pix_fmt", "yuv420p", OUT], stdin=subprocess.PIPE)
prev = None; n = 0
while True:
    raw = dec.stdout.read(IW * IH * 3)
    if len(raw) < IW * IH * 3: break
    x = np.frombuffer(raw, np.uint8).reshape(IH, IW, 3).astype(np.float32) / 127.5 - 1
    m = sess.run(None, {name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    prev = m if prev is None else 0.55 * m + 0.45 * prev          # temporal smoothing against flicker
    mm = np.clip((prev - 0.08) / 0.84, 0, 1)                         # tighten soft edges a little
    big = np.array(Image.fromarray((mm * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC))
    enc.stdin.write(big.tobytes()); n += 1
enc.stdin.close(); enc.wait(); print("frames", n)
