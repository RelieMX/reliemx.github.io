// ---------- Modo ----------
const VIDEO = new URLSearchParams(location.search).has('video');   // render local del video vertical
if (VIDEO) document.documentElement.classList.add('vid');

// ---------- Sonido (Web Audio, sintetizado: sin archivos) ----------
function buildSynth(c, dest) {
  const master = c.createGain(); master.gain.value = .6;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -20; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .3;
  master.connect(comp); comp.connect(dest);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const len = c.sampleRate * 3.2, ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3.4); }
  const conv = c.createConvolver(); conv.buffer = ir; const wet = c.createGain(); wet.gain.value = .32; conv.connect(wet); wet.connect(master);
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
  const noise = (at, dur) => { const s = c.createBufferSource(); s.buffer = nb; s.loop = true; s.start(at); s.stop(at + dur + .05); return s; };
  const S = { master };
  // campana de vidrio suave
  S.chime = (f, at, v = .14, pan = 0) => {
    const p = c.createStereoPanner(); p.pan.value = pan; p.connect(master); p.connect(conv);
    [[1, 1], [2.001, .28], [3.0, .08], [4.2, .03]].forEach(([m, a]) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; const g = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v * a, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + 2.6 / Math.sqrt(m)); o.connect(g); g.connect(p); o.start(at); o.stop(at + 2.8); });
  };
  // colchón armónico cálido
  S.pad = (freqs, at, dur, v = .035) => {
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = .4;
    const g = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + dur * .4); g.gain.linearRampToValueAtTime(0, at + dur);
    lp.connect(g); g.connect(master); g.connect(conv);
    freqs.forEach(f => [-5, 5].forEach(dt => { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = dt; o.connect(lp); o.start(at); o.stop(at + dur + .1); }));
  };
  // soplo de aire filtrado
  S.whoosh = (at, dur = 1.4, v = .07, f0 = 250, f1 = 2200, p0 = 0, p1 = 0) => {
    const s = noise(at, dur), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = .9;
    bp.frequency.setValueAtTime(f0, at); bp.frequency.exponentialRampToValueAtTime(f1, at + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + dur * .45); g.gain.linearRampToValueAtTime(0, at + dur);
    const p = c.createStereoPanner(); p.pan.setValueAtTime(p0, at); p.pan.linearRampToValueAtTime(p1, at + dur);
    s.connect(bp); bp.connect(g); g.connect(p); p.connect(master); p.connect(conv);
  };
  // ambiente: aire de ciudad lejano, muy bajo
  S.air = (at, dur, v = .022) => {
    const s = noise(at, dur), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const g = c.createGain(); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 3); g.gain.setValueAtTime(v, at + dur - 2); g.gain.linearRampToValueAtTime(0, at + dur);
    s.connect(lp); lp.connect(g); g.connect(master);
  };
  // avioneta lejana: zumbido grave con trémolo; ganancia y paneo se controlan desde fuera
  S.prop = (at, dur) => {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 74;
    const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 111.5;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
    const trem = c.createGain(); trem.gain.value = .7; const lfo = c.createOscillator(); lfo.frequency.value = 28; const lg = c.createGain(); lg.gain.value = .3; lfo.connect(lg); lg.connect(trem.gain);
    const g = c.createGain(); g.gain.value = 0; const p = c.createStereoPanner();
    o.connect(lp); o2.connect(lp); lp.connect(trem); trem.connect(g); g.connect(p); p.connect(master); p.connect(conv);
    [o, o2, lfo].forEach(x => { x.start(at); x.stop(at + dur); });
    return { g: g.gain, p: p.pan };
  };
  return S;
}
// todo en fa menor, la tonalidad de la música de fondo (antes fa mayor: el la natural chocaba con ella)
const NOTE = { F3: 174.61, Ab3: 207.65, C4: 261.63, Eb4: 311.13, G4: 392, Ab4: 415.3, Bb4: 466.16, C5: 523.25, F5: 698.46, G5: 783.99, Ab5: 830.61, Bb5: 932.33, C6: 1046.5, Eb6: 1244.51, F6: 1396.91, Ab6: 1661.22 };
const CHORD = [NOTE.F3, NOTE.C4, NOTE.Eb4, NOTE.G4, NOTE.Ab4];
// guion sonoro de la intro (ms desde que empieza)
const INTRO_SFX = S => [
  [150, at => { S.pad(CHORD, at, 3.2, .03); S.whoosh(at, 1.1, .05, 180, 1600); }],
  [1800, at => S.chime(NOTE.F5, at, .1)],
  [2060, at => S.chime(NOTE.C6, at, .06)],
  [3300, at => S.whoosh(at, .6, .045, 900, 3200, 0, .3)],
  [4050, at => { S.chime(NOTE.C6, at, .09); S.chime(NOTE.F6, at + .22, .07); S.pad(CHORD.map(f => f * 2), at, 3.4, .022); }],
  [4900, at => { S.chime(NOTE.Ab6, at, .035, -.3); S.chime(NOTE.Eb6 * 2, at + .12, .025, .3); }],
  [6750, at => S.whoosh(at, .9, .06, 300, 2600)],
];
const BEATS = [0.093,0.650,1.231,1.788,2.345,2.926,3.483,4.040,4.598,5.155,5.712,6.269,6.827,7.384,7.941,8.499,9.056,9.613,10.194,10.751,11.308,11.865,12.423,12.980,13.537,14.095,14.675,15.232,15.766,16.324,16.811,17.369,17.949,18.576,19.156,19.714,20.294,20.828,21.409,21.966,22.523,23.081,23.638,24.195,24.752,25.310,25.797,26.355,26.912,27.562,28.143,28.700,29.257,29.791,30.372,30.929,31.486,32.044,32.624,33.181,33.715,34.273,34.760,35.318,35.875,36.525,37.105,37.663,38.243,38.777,39.335,39.892,40.449,41.006,41.587,42.144,42.701,43.236,43.723,44.280,44.861,45.511,46.068,46.649,47.229,47.763,48.321,48.878,49.435,49.993,50.573,51.107,51.664,52.222,52.802,53.359,53.917,54.474,55.055,55.612,56.192,56.726,57.284,57.841,58.398,58.955,59.536,60.093,60.651,61.208,61.788,62.346,62.903,63.460,64.017,64.598,65.155,65.689,66.270,66.827,67.384,67.942,68.499,69.056,69.613,70.171,70.635,71.192,71.773,72.423,73.004,73.561,74.141,74.675,75.233,75.790,76.347,76.904,77.485,78.042,78.600,79.157,79.737,80.295,80.852,81.409,81.966,82.524,83.104,83.638,84.196,84.776,85.310,85.867,86.448,87.005,87.562,88.120,88.584,89.141,89.722], MUS_DUR = 98.691;   // generado por tools/beats.py (108 bpm)
const Snd = { ctx: null, S: null, on: false, prop: null }; window.__snd = Snd;
// la música se descarga mientras se ve la pantalla de inicio, para que suene en cuanto se pulse «Comenzar»
if (!VIDEO) { Snd.pre = new Audio('musica.mp3?v=' + window.VER); Snd.pre.preload = 'auto'; Snd.pre.load(); }
Snd.start = () => {
  if (Snd.ctx) return;
  try { Snd.ctx = new (window.AudioContext || window.webkitAudioContext)(); Snd.S = buildSynth(Snd.ctx, Snd.ctx.destination); Snd.on = true; } catch (e) { Snd.ctx = null; return; }
  // música de fondo (jazz lounge con saxofón, «Romantic 01» de Mixkit, licencia libre sin atribución): apenas perceptible,
  // entra suave y pasa por el mismo master, así que el botón de silencio también la apaga
  if (Snd.pre) try {
    const a = Snd.pre; a.loop = true;
    const g = Snd.ctx.createGain(); g.gain.value = 0; Snd.ctx.createMediaElementSource(a).connect(g); g.connect(Snd.S.master);
    g.gain.setTargetAtTime(.07, Snd.ctx.currentTime, .35); a.play().catch(() => {});   // arranca con el clic (ya precargada)
    document.addEventListener('visibilitychange', () => { document.hidden ? a.pause() : a.play().catch(() => {}); });
    Snd.musica = a;
  } catch (e) {}
};
// segundos hasta el siguiente pulso de la música (0 si no suena): ahí caen el sonido y la entrada de cada tarjeta
Snd.nextBeat = () => {
  const a = Snd.musica; if (!a || a.paused || !Snd.on) return 0;
  const ct = a.currentTime + .04, b = BEATS.find(x => x > ct);
  return Math.min(1, b != null ? b - a.currentTime : MUS_DUR - a.currentTime + BEATS[0]);
};
// PRUEBA (datos.json "notasAlCompas": true): las cifras entran y salen solo al inicio de un compás (cada 4 pulsos;
// ahí cambian los acordes). barAfter(min): segundos hasta el primer inicio de compás que llegue después de `min` segundos.
const BARS = BEATS.filter((_, i) => i % 4 === 0);
Snd.barLen = (BARS[BARS.length - 1] - BARS[0]) / (BARS.length - 1);
Snd.barAfter = (min = 0) => {
  const a = Snd.musica; if (!a || a.paused || !Snd.on) return min;   // sin música: solo respeta el tiempo mínimo
  const ct = a.currentTime + Math.max(.04, min), b = BARS.find(x => x > ct);
  return b != null ? b - a.currentTime : MUS_DUR - a.currentTime + (BARS.find(x => x > ct - MUS_DUR) ?? BARS[0]);
};
Snd.now = () => Snd.ctx ? Snd.ctx.currentTime + .03 : 0;
Snd.fire = fn => { if (Snd.ctx && Snd.on) try { fn(Snd.S, Snd.now()); } catch (e) {} };
Snd.setOn = v => { Snd.on = v; if (Snd.ctx) Snd.S.master.gain.setTargetAtTime(v ? .6 : 0, Snd.ctx.currentTime, .15); };

