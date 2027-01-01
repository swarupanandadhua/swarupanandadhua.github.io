#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ECJ_JAR:?Local Eclipse compiler required}"
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
java -jar "$ECJ_JAR" -source 8 -target 8 -encoding UTF-8 -d "$tmp" src/in/swarupananda/music/{VisualNames,BulkRenamePlanner}.java tests/BulkRenameRegression.java
java -cp "$tmp" in.swarupananda.music.BulkRenameRegression
