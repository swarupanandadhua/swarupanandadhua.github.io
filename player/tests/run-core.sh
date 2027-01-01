#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${PLAYER_LIBS:?Local pinned mp3agic dependency required}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=44100:cl=stereo -t 1 -c:a libmp3lame -id3v2_version 3 -metadata title="Original" -metadata album="untouched album" "$tmp/input.mp3"
compiler=(javac)
if ! command -v javac >/dev/null; then : "${ECJ_JAR:?Provide ECJ JAR if javac is unavailable}";compiler=(java -jar "$ECJ_JAR" -source 8 -target 8);fi
"${compiler[@]}" -encoding UTF-8 -cp "$PLAYER_LIBS/mp3agic.jar" -d "$tmp" src/in/swarupananda/music/{QueueEngine,FolderNames,MediaTypes,AudioIntegrity,TagWriter,PlaybackSnapshot,AudioCommand,Mp3Chapters}.java tests/CoreRegression.java
java -cp "$tmp:$PLAYER_LIBS/mp3agic.jar" in.swarupananda.music.CoreRegression "$tmp"
