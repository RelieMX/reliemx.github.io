// ==================== Tanhia · Mezquitan 635 ====================
// Modelo según renders (Downloads\Renders\Tanhia Mezquitan): fachada histórica de ladrillo rojo a la calle (arcos, pilastras,
// cornisa) de doble altura; detrás, bloque escalonado gris topo con pilastras de ladrillo, ventanas y balcones, terraza con
// pérgola; al fondo, torre más alta de ladrillo café oscuro. Marca: terracota #7A3320, crema #F5EEE4, azul #8FABB9.
const TA = { terra: '#7A3320', crema: '#F5EEE4', azul: '#8FABB9', gris: '#E5E1E6' };
const [taLogo] = await Promise.all(['logo-ta-crema.svg'].map(loadImg));
const ESC = { C: [0, 0, -1.6], grua: { x: 7.6, z: -6.6, color: 0x8FABB9, h: 12.5 }, avion: { y: 10.8, yV: 13.2 },
  cam: { R: 17, minY: 5, finalR: 27, finalY: 9.6, finalLook: 4 } };

// ---------- Texturas propias ----------
const brick = (g, w, h, base = '#9A4A36') => { noise(g, w, h, base, .06); g.fillStyle = 'rgba(60,25,18,.22)'; for (let y = 0, r = 0; y < h; y += 9, r++) { g.fillRect(0, y, w, 1.5); for (let x = (r % 2) * 11; x < w; x += 22) g.fillRect(x, y, 1.5, 9); } };
T.taArch = mk((g, w, h) => {   // planta baja histórica: arco con pilastras
  brick(g, w, h); g.fillStyle = '#B98A78'; g.fillRect(0, 0, w * .12, h); g.fillRect(w * .88, 0, w * .12, h);
  const cx = w / 2, r = w * .28; g.fillStyle = '#2E2A28'; g.beginPath(); g.moveTo(cx - r, h); g.lineTo(cx - r, h * .38); g.arc(cx, h * .38, r, Math.PI, 0); g.lineTo(cx + r, h); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,214,160,.28)'; g.fillRect(cx - r * .8, h * .55, r * 1.6, h * .45); g.strokeStyle = '#C9A08E'; g.lineWidth = 8; g.beginPath(); g.arc(cx, h * .38, r + 4, Math.PI, 0); g.stroke();
});
T.taPar = mk((g, w, h) => { brick(g, w, h); g.fillStyle = '#B98A78'; g.fillRect(0, h * .82, w, h * .1); g.fillRect(0, 0, w, h * .06); });
T.taBalc = mk((g, w, h) => {   // bloque gris topo: ventanal, contraventana café y barandal
  noise(g, w, h, '#8A8175', .04); g.fillStyle = '#6E3A2C'; g.fillRect(0, 0, w * .07, h);
  glass(g, w * .2, h * .14, w * .3, h * .76, true); g.fillStyle = 'rgba(255,220,170,.3)'; g.fillRect(w * .22, h * .45, w * .26, h * .4);
  g.fillStyle = '#5A4A40'; g.fillRect(w * .53, h * .14, w * .12, h * .76); glass(g, w * .68, h * .14, w * .22, h * .76, true);
  g.fillStyle = '#2E2B29'; g.fillRect(w * .15, h * .58, w * .8, 3); for (let x = w * .16; x < w * .95; x += 9) g.fillRect(x, h * .58, 1.5, h * .36);
});
T.taTower = mk((g, w, h) => { brick(g, w, h, '#6A4538'); g.fillStyle = '#3A2B26'; g.fillRect(w * .3, h * .25, w * .14, h * .5); g.fillRect(w * .62, h * .25, w * .14, h * .5); });
Object.assign(UNIT, { taArch: 1.5, taPar: 1.6, taBalc: 1.5, taTower: 1.3 });
const taupeM = std(0x8A8175), brickM = std(0x9A4A36), corniceM = std(0xB98A78), towerM = std(0x6A4538), taB = w => fm('taBalc', w);

