#!/usr/bin/env bash
# Turn a video into the frames the scroll draws, plus the manifest the page reads. Free and local; needs ffmpeg.
#   scripts/frames.sh VIDEO [FPS] [WIDTH]
# Writes public/jet/0001.jpg, 0002.jpg, ... and jet-scroll.json in the project root.
# FPS: frames per second of video kept (default 24; lower = lighter page). WIDTH: frame width in px (default 1920).
set -euo pipefail
video=${1:?usage: scripts/frames.sh VIDEO [FPS] [WIDTH]}
fps=${2:-24}
width=${3:-1920}
command -v ffmpeg >/dev/null || { echo "ffmpeg is missing (macOS: brew install ffmpeg)"; exit 1; }
rm -rf public/jet && mkdir -p public/jet
ffmpeg -v error -i "$video" -an -vf "fps=$fps,scale='min($width,iw)':-2:flags=lanczos" -q:v 3 public/jet/%04d.jpg
count=$(ls public/jet/*.jpg | wc -l | tr -d ' ')
size=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x public/jet/0001.jpg)
printf '{ "count": %s, "width": %s, "height": %s, "dir": "/jet" }\n' "$count" "${size%x*}" "${size#*x}" > jet-scroll.json
echo "$count frames, ${size}, $(du -sh public/jet | cut -f1) -> public/jet, jet-scroll.json"
