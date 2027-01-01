#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ECJ_JAR:?Local compiler required}"
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
java -jar "$ECJ_JAR" -source 8 -target 8 -d "$tmp" src/in/swarupananda/music/TrimIntegrity.java tests/TrimIntegrityRegression.java
java -cp "$tmp" in.swarupananda.music.TrimIntegrityRegression
