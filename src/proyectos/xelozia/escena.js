// ==================== Xelozía · Residencial Granja ====================
// Modelo según renders (Downloads\Renders\Xelozía): dos torres esbeltas de azulejo gris (izq. 16 niveles, der. 19) unidas
// por un núcleo remetido; banda blanca en cada losa; al frente de cada torre una ranura oscura con ventanas y balcones
// con plantas; costados con columnas de ventanas; planta baja comercial (Coffee · Decor · Art-1), lobby y amenidades.
// Marca: crema #F0E6D1, gris #494D52, salvia #8B967F, verde #6B8D73; isotipo de celosía.
const XZ = { crema: '#F0E6D1', gris: '#494D52', salvia: '#8B967F', verde: '#6B8D73' };
const [xzLogo] = await Promise.all(['logo-xelozia.png'].map(loadImg));
const ESC = { C: [-.3, 0, -2.3], grua: { x: 5.6, z: -6.8, color: 0x6B8D73, h: 16.5 }, avion: { y: 14.2, yV: 16.8 },
  cam: { R: 16.5, minY: 6, finalR: 27, finalY: 11.5, finalLook: 6.8 } };

// ---------- Texturas propias ----------
const tile = (g, w, h) => { noise(g, w, h, '#74736F', .05); g.fillStyle = 'rgba(60,60,58,.16)'; for (let y = 0; y < h; y += h / 14) g.fillRect(0, y, w, 1.5); for (let x = 0; x < w; x += w / 10) g.fillRect(x, 0, 1.5, h); };
T.xzTile = mk((g, w, h) => tile(g, w, h));
T.xzSlot = mk((g, w, h) => {   // ranura oscura al frente: ventanal con cancelería negra y barandal
  g.fillStyle = '#2B2D31'; g.fillRect(0, 0, w, h); glass(g, w * .12, h * .12, w * .76, h * .78, true);
  g.fillStyle = '#1A1B1E'; g.fillRect(w * .48, h * .12, 6, h * .78); g.fillRect(w * .12, h * .62, w * .76, 5); for (let x = w * .14; x < w * .88; x += 12) g.fillRect(x, h * .62, 2, h * .3);
});
T.xzSide = mk((g, w, h) => {   // costado: columnas de ventanas verticales con barandal
  tile(g, w, h); for (const x of [.18, .62]) { g.fillStyle = '#2E3034'; g.fillRect(x * w, h * .12, w * .2, h * .8); glass(g, x * w + 6, h * .16, w * .2 - 12, h * .5, true); g.fillStyle = '#1E1F22'; g.fillRect(x * w, h * .66, w * .2, 4); for (let k = 0; k < 6; k++) g.fillRect(x * w + k * w * .04, h * .66, 2, h * .24); }
});
T.xzShop = mk((g, w, h) => { g.fillStyle = '#2A2B2E'; g.fillRect(0, 0, w, h); glass(g, w * .05, h * .35, w * .9, h * .62, true); g.fillStyle = 'rgba(255,226,180,.35)'; g.fillRect(w * .08, h * .62, w * .84, h * .3); g.fillStyle = '#EDE6D6'; g.font = `500 ${h * .13}px Poppins`; g.textAlign = 'center'; g.fillText(['COFFEE', 'DECOR', 'ART-1'][Math.floor(Math.random() * 3)], w / 2, h * .24); });
Object.assign(UNIT, { xzTile: 1.2, xzSlot: 100, xzSide: 1.1, xzShop: 1.5 });
const slabW = std(0xF3F2EE, { roughness: .5 }), darkX = std(0x2B2D31), railX = std(0x1E1F22, { metalness: .4 }), roofX = std(0x7A7975);
const xzT = w => fm('xzTile', w), xzS = w => fm('xzSide', w);
const slotM = new THREE.MeshStandardMaterial({ map: T.xzSlot, roughness: .3, metalness: .2 });

