#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ECJ_JAR:?Local compiler required}"
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
java -jar "$ECJ_JAR" -source 8 -target 8 -d "$tmp" src/in/swarupananda/music/UpdateSpec.java tests/UpdateSpecRegression.java
java -cp "$tmp" in.swarupananda.music.UpdateSpecRegression
python - <<'PY'
from pathlib import Path
import xml.etree.ElementTree as E
n='{http://schemas.android.com/apk/res/android}'
root=E.parse('AndroidManifest.xml').getroot()
provider=root.find('application/provider');assert provider.get(n+'exported')=='false' and provider.get(n+'grantUriPermissions')=='true'
assert provider.get(n+'authorities')=='in.swarupananda.music.update'
assert root.find('application').get(n+'usesCleartextTraffic')=='false'
s=Path('src/in/swarupananda/music/AppUpdater.java').read_text()
for x in ['setInstanceFollowRedirects(false)','canRequestPackageInstalls()','FLAG_GRANT_READ_URI_PERMISSION','s.code<=version(installed())','verify(s,temp)','verify(s,UpdateFileProvider.file(a))','setButton(DialogInterface.BUTTON_NEGATIVE,"Cancel"']:
 assert x in s,x
assert 'ACTION_VIEW' in s and 'ACTION_MANAGE_UNKNOWN_APP_SOURCES' in s
print('PASS provider, install confirmation path and update safety source audit')
PY
