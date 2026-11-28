#!/bin/zsh
# Prepare raw exports for the site: tools/prepare-media.sh assets/media/<folder>
#
# For every .mp4/.mov and .jpg/.jpeg/.png in the folder:
#   - the name becomes lowercase-kebab ("My role 1.mp4" → "my-role-1.mp4")
#   - videos: H.264 at 1080p max, audio removed, ~2 Mbps for screen recordings (CRF 24), fast start
#     (plays before it has fully downloaded), plus a poster "<name>-poster.jpg" from the first frame
#   - images: JPEG, 1920px wide max, quality 82
# The originals go to the Trash ("Portfolio 2026 media originals/<folder>"), so nothing is lost.
# Videos that already have a poster, and images already named in kebab-case, are skipped.
set -e
dir="${1:?usage: tools/prepare-media.sh assets/media/<folder>}"
cd "$dir"
trash="$HOME/.Trash/Portfolio 2026 media originals/$(basename "$PWD")"
mkdir -p "$trash"

slug() { print -r -- "${1:r}" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g'; }

for f in *(.N); do
  ext="${f:e:l}"
  base="$(slug "$f")"
  case "$ext" in
    mp4|mov)
      [[ -f "$base-poster.jpg" ]] && continue   # already prepared
      echo "video  $f → $base.mp4"
      ffmpeg -v error -y -i "$f" -an -map_metadata -1 \
        -vf "scale='min(1920,iw)':-2" -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p \
        -movflags +faststart "$base.tmp.mp4"
      ffmpeg -v error -y -i "$base.tmp.mp4" -frames:v 1 -q:v 3 "$base-poster.jpg"
      [[ "$f" == "$base.mp4" ]] && cp "$f" "$trash/" || mv "$f" "$trash/"
      mv "$base.tmp.mp4" "$base.mp4"
      ;;
    jpg|jpeg|png)
      [[ "$f" == "$base.jpg" || "$f" == *-poster.jpg ]] && continue
      echo "image  $f → $base.jpg"
      ffmpeg -v error -y -i "$f" -vf "scale='min(1920,iw)':-2" -q:v 4 "$base.tmp.jpg"
      mv "$f" "$trash/" && mv "$base.tmp.jpg" "$base.jpg"
      ;;
  esac
done
ls -lh
