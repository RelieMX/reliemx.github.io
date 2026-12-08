// ==================== Médica Country · Vida y Salud ====================
// Modelo según renders (Downloads\Renders\Medica Country): torre rectangular de consultorios; en cada nivel, banda de
// ventanal iluminado + antepecho de piedra oscura + franja de piedra clara; esquinas acristaladas con aletas verticales;
// corona de aletas más alta con el logo blanco en la esquina; lobby con letrero. Marca: azul #688A9A, marino #324856.
const MC = { azul: '#688A9A', marino: '#324856', blanco: '#FFFFFF' };
const [mcLogo] = await Promise.all(['logo-mc.png'].map(loadImg));
const blanco = img => img && textCanvas(img.width, img.height, g => { g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, img.width, img.height); });
const mcLogoW = blanco(mcLogo);
const ESC = { C: [0, 0, -1.9], grua: { x: 6.2, z: -6.6, color: 0x688A9A, h: 17 }, avion: { y: 15.2, yV: 17.4 },
  cam: { R: 17, minY: 6, finalR: 30, finalY: 12.5, finalLook: 6.6 } };

// ---------- Texturas propias ----------
T.mcFront = mk((g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h * .46); gr.addColorStop(0, '#E6EEF4'); gr.addColorStop(1, '#9DB6C8'); g.fillStyle = gr; g.fillRect(0, 0, w, h * .46);
  g.fillStyle = 'rgba(255,248,230,.55)'; for (let x = 8; x < w; x += 42) g.fillRect(x, 4, 22, 5);
  g.fillStyle = 'rgba(70,80,90,.5)'; for (let x = 0; x < w; x += w / 3) g.fillRect(x, 0, 2, h * .46);
  noise(g, w, h * .3, '#3E4248', .05); g.translate(0, h * .46); noise(g, w, h * .3, '#3E4248', .05); g.translate(0, -h * .46);
  g.fillStyle = '#4A4F56'; g.fillRect(0, h * .46, w, h * .27); g.fillStyle = '#C2C5C8'; g.fillRect(0, h * .73, w, h * .27);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, h * .46, w, 3); g.fillRect(0, h * .73, w, 2);
});
T.mcFins = mk((g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#B4C7D5'); gr.addColorStop(1, '#5F7C93'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#B4B8BC'; for (let x = 0; x < w; x += w / 6) g.fillRect(x, 0, w / 22, h); g.fillStyle = 'rgba(60,64,70,.6)'; g.fillRect(0, h * .9, w, h * .1); });
Object.assign(UNIT, { mcFront: 1.4, mcFins: .9 });
const finM = std(0xC9CCCF, { metalness: .5, roughness: .35 }), stoneD = std(0x55595F), stoneL = std(0xA9ADB1), mcF = w => fm('mcFront', w), mcFi = w => fm('mcFins', w);

// ---------- La torre, nivel por nivel ----------
const NL = 17, FH = .68, Y0 = .14;
const baseY = L => Y0 + L * FH;
const tower = new THREE.Group(); scene.add(tower);
const lv = [...Array(NL)].map((_, L) => { const g = new THREE.Group(); g.position.y = baseY(L); tower.add(g); return g; });
const X0 = -2.8, X1 = 2.8, Z0 = -4.3, Z1 = .6, K = .7;   // planta y ancho de la bahía de esquina
const CROWN = NL - 2;    // N15–N16: corona de aletas
for (let L = 0; L < NL; L++) {
  const g = lv[L];
  if (L === 0) {   // lobby: vidrio, piedra oscura y letrero con el logo
    vol(X0 + .3, X1 - .3, Z0 + .3, Z1 - .3, 0, FH, [fm('store', Z1 - Z0), fm('store', Z1 - Z0), concTop, under, fm('store', X1 - X0), fm('store', X1 - X0)], g);
    for (const x of [X0 + .4, X1 - .4]) for (const z of [Z0 + .4, Z1 - .4]) box(.4, FH, .4, stoneL, x, FH / 2, z, g);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(2.2, .5, .08), [stoneD, stoneD, stoneD, stoneD, new THREE.MeshBasicMaterial({ map: tex(textCanvas(1760, 400, (c, w, h) => { c.fillStyle = '#3E4248'; c.fillRect(0, 0, w, h); if (mcLogoW) { const lh = h * .78, lw = lh * mcLogoW.width / mcLogoW.height; c.drawImage(mcLogoW, (w - lw) / 2, (h - lh) / 2, lw, lh); } })), toneMapped: false }), stoneD]);
    sign.position.set(0, FH * .55, Z1 - .2); g.add(sign);
    for (let i = 0; i < 7; i++) bush(g, X0 + .6 + i * 1, .2, Z1 + .25, .24);
  } else if (L < CROWN) {   // oficinas: franjas al centro, bahías de esquina con aletas
    vol(X0 + K, X1 - K, Z0, Z1, 0, FH, [mcF(Z1 - Z0 - 2 * K), mcF(Z1 - Z0 - 2 * K), concTop, under, mcF(X1 - X0 - 2 * K), mcF(X1 - X0 - 2 * K)], g);
    vol(X0, X1, Z0 + K, Z1 - K, 0, FH, [mcF(Z1 - Z0 - 2 * K), mcF(Z1 - Z0 - 2 * K), concTop, under, mcF(X1 - X0), mcF(X1 - X0)], g);
    for (const [x, z] of [[X0 + K / 2, Z0 + K / 2], [X1 - K / 2, Z0 + K / 2], [X0 + K / 2, Z1 - K / 2], [X1 - K / 2, Z1 - K / 2]]) vol(x - K / 2, x + K / 2, z - K / 2, z + K / 2, 0, FH, mcFi(K), g);
    vol(X0 - .03, X1 + .03, Z0 - .03, Z1 + .03, 0, .04, stoneD, g);
  } else {   // corona: celosía perimetral de aletas finas
    if (L === CROWN) vol(X0, X1, Z0, Z1, 0, .06, stoneD, g);
    vol(X0 + .5, X1 - .5, Z0 + .5, Z1 - .5, 0, FH, [mcFi(Z1 - Z0), mcFi(Z1 - Z0), concTop, under, mcFi(X1 - X0), mcFi(X1 - X0)], g);
    const fins = (ax, n, f) => { for (let i = 0; i <= n; i++) f(i / n); };
    fins('x', 30, u => { box(.04, FH, .2, finM, X0 + u * (X1 - X0), FH / 2, Z1 - .1, g); box(.04, FH, .2, finM, X0 + u * (X1 - X0), FH / 2, Z0 + .1, g); });
    fins('z', 24, u => { box(.2, FH, .04, finM, X0 + .1, FH / 2, Z0 + u * (Z1 - Z0), g); box(.2, FH, .04, finM, X1 - .1, FH / 2, Z0 + u * (Z1 - Z0), g); });
    if (L === NL - 1) {
      vol(X0, X1, Z0, Z1, FH, .06, stoneD, g);
      if (mcLogoW) { const lh = .95, lw = lh * mcLogoW.width / mcLogoW.height; const s = new THREE.Mesh(new THREE.PlaneGeometry(lw, lh), new THREE.MeshBasicMaterial({ map: tex(mcLogoW), transparent: true, toneMapped: false })); s.position.set(X0 + .35 + lw / 2, FH * .05, Z1 + .02); g.add(s); }
    }
  }
}

// ---------- Marca a nivel de calle ----------
marcaCalle({ fondo: MC.marino, logo: mcLogoW, logoValla: .34, franjas: [MC.azul, MC.blanco, MC.azul],
  patron: (g, w, h) => { g.fillStyle = 'rgba(104,138,154,.16)'; const s = h * .22; for (let y = s * .3; y < h; y += s * 1.4) for (let x = s * .3 + ((y / s) % 2) * s * .7; x < w; x += s * 1.4) { g.fillRect(x + s * .33, y, s * .34, s); g.fillRect(x, y + s * .33, s, s * .34); } } });
