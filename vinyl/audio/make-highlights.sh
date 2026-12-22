#!/bin/sh
# Rebuild from the unmodified local recordings. Arguments are album, cue, duration (seconds), and gain (dB).
# Gains are matched to about -16 LUFS for these particular recordings.
set -eu
cd "$(dirname "$0")"
mkdir -p highlights
clip() {
  "${FFMPEG:-ffmpeg}" -v error -y -ss "$2" -i "$1.mp3" -t "$3" -map 0:a:0 -map_metadata -1 \
    -af "volume=${4}dB,afade=t=in:d=0.35,afade=t=out:st=$(( $3 - 2 )):d=2" \
    -c:a libmp3lame -b:a 192k "highlights/$1.mp3"
}
clip parachutes 74.25 34 -7.3
clip another-one 55.65 26 -7
clip midnight-cruisin 54.85 31 -3.6
clip jubilee 52.35 27 -8.4
clip piss-in-the-wind 46.55 31 -10.2
clip son-of-spergy 94.8 32 -3.7
clip miss-dong 179.35 34 -4.1
clip carrie-and-lowell 159.4 32 -1
clip for-lovers 166.9 30 -9.2
clip long-season 139.5 36 -3.2
clip in-rainbows 151.0 35 -9
clip heaven-or-las-vegas 77.15 32 -3.6
clip grace 300.5 36 -5.7
clip moon-safari 341.4 36 -7
