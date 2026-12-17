// ---------- Eventos sonoros del recorrido (umbrales de avance) ----------
const PENTA = [NOTE.F5, NOTE.Ab5, NOTE.C6, NOTE.Bb5, NOTE.Eb6, NOTE.F6, NOTE.C6, NOTE.Ab5];   // pentatónica de fa menor
const METRIC_SFX = DATA.map((d, i) => (S, at) => { const front = d.depth < 15, n = PENTA[i % PENTA.length]; S.chime(front ? n : n / 2, at, front ? .12 : .09, front ? -.35 : .35); S.whoosh(at, 2.2, .035, 400, 1800, front ? -.7 : .7, front ? .7 : -.7); });
const METRIC_OUT = DATA.map((d, i) => (S, at) => S.chime(PENTA[(i + 2) % PENTA.length] / 2, at, .07, d.depth < 15 ? .35 : -.35));   // salida (prueba compás)
const COMPAS = !VIDEO && !!CLIENTE.notasAlCompas;   // PRUEBA: quitar "notasAlCompas" de datos.json para volver al modo normal
// puntos de paso: antes de la primera cifra y donde cada cifra empieza a salir (la siguiente entra justo después)
const GATES = COMPAS ? [{ at: DATA[0].p - W2, sfx: METRIC_SFX[0] }, ...DATA.map((d, i) => ({ at: d.p + W2 * .35, sfx: METRIC_SFX[i + 1] || METRIC_OUT[i] }))] : [];
const SCENE_SFX = [   // en la web las cifras no van aquí: suenan al pulso de la música junto con su tarjeta (ver bucle web)
  [.1, (S, at) => S.pad([NOTE.F3, NOTE.C4, NOTE.Ab4], at, 4.5, .022)],
  [.8, (S, at) => S.pad(CHORD, at, 5, .03)],
  [.99, (S, at) => { S.pad(CHORD.map(f => f * 2), at, 6, .03); S.chime(NOTE.F5, at + .2, .1); S.chime(NOTE.C6, at + .55, .08); S.chime(NOTE.F6, at + .95, .06); }],
];
const FLY0 = .84, FLY1 = .985;
const _hq = new THREE.Quaternion(), _hqw = new THREE.Quaternion(), _he = new THREE.Euler(), _hp = new THREE.Vector3(), _hw = new THREE.Vector3(), _hc = new THREE.Vector3();
const flyAt = p => sm(FLY0, FLY1, p);
const propLevel = f => (f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0) * .045;

