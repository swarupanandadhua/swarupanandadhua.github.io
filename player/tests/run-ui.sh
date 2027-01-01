#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${ECJ_JAR:?Local compiler required}"
tmp=$(mktemp -d);trap 'rm -rf "$tmp"' EXIT
java -jar "$ECJ_JAR" -source 8 -target 8 -d "$tmp" src/in/swarupananda/music/WorkStatus.java tests/WorkStatusRegression.java
java -cp "$tmp" in.swarupananda.music.WorkStatusRegression
python - <<'PY'
import pathlib,re,xml.etree.ElementTree as ET
root=pathlib.Path('.');resources=set()
for p in root.glob('res/drawable/ic_action_*.xml'):
 e=ET.parse(p).getroot();assert e.tag=='vector' and len(e)>0;resources.add(p.stem.removeprefix('ic_action_').replace('_','-'))
s='\n'.join((root/'src/in/swarupananda/music'/n).read_text() for n in ['MainActivity.java','VisualLibrary.java','PhotoEditor.java'])
refs=set(re.findall(r'\b(?:icon|navIcon)\("([a-z0-9-]+)"',s))|{'music','video','gallery','heart-filled','folder-up','folder','sort','repeat','repeat-one','shield-check','shield','fit','fill','play','pause','close','select'}
assert refs<=resources,refs-resources
assert 'setMinWidth(dp(48))' in (root/'src/in/swarupananda/music/MaterialIconButton.java').read_text()
assert 'setContentDescription(label)' in (root/'src/in/swarupananda/music/MaterialIconButton.java').read_text()
assert 'setTooltipText(label)' in (root/'src/in/swarupananda/music/MaterialIconButton.java').read_text()
assert 'setPositiveButton("Hide",null)' in (root/'src/in/swarupananda/music/BackgroundWork.java').read_text()
assert 'status.setText("Saving ' not in s
print('PASS',len(resources),'local vector resource definitions,',len(refs),'action references, accessibility and background dialog audit')
PY
