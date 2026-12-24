#!/bin/zsh
# Renders and mixes ../promo-1920x1080.mp4. Needs ffmpeg, numpy, Chrome and
# PLAYWRIGHT_DIR. Run generate.mjs voice and tighten first.
set -e
cd "$(dirname "$0")"; F=$(mktemp -d)
node render.mjs $F 30 0 end
DUR=$(node -p "(JSON.parse(require('fs').readFileSync('voice-words.json')).at(-1).e+2.8).toFixed(2)")
python3 music.py $DUR
ffmpeg -y -v error -framerate 30 -i $F/f%04d.jpg -i voice-tight.mp3 -i music.wav -filter_complex "
[1:a]aresample=48000,pan=stereo|c0=c0|c1=c0,apad[v];[2:a]aresample=48000,volume=0.16,afade=t=in:d=0.6,afade=t=out:st=$((DUR-2.2)):d=2.2[m];
[v][m]amix=inputs=2:duration=shortest:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a];
[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]" \
 -map "[o]" -map "[a]" -t $DUR -c:v libx264 -crf 17 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -movflags +faststart ../promo-1920x1080.mp4
rm -rf $F
