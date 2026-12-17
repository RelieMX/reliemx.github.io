# Pulsos de la música de fondo (src/comun/musica.mp3) para que el sonido y la entrada de cada tarjeta caigan a tiempo.
# Si se cambia la música: pip install librosa; python tools/beats.py  -> reescribe la línea BEATS de src/_intro.js
import re, librosa
from pathlib import Path
root = Path(__file__).resolve().parent.parent
y, sr = librosa.load(root / 'src/comun/musica.mp3', sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
line = 'const BEATS = [' + ','.join(f'{b:.3f}' for b in beats) + f'], MUS_DUR = {len(y) / sr:.3f};   // generado por tools/beats.py ({float(tempo[0]) if hasattr(tempo, "__len__") else float(tempo):.0f} bpm)'
p = root / 'src/_intro.js'; s = p.read_text(encoding='utf-8')
s = re.sub(r'^const BEATS = .*$', line, s, flags=re.M) if 'const BEATS = ' in s else s.replace('const Snd = {', line + '\nconst Snd = {', 1)
p.write_text(s, encoding='utf-8', newline=''); print(len(beats), 'pulsos')
