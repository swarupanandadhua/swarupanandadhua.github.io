#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
compiler=(javac)
if ! command -v javac >/dev/null; then : "${ECJ_JAR:?Local Eclipse compiler required}";compiler=(java -jar "$ECJ_JAR" -source 8 -target 8);fi
"${compiler[@]}" -encoding UTF-8 -d "$tmp" src/in/swarupananda/music/{PhotoGeometry,VisualNames}.java tests/PhotoRegression.java
java -cp "$tmp" in.swarupananda.music.PhotoRegression
