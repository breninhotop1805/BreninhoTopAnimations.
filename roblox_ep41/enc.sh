#!/bin/bash
# native 1080x1920 frames -> 2-pass x264 near the 100 MB delivery limit (sharp image) -> out/video_noaudio.mp4
set -e; cd "$(dirname "$0")"; BR=${BR:-5700k}
O="-c:v libx264 -preset medium -b:v $BR -maxrate 14M -bufsize 20M -pix_fmt yuv420p -aq-mode 3"
ffmpeg -y -v error -framerate 30 -i out/fr/f%05d.jpg $O -pass 1 -passlogfile out/x264 -an -f null /dev/null
ffmpeg -y -v error -framerate 30 -i out/fr/f%05d.jpg $O -pass 2 -passlogfile out/x264 out/video_noaudio.mp4
echo encoded
