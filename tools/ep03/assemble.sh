#!/usr/bin/env bash
# Join the rendered acts (concat demuxer, -c copy), lay the final mix on top once, encode master + review.
set -euo pipefail
R=/tmp/claude-0/ep03/renders; O=/tmp/claude-0/ep03/out; mkdir -p $O
printf "file '%s'\n" $R/act1.mp4 $R/act2.mp4 $R/act3.mp4 $R/act4.mp4 $R/act5.mp4 > $O/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $O/list.txt -c copy $O/joined.mp4
ffmpeg -v error -y -i $O/joined.mp4 -i /tmp/claude-0/ep03/mix.wav -map 0:v -map 1:a \
  -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -b:v 8M -maxrate 12M -bufsize 16M -r 30 -g 60 \
  -c:a aac -profile:a aac_low -b:a 256k -ar 48000 -ac 2 -t 466.0 -movflags +faststart $O/master.mp4
ffmpeg -v error -y -i $O/master.mp4 -vf scale=1280:720:flags=lanczos -c:v libx264 -profile:v high -pix_fmt yuv420p -preset medium -b:v 2500k -c:a aac -b:a 160k -ar 48000 -movflags +faststart $O/review.mp4
ls -la $O
