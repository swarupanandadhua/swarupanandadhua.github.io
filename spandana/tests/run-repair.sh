#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ECJ_JAR:?Local Eclipse compiler JAR required}"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=44100:cl=stereo -t 1 -c:a aac -metadata title="Original container title" "$tmp/source.m4a"
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=44100:cl=stereo -t 1 -c:a libmp3lame -id3v2_version 3 "$tmp/valid.mp3"
python - "$tmp" <<'PY'
import pathlib,sys
p=pathlib.Path(sys.argv[1]);b=(p/'source.m4a').read_bytes()
payload=b'\x00Test misplaced title';frame=b'TIT2'+len(payload).to_bytes(4,'big')+b'\0\0'+payload
n=len(frame);tag=b'ID3\x03\x00\x00'+bytes((n>>21&127,n>>14&127,n>>7&127,n&127))+frame
(p/'injected.mp3').write_bytes(tag+b);(p/'bad-length.mp3').write_bytes(b'ID3\x03\x00\x00\x80\x00\x00\x00'+b)
m=(p/'valid.mp3').read_bytes();(p/'partial-frame.mp3').write_bytes(m[:-17]);(p/'leading-junk.mp3').write_bytes(b'JUNK'+m)
PY
java -jar "$ECJ_JAR" -source 8 -target 8 -d "$tmp" src/in/swarupananda/music/AudioIntegrity.java tests/RepairRegression.java
java -cp "$tmp" in.swarupananda.music.RepairRegression "$tmp/injected.mp3" "$tmp/recovered.m4a" "$tmp/saved.id3" "$tmp/valid.mp3" "$tmp/bad-length.mp3" "$tmp/partial-frame.mp3" "$tmp/invalid-result.m4a"
cmp "$tmp/source.m4a" "$tmp/recovered.m4a"
ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/recovered.m4a" -map 0:a -f null -
ffmpeg -hide_banner -loglevel error -i "$tmp/leading-junk.mp3" -map 0:a:0 -map "0:v?" -map_metadata 0 -map_chapters 0 -c copy -id3v2_version 3 -f mp3 "$tmp/remuxed.mp3"
ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/remuxed.mp3" -map 0:a -f null -
for f in leading-junk remuxed;do ffmpeg -hide_banner -loglevel error -i "$tmp/$f.mp3" -map 0:a:0 -c copy -f streamhash -hash sha256 "$tmp/$f.hash";done
cmp "$tmp/leading-junk.hash" "$tmp/remuxed.hash"
if [[ $# -gt 0 ]];then
 java -cp "$tmp" in.swarupananda.music.RepairRegression "$1" "$tmp/user-recovered.m4a" "$tmp/user-recovered.id3"
 ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/user-recovered.m4a" -map 0:a -f null -
 sha256sum "$tmp/user-recovered.m4a"
fi
echo 'PASS generated AAC exact recovery, MPEG corruption refusal, lossless remux packet hash, full decodes'
