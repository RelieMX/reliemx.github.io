// ==================== Chapultepec 427 ====================
// Escena propia del proyecto: marca a nivel de calle (valla + tótem) y la torre nivel por nivel.
// Contrato con la plantilla: define NL, FH, baseY, lv (grupos que se construyen en orden) y ESC (cámara, grúa, avioneta).
const CH = { green: '#1D3C34', orange: '#BA5826', yellow: '#EBBC4E', blue: '#A6BBC8', warm: '#D7D2CB' }; // paleta del brandbook Chapultepec 427
const [chW, chB] = await Promise.all(['logo-ch-white.svg', 'logo-ch-beige.svg'].map(loadImg));
const ESC = { C: [0, 0, -1.6], grua: { x: 4.6, z: -6.2, color: 0xEBBC4E, h: 24 }, avion: { y: 18.2, yV: 21.5 } };

// ---------- Patrón del isotipo Chapultepec 427 (del SVG oficial) ----------
const ISO = [[[609.45, 212.03], [566.73, 196.46], [566.73, 154.8], [609.45, 128.76]], [[567.15, 278.71], [524.42, 263.14], [524.42, 221.48], [567.15, 195.44]], [[524.85, 345.39], [482.12, 329.82], [482.12, 288.16], [524.85, 262.12]]];
function isoPattern(g, x0, y0, w, h, cell, color, alpha) {
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = color; g.globalAlpha = alpha;
  const s = cell / 130;
  for (let yy = -1; yy * cell * 1.65 < h + cell; yy++) for (let xx = -1; xx * cell * 1.1 < w + cell; xx++) {
    const ox = x0 + xx * cell * 1.1 + (yy % 2) * cell * .55, oy = y0 + yy * cell * 1.65;
    for (const poly of ISO) { g.beginPath(); poly.forEach(([px, py], i) => { const X = ox + (px - 482) * s, Y = oy + (py - 128) * s; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); }
  }
  g.restore();
}
const chPanel = (w, h, logoScale = .62, pat = true) => tex(textCanvas(w, h, (g) => {
  g.fillStyle = CH.green; g.fillRect(0, 0, w, h);
  if (pat) isoPattern(g, 0, 0, w, h, h * .32, '#ffffff', .06);
  if (chB) { const lw = w * logoScale, lh = lw * 760 / 1260; g.drawImage(chB, (w - lw) / 2, (h - lh) / 2, lw, lh); }
  g.fillStyle = CH.orange; g.fillRect(0, h - h * .035, w * .25, h * .035); g.fillStyle = CH.yellow; g.fillRect(w * .25, h - h * .035, w * .25, h * .035);
  g.fillStyle = CH.blue; g.fillRect(w * .5, h - h * .035, w * .25, h * .035); g.fillStyle = CH.warm; g.fillRect(w * .75, h - h * .035, w * .25, h * .035);
}));

// ---------- Identidad del proyecto a nivel de calle ----------
// valla de obra con la marca Chapultepec 427
const fencePanel = chPanel(4096, 1024, .34);
const fence = new THREE.Group(); scene.add(fence);
for (const [x0, x1] of [[-9.2, -1.2], [5.2, 13.8]]) {
  const w = x1 - x0, t = fencePanel.clone(); t.repeat.set(1, 1); t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.9, .08), [std(CH.green), std(CH.green), std(CH.green), std(CH.green), std(0xffffff, { map: t, roughness: .7 }), std(CH.green)]);
  m.position.set((x0 + x1) / 2, 1.1, 7.25); m.castShadow = m.receiveShadow = true; fence.add(m);
  for (let x = x0; x <= x1 + .01; x += 2) cyl(.04, .04, 2.2, std(0x6B6E73, { metalness: .5 }), x, 1.1, 7.15, fence, 8);
}
// tótem del desarrollo en la esquina
const totem = new THREE.Group(); totem.position.set(-10.6, 0, 9.4); totem.rotation.y = .5; scene.add(totem);
const totTex = tex(textCanvas(1024, 2800, (g, w, h) => { g.fillStyle = CH.green; g.fillRect(0, 0, w, h); isoPattern(g, 0, h * .55, w, h * .45, 300, CH.warm, .1); if (chB) { const lw = w * .86, lh = lw * 760 / 1260; g.drawImage(chB, (w - lw) / 2, h * .12, lw, lh); } [CH.orange, CH.yellow, CH.blue, CH.warm].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * w / 4, h - 52, w / 4, 52); }); }));
const tm = std(CH.green, { roughness: .6 });
const tot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.1, .38), [tm, tm, tm, tm, std(0xffffff, { map: totTex, roughness: .55 }), tm]); tot.position.y = 2.25; tot.castShadow = true; totem.add(tot);
box(1.7, .2, .55, std(0xBFB8AE), 0, .1, 0, totem);

