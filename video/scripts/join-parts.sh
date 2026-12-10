#!/bin/sh
# Join parts rendered with FRAME_RANGE into one video and bring it to -14 LUFS.
# usage: scripts/join-parts.sh out/lesson-x.mp4 out/lesson-x.part-0.mp4 out/lesson-x.part-9000.mp4 ...
set -e
out=$1; shift
list=$(mktemp); for f in "$@"; do echo "file '$(realpath "$f")'" >> "$list"; done
ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i "$list" -c:v copy -c:a pcm_s16le "${out%.mp4}.joined.mkv"
t='I=-14:TP=-1.5:LRA=11'
m=$(ffmpeg -hide_banner -nostats -i "${out%.mp4}.joined.mkv" -af loudnorm=$t:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
v() { echo "$m" | grep "\"$1\"" | sed 's/.*: "\(.*\)".*/\1/'; }
ffmpeg -y -hide_banner -loglevel error -i "${out%.mp4}.joined.mkv" -c:v copy -af "loudnorm=$t:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$out"
rm -f "${out%.mp4}.joined.mkv" "$list"
echo "joined → $out ($(v input_i) → -14 LUFS)"
