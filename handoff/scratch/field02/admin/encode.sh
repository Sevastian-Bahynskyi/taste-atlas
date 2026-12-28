#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/captures"
target=/workspace/Side-B-02/Motion.mp4
: >clips.txt
for id in "$@"; do
 ffmpeg -y -v error -f concat -safe 0 -i "$id/list.txt" -filter_threads 1 -vf "fps=30,format=yuv420p,pad=1152:768:0:48:color=0x171719,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='$id':x=22:y=14:fontsize=20:fontcolor=white,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:text='Side B   /   Motion review 02':x=64:y=16:fontsize=16:fontcolor=0xdedede" -c:v libx264 -threads 3 -crf 16 -preset veryfast -an "$id.mp4"
 echo "file '$id.mp4'" >> clips.txt
done
if [ "$#" = 3 ]; then
 ffmpeg -v error -y -f concat -safe 0 -i clips.txt -c copy -movflags +faststart "$target"
 ffprobe -v error -show_entries stream=codec_name,width,height,avg_frame_rate,duration "$target"
fi
