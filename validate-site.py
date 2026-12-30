#!/usr/bin/env python3
"""Validate the static master repo offline. Python standard library only;
Node.js is used for JavaScript syntax checks when available.

    python3 validate-site.py
    python3 validate-site.py --stage   # also stage all four offline profiles
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent
IGNORE = {'.git', '__pycache__', '.DS_Store'}
def files(suffix):
    return sorted(p for p in ROOT.rglob('*'+suffix) if p.is_file() and not any(x in IGNORE for x in p.relative_to(ROOT).parts))

class Markup(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []
        self.descriptions = 0
        self.h1 = 0
        self.icon = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta' and a.get('name','').lower() == 'description' and a.get('content'):
            self.descriptions += 1
        if tag == 'h1':
            self.h1 += 1
        if tag == 'link' and 'icon' in a.get('rel','').split():
            self.icon += 1
        for key in ('href','src','poster'):
            if a.get(key):
                self.refs.append((self.getpos()[0],a[key],tag,key))

def resolve(page,value):
    ref=urlsplit(value)
    if ref.scheme or ref.netloc or not ref.path:
        return None
    path=unquote(ref.path)
    target=(ROOT/path.lstrip('/') if path.startswith('/') else page.parent/path).resolve()
    if ROOT not in target.parents and target != ROOT:
        return target
    if target.is_dir():
        return target/'index.html'
    return target

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--stage',action='store_true',help='verify all staged offline apps')
    args=ap.parse_args()
    errors=[]
    jfiles=files('.json')
    for p in jfiles:
        try:json.loads(p.read_text(encoding='utf-8-sig'))
        except (ValueError,UnicodeError) as e:errors.append(f'{p.relative_to(ROOT)}: JSON {e}')
    print(f'JSON: {len(jfiles)} files')
    jsfiles=files('.js')
    if shutil.which('node'):
        for p in jsfiles:
            check=subprocess.run(['node','--check',str(p)],capture_output=True,text=True)
            if check.returncode:errors.append(f'{p.relative_to(ROOT)}: JS {check.stderr.strip()}')
        print(f'JavaScript: {len(jsfiles)} files checked')
    else:print('JavaScript: skipped syntax check (Node.js not installed)')
    hfiles=files('.html');links=0;descs=0;heads=0;icons=0
    for p in hfiles:
        m=Markup()
        try:m.feed(p.read_text(encoding='utf-8-sig'))
        except (ValueError,UnicodeError) as e:errors.append(f'{p.relative_to(ROOT)}: HTML {e}');continue
        descs+=bool(m.descriptions);heads+=bool(m.h1);icons+=bool(m.icon)
        for line,value,tag,key in m.refs:
            target=resolve(p,value)
            if target is None:continue
            links+=1
            if ROOT not in target.parents and target!=ROOT:
                errors.append(f'{p.relative_to(ROOT)}:{line}: path escapes repo: {value}')
            elif not target.is_file():
                errors.append(f'{p.relative_to(ROOT)}:{line}: missing {key} {value}')
    print(f'HTML: {len(hfiles)} pages, {links} local paths; {descs} descriptions, {heads} h1, {icons} icons')
    # Also examine the generated catalogue destinations in the shared source.
    header=(ROOT/'site-header.js').read_text()
    catalog=set(re.findall(r"""['"]((?:smriti|medha|jigyasa|prajna|swara|akshara)/[^'"\s]+\.html(?:[?#][^'"\s]*)?)['"]""",header))
    for value in sorted(catalog):
        target=resolve(ROOT/'index.html',value)
        if target is None or not target.is_file():errors.append(f'site-header.js: missing catalogue destination {value}')
    print(f'Catalogue: {len(catalog)} distinct local destinations')
    if args.stage:
        apps=json.loads((ROOT/'apps.json').read_text())['apps']
        with tempfile.TemporaryDirectory(prefix='sanskriti-stage-') as tmp:
            for app in apps:
                target=Path(tmp)/app['id']
                result=subprocess.run([sys.executable,str(ROOT/'build-site.py'),str(target),'--app',app['id']],capture_output=True,text=True)
                if result.returncode:
                    errors.append(f'{app["id"]} staging failed: {result.stderr}')
                else:
                    if not (target/'favicon.svg').is_file():errors.append(f'{app["id"]}: staged favicon missing')
                    if not (target/app['entry']).is_file():errors.append(f'{app["id"]}: staged entry missing')
                    if (target/'builds').exists():errors.append(f'{app["id"]}: builds leaked into app bundle')
                    for other in apps:
                        if app['id']!=other['id'] and (target/other['folder']).exists():errors.append(f'{app["id"]}: unrelated {other["folder"]} included')
                    count=sum(p.is_file() for p in target.rglob('*'))
                    print(f'{app["name"]}: {count} staged files')
                shutil.rmtree(target,ignore_errors=True)
    if errors:
        print('\nErrors:',len(errors));print('\n'.join(errors));return 1
    print('All requested validation checks passed.')
    return 0

if __name__=='__main__':
    raise SystemExit(main())