// ---------- Paso de animación (compartido por la web y el video) ----------
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tPos = new THREE.Vector3(), tLook = new THREE.Vector3();
let lastCap = '', capTimer, lastFov = 0, tOfP = q => 0;   // tOfP: segundo del video en que el recorrido llega a q (solo video)
const ease3 = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const fmtK = (m, k) => fmt({ ...m, valor: ['x', 'M', '$M'].includes(m.fmt) || !Number.isInteger(m.valor) ? Math.round(m.valor * k * 10) / 10 : Math.round(m.valor * k) });
const prog = document.getElementById('prog'), lvl = document.getElementById('lvl'), endEl = document.getElementById('end');
function step(dt, t) {
  const fov = camera.aspect < 1 ? 52 : 40; if (fov !== lastFov) { camera.fov = lastFov = fov; camera.updateProjectionMatrix(); }
  const build = buildAt(pS);
  lv.forEach((g, i) => { const k = Math.min(1, Math.max(0, build - i)); g.visible = k > 0; if (ESC.revelar) { ESC.revelar(g, i, k, t); return; } const e = 1 - Math.pow(1 - k, 3); g.scale.set(1, Math.max(.001, e), 1); g.position.y = baseY(i) + (1 - e) * .35; });
  if (crane.visible) { slew.rotation.y = -.6 + Math.sin(t * .12) * .55; } trolley.position.x = -8 + Math.sin(t * .2) * 3.5;
  const drop = 6 + Math.sin(t * .25) * 3; hookG.position.y = -drop; [cab1, cab2].forEach(c => { c.scale.y = drop; c.position.y = -drop / 2; });
  movers.forEach(m => { const x = ((t * 5 * m.dir + m.off) % 90 + 90) % 90 - 45; m.c.position.set(x, 0, m.z); });
  pose(pS, tPos, tLook);
  const k = snap || reduced ? 1 : 1 - Math.pow(.015, dt);
  camPos.lerp(tPos, k); camLook.lerp(tLook, k); camera.position.copy(camPos); camera.up.set(0, 1, 0); camera.lookAt(camLook);
  snap = false;
  items.forEach(it => {
    it.g.visible = pS > it.p - W2 && pS < it.p + W2;
    if (!it.g.visible) return;
    placeItem(it, pS);
    // web: la cifra y su tarjeta esperan al pulso de la música (it.rel) y entran justo con su sonido
    let enter = sm(it.p - W2, it.p - W2 * .35, pS), leave = sm(it.p + W2 * .35, it.p + W2, pS);
    if (!VIDEO && !COMPAS) enter = it.rel == null || t < it.rel ? 0 : Math.min(enter, .22 + .78 * ease3((t - it.rel) / .7));
    it.glyphs.forEach((gm, j) => { const n = it.glyphs.length, a = Math.min(1, Math.max(0, enter * (n + 1.5) - j)), b = Math.min(1, Math.max(0, leave * (n + 1.5) - (n - 1 - j))); const e = 1 - Math.pow(1 - a, 3), f = b * b; gm.scale.set(1, Math.max(.001, e * (1 - f)), 1); gm.position.y = (1 - e) * -it.size * .3 + f * it.size * .3; gm.rotation.y = Math.sin(t * .6 + j) * .03; });
    // tarjeta: sube y se asienta con un leve rebote; luego la barra crece y la miniatura de la pieza entra girando
    const out = 1 - sm(0, .6, leave), kc = sm(.22, .72, enter), eb = 1 + 2.2 * Math.pow(kc - 1, 3) + 1.2 * Math.pow(kc - 1, 2);
    it.card.material.opacity = Math.min(1, kc * 1.6) * out;
    // en celular (web en vertical, no el video) la tarjeta sale ~30% más grande, colgada del mismo borde superior
    const big = !VIDEO && camera.aspect < 1 ? 1.3 : 1, sc = (.94 + .06 * eb) * big;
    it.cardG.position.y = it.top - it.ch / 2 * sc - (1 - eb) * it.size * .35 - sm(.2, 1, leave) * it.size * .25;
    it.cardG.scale.setScalar(sc);
    if (it.fill) { const kb = sm(.5, .95, enter), e = 1 - Math.pow(1 - kb, 3); it.fill.scale.x = Math.max(.0001, it.fillW * e); it.fill.position.x = it.fill.userData.x0 + it.fillW * e / 2; it.fill.material.opacity = out; }
    if (it.pieza) { const kp = sm(.55, 1, enter), ep = 1 + 2.4 * Math.pow(kp - 1, 3) + 1.4 * Math.pow(kp - 1, 2); it.pieza.material.opacity = Math.min(1, kp * 2) * out; it.pieza.scale.setScalar(Math.max(.001, .55 + .45 * ep)); it.pieza.position.copy(it.pieza.userData.base); it.pieza.position.y += (1 - ep) * it.size * .2; it.pieza.rotation.z = -.05 - (1 - ep) * .25 + Math.sin(t * .7) * .008; }
  });
  const fly = flyAt(pS);
  if (!heli) {   // avioneta: cruza el cuadro anclada a la cámara, más lenta al centro para que se lea la banderola
    plane.visible = fly > 0 && fly < 1;
    if (plane.visible) { const k = airPose(2 * fly - 1, t, plane.position, plane.quaternion); plane.scale.setScalar(.8 * k); plane.rotateZ(Math.sin(t * .9) * .03); }
  } else {       // helicóptero: vuelo continuo hasta aterrizar en el helipuerto
    const h = Math.min(1, Math.max(0, (pS - .865) / .117)); heli.visible = h > 0;
    if (heli.visible) heliFly(h, t);
  }
  prop.rotation.x = t * 50;
  const a = banGeo.attributes.position; for (let i = 0; i < a.count; i++) { const x = banBase[i * 3], y = banBase[i * 3 + 1], d = (BW / 2 - x) / BW; a.setZ(i, Math.sin(x * 1.1 + t * 7) * .22 * (1 - d) + Math.sin(y * 2 + t * 5) * .03); } a.needsUpdate = true;
  let si = 0; story.forEach((st, i) => { if (pS >= st[0]) si = i; });
  const s = story[si];
  if (VIDEO) {   // motion graphics de la tarjeta, función del tiempo del video (determinista)
    if (lastCap !== s[2]) {
      lastCap = s[2]; capK.textContent = String(si + 1).padStart(2, '0') + ' / ' + String(story.length).padStart(2, '0') + '   ' + s[1];
      const words = s[2].split(' '); capT.innerHTML = words.map(w => '<span class="w"><span></span></span>').join(' ');
      [...capT.querySelectorAll('.w>span')].forEach((e, i) => e.textContent = words[i]); capD.textContent = s[3]; capT.classList.toggle('num', !!s[4]);
    }
    const t0 = si ? tOfP(s[0]) : tOfP(0) + .2, t1 = story[si + 1] ? tOfP(story[si + 1][0]) : 1e9, a = t - t0, b = t1 - t;
    const kin = ease3(a / .6), kout = ease3(b / .35), endFade = 1 - sm(.97, .985, pS);
    capEl.style.opacity = Math.min(1, kout * 1.4) * endFade;
    capEl.style.clipPath = `inset(0 ${(1 - kin) * 100}% 0 0)`;
    capEl.style.transform = `translateX(${(1 - kin) * -40}px) translateY(${(1 - kout) * -14}px)`;
    capEl.style.setProperty('--k', ease3((a - .15) / .5));
    capT.querySelectorAll('.w>span').forEach((e, i) => { const k = ease3((a - .18 - i * .06) / .5); e.style.transform = `translateY(${(1 - k) * 105}%)`; });
    if (s[4]) { const k = ease3((a - .2) / 1.1), w0 = capT.querySelector('.w>span'); if (w0) w0.textContent = fmtK(s[4], k); }
    capD.style.opacity = ease3((a - .45) / .5); capD.style.transform = `translateY(${(1 - ease3((a - .45) / .5)) * 10}px)`;
  } else {
    if (lastCap !== s[2]) { lastCap = s[2]; capEl.classList.add('swap'); clearTimeout(capTimer); capTimer = setTimeout(() => { capK.textContent = s[1]; capT.textContent = s[2]; capD.textContent = s[3]; capEl.classList.remove('swap'); }, 260); }
    railEls.forEach((e, i) => { e.classList.toggle('on', i === si); e.classList.toggle('done', i < si); });
    endEl.classList.toggle('on', pS > .988);
    capEl.style.opacity = pS > .988 ? 0 : '';
  }
  lvl.innerHTML = ESC.etiqueta ? ESC.etiqueta(build) : build < .5 ? 'Planta baja' : build >= NL - .02 ? '<b>Obra terminada</b>' : 'Nivel <b>' + Math.ceil(build) + '</b> de ' + NL;
  prog.style.width = (pS * 100) + '%';
  renderer.render(scene, camera);
}

