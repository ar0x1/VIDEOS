#!/bin/sh
# grid.sh <dir-with-frame-*.png> <out.jpg> [cols] [cellwidth] : compact contact sheet of snapshot frames
d="$1"; out="$2"; cols="${3:-5}"; cw="${4:-300}"
n=$(ls "$d"/frame-*.png | wc -l | tr -d ' '); rows=$(( (n + cols - 1) / cols ))
ffmpeg -v error -y -pattern_type glob -i "$d/frame-*.png" -vf "scale=$cw:-1,tile=${cols}x${rows}:padding=4" -frames:v 1 -q:v 4 "$out"
echo "$out ($n frames)"
