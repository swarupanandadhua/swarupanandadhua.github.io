#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ANDROID_JAR:?Android platform stubs required}"
: "${ECJ_JAR:?Eclipse compiler required}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
java -jar "$ECJ_JAR" -source 8 -target 8 -cp "$ANDROID_JAR" -d "$tmp" src/in/swarupananda/music/PlatformAudioValidator.java tests/PlatformCoverageRegression.java
java -cp "$tmp:$ANDROID_JAR" in.swarupananda.music.PlatformCoverageRegression