// ---------- La torre, nivel por nivel ----------
const NL = 36, FH = .56, Y0 = .14;
const baseY = L => Y0 + L * FH;
const S = .75, tower = new THREE.Group(); tower.scale.set(S, 1, S); scene.add(tower);
const lv = [...Array(NL)].map((_, L) => { const g = new THREE.Group(); g.position.y = baseY(L); tower.add(g); return g; });
const BLK = [-4.6, 3.0, -1.6, 2.4];      // bloque de concreto  (x0,x1,z0,z1)
const SHF = [-1.2, 3.0, -5.4, -1.6];     // fuste
const U1 = [-5.1, 1.6, -3.8, 1.8];       // volumen de vidrio en voladizo
const U2 = [-2.6, 3.0, -5.4, .4];        // volumen superior

for (let L = 0; L < NL; L++) {
  const g = lv[L];
  // Podio (N0-N3): celosía, vitrina en planta baja
  if (L <= 3) {
    const f = L === 0 ? 'store' : 'cell';
    vol(-5.2, 1.4, -5.4, 3.6, 0, FH, [fm('cell', 9), fm(f, 9), concTop, under, fm(f, 6.6), fm('cell', 6.6)], g);
    vol(1.4, 4.6, -5.4, .6, 0, FH, [fm('cell', 6), fm('cell', 6), concTop, under, fm(L === 0 ? 'store' : 'cell', 3.2), fm('cell', 3.2)], g);
    if (L <= 1) vol(4.6, 10.5, -5.4, 1.8, 0, FH, [fm('cell', 7.2), fm('cell', 7.2), concTop, under, fm(L === 0 ? 'store' : 'cell', 5.9), fm('cell', 5.9)], g);
  }
  if (L === 0) { // lobby bajo el voladizo: cilindros de color y escalinata
    [[1.85, 0x2E5FC4], [2.55, 0x2D8BE3], [3.25, 0x2EAF45]].forEach(([x, c]) => { const cy = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 1.15, 28), std(c, { roughness: .5 })); cy.position.set(x, .58, 1.9); cy.castShadow = true; g.add(cy); });
    for (let s = 0; s < 3; s++) box(3.0, .06, .3, std(0xCFCBC4), 2.9, .03 + s * .06, 1.0 - s * .3, g);
  }
  if (L === 2) { // techo verde del ala baja
    box(5.7, .06, 7, std(0x5E8F55), 7.55, .03, -1.8, g); railRect(g, 4.6, 10.5, -5.4, 1.8, .06, .2, 'se');
    for (let i = 0; i < 6; i++) tree(g, 5.3 + i * .95, .06, -4.6 + rng() * 5.5, .7);
  }
  if (L === 4) { // terraza del podio frente al bloque
    railRect(g, -5.2, 1.4, -5.4, 3.6, 0, .22, 'sw');
    for (let i = 0; i < 12; i++) { box(.45, .16, .25, std(0x9FA2A3), -4.9 + i * .52, .08, 3.35, g); bush(g, -4.9 + i * .52, .26, 3.35, .14); }
  }
  // Bloque de concreto (N4-N16)
  if (L >= 4 && L <= 16) {
    const [x0, x1, z0, z1] = BLK, W = x1 - x0, D = z1 - z0, off = (L % 2) * .5;
    const side = rng() < .55 ? fm('slit', D, Math.floor(rng() * 4) * .25) : fm('blank', D);
    vol(x0, x1, z0, z1, 0, FH, [side, fm('block', D, off), concTop, under, fm('block', W, off), fm('blank', W)], g);
    // balcones de vidrio en ventanas al azar (frente y costado izquierdo)
    const nF = Math.max(1, Math.round(W / UNIT.block)), nS = Math.max(1, Math.round(D / UNIT.block));
    for (const [n, face] of [[nF, 'f'], [nS, 'l']]) for (let k = 0; k < n; k++) for (const c of [.215, .715]) {
      if (rng() > .17) continue;
      let u = ((k + c - off) / n) % 1; if (u < 0) u += 1;
      const b = new THREE.Group(); g.add(b);
      box(.34, .05, .3, concTop, 0, .025, 0, b); box(.34, .2, .02, railMat, 0, .15, .15, b); box(.02, .2, .3, railMat, -.17, .15, 0, b); box(.02, .2, .3, railMat, .17, .15, 0, b);
      if (rng() < .45) { bush(b, 0, .12, .1, .1); bush(b, .06, .02, .16, .06); }
      if (face === 'f') b.position.set(x0 + u * W, 0, z1 + .15);
      else { b.position.set(x0 - .15, 0, z0 + u * D); b.rotation.y = -Math.PI / 2; }
    }
  }
  if (L === 17) { // jardín sobre el bloque y pilotes bajo el voladizo
    const [x0, x1, z0, z1] = BLK;
    box(x1 - x0 - .1, .07, z1 - z0 - .1, std(0x5E8F55), (x0 + x1) / 2, .035, (z0 + z1) / 2, g);
    railRect(g, x0, x1, z0, z1, .07, .22, 'swe');
    for (const x of [-4.3, -2.6, -.9]) for (const z of [-1.2, .5]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, FH, 10), concTop); c.position.set(x, FH / 2, z); c.castShadow = true; g.add(c); }
    [[1.2, 1.9], [2.4, 1.0], [-3.8, 2.0], [.3, 2.1], [2.5, 2.1]].forEach(([x, z]) => tree(g, x, .07, z, .9));
  }
  // Fuste (N4-N26): concreto con franjas de vidrio y losas con plantas
  if (L >= 4 && L <= 26) {
    const [x0, x1, z0, z1] = SHF, W = x1 - x0, D = z1 - z0;
    vol(x0, x1, z0, z1, 0, FH, [fm('grid', D), fm('grid', D), concTop, under, fm('grid', W), fm('grid', W)], g);
    vol(x0 - .1, x1 + .1, z0 - .1, z1 + .1, 0, .05, slabMat, g);
    for (let i = 0; i < 3; i++) if (rng() < .6) bush(g, x1 + .07, .1, z0 + .3 + rng() * (D - .6), .07 + rng() * .05);
    for (let i = 0; i < 2; i++) if (rng() < .5) bush(g, x0 + .3 + rng() * (W - .6), .1, z0 - .07, .08);
  }
  // Volúmenes de vidrio: losas blancas, cancel de vidrio, macetas
  const glassLevel = ([x0, x1, z0, z1]) => {
    vol(x0, x1, z0, z1, 0, .07, slabMat, g);
    const i = .3; vol(x0 + i, x1 - i, z0 + i, z1 - i, .07, FH - .07, [fm('curtain', z1 - z0 - 2 * i), fm('curtain', z1 - z0 - 2 * i), concTop, under, fm('curtain', x1 - x0 - 2 * i), fm('curtain', x1 - x0 - 2 * i)], g);
    railRect(g, x0, x1, z0, z1, .07, .22);
    for (let k = 0; k < 7; k++) { const t = rng() * 2 * (x1 - x0 + z1 - z0); let x, z; if (t < x1 - x0) { x = x0 + t; z = z1 - .12; } else if (t < 2 * (x1 - x0)) { x = x0 + t - (x1 - x0); z = z0 + .12; } else if (t < 2 * (x1 - x0) + (z1 - z0)) { x = x0 + .12; z = z0 + t - 2 * (x1 - x0); } else { x = x1 - .12; z = z0 + t - 2 * (x1 - x0) - (z1 - z0); } bush(g, x, .16, z, .07 + rng() * .05); }
  };
  if (L >= 18 && L <= 26) { glassLevel(U1); if (L === 18) vol(U1[0], U1[1], U1[2], U1[3], -.22, .22, under, g); }
  if (L >= 27) glassLevel(U2);
  if (L === 27) { // jardín en el escalonamiento
    [[-4.5, 1.2], [-3.4, -.2], [-4.6, -2.8], [-3.2, 1.5], [-.8, 1.3], [.9, 1.2]].forEach(([x, z]) => tree(g, x, 0, z, .85));
  }
  if (L === NL - 1) { // azotea y cuarto de máquinas
    vol(U2[0], U2[1], U2[2], U2[3], FH, .08, slabMat, g);
    railRect(g, U2[0], U2[1], U2[2], U2[3], FH + .08, .28);
    vol(0, 2.2, -4.7, -2.7, FH + .08, 1.3, [fm('blank', 2), fm('blank', 2), concTop, under, fm('blank', 2.2), fm('blank', 2.2)], g);
  }
}

