#!/usr/bin/env bash
# એક જ દોરી — The Living Kankotri (v2)
# Convert finished MP4 clips (Kling 4.0 / Gemini Omni 1.2 Flash / Veo 3.1) into 60fps Canvas WebP sequences
set -euo pipefail

INPUT_DIR="./video_exports"
OUT_BASE="./public/assets/seq"

SHOTS=(
  "ch01_kankotri"
  "ch03_surat_kites"
  "ch05_haveli_portal"
  "ch07_day_to_night"
  "ch08_jaan_street"
  "ch09_mandap_climax"
)

for shot in "${SHOTS[@]}"; do
  MOBILE_MP4="${INPUT_DIR}/${shot}_9x16.mp4"
  DESKTOP_MP4="${INPUT_DIR}/${shot}_16x9.mp4"

  if [[ -f "$MOBILE_MP4" ]]; then
    mkdir -p "${OUT_BASE}/${shot}-mobile"
    echo "Exporting mobile WebP sequence: ${shot}..."
    ffmpeg -y -i "$MOBILE_MP4"       -vf "fps=5,crop=iw*0.94:ih*0.94,scale=640:-1:flags=lanczos"       -vcodec libwebp -quality 76 -an       "${OUT_BASE}/${shot}-mobile/frame_%03d.webp"
  fi

  if [[ -f "$DESKTOP_MP4" ]]; then
    mkdir -p "${OUT_BASE}/${shot}-desktop"
    echo "Exporting desktop WebP sequence: ${shot}..."
    ffmpeg -y -i "$DESKTOP_MP4"       -vf "fps=6,crop=iw*0.94:ih*0.94,scale=1280:-1:flags=lanczos"       -vcodec libwebp -quality 80 -an       "${OUT_BASE}/${shot}-desktop/frame_%03d.webp"
  fi
done

echo "All WebP sequences exported cleanly to ${OUT_BASE}"
