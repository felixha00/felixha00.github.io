#!/bin/sh
# Cuts the silent loop that a project card plays while it is hovered. Needs ffmpeg.
# Upload the result in Sanity, on the project under "Demo video" > "Card clip".
set -eu

if [ $# -lt 3 ]; then
    echo "Usage: scripts/make-clip.sh <video file> <start, e.g. 0:42> <output.mp4> [seconds, 6 by default]" >&2
    exit 1
fi
command -v ffmpeg >/dev/null || { echo "ffmpeg is not installed (brew install ffmpeg)." >&2; exit 1; }
[ -f "$1" ] || { echo "No such video: $1" >&2; exit 1; }

# Cropped to 16:9 like the card's image. -n never overwrites a file.
ffmpeg -hide_banner -loglevel error -n -ss "$2" -t "${4:-6}" -i "$1" -an \
    -vf "scale=960:540:force_original_aspect_ratio=increase,crop=960:540,fps=min(source_fps\\,60)" \
    -c:v libx264 -crf 28 -preset slow -pix_fmt yuv420p -movflags +faststart "$3"

echo "$3: $(($(wc -c <"$3") / 1024)) KB"
