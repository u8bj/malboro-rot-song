"""Still-image cutouts. person: MODNet (Apache-2.0) matte → RGBA png. white: flood-fill a near-white studio background from the borders.
usage: python scripts/cutout_image.py person <model.onnx> <src> <out.png> | white <src> <out.png>"""
import sys, numpy as np
from PIL import Image, ImageFilter
mode = sys.argv[1]
if mode == "person":
    import onnxruntime as ort
    M, SRC, OUT = sys.argv[2:5]
    im = Image.open(SRC).convert("RGB"); W, H = im.size
    h = 512; w = int(round(W / H * h / 32) * 32)
    x = np.asarray(im.resize((w, h), Image.BICUBIC), np.float32) / 127.5 - 1
    s = ort.InferenceSession(M, providers=["CPUExecutionProvider"])
    m = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0, 0]
    a = Image.fromarray((np.clip((m - 0.06) / 0.88, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
else:
    SRC, OUT = sys.argv[2:4]
    im = Image.open(SRC).convert("RGB"); W, H = im.size
    rgb = np.asarray(im, np.int16); bg = (rgb.min(2) > 232) & (np.ptp(rgb, 2) < 14)
    from scipy import ndimage
    lab, _ = ndimage.label(bg); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(edge)); fg = ndimage.binary_fill_holes(ndimage.binary_opening(fg, iterations=1))
    a = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
out = im.convert("RGBA"); out.putalpha(a); out.save(OUT); print(OUT, out.size)
