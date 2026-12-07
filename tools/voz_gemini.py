# Genera la locución con la API de Google AI Studio (Gemini TTS) y la mezcla con la pista del video.
# Requisitos: pip install requests  ·  ffmpeg en el PATH  ·  clave de Google AI Studio en GEMINI_API_KEY
#   o en un archivo .env en la raíz del proyecto (no se sube a git):  GEMINI_API_KEY=tu_clave
# Uso:  python tools/voz_gemini.py --proyecto <slug> --guion   -> solo muestra el guion armado desde site/<slug>/datos.json
#       python tools/voz_gemini.py --proyecto <slug> --toma-unica   -> voz/<slug>/ + frames/<slug>/track_con_voz.wav
#       python tools/voz_gemini.py --toma-unica    -> TODO el guion en una sola petición (cuida la cuota diaria);
#                                                    se corta por silencios en voz/v00..v13.wav y se mezcla igual
#       python tools/voz_gemini.py --muestra       -> solo la primera línea con cada voz de VOCES_MUESTRA (voz/muestras/)
# Formato vigente (dic 2026): https://ai.google.dev/gemini-api/docs/speech-generation
import os, re, sys, time, base64, wave, subprocess, requests, shutil, glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FFMPEG = shutil.which('ffmpeg') or next(iter(glob.glob(os.path.expandvars(r'%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe'))), 'ffmpeg')
envf = os.path.join(ROOT, '.env')
if os.path.exists(envf):
    for ln in open(envf, encoding='utf-8-sig'):
        k, _, v = ln.strip().partition('=')
        if k and v and not k.startswith('#'): os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
MODEL = os.environ.get('GEMINI_TTS_MODEL', 'gemini-3.8-flash-tts')
VOICE = os.environ.get('GEMINI_VOICE', 'Charon')        # elegida por el usuario (dic 2026) entre Sulafat, Achernar, Gacrux, Charon, Algieba, Vindemiatrix
VOCES_MUESTRA = ['Sulafat', 'Achernar', 'Gacrux', 'Charon', 'Algieba', 'Vindemiatrix']
STYLE = 'warm, calm and elegant, speaking slowly, like a premium real estate film'
# Proyecto: --proyecto <slug> (por defecto chapultepec427). El guion se arma desde site/<slug>/datos.json.
import json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from numeros_es import cifra, anios
SLUG = next((sys.argv[k + 1] for k, a in enumerate(sys.argv) if a == '--proyecto'), 'chapultepec427')
DATOS = json.load(open(os.path.join(ROOT, 'site', SLUG, 'datos.json'), encoding='utf-8'))
VOZ = os.path.join(ROOT, 'voz', SLUG); os.makedirs(VOZ, exist_ok=True)
FRAMES = os.path.join(ROOT, 'frames', SLUG); os.makedirs(FRAMES, exist_ok=True)

def guion(d):
    """(segundo de inicio, texto). Las cifras se reparten entre 26.8 s y 47.4 s (donde cruzan la escena en el video de 66 s)."""
    tj = d.get('tarjetas', {}); nombre = d.get('proyecto_voz') or d['proyecto']; anio = anios(str(d.get('anio', 2026)))
    ms = [m for m in d.get('metricas', []) if m.get('valor') not in ('', None)]
    g = [(0.8, 'Reliê. Real estate marketing.'), (6.2, 'Este año construimos algo más que campañas.'), (11.4, 'Construimos resultados.'),
         (18.6, f'Bienvenido a tu {anio}, {nombre}.'), (23.4, anios(tj.get('inicio', {}).get('titulo', 'Cada nivel, un mes de trabajo juntos')) + '.')]
    for i, m in enumerate(ms):
        t = 26.8 + (i * 20.6 / (len(ms) - 1) if len(ms) > 1 else 10)
        txt = (m.get('voz') or m.get('frase', '{v}')).replace('{v}', cifra(m))
        g.append((round(t, 1), txt[0].upper() + txt[1:]))
    g += [(51.8, anios(tj.get('final', {}).get('titulo', 'Tu torre 2026, terminada')) + '.'), (56.0, 'Gracias por construir resultados con nosotros.'),
          (62.2, f"Sigamos construyendo resultados de la mano en {anios(str(int(d.get('anio', 2026)) + 1))}.")]
    # si ya se renderizó el video (tools/render.py), se usan sus tiempos reales (video ágil de ~45 s)
    tf = os.path.join(FRAMES, 'tiempos.json')
    if os.path.exists(tf):
        T = json.load(open(tf)); vs = T['intro']; n = len(ms)
        t = [.5, 6.2 / vs, 11.4 / vs, T['tour0'] + .3, None] + [x + .1 for x in T['metricas'][:n]] + [T['final'] + .3, T['cierre'] + .2, None]
        g = [(round(a, 2), x) for a, (_, x) in zip(t, g) if a is not None]          # sin la línea de 'inicio' (queda en la tarjeta)
        g[-1] = (g[-1][0], g[-1][1] + ' ' + GUION_FIN)                                 # cierre en una sola frase
    return g

GUION_FIN = f"Sigamos construyendo resultados de la mano en {anios(str(int(DATOS.get('anio', 2026)) + 1))}."
GUION = guion(DATOS)
if '--guion' in sys.argv:
    for t, x in GUION: print(f'{t:5.1f}s  {x}')
    sys.exit()

