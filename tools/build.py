# Ensambla site/<slug>/index.html para cada proyecto de src/proyectos/<slug>/ y copia los recursos comunes.
# Uso:  python tools/build.py            -> todos
#       python tools/build.py palmares   -> solo ese
# Cada proyecto tiene src/proyectos/<slug>/escena.js (modelo + marca) y, opcional, config.json {"ciudad": false}.
# Los datos editables (cifras y textos) viven en site/<slug>/datos.json; no hace falta reconstruir para cambiarlos.
import hashlib, json, re, shutil, sys
from pathlib import Path
root = Path(__file__).resolve().parent.parent
src = root / 'src'
base = (src / 'template.html').read_text(encoding='utf-8')
piezas = {k: (src / f).read_text(encoding='utf-8') for k, f in [('/*INTRO*/', '_intro.js'), ('/*LOOP*/', '_loop.js'), ('/*TEX*/', '_tex.js')]}
ciudad = (src / '_ciudad.js').read_text(encoding='utf-8')
pedidos = set(sys.argv[1:])
for d in sorted((src / 'proyectos').iterdir()):
    if not d.is_dir() or (pedidos and d.name not in pedidos): continue
    cfg = json.loads((d / 'config.json').read_text(encoding='utf-8')) if (d / 'config.json').exists() else {}
    t = base
    for k, v in piezas.items(): t = t.replace(k, v)
    t = t.replace('/*CIUDAD*/', ciudad if cfg.get('ciudad', True) else '// (sin entorno urbano)')
    t = t.replace('/*PROYECTO*/', (d / 'escena.js').read_text(encoding='utf-8'))
    out = root / 'site' / d.name; out.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src / 'comun', out, dirs_exist_ok=True)
    # versión = huella del contenido (página + librerías + datos + imágenes): igual en local y en GitHub Actions
    h = hashlib.sha1(t.encode('utf-8'))
    for f in sorted(out.rglob('*')):
        if f.is_file() and f.name not in ('index.html', 'version.txt'): h.update(f.relative_to(out).as_posix().encode()); h.update(f.read_bytes())
    ver = h.hexdigest()[:10]
    # cada recurso propio lleva ?v=<versión>: al publicar cambios el navegador no puede usar copias viejas de su caché
    t = re.sub(r"(['\"])(\./)?(lib/[^'\"?]+\.(?:js|json))\1", lambda m: f"{m.group(1)}{m.group(2) or ''}{m.group(3)}?v={ver}{m.group(1)}", t)
    t = t.replace('/*VER*/', ver)
    (out / 'index.html').write_text(t, encoding='utf-8')
    (out / 'version.txt').write_text(ver, encoding='utf-8')
    if not (out / 'datos.json').exists(): print('  ojo: falta', out / 'datos.json')
    print('site/%s/index.html actualizado' % d.name)