// ---------- Web: bucle en vivo con scroll ----------
if (!VIDEO) {
  const clock = new THREE.Clock(); let prevS = 0;
  const sndBtn = document.getElementById('snd');
  const sndUI = () => { const on = Snd.ctx && Snd.on; sndBtn.setAttribute('aria-pressed', on); sndBtn.setAttribute('aria-label', on ? 'Silenciar' : 'Activar sonido'); sndBtn.innerHTML = on ? ICON.snd : ICON.mute; };
  sndBtn.addEventListener('click', () => { if (!Snd.ctx) Snd.start(); else Snd.setOn(!Snd.on); if (Snd.ctx && Snd.on && !Snd.air) { Snd.S.air(Snd.now(), 3600); Snd.air = true; } sndUI(); });
  sndUI();
  await introP;
  // Letrero "Desliza hacia abajo": entra cuando termina la cortina de la intro y se va al primer scroll
  {
    const hint = document.getElementById('hint'), capBox = document.getElementById('cap');
    let gone = false;
    const place = () => {   // si choca con la tarjeta de la escena, sube justo encima de ella
      hint.style.removeProperty('--hint-b');
      const a = hint.getBoundingClientRect(), b = capBox.getBoundingClientRect();
      if (a.left < b.right + 12 && a.right > b.left - 12) hint.style.setProperty('--hint-b', (capBox.offsetHeight + 22 + 14) + 'px');
    };
    const hide = () => { if (gone) return; gone = true; removeEventListener('scroll', onScroll); removeEventListener('resize', place); hint.classList.add('off'); setTimeout(() => hint.remove(), 700); };
    const onScroll = () => { if (p > .002) hide(); };
    if (p > .002) hint.remove();
    else {
      addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', place);
      autoBtn.addEventListener('click', hide, { once: true });
      setTimeout(() => { if (gone) return; place(); hint.classList.add('on'); }, 1100);
    }
  }
  Snd.fire((S, at) => { S.air(at, 3600); Snd.air = true; });
  sndUI();
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
    if (auto) { scrollBy(0, span() / 80 * dt); readScroll(); if (p >= .999) setAuto(false); }
    let tgt = p;
    if (COMPAS) {   // PRUEBA compás: todo se mueve con el scroll como siempre; solo en cada cambio de cifra (salida de una + entrada
      // de la siguiente) el dron espera al inicio del siguiente compás, y ahí cruza con su nota
      const k = GATES.findIndex(g => pS <= g.at);   // mientras espera, el dron se acerca sin llegar a cruzarlo
      GATES.forEach((g, j) => { if (j < k || k < 0) g.rel = null; });   // los ya cruzados se rearman (por si se vuelve atrás)
      const g = GATES[k];
      if (g && p <= g.at) g.rel = null;   // el usuario no quiere cruzar todavía
      if (g && p > g.at) {
        // el compás se pide cuando el dron llega al punto (no antes): ahí espera el inicio del siguiente y cruza con la nota
        if (g.rel == null && g.at - pS < .0025) { const d = Snd.barAfter(0); g.rel = t + d; Snd.fire((S, at) => g.sfx(S, at + d)); }
        if (g.rel == null || t < g.rel) tgt = Math.min(tgt, g.at);
      }
    }
    pS += (tgt - pS) * (reduced || snap ? 1 : 1 - Math.pow(.06, dt));
    if (pS > prevS) SCENE_SFX.forEach(([th, fn]) => { if (prevS < th && pS >= th) Snd.fire(fn); });
    if (!COMPAS) items.forEach((it, i) => {   // cada cifra se agenda al siguiente pulso de la música; sonido y entrada van juntos
      if (pS < it.p - W2) { it.rel = null; return; }
      if (it.rel != null) { if (clock.elapsedTime < it.rel && pS > it.p - W2 * .2) it.rel = clock.elapsedTime; return; }   // scroll rápido: si el dron ya llegó a la cifra, no esperar más
      const d = Snd.nextBeat(); it.rel = clock.elapsedTime + d;
      if (pS > prevS) Snd.fire((S, at) => METRIC_SFX[i](S, at + d));
    });
    if (Snd.ctx && Snd.on) { if (!Snd.prop) Snd.prop = Snd.S.prop(Snd.now(), 36000); const f = flyAt(pS); Snd.prop.g.setTargetAtTime(propLevel(f), Snd.ctx.currentTime, .2); Snd.prop.p.setTargetAtTime(Math.max(-.9, Math.min(.9, f * 1.8 - .9)), Snd.ctx.currentTime, .2); }
    prevS = pS;
    step(dt, t);
    if (p >= .995 && !auto && autoTxt.textContent !== 'Repetir') setAuto(false);
  });
}

