#!/usr/bin/env python3
"""Validate the static master repo offline. Python standard library only;
Node.js is used for JavaScript syntax checks when available.

    python3 validate-site.py
    python3 validate-site.py --stage   # also validate native and education-only profiles
    python3 validate-site.py --source-only --stage  # source archive without builds
"""
import argparse
import json
import os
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
REPOSITORY_BUDGET=1_000_000_000  # decimal bytes, including every retained build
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

def resolve(page,value,root=ROOT):
    ref=urlsplit(value)
    if ref.scheme or ref.netloc or not ref.path:
        return None
    path=unquote(ref.path)
    target=(root/path.lstrip('/') if path.startswith('/') else page.parent/path).resolve()
    if root not in target.parents and target != root:
        return target
    if target.is_dir():
        return target/'index.html'
    return target

def validate_markup(root, errors, *, source_only=False):
    """Check every static HTML reference against the actual served tree."""
    links=descs=heads=icons=skipped=0
    hfiles=sorted(p for p in root.rglob('*.html') if p.is_file()
                  and not any(x in IGNORE for x in p.relative_to(root).parts))
    for p in hfiles:
        m=Markup()
        try:
            m.feed(p.read_text(encoding='utf-8-sig'))
        except (ValueError, UnicodeError) as e:
            errors.append(f'{p.relative_to(root)}: HTML {e}')
            continue
        descs+=bool(m.descriptions);heads+=bool(m.h1);icons+=bool(m.icon)
        for line,value,tag,key in m.refs:
            target=resolve(p,value,root)
            if target is None:
                continue
            links+=1
            if root not in target.parents and target!=root:
                errors.append(f'{p.relative_to(root)}:{line}: path escapes tree: {value}')
            elif not target.is_file():
                if (source_only and p==root/'index.html' and key=='href'
                        and target==root/'builds/index.html' and not (root/'builds').exists()):
                    skipped+=1
                    continue
                errors.append(f'{p.relative_to(root)}:{line}: missing {key} {value}')
    return len(hfiles), links, descs, heads, icons, skipped

# Local CSS imports and url() references (fonts, images, etc.). Data URLs,
# fragments and external resources are skipped by the same resolver as HTML.
CSS_URL = re.compile(r"""url\(\s*(?:"([^"]+)"|'([^']+)'|([^)"'\s]+))\s*\)""", re.I)
CSS_IMPORT = re.compile(r"""@import\s+(?:"([^"]+)"|'([^']+)')""", re.I)

def validate_css_assets(root, errors):
    cssfiles=sorted(p for p in root.rglob('*.css') if p.is_file()
                    and not any(x in IGNORE for x in p.relative_to(root).parts))
    links=0
    for p in cssfiles:
        try:
            css=p.read_text(encoding='utf-8-sig')
        except UnicodeError as e:
            errors.append(f'{p.relative_to(root)}: CSS {e}')
            continue
        # Ignore commented-out legacy references while preserving line offsets.
        css=re.sub(r'/\*.*?\*/',lambda m:re.sub(r'[^\n]',' ',m.group()),css,flags=re.S)
        for pattern in (CSS_URL,CSS_IMPORT):
            for match in pattern.finditer(css):
                value=next(v for v in match.groups() if v is not None)
                target=resolve(p,value,root)
                if target is None:
                    continue
                links+=1
                line=css.count('\n',0,match.start())+1
                if root not in target.parents and target!=root:
                    errors.append(f'{p.relative_to(root)}:{line}: CSS path escapes tree: {value}')
                elif not target.is_file():
                    errors.append(f'{p.relative_to(root)}:{line}: missing CSS asset {value}')
    return len(cssfiles),links

def tree_bytes(root):
    total=0
    for folder, dirs, names in os.walk(root):
        dirs[:]=[name for name in dirs if name not in IGNORE]
        for name in names:
            if name not in IGNORE:
                p=Path(folder)/name
                if p.is_file():
                    total+=p.stat().st_size
    return total

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--stage',action='store_true',help='verify all native and education-only offline profiles')
    ap.add_argument('--source-only',action='store_true',help='allow root download link only when validating an archive with no builds directory')
    args=ap.parse_args()
    errors=[]
    total=tree_bytes(ROOT)
    print(f'Working tree: {total:,} bytes; strict limit < {REPOSITORY_BUDGET:,} bytes including builds')
    if total>=REPOSITORY_BUDGET:
        errors.append(f'Repository exceeds the strict size limit ({total:,} bytes).')
    if args.source_only and not (ROOT/'builds').exists():
        print('Size is source-only; a complete release checkout is required to verify the size limit with builds.')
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
    pages,links,descs,heads,icons,skipped=validate_markup(ROOT,errors,source_only=args.source_only)
    print(f'HTML: {pages} pages, {links} local paths; {descs} descriptions, {heads} h1, {icons} icons')
    if skipped:print(f'Source archive: {skipped} download link omitted (release validation must include builds)')
    css,assets=validate_css_assets(ROOT,errors)
    print(f'CSS: {css} files, {assets} local asset paths')
    # Also examine the generated catalogue destinations in the shared source.
    header=(ROOT/'site-header.js').read_text()
    catalog=set(re.findall(r"""['"]((?:smriti|medha|chetana|prajna|swara|akshara)/[^'"\s]+\.html(?:[?#][^'"\s]*)?)['"]""",header))
    for value in sorted(catalog):
        target=resolve(ROOT/'index.html',value)
        if target is None or not target.is_file():errors.append(f'site-header.js: missing catalogue destination {value}')
    print(f'Catalogue: {len(catalog)} distinct local destinations')
    if args.stage:
        configs=json.loads((ROOT/'apps.json').read_text())
        apps=configs['apps']
        education=configs.get('webModules',[])
        profiles=[(app,['--app',app['id']]) for app in apps]
        profiles.extend((app,['--modules',*app['modules']]) for app in education)
        with tempfile.TemporaryDirectory(prefix='sanskriti-stage-') as tmp:
            for app,options in profiles:
                target=Path(tmp)/app['id']
                result=subprocess.run([sys.executable,str(ROOT/'build-site.py'),str(target),*options],capture_output=True,text=True)
                if result.returncode:
                    errors.append(f'{app["id"]} staging failed: {result.stderr}')
                else:
                    if not (target/'favicon.svg').is_file():errors.append(f'{app["id"]}: staged favicon missing')
                    if not (target/app['entry']).is_file():errors.append(f'{app["id"]}: staged entry missing')
                    if (target/'builds').exists():errors.append(f'{app["id"]}: builds leaked into offline profile')
                    if any((target/name).exists() for name in ('player','spandana')):errors.append(f'{app["id"]}: private Spandana source leaked into offline profile')
                    for other,_ in profiles:
                        if app['id']!=other['id'] and (target/other['folder']).exists():errors.append(f'{app["id"]}: unrelated {other["folder"]} included')
                    stage_errors=[]
                    pages,links,*_=validate_markup(target,stage_errors)
                    css,assets=validate_css_assets(target,stage_errors)
                    errors.extend(f'{app["name"]} staged: {error}' for error in stage_errors)
                    count=sum(p.is_file() for p in target.rglob('*'))
                    print(f'{app["name"]}: {count} staged files, {pages} HTML pages, {links} local paths, {assets} CSS asset paths')
                shutil.rmtree(target,ignore_errors=True)
    if errors:
        print('\nErrors:',len(errors));print('\n'.join(errors));return 1
    print('All requested validation checks passed.')
    return 0

if __name__=='__main__':
    raise SystemExit(main())
