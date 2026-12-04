// ==================== Lázaro (Vianza) ====================
// Modelo según renders (Downloads\Renders\Lázaro): dos torres terracota sobre podio de concreto gris (estacionamiento).
// Fachada principal: balcones profundos con losas corridas, medias columnas y panel central con remate a dos aguas,
// jardineras con plantas colgantes a los extremos; costados ciegos con ventanas pareadas; terraza con pérgola sobre el podio;
// a la calle, muro terracota con celosía vertical. Marca: rosa topo #BEA8A0, tinta #221F20, crema #EFEEE6.
const LZ = { topo: '#BEA8A0', tinta: '#221F20', crema: '#EFEEE6', terra: '#C47862' };
const [lzLogo] = await Promise.all(['logo-lazaro.png'].map(loadImg));
const ESC = { C: [0, 0, -2.2], grua: { x: 5.8, z: -6.4, color: 0xC47862, h: 13.5 }, avion: { y: 12.6, yV: 14.6 },
  cam: { R: 16, minY: 5.4, finalR: 26, finalY: 10, finalLook: 5 } };

// ---------- Texturas propias ----------
const terra = (g, w, h) => { noise(g, w, h, LZ.terra, .05); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, h - 2, w, 2); };
T.lzWall = mk((g, w, h) => terra(g, w, h));
T.lzSide = mk((g, w, h) => { terra(g, w, h); g.fillStyle = '#7A4536'; g.fillRect(w * .4, h * .3, w * .07, h * .34); g.fillRect(w * .53, h * .3, w * .07, h * .34); });
T.lzBalc = mk((g, w, h) => {   // fondo de balcón: ventanal con luz cálida y barandal
  noise(g, w, h, '#B36E59', .04); glass(g, w * .06, h * .1, w * .88, h * .82, true); g.fillStyle = 'rgba(255,214,170,.32)'; g.fillRect(w * .1, h * .4, w * .8, h * .5);
  g.fillStyle = '#9C5845'; g.fillRect(0, h * .58, w, 4); for (let x = 4; x < w; x += 10) g.fillRect(x, h * .58, 2, h * .42);
});
T.lzGable = mk((g, w, h) => { noise(g, w, h, '#D9A592', .05); g.fillStyle = 'rgba(120,60,45,.25)'; g.beginPath(); g.moveTo(w * .2, h); g.lineTo(w * .2, h * .3); g.lineTo(w * .5, h * .08); g.lineTo(w * .8, h * .3); g.lineTo(w * .8, h); g.closePath(); g.lineWidth = 6; g.strokeStyle = 'rgba(120,60,45,.35)'; g.stroke(); });
T.lzPark = mk((g, w, h) => { noise(g, w, h, '#A6A6A2', .05); g.fillStyle = '#3A3B3D'; g.fillRect(w * .08, h * .18, w * .38, h * .66); g.fillRect(w * .54, h * .18, w * .38, h * .66); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, h - 3, w, 3); });
T.lzSlat = mk((g, w, h) => { noise(g, w, h, LZ.terra, .04); g.fillStyle = 'rgba(90,45,32,.45)'; for (let x = 0; x < w; x += 14) g.fillRect(x, 0, 5, h); });
T.lzGate = mk((g, w, h) => {   // muro a la calle: celosía vertical a la izquierda, paneles lisos a la derecha
  noise(g, w, h, LZ.terra, .04); g.fillStyle = 'rgba(70,32,22,.5)'; for (let x = 6; x < w * .38; x += 9) g.fillRect(x, h * .08, 4, h * .92);
  g.fillStyle = 'rgba(70,32,22,.22)'; for (let x = w * .42; x < w; x += w * .1) g.fillRect(x, 0, 2, h);
});
T.lzPanel = mk((g, w, h) => { noise(g, w, h, LZ.terra, .04); g.fillStyle = 'rgba(70,32,22,.2)'; for (let x = 0; x < w; x += w / 6) g.fillRect(x, 0, 2, h); });
Object.assign(UNIT, { lzGate: 6, lzPanel: 1.6, lzWall: 2, lzSide: 1.1, lzBalc: 1.5, lzGable: 100, lzPark: 1.6, lzSlat: 1.2 });
const terraM = std(0xC47862), terraD = std(0xB46A55), concM = std(0xA9A9A5), lzW = w => fm('lzWall', w), lzS = w => fm('lzSide', w);
const gableM = new THREE.MeshStandardMaterial({ map: T.lzGable, roughness: .85 });

