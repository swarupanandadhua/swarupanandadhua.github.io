#!/usr/bin/env python3
"""Stage an app-private offline bundle from the shared master website.

Usage: python build-site.py /path/to/new-folder --app prajna
       python build-site.py /path/to/new-folder --app swara
       python build-site.py /path/to/new-folder --app akshara
       python build-site.py /path/to/new-folder --web

The output retains the same folder depth and URLs as the master. Swara's song
metadata is local; audio streams and external listening links require internet.
"""
import argparse
import json
from pathlib import Path
import shutil
import html

ROOT=Path(__file__).resolve().parent
CONFIG=json.loads((ROOT/'apps.json').read_text())
APPS={a['id']:a for a in CONFIG['apps']}
WEB_MODULES={a['id']:a for a in CONFIG.get('webModules',[])}
# External CLI name, with the old internal ID retained for migration-safe packaging.
APP_ALIASES={'prajna':'medha','akshara':'sanskriti'}
MODULES=CONFIG['modulePaths']
ALIASES={'jigyasa-college':'chetana-college','music':'swara','bengali':'akshar','epics':'kavya'}
COMMON=('index.html','apps.json','language-config.js','favicon.svg','home.css','site-theme.css','site-header.css','site-header.js',
        'reader-ui.css','reader-ui.js','verse-reader.css','verse-reader.js','story-reader.css','story-reader.js')
MATH=('math-render.css','math-render.js')
EDUCATION=('education.css','education.js')
IGNORE={'.DS_Store','__MACOSX','source-material','__pycache__'}
def exclude(path,names):
    return [n for n in names if n in IGNORE or n.startswith('._')]

def redirect(entry,title):
    js=json.dumps(entry)
    return f'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title><meta name="description" content="Open the offline {html.escape(title,quote=True)} app."><link rel="icon" type="image/svg+xml" href="favicon.svg"><script>location.replace({js}+location.search+location.hash)</script><h1>{html.escape(title)}</h1><a href="{html.escape(entry,quote=True)}">Open {html.escape(title)}</a></html>'

