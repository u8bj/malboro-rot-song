"""Generate one ElevenLabs take per line (with word timestamps). usage: python scripts/tts_lines.py <voice_id> <lines.json> <out_dir>
lines.json: [{"id": "l1", "text": "..."}]. Writes <out_dir>/<id>.mp3 and <out_dir>/lines.json (with words + duration).
Cached: existing mp3s are not regenerated. API key is injected by the network proxy."""
import json, sys, base64, os, urllib.request, subprocess
vid, src, out = sys.argv[1:4]; os.makedirs(out, exist_ok=True)
lines = json.load(open(src)); res = []
for L in lines:
    mp3 = os.path.join(out, L["id"] + ".mp3"); meta = os.path.join(out, L["id"] + ".json")
    if not os.path.exists(mp3):
        body = json.dumps({"text": L["text"], "model_id": "eleven_multilingual_v2", "voice_settings": {"stability": L.get("stab", 0.5), "similarity_boost": 0.85, "style": L.get("style", 0.3), "use_speaker_boost": True, "speed": L.get("speed", 0.95)}}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128", data=body, headers={"Content-Type": "application/json", "xi-api-key": "proxy-injected"})
        d = json.load(urllib.request.urlopen(req)); open(mp3, "wb").write(base64.b64decode(d["audio_base64"]))
        a = d.get("alignment") or d.get("normalized_alignment"); w, cur, s, e = [], "", None, None
        for c, s0, e0 in zip(a["characters"], a["character_start_times_seconds"], a["character_end_times_seconds"]):
            if c.isspace():
                if cur: w.append({"w": cur, "s": s, "e": e}); cur = ""
                continue
            if not cur: s = s0
            cur += c; e = e0
        if cur: w.append({"w": cur, "s": s, "e": e})
        json.dump(w, open(meta, "w"))
    w = json.load(open(meta)); dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3]))
    res.append({**L, "words": w, "dur": dur}); print(L["id"], round(dur, 2), L["text"])
json.dump(res, open(os.path.join(out, "lines.json"), "w"), indent=1)
