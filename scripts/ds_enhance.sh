#!/usr/bin/env bash
# Enhance the Demon Slayer source clips: denoise compression, deband, lanczos upscale to 1080p, CAS sharpening.
# Output (large, gitignored): audio/ds/hd/v1.mp4 v2.mp4 v3.mp4
set -e; mkdir -p audio/ds/hd
F="hqdn3d=1.5:1.5:3:3,deband=1thr=0.02:2thr=0.02:3thr=0.02:range=12:blur=1,scale=-2:1080:flags=lanczos+accurate_rnd,cas=strength=0.75,unsharp=5:5:0.5:5:5:0"
for v in v1 v2 v3; do ffmpeg -loglevel error -y -i audio/ds/$v.mp4 -vf "$F" -an -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p audio/ds/hd/$v.mp4; done
