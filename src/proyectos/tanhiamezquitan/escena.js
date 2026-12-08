// ==================== Tanhia · Mezquitan 635 ====================
// Modelo según renders (Downloads\Renders\Tanhia Mezquitan): fachada histórica de ladrillo rojo a la calle (arcos, pilastras,
// cornisa) de doble altura; detrás, bloque escalonado gris topo con pilastras de ladrillo, ventanas y balcones, terraza con
// pérgola; al fondo, torre más alta de ladrillo café oscuro. Marca: terracota #7A3320, crema #F5EEE4, azul #8FABB9.
const TA = { terra: '#7A3320', crema: '#F5EEE4', azul: '#8FABB9', gris: '#E5E1E6' };
const [taLogo] = await Promise.all(['logo-ta-crema.svg'].map(loadImg));
const ESC = { rojaCerca: true, C: [0, 0, -1.6], grua: { x: 7.6, z: -6.6, color: 0x8FABB9, h: 12.5 }, avion: { y: 10.8, yV: 13.2 },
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
T.taBand = mk((g, w, h) => {   // nivel de ventanas horizontales
  noise(g, w, h, '#8A8175', .04); g.fillStyle = '#6E3A2C'; g.fillRect(0, 0, w * .07, h);
  for (const x of [.16, .56]) { g.fillStyle = '#2E2B29'; g.fillRect(w * x, h * .3, w * .3, h * .26); glass(g, w * x + 4, h * .3 + 4, w * .3 - 8, h * .26 - 8, true); }
});
T.taBrick = mk((g, w, h) => brick(g, w, h, '#8C4A3A'));
Object.assign(UNIT, { taArch: 1.5, taPar: 1.6, taBalc: 1.53, taBand: 1.53, taBrick: 1.2 });
const taupeM = std(0x8A8175), brickM = std(0x9A4A36), corniceM = std(0xB98A78), pilM = std(0x7A3F30), slabT = std(0xCFC7BC), taB = w => fm('taBalc', w), taN = w => fm('taBand', w);

// ---------- Edificio, nivel por nivel (casi simétrico, según el render frontal) ----------
const NL = 8, FH = .56, Y0 = .14;
const baseY = L => Y0 + L * FH;
const tower = new THREE.Group(); scene.add(tower);
const lv = [...Array(NL)].map((_, L) => { const g = new THREE.Group(); g.position.y = baseY(L); tower.add(g); return g; });
const FAC = [-6.2, 6.2, 1.7, 2.2];       // fachada histórica (arcos + pretil de ladrillo)
const B = [-4.6, 4.6, -4.4, 1.2];        // bloque gris topo sobre la fachada (N2–N5)
const TOP = [-3.9, 3.3, -4.0, -.6];      // volumen remetido de remate (N6)
const CH = [3.55, 4.25, -3.2, -1.9];     // bloque angosto de ladrillo a la derecha (N5–N7), el único elemento asimétrico
const caja = ([x0, x1, z0, z1], g, tx) => vol(x0, x1, z0, z1, 0, FH, [tx(z1 - z0), tx(z1 - z0), concTop, under, tx(x1 - x0), tx(x1 - x0)], g);
const pilastras = ([x0, x1, z0, z1], g) => { for (let k = 0; k <= 6; k++) box(.16, FH, .12, pilM, x0 + k * (x1 - x0) / 6, FH / 2, z1 + .06, g); vol(x0 - .04, x1 + .04, z0 - .04, z1 + .14, 0, .05, slabT, g); };
const pergola = (g, x0, x1, z0, z1, y) => { const w = std(0x3B3330); for (const x of [x0, x1]) for (const z of [z0, z1]) box(.06, .5, .06, w, x, y + .25, z, g); for (let x = x0; x <= x1; x += .14) box(.035, .04, z1 - z0, w, x, y + .5, (z0 + z1) / 2, g); };
for (let L = 0; L < NL; L++) {
  const g = lv[L];
  if (L === 0) {   // planta baja: arquería histórica y patio comercial
    const [x0, x1, z0, z1] = FAC;
    vol(x0, x1, z0, z1, 0, FH, [brickM, brickM, concTop, under, fm('taArch', x1 - x0), brickM], g);
    vol(x0, x1, -4.8, z0, 0, FH, std(0x8E877C), g);
    for (let i = 0; i < 8; i++) { box(.35, .03, .35, std(0x3B3330), -4.6 + i * 1.3, .32, 2.6, g); bush(g, -5.2 + i * 1.5, .25, 2.9, .2); }
  }
  if (L === 1) {   // pretil de ladrillo con cornisa y enredaderas
    const [x0, x1, z0, z1] = FAC;
    vol(x0, x1, z0, z1, 0, FH, [brickM, brickM, concTop, under, fm('taPar', x1 - x0), brickM], g);
    vol(x0 - .05, x1 + .05, z0 - .05, z1 + .12, FH - .06, .08, corniceM, g);
    vol(x0, x1, -4.8, z0, 0, FH * .9, std(0x8E877C), g);
    for (let i = 0; i < 9; i++) bush(g, x0 + .7 + i * 1.35, FH + .02, z0 - .2, .12 + rng() * .08);
  }
  if (L === 2 || L === 3) { caja(B, g, taB); pilastras(B, g); }                  // dos niveles de balcones
  if (L === 4) { caja(B, g, taN); pilastras(B, g); }                             // nivel de ventanas horizontales
  if (L === 5) {   // terraza: cubos de vidrio en las esquinas, pérgola al centro, volumen gris detrás
    const [x0, x1, z0, z1] = B; vol(x0, x1, z0, z1, 0, .06, slabT, g);
    caja([x0, x1, z0, z1 - 1.5], g, taN);
    for (const [a, b] of [[x0, x0 + 1.7], [x1 - 1.7, x1]]) { vol(a, b, z1 - 1.5, z1, .06, FH - .06, fm('store', b - a), g); vol(a - .03, b + .03, z1 - 1.53, z1 + .03, FH - .04, .05, std(0x8C8A86), g); }
    pergola(g, x0 + 1.9, x1 - 1.9, z1 - 1.4, z1 - .1, .06); railRect(g, x0 + 1.7, x1 - 1.7, z1 - 1.5, z1, .06, .2, 's');
    for (let i = 0; i < 4; i++) bush(g, -1.6 + i * 1.1, .2, z1 - .4, .14);
  }
  if (L === 6) { const [x0, x1, z0, z1] = TOP; vol(B[0], B[1], B[2], B[3] - 1.5, 0, .06, slabT, g); caja(TOP, g, taN); vol(x0 - .05, x1 + .05, z0 - .05, z1 + .05, FH, .08, slabT, g); }
  if (L >= 5 && L <= 7) { const [x0, x1, z0, z1] = CH; vol(x0, x1, z0, z1, 0, L === 7 ? FH + .55 : FH, fm('taBrick', Math.max(x1 - x0, z1 - z0)), g); }
}

ESC.etiqueta = b => b < .5 ? 'Planta baja' : b >= NL - .02 ? '<b>Obra terminada</b>' : b < 2 ? 'Fachada histórica' : 'Nivel <b>' + Math.ceil(b) + '</b> de ' + NL;

// ---------- Marca a nivel de calle ----------
const arcos = (g, w, h) => { g.strokeStyle = 'rgba(245,238,228,.1)'; g.lineWidth = 6; const s = h * .2; for (let x = s * .5; x < w; x += s * 1.3) { g.beginPath(); g.moveTo(x, h * .9); g.lineTo(x, h * .62); g.arc(x + s * .5, h * .62, s * .5, Math.PI, 0); g.lineTo(x + s, h * .9); g.stroke(); } };
marcaCalle({ fondo: TA.terra, logo: taLogo, aspecto: 137.59 / 329.76, logoValla: .3, franjas: [TA.crema, TA.azul, TA.gris], patron: arcos });
