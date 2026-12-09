#!/usr/bin/env bash
# Generic assembly: visual (video or image) + audio -> finished mp4
# Usage: render.sh <visual_file> <audio_file> <format> <output_file>
set -euo pipefail

VISUAL="$1"
AUDIO="$2"
FORMAT="$3"
OUT="$4"

case "$FORMAT" in
  long-1080p)  W=1920; H=1080 ;;
  short-2k)    W=1440; H=2560 ;;
  short-1080p) W=1080; H=1920 ;;
  *) echo "Unknown format: $FORMAT" >&2; exit 1 ;;
esac

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$AUDIO")

if file "$VISUAL" | grep -qiE 'image|JPEG|PNG'; then
  ffmpeg -y -loop 1 -i "$VISUAL" -i "$AUDIO" \
    -filter_complex "[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30,format=yuv420p[v]" \
    -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k \
    -t "$DUR" -movflags +faststart "$OUT"
else
  ffmpeg -y -stream_loop -1 -i "$VISUAL" -i "$AUDIO" \
    -filter_complex "[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=30,format=yuv420p[v]" \
    -map "[v]" -map 1:a -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k \
    -t "$DUR" -movflags +faststart "$OUT"
fi

ffprobe -v error -show_entries stream=codec_type,width,height \
  -show_entries format=duration,size -of default=noprint_wrappers=1 "$OUT"
echo "Rendered: $OUT"
