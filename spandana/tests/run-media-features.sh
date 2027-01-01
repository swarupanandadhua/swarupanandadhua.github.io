#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
compiler=(javac)
if ! command -v javac >/dev/null; then : "${ECJ_JAR:?Provide ECJ JAR if javac unavailable}";compiler=(java -jar "$ECJ_JAR" -source 11 -target 11);fi
"${compiler[@]}" -encoding UTF-8 -d "$tmp" src/in/swarupananda/music/{AlbumMembership,MediaPreferenceState,AudioCommand,AudioIntegrity,Mp3Chapters}.java tests/MediaFeatureRegression.java
java -cp "$tmp" in.swarupananda.music.MediaFeatureRegression "$tmp"
