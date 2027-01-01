#!/usr/bin/env bash
set -euo pipefail
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
for codec_ext in 'libmp3lame mp3' 'aac m4a' 'aac aac' 'flac flac' 'pcm_s16le wav' 'libvorbis ogg' 'libopus opus'; do
 read -r codec ext <<< "$codec_ext"
 ffmpeg -hide_banner -loglevel error -f lavfi -i anullsrc=r=48000:cl=stereo -t 1 -c:a "$codec" "$tmp/audio.$ext"
 ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/audio.$ext" -map 0:a -f null -
 echo "Host synthetic $ext audio decoding PASS"
done
for codec_ext in 'libx264 mp4' 'libx264 mkv' 'libvpx-vp9 webm' 'mpeg4 avi' 'libx264 mov' 'libx264 ts' 'mpeg4 3gp';do
 read -r codec ext <<< "$codec_ext"
 ffmpeg -hide_banner -loglevel error -f lavfi -i color=c=gray:s=96x64:r=8 -t 1 -c:v "$codec" -pix_fmt yuv420p "$tmp/video.$ext"
 ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/video.$ext" -map 0:v -f null -
 echo "Host synthetic $ext video decoding PASS"
done
for ext in jpg png webp gif bmp;do
 ffmpeg -hide_banner -loglevel error -filter_threads 1 -f lavfi -i color=c=gray:s=96x64 -frames:v 1 "$tmp/photo.$ext"
 ffmpeg -hide_banner -loglevel error -xerror -i "$tmp/photo.$ext" -map 0:v -f null -
 echo "Host synthetic $ext image decoding PASS"
done
