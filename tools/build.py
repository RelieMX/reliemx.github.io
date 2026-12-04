# Ensambla site/<slug>/index.html para cada proyecto de src/proyectos/<slug>/ y copia los recursos comunes.
# Uso:  python tools/build.py            -> todos
#       python tools/build.py palmares   -> solo ese
# Cada proyecto tiene src/proyectos/<slug>/escena.js (modelo + marca) y, opcional, config.json {"ciudad": false}.
# Los datos editables (cifras y textos) viven en site/<slug>/datos.json; no hace falta reconstruir para cambiarlos.
import json, shutil, sys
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
    (out / 'index.html').write_text(t, encoding='utf-8')
    shutil.copytree(src / 'comun', out, dirs_exist_ok=True)
    if not (out / 'datos.json').exists(): print('  ojo: falta', out / 'datos.json')
    print('site/%s/index.html actualizado' % d.name)
