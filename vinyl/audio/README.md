# Vinyl audio

The turntable uses the filenames below. Albums with `audio: true` in `../records.mjs` have playback enabled. New MP3s are ignored by default until explicitly added.

- `parachutes.mp3` — Coldplay, Yellow
- `another-one.mp3` — Mac DeMarco, No Other Heart
- `midnight-cruisin.mp3` — Kingo Hamada, 街のドルフィン
- `jubilee.mp3` — Japanese Breakfast, Be Sweet
- `piss-in-the-wind.mp3` — Joji, Pixelated Kisses
- `son-of-spergy.mp3` — Daniel Caesar, Who Knows
- `miss-dong.mp3` — Song Dongye, 董小姐
- `carrie-and-lowell.mp3` — Sufjan Stevens, Should Have Known Better
- `for-lovers.mp3` — Lamp, 最終列車は25時
- `long-season.mp3` — Fishmans, Long Season
- `in-rainbows.mp3` — Radiohead, Weird Fishes/Arpeggi
- `heaven-or-las-vegas.mp3` — Cocteau Twins, Heaven or Las Vegas
- `grace.mp3` — Jeff Buckley, Lover, You Should’ve Come Over
- `moon-safari.mp3` — Air, La Femme d’argent

The player starts with a short excerpt when `highlightSeconds` is present. The Full song button switches to the original file. Run `sh vinyl/audio/make-highlights.sh` with FFmpeg installed to rebuild the excerpts. Keep the duration in that script and the record entry in sync. The Cocteau Twins recording is the shorter video edit.
