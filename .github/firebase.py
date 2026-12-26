"""Builds the copy of PUZLR that is served at playpuzlr.web.app into _fire/ (see workflows/firebase.yml).
Large scripts are pointed at playpuzlr.github.io, which has more room for traffic, with the local copy as a fallback.
PUZLR.big in puzlr.js does the same for large data files. With --preview nothing is redirected: it builds a hidden test copy that stands on its own (see workflows/preview.yml). With --wait, first waits until the old address serves these very files."""
import hashlib, json, re, shutil, subprocess, sys, time, urllib.request
from pathlib import Path
PREVIEW = '--preview' in sys.argv
OLD, NEW, OUT = 'https://playpuzlr.github.io/', 'https://playpuzlr.web.app/', Path('_fire')
SCRIPTS = {'atlas/index.html': ('data.js', 'window.ATLAS'), 'shrillion/index.html': ('app.js', 'window.__k')}

files = [f for f in subprocess.check_output(['git', 'ls-files'], text=True).split('\n') if f and not f.startswith('.') and f != 'README.md']
shutil.rmtree(OUT, ignore_errors=True)
for f in files:
    to = OUT/'public'/f; to.parent.mkdir(parents=True, exist_ok=True); shutil.copy(f, to)
for p in () if PREVIEW else (OUT/'public').rglob('*.html'):
    s = p.read_text().replace(OLD, NEW); name = p.relative_to(OUT/'public').as_posix()
    if name in SCRIPTS:
        file, ready = SCRIPTS[name]; m = re.search(r'<script src="(%s\?v=\d+)"></script>' % re.escape(file), s); assert m, name
        far = OLD + name.rsplit('/', 1)[0] + '/' + m[1]
        s = s.replace(m[0], f'<script src="{far}"></script><script>{ready}||document.write(\'<script src="{m[1]}"><\\/script>\')</script>')
    p.write_text(s)

cache = lambda src, v: {'source': src, 'headers': [{'key': 'Cache-Control', 'value': v}]}
quiet = [{'source': '**', 'headers': [{'key': 'X-Robots-Tag', 'value': 'noindex'}]}] if PREVIEW else []
json.dump({'hosting': {'site': 'playpuzlr', 'public': 'public', 'ignore': ['**/.*'], 'headers': [
    cache('**', 'no-cache'), cache('**/*.@(js|css|json|bin)', 'public, max-age=3600'), cache('**/@(announcements|changelog).json', 'no-cache'),
    cache('**/*.@(woff2|webp|jpg|png|svg|ico)', 'public, max-age=604800')] + quiet}}, open(OUT/'firebase.json', 'w'), indent=1)

if '--wait' in sys.argv:
    large = [f for f in files if f in ('atlas/data.js', 'shrillion/app.js') or f.startswith(('shrillion/bank/', 'wordbridge/data/'))]
    for f in large:
        want = hashlib.sha256(Path(f).read_bytes()).digest()
        for n in range(60):
            try:
                if hashlib.sha256(urllib.request.urlopen(f'{OLD}{f}?check={int(time.time())}', timeout=30).read()).digest() == want: break
            except OSError: pass
            time.sleep(15)
        else: sys.exit(f'{OLD}{f} is still out of date; run this again once the old address has updated')
    print(len(large), 'large files are up to date on the old address')
