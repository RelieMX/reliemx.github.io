// ==================== Torre Médica Acueducto ====================
// Modelo según renders (Downloads\Renders\Torre Médica): podio oscuro en voladizo sobre pilotes con franja de vidrio,
// muro cortina azul con antepechos negros en cada losa, dos bloques desfasados con jardineras, marcos verticales oscuros,
// núcleo ciego con ranuras y helipuerto en la azotea. Marca: azul #004066, crema #F1EDEA, logo de partículas.
const TM = { azul: '#004066', azul2: '#1B3664', crema: '#F1EDEA', oscuro: '#222327' };
const [tmBlanco] = await Promise.all(['logo-tm-blanco.png'].map(loadImg));
const ESC = { C: [0.2, 0, -1.2], grua: { x: 10.5, z: -8.2, color: 0x1F4E79, h: 14.5 }, helicoptero: { color: 0x004066 },
  cam: { R: 15, minY: 5.4, finalR: 26, finalY: 10, finalLook: 5 } };

// ---------- Texturas propias ----------
T.tmGlass = mk((g, w, h) => {   // muro cortina: vidrio azul grisáceo, parteluces finos y antepecho negro
  const gr = g.createLinearGradient(0, 0, w * .7, h); gr.addColorStop(0, '#9DB6CF'); gr.addColorStop(.5, '#5E7EA3'); gr.addColorStop(1, '#3F5A7C'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(w * .1, 0, w * .12, h * .76);
  g.fillStyle = '#1B1C20'; g.fillRect(0, h * .74, w, h * .26);
  g.fillStyle = 'rgba(25,27,31,.85)'; for (let x = 0; x < w; x += w / 4) g.fillRect(x, 0, 3, h * .74);
});
T.tmDark = mk((g, w, h) => { noise(g, w, h, '#25262A', .05); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, h - 2, w, 2); g.fillRect(w / 2, 0, 2, h); });
T.tmBand = mk((g, w, h) => { noise(g, w, h, '#25262A', .05); glass(g, 0, h * .22, w, h * .5, true); g.fillStyle = 'rgba(20,20,24,.9)'; for (let x = 0; x < w; x += w / 3) g.fillRect(x, h * .22, 3, h * .5); });
T.tmCore = mk((g, w, h) => { noise(g, w, h, '#232428', .05); g.fillStyle = '#5B6470'; g.fillRect(w * .3, 0, w * .05, h); g.fillRect(w * .62, 0, w * .05, h); });
T.tmPad = mk((g, w, h) => {   // helipuerto
  noise(g, w, h, '#3A3D42', .06); g.strokeStyle = '#F2C230'; g.lineWidth = w * .03; g.beginPath(); g.arc(w / 2, h / 2, w * .36, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#F4F4F2'; const u = w * .055; g.fillRect(w / 2 - 3 * u, h / 2 - 4 * u, 1.4 * u, 8 * u); g.fillRect(w / 2 + 1.6 * u, h / 2 - 4 * u, 1.4 * u, 8 * u); g.fillRect(w / 2 - 1.6 * u, h / 2 - .7 * u, 3.2 * u, 1.4 * u);
});
Object.assign(UNIT, { tmGlass: .7, tmDark: 1.6, tmBand: 1.4, tmCore: .8, tmPad: 100 });
const darkM = std(0x222327, { roughness: .75 }), planterM = std(0x2A2B2F), padM = new THREE.MeshStandardMaterial({ map: T.tmPad, roughness: .8 });
const tmG = w => fm('tmGlass', w), tmD = w => fm('tmDark', w);

// ---------- La torre, nivel por nivel ----------
const NL = 15, FH = .56, Y0 = .14;
const baseY = L => Y0 + L * FH;
const tower = new THREE.Group(); tower.scale.set(.74, 1, .74); scene.add(tower);   // proporción esbelta de los renders
const lv = [...Array(NL)].map((_, L) => { const g = new THREE.Group(); g.position.y = baseY(L); tower.add(g); return g; });
const POD = [-4.8, 5.4, -5.6, 2.6];      // podio (x0, x1, z0, z1)
const LOW = [-4.2, 5.0, -4.9, 1.9];      // bloque inferior de vidrio (N3–N7)
const UP = [-3.6, 3.0, -5.2, 1.4];       // bloque superior (N8–N13)
const WING = [3.0, 4.7, -4.7, .8];       // ala derecha del bloque superior (N8–N12)
const CORE = [-5.25, -4.25, -5.4, 1.6];  // núcleo ciego: todo el costado izquierdo
const glassBox = ([x0, x1, z0, z1], g) => vol(x0, x1, z0, z1, 0, FH, [tmG(z1 - z0), tmG(z1 - z0), concTop, under, tmG(x1 - x0), tmG(x1 - x0)], g);
const slab = ([x0, x1, z0, z1], g, y = 0) => vol(x0 - .06, x1 + .06, z0 - .06, z1 + .06, y, .05, darkM, g);
const planter = (g, x0, x1, z0, z1, y = 0) => { vol(x0, x1, z0, z1, y, .22, planterM, g); const n = Math.max(2, Math.round(Math.max(x1 - x0, z1 - z0) / .35)); for (let i = 0; i < n; i++) { const u = (i + .5) / n; bush(g, x0 + (x1 - x0) * (x1 - x0 > z1 - z0 ? u : .5), y + .3, z0 + (z1 - z0) * (x1 - x0 > z1 - z0 ? .5 : u), .14 + rng() * .06); } };
const aleta = (g, x, z, w = .38, d = .45) => vol(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 0, FH, darkM, g);

for (let L = 0; L < NL; L++) {
  const g = lv[L];
  { const [x0, x1, z0, z1] = CORE; vol(x0, x1, z0, z1, 0, L === NL - 1 ? FH + .6 : FH, [tmD(z1 - z0), fm('tmCore', z1 - z0), concTop, under, fm('tmCore', x1 - x0), tmD(x1 - x0)], g); }
  if (L === 0) {   // planta baja: pilotes, lobby de vidrio y basamento de piedra con acceso al estacionamiento
    for (const x of [-2.6, -.2, 2.2, 4.6]) for (const z of [-4.9, 1.9]) cyl(.13, .13, FH, darkM, x, FH / 2, z, g, 14);
    vol(-2.4, 4.0, -4.2, 1.2, 0, FH, [fm('store', 5.4), fm('store', 5.4), concTop, under, fm('store', 6.4), fm('store', 6.4)], g);
    vol(-4.8, -2.4, -5.6, 2.6, 0, FH, [tmD(8.2), tmD(8.2), concTop, under, tmD(2.4), tmD(2.4)], g);
    box(1.3, .4, .05, std(0x0E0F11), -3.6, .2, 2.63, g);                          // boca del estacionamiento
    for (let i = 0; i < 6; i++) bush(g, -1.8 + i * 1.1, .2, 2.3, .22);
  }
  if (L === 1 || L === 2) {   // podio oscuro en voladizo con franja de vidrio al frente
    const [x0, x1, z0, z1] = POD, f = L === 1 ? fm('tmBand', x1 - x0) : tmD(x1 - x0);
    vol(x0, x1, z0, z1, 0, FH, [L === 1 ? fm('tmBand', z1 - z0) : tmD(z1 - z0), tmD(z1 - z0), concTop, under, f, tmD(x1 - x0)], g);
    if (L === 1) vol(x0, x1, z0, z1, -.04, .04, darkM, g);
  }
  if (L === 3) {   // jardineras sobre el podio
    planter(g, POD[0] + .1, POD[1] - .1, POD[3] - .45, POD[3] - .05);
    planter(g, POD[1] - .4, POD[1] - .05, POD[2] + .2, POD[3] - .5);
  }
  if (L >= 3 && L <= 7) { glassBox(LOW, g); slab(LOW, g); aleta(g, LOW[0] + .19, LOW[3] + .05); aleta(g, LOW[1] - .19, LOW[3] + .05); }
  if (L === 8) {   // jardineras sobre el bloque inferior, en el escalonamiento
    planter(g, LOW[0] + .1, UP[1], UP[3] + .05, LOW[3] - .05); planter(g, WING[1] + .05, LOW[1] - .1, LOW[2] + .2, LOW[3] - .1);
  }
  if (L >= 8 && L <= 13) {
    glassBox(UP, g); slab(UP, g); aleta(g, UP[0] + .19, UP[3] + .05, .5); aleta(g, UP[1], UP[3] + .1, .32, .5);
    for (let k = 0; k < 2; k++) aleta(g, UP[0] - .1, UP[2] + 1.2 + k * 2.4, .22, .9);
    if (L <= 12) { glassBox(WING, g); slab(WING, g); }
    if (L === 13) planter(g, WING[0] + .1, WING[1] - .1, WING[3] - .4, WING[3] - .05);
  }
  if (L === NL - 1) {   // azotea: pretil, cuarto de máquinas y helipuerto elevado
    const [x0, x1, z0, z1] = UP;
    vol(x0, x1, z0, z1, 0, .08, darkM, g); vol(x0, x1, z1 - .06, z1, .08, .26, darkM, g); vol(x0, x1, z0, z0 + .06, .08, .26, darkM, g); vol(x0, x0 + .06, z0, z1, .08, .26, darkM, g); vol(x1 - .06, x1, z0, z1, .08, .26, darkM, g);
    vol(-3.2, -1.2, -4.8, -2.6, .08, .9, darkM, g);
    for (const [x, z] of [[-.6, -4.2], [2.4, -4.2], [-.6, .6], [2.4, .6]]) cyl(.06, .06, .9, std(0x6E7176, { metalness: .5 }), x, .5, z, g, 8);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(3.6, .1, 5.4), [darkM, darkM, padM, darkM, darkM, darkM]); pad.position.set(.9, .98, -1.8); pad.castShadow = pad.receiveShadow = true; ESC.helipuerto = pad; g.add(pad);
    railRect(g, -.9, 2.7, -4.5, .9, 1.03, .18);
  }
}

// ---------- Marca a nivel de calle ----------
marcaCalle({ fondo: TM.azul, logo: tmBlanco, logoValla: .3, franjas: [TM.crema, TM.azul2, TM.crema],
  patron: (g, w, h) => { g.fillStyle = 'rgba(241,237,234,.08)'; for (let i = 0; i < 900; i++) { const t = i / 900, x = w * (.62 + .36 * Math.sin(t * 3.1)), y = h * t; g.beginPath(); g.arc(x + Math.sin(i) * 30, y, 2 + (i % 3), 0, 7); g.fill(); } } });