// ---------- Edificio, nivel por nivel ----------
const NL = 12, FH = .56, Y0 = .14;
const baseY = L => Y0 + L * FH;
const tower = new THREE.Group(); scene.add(tower);
const lv = [...Array(NL)].map((_, L) => { const g = new THREE.Group(); g.position.y = baseY(L); tower.add(g); return g; });
const FAC = [-6.2, 6.2, 1.7, 2.2];       // fachada histórica
const FRONT = [-4.8, 4.8, -1.4, 1.2];    // bloque gris al frente (N2–N5)
const BACKW = [-4.8, -.4, -5.0, -1.4];   // ala gris de balcones al fondo (N2–N8)
const TOW = [-.4, 4.8, -5.4, -1.4];      // torre de ladrillo oscuro (N2–N11)
const taupeBox = ([x0, x1, z0, z1], g, h = FH) => vol(x0, x1, z0, z1, 0, h, [taB(z1 - z0), taB(z1 - z0), concTop, under, taB(x1 - x0), taB(x1 - x0)], g);
const pilastras = ([x0, x1, z0, z1], g) => { for (let x = x0; x <= x1 + .01; x += 1.6) box(.14, FH, .1, towerM, x, FH / 2, z1 + .05, g); vol(x0 - .04, x1 + .04, z0 - .04, z1 + .12, 0, .05, std(0xCFC7BC), g); };
const pergola = (g, x0, x1, z0, z1, y) => { const w = std(0x3B3330); for (const x of [x0, x1]) for (const z of [z0, z1]) box(.06, .5, .06, w, x, y + .25, z, g); for (let x = x0; x <= x1; x += .14) box(.035, .04, z1 - z0, w, x, y + .5, (z0 + z1) / 2, g); };
for (let L = 0; L < NL; L++) {
  const g = lv[L];
  if (L === 0) {   // planta baja: arquería histórica y patio comercial
    const [x0, x1, z0, z1] = FAC;
    vol(x0, x1, z0, z1, 0, FH, [brickM, brickM, concTop, under, fm('taArch', x1 - x0), brickM], g);
    vol(x0, x1, -5.4, z0, 0, FH, std(0x8E877C), g);
    for (let i = 0; i < 8; i++) { box(.35, .03, .35, std(0x3B3330), -4.6 + i * 1.3, .32, 2.6, g); bush(g, -5.2 + i * 1.5, .25, 2.9, .2); }
  }
  if (L === 1) {   // pretil de ladrillo con cornisa
    const [x0, x1, z0, z1] = FAC;
    vol(x0, x1, z0, z1, 0, FH, [brickM, brickM, concTop, under, fm('taPar', x1 - x0), brickM], g);
    vol(x0 - .05, x1 + .05, z0 - .05, z1 + .12, FH - .06, .08, corniceM, g);
    vol(x0, x1, -5.4, z0, 0, FH * .9, std(0x8E877C), g);
    for (let i = 0; i < 14; i++) bush(g, x0 + .5 + i * .9, FH + .06, z0 - .25, .14 + rng() * .08);   // enredadera sobre la fachada
  }
  if (L >= 2 && L <= 4) { taupeBox(FRONT, g); pilastras(FRONT, g); }
  if (L === 5) {   // último nivel del frente, remetido, con terraza y pérgola
    const [x0, x1, z0, z1] = FRONT; vol(x0, x1, z0, z1, 0, .06, std(0xCFC7BC), g);
    taupeBox([x0 + .4, x1 - .4, z0, z1 - 1.1], g); pergola(g, -2.2, 2.6, z1 - 1, z1 - .1, 0);
    vol(x0, x0 + 1.4, z1 - 1.1, z1 - .1, 0, FH, fm('store', 1), g); vol(x1 - 1.4, x1, z1 - 1.1, z1 - .1, 0, FH, fm('store', 1), g);
  }
  if (L >= 2 && L <= 8) { taupeBox(BACKW, g); pilastras(BACKW, g); }
  if (L === 9) { const [x0, x1, z0, z1] = BACKW; vol(x0, x1, z0, z1, 0, .06, std(0xCFC7BC), g); pergola(g, x0 + .4, x1 - .4, z0 + .4, z1 - .4, 0); }
  if (L >= 2 && L <= 11) { const [x0, x1, z0, z1] = TOW; vol(x0, x1, z0, z1, 0, FH, [fm('taTower', z1 - z0), fm('taTower', z1 - z0), concTop, under, fm('taTower', x1 - x0), fm('taTower', x1 - x0)], g); if (L === 11) { vol(x0, x1, z0, z1, FH, .1, towerM, g); vol(x0 + .6, x0 + 1.8, z0 + .5, z0 + 1.5, FH + .1, .5, towerM, g); } }
}
ESC.etiqueta = b => b < .5 ? 'Planta baja' : b >= NL - .02 ? '<b>Obra terminada</b>' : b < 2 ? 'Fachada histórica' : 'Nivel <b>' + Math.ceil(b) + '</b> de ' + NL;

// ---------- Marca a nivel de calle ----------
const arcos = (g, w, h) => { g.strokeStyle = 'rgba(245,238,228,.1)'; g.lineWidth = 6; const s = h * .2; for (let x = s * .5; x < w; x += s * 1.3) { g.beginPath(); g.moveTo(x, h * .9); g.lineTo(x, h * .62); g.arc(x + s * .5, h * .62, s * .5, Math.PI, 0); g.lineTo(x + s, h * .9); g.stroke(); } };
marcaCalle({ fondo: TA.terra, logo: taLogo, aspecto: 137.59 / 329.76, logoValla: .3, franjas: [TA.crema, TA.azul, TA.gris], patron: arcos });