def stage(target, modules, web, app=None):
    target=Path(target).resolve()
    if target.exists() or target==ROOT or ROOT in target.parents:
        raise ValueError('Choose a new output folder outside the source repository.')
    modules=tuple(dict.fromkeys(ALIASES.get(m,m) for m in modules))
    if not modules or set(modules)-set(MODULES):raise ValueError('Select known content modules.')
    flags=set(modules)
    target.mkdir(parents=True)
    for f in COMMON:shutil.copy2(ROOT/f,target/f)
    if flags & {'notes','tests'}:
        for f in MATH:shutil.copy2(ROOT/f,target/f)
    if flags & {'smriti-school','medha-school','chetana-college'}:
        for f in EDUCATION:shutil.copy2(ROOT/f,target/f)
    for a in [*APPS.values(),*WEB_MODULES.values()]:
        selected=flags & set(a['modules'])
        if not selected:continue
        folder=a['folder'];source=ROOT/folder;dest=target/folder
        # All ordinary app packages copy their own complete physical folder.
        # Legacy --modules supports a narrower selection without duplicating files.
        def ignore(path,names):
            omit=set(exclude(path,names))
            if a['id']=='swara' and not web:
                # Website-hosted recordings must never enter any native package.
                omit |= {n for n in names if Path(n).suffix.lower() in ('.mp3','.wav','.ogg','.oga','.m4a','.aac','.flac','.opus','.mp4','.webm')}
                if Path(path)==source:omit.add('audio')
            if Path(path)==source:
                if a['id']=='medha':
                    omit |= {n for n in ('notes','tests') if n not in selected}
                if a['id']=='sanskriti' and selected!=set(a['modules']):
                    omit |= {n for n in ('veda','purana','kavya') if n not in selected}
                    if 'akshar' not in selected:omit.add('bengali')
                    if 'sanskrit' not in selected:
                        omit |= {n for n in names if n not in {'index.html','licenses','veda','purana','kavya','bengali'}}
            return list(omit)
        shutil.copytree(source,dest,ignore=ignore)
        for f in dest.rglob('*'):
            if f.is_file() and f.suffix.lower()=='.pdf':raise ValueError(f'PDF should not be bundled: {f.relative_to(target)}')
    # The legacy notes-only profile still uses the shared QBank Bengali font.
    # Keep the licensed font at its historical relative URL without bundling
    # question-bank data or exposing a tests module that was not selected.
    if 'notes' in flags and 'tests' not in flags:
        font_dir=target/'prajna/tests/fonts'
        font_dir.mkdir(parents=True,exist_ok=True)
        for name in ('noto-serif-bengali.woff2','OFL.txt'):
            shutil.copy2(ROOT/'prajna/tests/fonts'/name,font_dir/name)
    if 'akshar' in flags and not web:
        p=target/'akshara/bengali/modern-data/catalog.json'
        if p.is_file():
            d=json.loads(p.read_text());d['authors']=[a for a in d['authors'] if a['kind']=='text']
            p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    if 'akshar' not in flags:
        (target/'akshara/bengali_stories.html').unlink(missing_ok=True)
    if 'swara' in flags:
        shutil.copy2(ROOT/'music.html',target/'music.html')
        if not web:
            p=target/'swara/music-page.js';text=p.read_text()
            marker='const streamOnly = false; // @swara-stream-only'
            if text.count(marker)!=1:raise ValueError('Missing Swara stream-only marker.')
            p.write_text(text.replace(marker,'const streamOnly = true; // @swara-stream-only'),encoding='utf-8')
            if (target/'swara/audio').exists():raise ValueError('Audio must not be bundled in Swara.')
    if web:
        shutil.copy2(ROOT/'404.html',target/'404.html')
        # Preserve the historic direct route; keep repository-only native source out.
        if (ROOT/'jigyasa/index.html').is_file():
            (target/'jigyasa').mkdir(exist_ok=True)
            shutil.copy2(ROOT/'jigyasa/index.html',target/'jigyasa/index.html')
        if (ROOT/'.nojekyll').is_file():shutil.copy2(ROOT/'.nojekyll',target/'.nojekyll')
        if (ROOT/'builds/index.html').is_file():
            shutil.copytree(ROOT/'builds',target/'builds',ignore=exclude)
    elif not app:
        home=target/'index.html'
        home.write_text(home.read_text().replace('<p class="app-download-banner"><a href="builds/index.html">↓ Download the desktop and Android apps</a></p>',''))
    if app:
        profile=APPS[app]
        (target/'app-manifest.json').write_text(json.dumps(profile,ensure_ascii=False,indent=2)+'\n')
        (target/'index.html').write_text(redirect(profile['entry'],profile['name']))
    js=target/'site-header.js';text=js.read_text()
    if 'akshar' in flags and not web:
        text=text.replace('Contemporary Bengali fiction and published reading links','Openly licensed offline Bengali fiction')
        text=text.replace('আধুনিক দেবারতি অভীক স্মরণজিৎ সায়ক','আধুনিক স্বপ্না ভট্টাচার্য')
    marker='const included = null; // @module-selection'
    if text.count(marker)!=1:raise ValueError('Missing module selector.')
    text=text.replace(marker,'const included = '+json.dumps(modules)+'; // @module-selection')
    if app:
        marker='const packagedApp = null; // @app-selection'
        if text.count(marker)!=1:raise ValueError('Missing app selector.')
        text=text.replace(marker,'const packagedApp = '+json.dumps(app)+'; // @app-selection')
    js.write_text(text)
    # The standalone Android player is source-only in this repository.
    if any((target/name).exists() for name in ('player','spandana')):raise ValueError('Repository-only Spandana source must never be staged.')
    print('Staged:',', '.join(modules))
    print('Files:',sum(p.is_file() for p in target.rglob('*')))

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('destination')
    ap.add_argument('--modules',nargs='+',choices=list(MODULES)+list(ALIASES))
    ap.add_argument('--web',action='store_true')
    ap.add_argument('--app',choices=list(APPS)+list(APP_ALIASES))
    args=ap.parse_args()
    if args.app and (args.modules or args.web):ap.error('--app cannot be combined with --modules or --web')
    if args.app: args.app=APP_ALIASES.get(args.app,args.app)
    stage(args.destination,APPS[args.app]['modules'] if args.app else args.modules or list(MODULES),args.web,args.app)
if __name__=='__main__':main()