// ---------- Torres, nivel por nivel ----------
const NL = 16, FH = .56, Y0 = .14;
const baseY = L => Y0 + L * FH;
const tower = new THREE.Group(); scene.add(tower);
const lv = [...Array(NL)].map((_, L) => { const g = new THREE.Group(); g.position.y = baseY(L); tower.add(g); return g; });
const POD = [-3.0, 2.8, -7.2, 2.8], F = [-2.2, 2.4, -1.4, 2.0], B = [-3.0, .8, -6.6, -2.6];
const PB = 3, TOP = NL - 1;   // N0–N2 podio; N3–N14 torres; N15 azotea
function fachada(g, [x0, x1, z0, z1]) {   // frente con balcones: fondo remetido + losa corrida + panel a dos aguas + medias columnas
  const W = x1 - x0, cx = (x0 + x1) / 2, inset = .45;
  vol(x0, x1, z0, z1 - inset, 0, FH, [lzS(z1 - z0 - inset), lzS(z1 - z0 - inset), terraM, under, fm('lzBalc', W), lzW(W)], g);
  vol(x0, x1, z1 - inset, z1, 0, .1, terraM, g);                                   // losa del balcón
  vol(x0, x0 + .14, z1 - inset, z1, .1, FH - .1, terraD, g); vol(x1 - .14, x1, z1 - inset, z1, .1, FH - .1, terraD, g);
  const p = new THREE.Mesh(new THREE.BoxGeometry(.85, FH - .1, .06), [terraM, terraM, terraM, terraM, gableM, terraM]); p.position.set(cx, .1 + (FH - .1) / 2, z1 - .06); p.castShadow = true; g.add(p);
  for (const s of [-1, 1]) cyl(.09, .09, FH - .1, terraD, cx + s * .56, .1 + (FH - .1) / 2, z1 - .12, g, 12);
  for (const s of [-1, 1]) { vol(cx + s * (W / 2 - .55) - .4, cx + s * (W / 2 - .55) + .4, z1 - .05, z1 + .12, .1, .2, terraD, g); for (let k = 0; k < 3; k++) bush(g, cx + s * (W / 2 - .55) + (k - 1) * .26, .28 - rng() * .12, z1 + .08, .15 + rng() * .06); }
}
for (let L = 0; L < NL; L++) {
  const g = lv[L];
  if (L < PB) {   // podio de estacionamiento
    const [x0, x1, z0, z1] = POD;
    vol(x0, x1, z0, z1, 0, FH, [fm('lzPark', z1 - z0), fm('lzPark', z1 - z0), concM, under, L === 0 ? fm('lzGate', x1 - x0) : fm('lzPanel', x1 - x0), fm('lzPark', x1 - x0)], g);
    if (L === 0) for (let i = 0; i < 6; i++) bush(g, x0 + .4 + i * .95, .2, z1 + .25, .22 + rng() * .08);
    if (L === PB - 1) for (let i = 0; i < 10; i++) bush(g, x0 + .3 + i * .58, FH - .1 - rng() * .25, z1 + .08, .16 + rng() * .08);   // plantas colgantes sobre el muro
  }
  if (L === PB) {   // terraza del podio: jardín, pérgola y barda terracota
    const [x0, x1, z0, z1] = POD;
    vol(x0, x1, z0, z1, 0, .06, std(0x6E9A5C), g); vol(x0, x1, z1 - .12, z1, .06, .3, terraM, g); vol(x0, x0 + .12, z0, z1, .06, .3, terraM, g);
    for (let k = 0; k < 8; k++) box(1.6, .05, .07, terraD, 1.6, .62, 2.25 - k * .1 - .05, g);
    for (const [x, z] of [[.85, 2.4], [2.4, 2.4]]) box(.08, .56, .08, terraD, x, .34, z, g);
    for (let i = 0; i < 9; i++) bush(g, x0 + .3 + rng() * (x1 - x0 - .6), .2, 2.3 + rng() * .3, .16 + rng() * .1);
  }
  if (L >= PB && L < TOP) {
    fachada(g, F);
    { const [x0, x1, z0, z1] = B; vol(x0, x1, z0, z1, 0, FH, [lzS(z1 - z0), lzS(z1 - z0), terraM, under, fm('lzBalc', x1 - x0), lzW(x1 - x0)], g); vol(x0, x1, z1, z1 + .35, 0, .08, terraM, g); }
  }
  if (L === TOP) {   // azotea: pretil y cuartos de máquinas
    for (const [x0, x1, z0, z1] of [F, B]) { vol(x0, x1, z0, z1, 0, .08, terraM, g); vol(x0, x1, z1 - .1, z1, .08, .24, terraD, g); vol(x0, x1, z0, z0 + .1, .08, .24, terraD, g); vol(x0, x0 + .1, z0, z1, .08, .24, terraD, g); vol(x1 - .1, x1, z0, z1, .08, .24, terraD, g); vol(x0 + .9, x0 + 2.1, z0 + .6, z0 + 1.6, .08, .45, terraD, g); }
  }
}
ESC.etiqueta = b => b < .5 ? 'Planta baja' : b >= NL - .02 ? '<b>Obra terminada</b>' : b < PB ? 'Estacionamiento · nivel <b>' + Math.ceil(b) + '</b>' : 'Nivel <b>' + Math.ceil(b - PB + 1) + '</b> de ' + (TOP - PB + 1);

// ---------- Marca a nivel de calle ----------
marcaCalle({ fondo: LZ.topo, logo: lzLogo, logoValla: .3, franjas: [LZ.tinta, LZ.terra, LZ.crema],
  patron: (g, w, h) => { g.strokeStyle = 'rgba(34,31,32,.12)'; g.lineWidth = 3; for (let x = 60; x < w; x += 120) { g.beginPath(); g.moveTo(x, h * .82); g.lineTo(x + 30, h * .82 - 30); g.lineTo(x + 60, h * .82); g.stroke(); } } });
