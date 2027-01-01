# Verification status

The source retains the original v4 music engine: SongStore, PlaybackService, QueueEngine, LibraryScanner, PlaybackSnapshot, TagTransactions, TagWriter, AudioProcessor, AudioCommand, Mp3Chapters and FolderNames remain unchanged. The new presentation and visual-media browser are additive. The version is bumped to 5.1/code 6 so installs of either v4 or the first v5 preview can upgrade with the original signing identity.

Passed:
- Android API 35 resource compilation, ECJ Java 8 compilation and D8 dex generation; existing deprecated compatibility calls produce warnings, no errors.
- JVM core regression tests using generated silent MP3 input: queue deduplication, shuffle retaining current, repeat, folder final component, Unicode ID3 title/artist, preserving unselected album, exact audio payload SHA, concurrent edit snapshot from intact backup, trim, chaptered merge and original unchanged.
- APK package, increasing version, archive integrity, zip alignment, v2/v3 signature and original signer match. Original 10 ARM64 FFmpeg libraries reproduced byte-for-byte.
- Manifest explicitly has no INTERNET permission; visual-media and edit permission paths use Android APIs.
- Code review refinements: tab retap returns from viewer instead of mutating visible index list; previous index bounds checked; headset disconnect pauses without disabling later manual playback; while offline, gallery actions operate on granted local URIs only.

Not verified on physical device: installation upgrade and old persisted library/playlist restoration, Android permission settings and per-device MediaStore behavior, real music/video playback and focus events, photo picker partial selection, pinch gestures, resume, track/speed/aspect support, actual screen layout and accessibility across devices. No ADB device or Android emulator was available. Android may continue to ask for file-edit permission when the special access cannot be granted or supported. Use an original test copy to validate metadata writes before batch editing personal tracks.

Run `tests/run-core.sh` with PLAYER_LIBS (and ECJ_JAR when javac is unavailable) for the platform-independent tests. Use original local signing credentials separately; never commit them.

## v5.2 (code 7) repair and media format verification
- The actual user-supplied mislabeled AAC sample contained a 47-byte stray ID3 prefix before MP4 ftyp. Test recovered the exact original container bytes after that prefix, with byte-for-byte SHA256 verification, preserved prefix separately and full FFmpeg decode succeeded. No input media is included in the source repository.
- Generated silent AAC-in-MP4 plus misplaced ID3 test matched original container byte-for-byte; malformed synchsafe extent and truncated MP3 rejected; correct MP3 accepted. Lossless MP3 remux from leading-junk fixture preserved compressed-stream SHA256 and fully decoded. Existing queue, Unicode tag-edit, untouched album, bitstream, concurrent snapshot and trim/merge regressions passed with new strict MP3 validation.
- Host FFmpeg generated and decoded audio MP3/M4A/AAC/FLAC/WAV/OGG/OPUS, video MP4/MKV/WEBM/AVI/MOV/TS/3GP, image JPG/PNG/WebP/GIF/BMP. These host tests and MIME/extension checks do not prove Android device codec support.
- Android source compile, dex, signing, archive and original signer validated. Source replay after cloud reset verified file hashes against final pre-sign draft. Original data not present in APK. No INTERNET permission.
- Physical Android runtime, real content resolver picker, MediaStore updates, FFmpegKit on-device decode, user-selected folder and repair UI were not exercised because no Android device/emulator is connected. App-side repair tests use the same AudioIntegrity implementation, and host FFmpeg validates the same byte recovery and remux properties. Test on copies first.

## v5.3 gallery
- Native photo swipe pages only at fit zoom and ignores multi-touch gestures; previous/next buttons remain. Slideshow advances every four seconds and stops at the end, backgrounding, or leaving the viewer.
- Photo deletion asks for confirmation, then uses Android Trash on API 30+ or OS-authorized delete on older versions. Renames keep extension, check indexed same-folder collisions, and compare file bytes before/after.
- Crop/rotate/flip/resize editor uses an orientation-aware preview, full-resolution bounded export, normalized crop, optional explicit output width, and lossless PNG. Source is never opened for write by editor. Output uses Android document picker to create a copy; dimensions and stored bytes are checked; original metadata is not copied. Very large images beyond the memory budget fail safely instead of silent downsampling.
- Host regression tests cover crop coordinate mapping, rotated-dimension inputs, resize proportions, oversize refusal, filename validity, existing MP3/repair and common container fixtures. Android native UI gestures, platform decoder behavior, MediaStore/SAF permission dialogs, and physical installation require real-device verification.

