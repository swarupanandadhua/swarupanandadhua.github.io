#!/usr/bin/env python3
"""Stage a self-contained web bundle for an APK/DMG/Windows EXE wrapper.

Usage: python build-site.py /path/to/new-folder --modules veda purana epics
       python build-site.py /path/to/new-folder --modules notes tests
       python build-site.py /path/to/new-folder --web
Offline is the default: online-only music is not included. The wrappers should
serve this directory from an app-private origin and own persistent study state.
"""
import argparse
import json
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parent
MODULES = ('bengali', 'epics', 'notes', 'purana', 'sanskrit', 'tests', 'veda', 'music')
COMMON = ('index.html','home.css','site-theme.css','site-header.css','site-header.js',
          'reader-ui.css','reader-ui.js','verse-reader.css','verse-reader.js',
          'story-reader.css','story-reader.js')
MATH = ('math-render.css','math-render.js')
MARKER = 'const included = null; // @module-selection'
IGNORE = shutil.ignore_patterns('.DS_Store','__MACOSX','._*','source-material')

def stage(target, modules, web):
    target = Path(target).resolve()
    if target.exists() or ROOT == target or ROOT in target.parents:
        raise ValueError('Choose a new output folder outside the source repository.')
    modules = tuple(dict.fromkeys(modules))
    if not modules or set(modules).difference(MODULES):
        raise ValueError('Select one or more known content modules.')
    if not web and 'music' in modules:
        raise ValueError('The music module is online-only. Use --web to include it.')
    for k in modules:
        if not (ROOT/k).is_dir(): raise FileNotFoundError(k)
        pdfs=[f.relative_to(ROOT) for f in (ROOT/k).rglob('*')
              if f.is_file() and f.suffix.lower()=='.pdf' and 'source-material' not in f.relative_to(ROOT/k).parts]
        if pdfs:
            raise ValueError(f"Convert PDF content to JSON before packaging: {pdfs[0]}")
    target.mkdir(parents=True)
    for f in COMMON:
        shutil.copy2(ROOT/f,target/f)
    if {'notes','tests'}.intersection(modules):
        for f in MATH: shutil.copy2(ROOT/f,target/f)
    for k in modules:
        shutil.copytree(ROOT/k,target/k,ignore=IGNORE)
    if 'bengali' in modules and not web:
        path=target/'bengali/modern-data/catalog.json'
        if path.is_file():
            catalog=json.loads(path.read_text())
            catalog['authors']=[a for a in catalog['authors'] if a['kind']=='text']
            path.write_text(json.dumps(catalog,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    if 'sanskrit' in modules and 'bengali' not in modules:
        (target/'sanskrit/bengali_stories.html').unlink(missing_ok=True)
    if 'music' in modules:
        shutil.copy2(ROOT/'music.html',target/'music.html')
    if (ROOT/'licenses').is_dir():
        for f in (ROOT/'licenses').glob('*'):
            if f.is_file() and any(f.name.lower().startswith(k) for k in modules):
                (target/'licenses').mkdir(exist_ok=True)
                shutil.copy2(f,target/'licenses'/f.name)
    js=target/'site-header.js'
    text=js.read_text()
    if 'bengali' in modules and not web:
        text=text.replace('Contemporary Bengali fiction and published reading links','Openly licensed offline Bengali fiction')
        text=text.replace('আধুনিক দেবারতি অভীক স্মরণজিৎ সায়ক','আধুনিক স্বপ্না ভট্টাচার্য')
    if text.count(MARKER)!=1:raise ValueError('Missing selection marker in shared navigation.')
    js.write_text(text.replace(MARKER,'const included = '+json.dumps(modules)+'; // @module-selection'))
    print('Staged:',', '.join(modules))
    print('Files:',sum(x.is_file() for x in target.rglob('*')))

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('destination')
    ap.add_argument('--modules',nargs='+',choices=MODULES)
    ap.add_argument('--web',action='store_true')
    args=ap.parse_args()
    modules=args.modules if args.modules else [x for x in MODULES if args.web or x!='music']
    stage(args.destination,modules,args.web)

if __name__=='__main__':
    main()