// ---------- Torres, nivel por nivel ----------
const NL = 19, FH = .62, Y0 = .14;
const baseY = L => Y0 + L * FH;
const tower = new THREE.Group(); scene.add(tower);
const lv = [...Array(NL)].map((_, L) => { const g = new THREE.Group(); g.position.y = baseY(L); tower.add(g); return g; });
const TL = [-3.0, -.7, -5.0, .2], TR = [.1, 2.4, -5.4, .8], MID = [-.7, .1, -3.9, -.9];
const TOP_L = 15, TOP_R = 18;   // última planta de cada torre (índice)
function torreNivel(g, [x0, x1, z0, z1], ladoVentanas) {
  vol(x0, x1, z0, z1, 0, FH, [ladoVentanas > 0 ? xzS(z1 - z0) : xzT(z1 - z0), ladoVentanas < 0 ? xzS(z1 - z0) : xzT(z1 - z0), roofX, under, xzT(x1 - x0), xzT(x1 - x0)], g);
  vol(x0 - .05, x1 + .05, z0 - .05, z1 + .05, 0, .05, slabW, g);                  // banda blanca de losa
  const cx = (x0 + x1) / 2, sw = .78;                                             // ranura oscura al frente
  const sl = new THREE.Mesh(new THREE.BoxGeometry(sw, FH - .05, .06), [darkX, darkX, darkX, darkX, slotM, darkX]); sl.position.set(cx, .05 + (FH - .05) / 2, z1 + .01); g.add(sl);
  box(sw, .04, .34, darkX, cx, .07, z1 + .17, g); box(sw, .2, .02, railX, cx, .18, z1 + .33, g);   // balcón
  if (rng() < .55) { bush(g, cx - .22, .2, z1 + .22, .1 + rng() * .05); if (rng() < .5) bush(g, cx + .24, .2, z1 + .2, .09); }
}
for (let L = 0; L < NL; L++) {
  const g = lv[L];
  if (L === 0) {   // planta baja: lobby, locales comerciales y amenidades
    for (const [x0, x1, z0, z1] of [TL, TR]) vol(x0, x1, z0, z1, 0, FH, [fm('store', z1 - z0), fm('store', z1 - z0), roofX, under, fm('store', x1 - x0), fm('store', x1 - x0)], g);
    vol(MID[0], MID[1], MID[2], MID[3], 0, FH, darkX, g);
    vol(2.4, 5.2, -1.2, 1.2, 0, FH * 1.05, [darkX, darkX, std(0x6E8E66), under, fm('xzShop', 2.8), darkX], g);   // locales
    for (let i = 0; i < 7; i++) bush(g, 2.6 + i * .4, FH * 1.05 + .08, -1, .13);
    // pérgola de madera y juegos al fondo
    const wood = std(0xA97B52);
    for (const [x, z] of [[2.7, -4.6], [4.7, -4.6], [2.7, -2.2], [4.7, -2.2]]) box(.08, .9, .08, wood, x, .45, z, g);
    for (let k = 0; k < 9; k++) box(2.2, .05, .08, wood, 3.7, .92, -4.6 + k * .3, g);
    box(.8, .5, .8, std(0x8DBFA0), -4.4, .25, -3.2, g); box(.1, .9, .1, std(0x8DBFA0), -4.0, .45, -2.8, g);
    for (let i = 0; i < 8; i++) bush(g, -4.6 + rng() * 1.4, .15, -1.8 + rng() * 2.2, .2);
    for (let i = 0; i < 5; i++) tree(g, -1.6 + i * .9, 0, 1.8, .9);
  } else {
    if (L <= TOP_L) torreNivel(g, TL, -1);
    if (L <= TOP_R) torreNivel(g, TR, 1);
    if (L <= TOP_L + 1) { const [x0, x1, z0, z1] = MID; vol(x0, x1, z0, z1, 0, FH, [xzT(z1 - z0), xzT(z1 - z0), roofX, under, xzT(x1 - x0), xzT(x1 - x0)], g); vol(x0, x1, z1 - .02, z1 + .02, 0, .04, slabW, g); }
  }
  const remate = ([x0, x1, z0, z1]) => { vol(x0 - .05, x1 + .05, z0 - .05, z1 + .05, FH, .06, slabW, g); vol(x0 + .04, x1 - .04, z0 + .04, z1 - .04, FH + .06, .1, roofX, g); };
  if (L === TOP_L) remate(TL);
  if (L === TOP_R) remate(TR);
}
ESC.etiqueta = b => b < .5 ? 'Planta baja' : b >= NL - .02 ? '<b>Obra terminada</b>' : 'Nivel <b>' + Math.ceil(b - 1) + '</b> de ' + (NL - 1);

// ---------- Marca a nivel de calle ----------
const celosia = (g, w, h) => { g.strokeStyle = 'rgba(240,230,209,.09)'; g.lineWidth = 5; const s = h * .26; for (let x = 0; x < w + s; x += s * .9) for (let y = 0; y < h + s; y += s) { g.strokeRect(x, y, s * .32, s * .9); g.strokeRect(x + s * .4, y + s * .2, s * .32, s * .5); } };
marcaCalle({ fondo: XZ.gris, logo: xzLogo, logoValla: .22, franjas: [XZ.crema, XZ.salvia, XZ.verde], patron: celosia });
