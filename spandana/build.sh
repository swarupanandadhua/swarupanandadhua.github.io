#!/usr/bin/env bash
# Build Spandana offline using pinned local dependencies. Signing remains private.
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_JAR:?Android API 35 android.jar path required}"
: "${ANDROID_BUILD_TOOLS:?Android build-tools 35 directory required}"
: "${ECJ_JAR:?Eclipse compiler JAR path required}"
: "${PLAYER_LIBS:?private dependency directory containing mp3agic.jar, ffmpeg.jar, smart-exception.jar, smart-exception-common.jar and jni/arm64-v8a}"
BT="$ANDROID_BUILD_TOOLS"; LIB="$PLAYER_LIBS"; PLATFORM="$ANDROID_JAR"
rm -rf build/classes build/dex build/gen
mkdir -p build/{classes,dex,gen}
"$BT/aapt2" compile --dir res -o build/compiled.zip
"$BT/aapt2" link -I "$PLATFORM" --manifest AndroidManifest.xml -A assets --java build/gen -o build/resources.apk build/compiled.zip
java -jar "$ECJ_JAR" -source 8 -target 8 -bootclasspath "$PLATFORM:$BT/core-lambda-stubs.jar" -classpath "$LIB/mp3agic.jar:$LIB/ffmpeg.jar:$LIB/smart-exception.jar:$LIB/smart-exception-common.jar" -d build/classes $(find src build/gen -name '*.java')
"$BT/d8" --min-api 26 --lib "$PLATFORM" --output build/dex $(find build/classes -name '*.class') "$LIB/mp3agic.jar" "$LIB/ffmpeg.jar" "$LIB/smart-exception.jar" "$LIB/smart-exception-common.jar"
PLAYER_LIBS="$LIB" python - <<'PY'
import os,shutil,zipfile
from pathlib import Path
shutil.copyfile('build/resources.apk','build/unsigned.apk')
jni=Path(os.environ['PLAYER_LIBS'])/'jni'
with zipfile.ZipFile('build/unsigned.apk','a',compression=zipfile.ZIP_DEFLATED) as z:
 for dex in Path('build/dex').glob('*.dex'):z.write(dex,dex.name)
 for so in (jni/'arm64-v8a').glob('*.so'):z.write(so,'lib/'+str(so.relative_to(jni)))
PY
"$BT/zipalign" -f -p 4 build/unsigned.apk build/aligned.apk
if [[ -n "${SIGNING_KEY:-}" || -n "${SIGNING_PASSWORD_FILE:-}" ]]; then
 : "${SIGNING_KEY:?Existing private signing key path required}"
 : "${SIGNING_PASSWORD_FILE:?Existing private password file path required}"
 "$BT/apksigner" sign --ks "$SIGNING_KEY" --ks-pass "file:$SIGNING_PASSWORD_FILE" --ks-key-alias svara --out build/Spandana-v5.9-arm64.apk build/aligned.apk
 "$BT/apksigner" verify --verbose build/Spandana-v5.9-arm64.apk
 "$BT/zipalign" -c -p 4 build/Spandana-v5.9-arm64.apk
else
 echo 'Unsigned aligned APK built; provide existing private signing credentials separately for update delivery.'
fi