def tts(text, out, voice=VOICE):
    url = f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent'
    body = {'contents': [{'role': 'user', 'parts': [{'text': text, 'speech_metadata': {'style': STYLE}}]}],
            'generationConfig': {'responseModalities': ['AUDIO'], 'speechConfig': {'voiceConfig': {'voice': voice}}}}
    for intento in range(8):   # el plan gratuito permite pocas peticiones por minuto: esperar y reintentar
        r = requests.post(url, headers={'x-goog-api-key': os.environ['GEMINI_API_KEY']}, json=body, timeout=180)
        if r.status_code != 429 or 'per day' in r.text.lower() or 'perday' in r.text.lower(): break
        m = re.search(r'retry in ([\d.]+)s', r.text); espera = float(m.group(1)) + 2 if m else 30
        print(f'  límite por minuto; espero {espera:.0f} s'); time.sleep(espera)
    if not r.ok: sys.exit(f'Error {r.status_code}: {r.text[:600]}')
    data = base64.b64decode(r.json()['candidates'][0]['content']['parts'][0]['inlineData']['data'])
    if data[:4] == b'RIFF':           # respuesta normal: WAV completo (24 kHz, mono, 16 bits)
        open(out, 'wb').write(data)
    else:                             # PCM sin encabezado
        with wave.open(out, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data)

if '--muestra' in sys.argv:
    d = os.path.join(VOZ, 'muestras'); os.makedirs(d, exist_ok=True)
    for v in VOCES_MUESTRA:
        f = os.path.join(d, f'{v}.wav')
        if os.path.exists(f): continue
        print('muestra', v); tts(GUION[1][1] + ' ' + GUION[2][1], f, v)
    print('Muestras en', d); sys.exit()

def toma_unica():
    """Una sola petición con todo el guion separado por pausas largas; luego se corta en los silencios."""
    take = os.path.join(VOZ, f'toma_unica_{VOICE}.wav')   # borrar este archivo para regenerar
    if not os.path.exists(take):
        print('toma única:', len(GUION), 'frases con', VOICE, '·', MODEL)
        tts(' <long pause> '.join(t for _, t in GUION), take)
    with wave.open(take) as w: sr, sw, ch, pcm = w.getframerate(), w.getsampwidth(), w.getnchannels(), w.readframes(w.getnframes())
    dur = len(pcm) / (sr * sw * ch)
    log = subprocess.run([FFMPEG, '-hide_banner', '-i', take, '-af', 'silencedetect=noise=-42dB:d=0.3', '-f', 'null', '-'], capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; fin = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
    sil = [(a, b) for a, b in zip(ini, fin) if a > .05 and b < dur - .05]          # silencios internos
    cortes = sorted(sorted(sil, key=lambda x: x[0] - x[1])[:len(GUION) - 1])     # los N-1 más largos, en orden
    if len(cortes) != len(GUION) - 1: sys.exit(f'Se esperaban {len(GUION)-1} pausas y salieron {len(cortes)}; revisa {take}')
    voz0 = next((b for a, b in zip(ini, fin) if a <= .05), 0)                    # fin del silencio inicial
    vozN = next((a for a in ini if a > dur - 1.5 and a > cortes[-1][1]), dur)    # inicio del silencio final
    starts = [voz0] + [b for _, b in cortes]; ends = [a for a, _ in cortes] + [vozN]
    for i in range(len(GUION)):
        a, b = starts[i], ends[i]
        a, b = max(0, a - .04), min(dur, b + .08)                                  # pequeño margen para no comer consonantes
        k = lambda s: int(s * sr) * sw * ch
        with wave.open(os.path.join(VOZ, f'v{i:02d}.wav'), 'wb') as o: o.setnchannels(ch); o.setsampwidth(sw); o.setframerate(sr); o.writeframes(pcm[k(a):k(b)])

if '--toma-unica' in sys.argv: toma_unica()

files = []
for i, (t, text) in enumerate(GUION):
    f = os.path.join(VOZ, f'v{i:02d}.wav')
    if not os.path.exists(f): print('voz', i, text); tts(text, f)
    files.append((t, f))

# Mezcla: música/efectos existentes + voz en sus tiempos; la pista de fondo baja cuando habla la voz (ducking)
music = os.path.join(FRAMES, 'track.wav')
if not os.path.exists(music): music = os.path.join(ROOT, 'tools', 'track_sin_voz.wav')
# si una frase aún no termina cuando toca la siguiente, la siguiente se recorre lo justo (0.3 s de respiro)
fin_prev = 0; colocadas = []
for (t, f), (_, text) in zip(files, GUION):
    with wave.open(f) as w: d = w.getnframes() / w.getframerate()
    t2 = max(t, fin_prev + .3); fin_prev = t2 + d; colocadas.append((t2, f))
    print(f'{t:5.1f}s -> {t2:5.1f}s  ({d:4.1f}s)  {text}')
files = colocadas
inputs = ['-i', music]; chains = []
for k, (t, f) in enumerate(files):
    inputs += ['-i', f]; ms = int(t * 1000)
    chains.append(f'[{k+1}:a]aresample=48000,pan=stereo|c0=c0|c1=c0,adelay={ms}|{ms},volume=1.6[v{k}]')
mix = ''.join(f'[v{k}]' for k in range(len(files)))
fc = ';'.join(chains) + f';{mix}amix=inputs={len(files)}:normalize=0,apad[voice];[voice]asplit[vk][vo];' \
     f'[0:a][vk]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[bed];[bed][vo]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-16:TP=-1.5[out]'
out = os.path.join(FRAMES, 'track_con_voz.wav')
subprocess.run([FFMPEG, '-v', 'error', '-y', *inputs, '-filter_complex', fc, '-map', '[out]', '-ar', '48000', out], check=True)
print('Listo:', out)
print('Une con el video:  ffmpeg -y -i Relie_Resultados_2026_vertical.mp4 -i frames/track_con_voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart Relie_Resultados_2026_vertical_voz.mp4')