// ---------- Intro: Rêlie → Rêsultados (línea de tiempo determinista) ----------
const intro = document.getElementById('intro');
const mkChars = (el, txt) => { el.innerHTML = [...txt].map(c => `<span class="ch"><span>${c}</span></span>`).join(''); return [...el.querySelectorAll('.ch>span')]; };
const eo = x => 1 - Math.pow(1 - x, 3), ei = x => x * x * x, eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const seg = (t, a, d) => Math.min(1, Math.max(0, (t - a) / d));
// ritmo ágil (~7.5 s): sello → Rêlie → Rêsultados → cortina
const IT = { seal: 150, hold: 1000, sealOut: 1450, rel: 1800, lieOut: 3300, box: 3650, sul: 4050, line: 4900, sub: 5200, exit: 6350, wipe: 6750, end: 7450 };
let introResolve; const introP = new Promise(r => introResolve = r);
// mientras corre la intro la página no se desplaza (en celular el gesto de deslizar movía la escena por debajo
// y el letrero "Desliza hacia abajo" se descartaba antes de aparecer); se libera cuando entra la cortina
if (!VIDEO) { document.documentElement.classList.add('lock'); introP.then(() => document.documentElement.classList.remove('lock')); }
let introAt = () => true, introReady = false;
const introSetup = (async () => {
  await document.fonts.load('700 120px "Playfair Display"').catch(() => {});
  const reC = mkChars(document.getElementById('re'), 'Re');
  const eSpan = reC[1]; eSpan.parentElement.classList.add('e');
  const bl = document.createElement('i'); bl.className = 'bl'; eSpan.appendChild(bl);
  const hat = document.createElement('i'); hat.className = 'hat'; eSpan.appendChild(hat);
  const placeHat = () => {   // flecha del logo sobre la "e", con las proporciones del sello
    const fs = parseFloat(getComputedStyle(eSpan).fontSize), cv = document.createElement('canvas').getContext('2d');
    cv.font = `700 ${fs}px "Playfair Display"`; const m = cv.measureText('e');
    const eh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, ew = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const r = eSpan.getBoundingClientRect(), base = bl.getBoundingClientRect().top - r.top, inkTop = base - m.actualBoundingBoxAscent, inkLeft = -m.actualBoundingBoxLeft;
    const hw = ew * .87, hh = hw * 83 / 148;
    Object.assign(hat.style, { width: hw + 'px', height: hh + 'px', left: (inkLeft + ew * .118) + 'px', top: (inkTop - eh * .028 - hh) + 'px' });
  };
  const lieC = mkChars(document.getElementById('lie'), 'lie'), sulC = mkChars(document.getElementById('sul'), 'sultados');
  const sul = document.getElementById('sul'), lie = document.getElementById('lie'), box = sul.parentElement;
  const wLie = lie.offsetWidth, wSul = sul.offsetWidth; lie.style.position = 'absolute';
  placeHat(); addEventListener('resize', placeHat);
  const seal = document.getElementById('seal'), line = document.getElementById('line'), sub = document.getElementById('sub'), word = document.getElementById('word');
  introAt = t => {
    const a = eo(seg(t, IT.seal, 850)), h = eio(seg(t, IT.hold, 900)), o = ei(seg(t, IT.sealOut, 550));
    seal.style.opacity = a * (1 - o);
    seal.style.transform = `translateY(${-24 * o}px) scale(${(.8 + .2 * a) * (1 + .03 * h) * (1 + .12 * o)}) rotate(${-8 * (1 - a)}deg)`;
    seal.style.filter = `blur(${10 * (1 - a) + 8 * o}px)`; seal.style.clipPath = `circle(${75 * a}% at 50% 50%)`;
    [...reC, ...lieC].forEach((s, i) => { const k = eo(seg(t, IT.rel + i * 75, 700)), out = i >= 2 ? ei(seg(t, IT.lieOut + (i - 2) * 50, 420)) : 0; s.style.transform = `translateY(${110 * (1 - k) - 115 * out}%)`; });
    box.style.width = (wLie + (wSul - wLie) * eio(seg(t, IT.box, 450))) + 'px';
    sul.style.visibility = t >= IT.sul ? 'visible' : 'hidden';
    sulC.forEach((s, i) => { s.style.transform = `translateY(${110 * (1 - eo(seg(t, IT.sul + i * 45, 620)))}%)`; });
    line.style.transform = `scaleX(${eio(seg(t, IT.line, 550))})`;
    const si = eo(seg(t, IT.sub, 550)), so = seg(t, IT.exit, 380); sub.style.opacity = si * (1 - so); sub.style.transform = `translateY(${8 * (1 - si)}px)`;
    const wo = ei(seg(t, IT.exit, 550)); word.style.opacity = 1 - wo; word.style.transform = `translate3d(0,${-24 * wo}px,0)`;   // sin escala: escalar texto lo hacía temblar
    intro.style.clipPath = `inset(0 0 ${eio(seg(t, IT.wipe, 700)) * 100}% 0)`;
    if (t >= IT.wipe) introResolve();
    return t >= IT.end;
  };
  introAt(0); introReady = true;
})();
window.__skipIntro = () => { intro.remove(); introResolve(); };
if (!VIDEO) {
  // pantalla de inicio: el clic habilita el sonido (los navegadores lo exigen)
  const gate = document.getElementById('gate');
  let t0 = 0, fired = 0, skipped = false; const sfx = [];
  const run = now => {
    const t = skipped ? Math.max(IT.wipe, now - t0) : now - t0;
    while (fired < sfx.length && sfx[fired][0] <= t) { const f = sfx[fired++][1]; if (!skipped) Snd.fire((S, at) => f(at)); }
    if (introAt(t)) { intro.remove(); return; }
    requestAnimationFrame(run);
  };
  const begin = async withSound => {
    if (withSound) Snd.start();
    gate.classList.add('gone'); await introSetup;
    if (reduced) { window.__skipIntro(); return; }
    sfx.push(...INTRO_SFX({ pad: (...a) => Snd.S.pad(...a), chime: (...a) => Snd.S.chime(...a), whoosh: (...a) => Snd.S.whoosh(...a) }));
    t0 = performance.now(); requestAnimationFrame(run);
  };
  document.getElementById('go').addEventListener('click', () => begin(true));
  document.getElementById('mute0').addEventListener('click', () => begin(false));
  document.getElementById('skip').addEventListener('click', () => { if (!t0) return begin(false).then(() => { skipped = true; t0 = performance.now() - IT.wipe; }); skipped = true; t0 = performance.now() - IT.wipe; });
}
