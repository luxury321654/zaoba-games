# -*- coding: utf-8 -*-
'''Build the offline game using the Python standard library.
   Normal: python build.py   |   Check without writing: python build.py --check
'''
from pathlib import Path
from base64 import b64encode
import sys,re
src=Path(__file__).resolve().parent
out=src.parent/'zaoba-survivors.html'
def include(m):
    file=(src/m.group(2)).resolve()
    if file!=src.parent/'icon.png' and src not in file.parents:
        raise ValueError('Unexpected source path: '+str(file))
    content=file.read_bytes()
    if m.group(1)=='asset':
        return b64encode(content).decode('ascii')
    return render(content.decode('utf8'))
def render(text):
    return re.sub(r'\{\{(asset|part):([A-Za-z0-9/._-]+)\}\}',include,text)
result=render((src/'game.template.html').read_bytes().decode('utf8')).encode('utf8')
if '--check' in sys.argv:
    if not out.exists() or result!=out.read_bytes():
        raise SystemExit('Generated HTML differs: run python build.py to update it.')
    print('OK: all source files reproduce the bundled HTML byte-for-byte.')
else:
    out.write_bytes(result)
    print('Built',out.name,len(result),'bytes.')

# Optional deployment build: cached external image/font files; offline HTML remains.
if '--web' in sys.argv and '--check' not in sys.argv:
    import hashlib
    from base64 import b64decode
    web=src.parent/'web'; assets=web/'assets'; assets.mkdir(parents=True,exist_ok=True)
    def extract_asset(m):
        mime,data=m.group(1),m.group(2)
        raw=b64decode(data)
        ext={'image/png':'png','image/webp':'webp','image/jpeg':'jpg','font/woff2':'woff2','font/woff':'woff','application/font-woff':'woff'}.get(mime,'bin')
        name=hashlib.sha256(raw).hexdigest()[:20]+'.'+ext
        (assets/name).write_bytes(raw)
        return 'assets/'+name
    html=re.sub(r'data:((?:image|font|application)/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)',extract_asset,result.decode('utf8'))
    (web/'index.html').write_text(html,encoding='utf8')
    print('Web build:',len(html.encode('utf8')),'HTML bytes; cached assets:',len(list(assets.iterdir())))