// ---------- Video vertical: cuadro a cuadro y pista de audio fuera de línea ----------
if (VIDEO) {
  // video más ágil que la web: la intro corre VS veces más rápido y el recorrido dura TOUR s
  const VS = 1.15, TOUR0 = IT.wipe / 1000 / VS, TOUR = 30, HOLD = 5.4, TOTAL = TOUR0 + TOUR + HOLD;
  const ACC_T = .08;   // perfil trapezoidal de velocidad: arranca y frena suave
  const pAt = T => { const x = Math.min(1, Math.max(0, (T - TOUR0) / TOUR)), a = ACC_T, vm = 1 / (1 - a);
    if (x < a) return vm * x * x / (2 * a); if (x > 1 - a) return 1 - vm * (1 - x) * (1 - x) / (2 * a); return vm * (x - a / 2); };
  const tAtP = pv => { let lo = TOUR0, hi = TOUR0 + TOUR; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; pAt(m) < pv ? lo = m : hi = m; } return lo; };
  window.__video = { fps: 30, total: TOTAL }; window.__tp = tAtP; tOfP = tAtP;
  // tiempos para colocar la locución (los lee tools/voz_gemini.py vía tools/render.py)
  window.__vtimes = () => ({ total: TOTAL, intro: VS, tour0: TOUR0, inicio: tAtP(.1), metricas: DATA.map(d => tAtP(d.p - W2 * .75)), final: tAtP(.8), cierre: TOUR0 + TOUR + .1 });
  window.__vready = (async () => { await introSetup; })();
  window.__vframe = T => {
    const ms = T * 1000;
    if (intro.isConnected) { if (introAt(ms * VS)) intro.remove(); }
    p = pS = pAt(T); snap = true;
    step(1 / 30, T);
    const e = sm(TOUR0 + TOUR + .1, TOUR0 + TOUR + 1.0, T); endEl.style.opacity = e; endEl.firstElementChild.style.transform = `translateY(${(1 - e) * 20}px)`;
  };
  window.__vaudio = async () => {
    const sr = 48000, off = new OfflineAudioContext(2, Math.ceil(sr * TOTAL), sr), S = buildSynth(off, off.destination);
    INTRO_SFX(S).forEach(([ms, f]) => f(ms / 1000 / VS));
    S.air(TOUR0, TOTAL - TOUR0);
    SCENE_SFX.forEach(([th, fn]) => fn(S, th >= .99 ? TOUR0 + TOUR + .1 : tAtP(th)));
    DATA.forEach((d, i) => METRIC_SFX[i](S, tAtP(d.p - W2 * .9)));
    const pr = S.prop(0, TOTAL); for (let T = 0; T < TOTAL; T += .05) { const f = flyAt(pAt(T)); pr.g.setValueAtTime(propLevel(f), T); pr.p.setValueAtTime(Math.max(-.9, Math.min(.9, f * 1.8 - .9)), T); }
    const buf = await off.startRendering();
    // WAV 16 bits → base64
    const n = buf.length, L = buf.getChannelData(0), R = buf.getChannelData(1), ab = new ArrayBuffer(44 + n * 4), v = new DataView(ab);
    const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 4, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 4, true);
    for (let i = 0; i < n; i++) { v.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); v.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); }
    let bin = ''; const u8 = new Uint8Array(ab); for (let i = 0; i < u8.length; i += 32768) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return btoa(bin);
  };
}
}