## v5.4 device repair feedback
- On a user's Android device the previous batch reported FFmpegKit validator unavailable. The generic error was emitted by a LinkageError catch; the exact missing class or native symbol was not observable without a device log.
- Structurally verified recovered MP4/M4A and MP3 now undergo a full Android MediaExtractor + MediaCodec decode to PCM and EOS, with nonempty sample/output checks, duration coverage and timeout. Strict FFmpeg validation is the fallback if platform decoding fails. FFmpeg linkage failures report the underlying class/error detail and are cached per process. No validation is skipped.
- Healthy incorrectly named MPEG audio can be copied byte-identically to MP3 without native remux. Other damaged MPEG repair still requires verified lossless packet remux; if unavailable it fails safely.
- Existing synthetic structural recovery/packet hash tests and host PCM coverage tests complement Android compilation. Actual platform decoder behavior and the user's 35-file batch require on-device verification.

## v5.5 device dependency fix
- The reported FFmpeg native-init cause was missing com.arthenica.smartexception.PackageLoader. The local AAR build had included smart-exception-java 0.2.1 but omitted the required transitive smart-exception-common 0.2.1 JAR. Both are now explicit compilation and D8 inputs.
- Platform decoding retains EOS/PCM/duration checks. Empty extractor samples are bounded; valid negative PTS from a container edit list is shifted only for decoder input. Oversized buffers and excess empty samples are rejected with specific counts.
- Verify merged dex includes PackageLoader and Java Exceptions, and both pinned JARs have no duplicate class descriptors. Actual Android repair remains to be verified by the owner.

## v5.6 lyrics and video
- Host synthetic silent audio tests check Unicode MP3 USLT read/write, unchanged compressed audio, local UTF-8/UTF-16 lyrics and MP4 lyrics reading.
- Android PiP is manual only, with lifecycle guard and hidden player/chrome in compact mode. No automatic background video.
- Quick trim uses native MediaExtractor and MP4 MediaMuxer, with previous/next sync-point boundaries (final duration if no following keyframe), verifies all copied compressed packets by size/count/SHA-256, validates first video keyframe, discloses actual boundaries and saves a separate document. No re-encoding or original overwrite.
- Physical-device PiP lifecycle, MediaMuxer codec/track behavior, permission and document-picker interactions require Android runtime verification.

- Conservative M4A lyric writer validates one unfragmented mdat, known local data references/sample entries, known offset structures and original metadata leaves. It preserves exact mdat payload bytes and relative chunk offsets. Host tests cover moov-before/after-mdat, Unicode insertion/update/clear, malformed chunk/external references and fragmented refusal, plus synthetic embedded artwork/chapter byte preservation and full native-host FFmpeg decodes. Actual Android transaction and MediaCodec fallback still require device testing.
- Pure quick-trim regression covers time parsing, keyframe-boundary fallbacks, invalid ranges and compressed packet hash boundaries/order/content.

## Bulk rename
- Pure planner checks Unicode names, extension retention, literal/regex replacement and capture groups, invalid/empty names, unchanged rows, same-folder target collisions, cross-folder independence, and bounded regex complexity. Native UI previews all rows and confirms only ready names; provider collisions are checked again immediately before updating DISPLAY_NAME, with actual filename and byte-hash verification. Physical Android document/media permission and provider behavior require device testing.

## v5.7 compact native interface
- Local original VectorDrawables and accessible icon buttons replace visual action text pills; bottom navigation retains meaningful labels. Source audit checks all icon references against actual bundled resources and 48dp button sizing.
- Background work state has active/current/total, validates count ranges, resets on completion; per-file progress comes from repair checking/saving original operations and bulk rename/tag/delete loops. Hide/close does not cancel the task. The clock action reopens the current dialog while the job continues; safe background work does not gate the existing audio transport.
- Safety processors, metadata/repair validation, M4A packet checks, signing identity, and offline scope remain unchanged. Native device visual layout, touch targets, accessibility service output, progress dialogs and interactive playback still require on-device verification.
