"""ElevenLabs sound effects, cached. usage: python scripts/sfx_gen.py <spec.json> <out_dir>; spec: [{"id","text","dur","inf"}]"""
import json, sys, os, urllib.request
spec, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
for s in json.load(open(spec)):
    p = os.path.join(out, s["id"] + ".mp3")
    if os.path.exists(p): continue
    body = json.dumps({"text": s["text"], "duration_seconds": s["dur"], "prompt_influence": s.get("inf", 0.6)}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", data=body, headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
    open(p, "wb").write(urllib.request.urlopen(req).read()); print("ok", s["id"])
