# Render del video vertical 1080x1920 de un proyecto, cuadro por cuadro (modo ?video=1 de la experiencia).
# Requisitos: pip install playwright  ·  Microsoft Edge (o: python -m playwright install chromium)  ·  ffmpeg en el PATH
# Uso (desde la raíz del proyecto, después de python tools/build.py):
#   python tools/render.py <slug>                    -> frames/<slug>/f00000.jpg…, track.wav, tiempos.json y videos/<slug>_sin_voz.mp4
#   python tools/render.py <slug> --muestra 2,9,20   -> solo esos segundos (frames/<slug>/muestra_*.jpg) para revisar
#   python tools/render.py <slug> 600 900            -> solo un tramo de cuadros (los existentes se saltan)
# Luego la voz:  python tools/voz_gemini.py --proyecto <slug> --toma-unica   (usa tiempos.json y deja videos/<slug>.mp4)
import sys, subprocess, time, base64, os, math, json, shutil
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
SLUG = args[0] if args else 'chapultepec427'
OUT = os.path.join(ROOT, 'frames', SLUG); os.makedirs(OUT, exist_ok=True)
VID = os.path.join(ROOT, 'videos'); os.makedirs(VID, exist_ok=True)
MUESTRA = sys.argv[sys.argv.index('--muestra') + 1] if '--muestra' in sys.argv else None
import glob
FFMPEG = shutil.which('ffmpeg') or next(iter(glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe'))), 'ffmpeg')
PORT = 8791
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', os.path.join(ROOT, 'site')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        try: br = p.chromium.launch(channel='msedge', args=['--enable-gpu', '--ignore-gpu-blocklist'])
        except Exception: br = p.chromium.launch()
        pg = br.new_page(viewport={'width': 1080, 'height': 1920})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(f'http://localhost:{PORT}/{SLUG}/index.html?video=1')
        pg.wait_for_function('window.__vframe && window.__vready', timeout=120000); pg.evaluate('window.__vready')
        if errs: sys.exit('Errores en la página: ' + '; '.join(errs))
        total = pg.evaluate('window.__video.total'); n = math.ceil(total * 30)
        json.dump(pg.evaluate('window.__vtimes()'), open(os.path.join(OUT, 'tiempos.json'), 'w'), indent=1)
        if MUESTRA:
            for s in [float(x) for x in MUESTRA.split(',')]:
                pg.evaluate(f'window.__vframe({s})'); pg.screenshot(path=os.path.join(OUT, f'muestra_{s:05.1f}.jpg'), type='jpeg', quality=88)
            print('muestras en', OUT, '· duración', round(total, 1), 's'); sys.exit()
        a = int(args[1]) if len(args) > 1 else 0
        b = int(args[2]) if len(args) > 2 else n
        if a == 0: open(os.path.join(OUT, 'track.wav'), 'wb').write(base64.b64decode(pg.evaluate('window.__vaudio()')))
        t0 = time.time()
        for i in range(a, b):
            f = os.path.join(OUT, f'f{i:05d}.jpg')
            if os.path.exists(f): continue
            pg.evaluate(f'window.__vframe({i / 30})'); pg.screenshot(path=f, type='jpeg', quality=93)
            if i % 150 == 0: print(SLUG, i, '/', n, round(time.time() - t0), 's', flush=True)
        br.close()
finally:
    srv.terminate()
if not MUESTRA and len(args) <= 1:
    out = os.path.join(VID, f'{SLUG}_sin_voz.mp4')
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-framerate', '30', '-i', os.path.join(OUT, 'f%05d.jpg'), '-i', os.path.join(OUT, 'track.wav'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
                    '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-20:TP=-2:LRA=11', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True)
    print('Listo:', out)
