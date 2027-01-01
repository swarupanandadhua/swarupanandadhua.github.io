#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ECJ_JAR:?Local Eclipse compiler required}"; : "${PLAYER_LIBS:?Local pinned dependencies required}"
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=44100:cl=stereo -t 1 -c:a libmp3lame -id3v2_version 3 "$tmp/in.mp3"
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=44100:cl=stereo -t 1 -c:a aac -metadata lyrics="Test MP4 lyrics" "$tmp/lyrics.m4a"
java -jar "$ECJ_JAR" -source 8 -target 8 -encoding UTF-8 -cp "$PLAYER_LIBS/mp3agic.jar" -d "$tmp" src/in/swarupananda/music/{AudioIntegrity,TagWriter,LyricsReader}.java tests/LyricsRegression.java
java -cp "$tmp:$PLAYER_LIBS/mp3agic.jar" in.swarupananda.music.LyricsRegression "$tmp/in.mp3" "$tmp/one.mp3" "$tmp/two.mp3" "$tmp/lyrics.m4a"
ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/two.mp3" -f null -
