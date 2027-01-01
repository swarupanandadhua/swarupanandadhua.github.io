#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ECJ_JAR:?Local compiler required}"; : "${PLAYER_LIBS:?Local pinned dependencies required}"
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=44100:cl=stereo -t 2 -c:a aac -metadata title="Fixture" -metadata artist="Original Artist" -metadata album="Original Album" "$tmp/tail.m4a"
ffmpeg -hide_banner -loglevel error -i "$tmp/tail.m4a" -c copy -movflags +faststart "$tmp/front.m4a"
ffmpeg -hide_banner -loglevel error -i "$tmp/tail.m4a" -c copy -movflags +frag_keyframe+empty_moov -f mp4 "$tmp/fragmented.m4a"
python - "$tmp" <<'PYFIXTURE'
import pathlib,sys
root=pathlib.Path(sys.argv[1]);src=(root/'front.m4a').read_bytes()
b=bytearray(src);i=b.find(b'stco');assert i>0;b[i+12:i+16]=(1).to_bytes(4,'big');(root/'bad-offset.m4a').write_bytes(b)
b=bytearray(src);i=b.find(b'url ');assert i>0;b[i+4:i+8]=b'\0\0\0\0';(root/'external-ref.m4a').write_bytes(b)
PYFIXTURE
java -jar "$ECJ_JAR" -source 8 -target 8 -encoding UTF-8 -cp "$PLAYER_LIBS/mp3agic.jar" -d "$tmp" src/in/swarupananda/music/{AudioIntegrity,TagWriter,LyricsReader,M4aLyricWriter}.java tests/M4aLyricRegression.java
for n in tail front;do
 java -cp "$tmp:$PLAYER_LIBS/mp3agic.jar" in.swarupananda.music.M4aLyricRegression "$tmp/$n.m4a" "$tmp/$n-edited.m4a" "$tmp/$n-update.m4a" "$tmp/fragmented.m4a" "$tmp/bad-offset.m4a" "$tmp/external-ref.m4a"
 for f in "$tmp/$n.m4a" "$tmp/$n-edited.m4a" "$tmp/$n-update.m4a";do
  ffmpeg -hide_banner -loglevel error -xerror -i "$f" -map 0:a -f null -
  ffmpeg -hide_banner -loglevel error -i "$f" -map 0:a:0 -c copy -f streamhash -hash sha256 "$f.hash"
 done
 cmp "$tmp/$n.m4a.hash" "$tmp/$n-edited.m4a.hash";cmp "$tmp/$n.m4a.hash" "$tmp/$n-update.m4a.hash"
 ffprobe -v error -show_entries format_tags=title,artist,album,lyrics -of default=nw=1 "$tmp/$n-edited.m4a"
done
echo 'PASS moov-at-end / fast-start M4A compressed audio packet hashes, full host decodes and unsupported fragmented layout refusal'

# Synthetic embedded artwork and timed chapters; verify all packet and chapter bytes.
ffmpeg -hide_banner -loglevel error -f lavfi -i color=blue:s=32x32 -frames:v 1 -threads 1 "$tmp/cover.jpg"
cat > "$tmp/chapters.txt" <<'EOF'
;FFMETADATA1
title=Test cover and chapters
artist=Fixture
[CHAPTER]
TIMEBASE=1/1000
START=0
END=1000
title=First
[CHAPTER]
TIMEBASE=1/1000
START=1000
END=2000
title=Second
EOF
ffmpeg -hide_banner -loglevel error -i "$tmp/tail.m4a" -i "$tmp/cover.jpg" -i "$tmp/chapters.txt" -map 0:a -map 1:v -map_metadata 2 -map_chapters 2 -c copy -disposition:v attached_pic -movflags +faststart "$tmp/cover.m4a"
java -cp "$tmp:$PLAYER_LIBS/mp3agic.jar" in.swarupananda.music.M4aLyricRegression "$tmp/cover.m4a" "$tmp/cover-edited.m4a" "$tmp/cover-update.m4a"
for n in cover cover-edited cover-update;do
 ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/$n.m4a" -map 0:a -f null -
 ffmpeg -hide_banner -loglevel error -i "$tmp/$n.m4a" -map 0:a -c copy -f streamhash -hash sha256 "$tmp/$n.audio"
 ffmpeg -hide_banner -loglevel error -i "$tmp/$n.m4a" -map 0:v -c copy -f streamhash -hash sha256 "$tmp/$n.art"
 ffprobe -v error -show_chapters -of json "$tmp/$n.m4a" > "$tmp/$n.chapters"
done
for k in audio art chapters;do cmp "$tmp/cover.$k" "$tmp/cover-edited.$k";cmp "$tmp/cover.$k" "$tmp/cover-update.$k";done
echo 'PASS exact compressed audio/artwork and chapter metadata'
