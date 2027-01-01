#!/bin/bash
# native 1080x1920 joined shots -> 2-pass x264 near the 100 MB delivery limit (sharp image) -> out/video_noaudio.mp4
set -e; cd "$(dirname "$0")"; BR=${BR:-4700k}
O="-c:v libx264 -preset slow -b:v $BR -maxrate 14M -bufsize 20M -pix_fmt yuv420p -aq-mode 3"
ffmpeg -y -v error -i out/video_cort.mp4 $O -pass 1 -passlogfile out/x264 -an -f null /dev/null
ffmpeg -y -v error -i out/video_cort.mp4 $O -pass 2 -passlogfile out/x264 out/video_noaudio.mp4
echo encoded
