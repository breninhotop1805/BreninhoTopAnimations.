#!/bin/bash
# frames (864x1536) -> lanczos upscale 1080x1920 -> out/video_noaudio.mp4
set -e; cd "$(dirname "$0")"
ffmpeg -y -v error -framerate 30 -i out/fr/f%05d.jpg -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -preset medium -crf 23.5 -pix_fmt yuv420p out/video_noaudio.mp4
echo encoded
