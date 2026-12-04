// ==================== Residencial Palmares ====================
// Privada de 20 terrenos en zona de campo (Cuernavaca), según los renders de dron (Downloads\Renders\Residencial Palmares):
// acceso al centro desde la calle principal, calle central adoquinada con dos cruces en T, lotes en cuadrícula
// (8 al frente, 8 en medio, 4 al fondo), palmeras a lo largo de las calles, barda perimetral de piedra y juegos junto al acceso.
// Sin ciudad: solo la calle principal y vegetación alrededor. Las casas salen del suelo con el scroll (algunos lotes quedan
// vacíos); 3 modelos tomados de las casas reales de la privada (Drive: 02 Material Audiovisual\Proyectos de Casas).
// Marca: verde #24382C, dorado #B8A256, crema #D9D2BC.
const PA = { verde: '#24382C', dorado: '#B8A256', crema: '#D9D2BC' };
const [paLogo] = await Promise.all(['logo-palmares-01.png'].map(loadImg));
const ESC = { C: [0, 0, -10.5], grua: null, avion: { y: 15, yV: 17 },
  cam: { R: 27, minY: 9, finalR: 40, finalY: 27, finalLook: 0, calle: [7.5, 2.1, 14.5], calleLook: [-1.5, 2.2, 4.5], calleV: [3.2, 2.8, 16.5], calleLookV: [-1.2, 2.6, 4] } };
scene.fog = new THREE.Fog(0xDDE8E4, 55, 150);

// ---------- Texturas propias ----------
T.paStone = mk((g, w, h) => { noise(g, w, h, '#6C6862', .1); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '40,38,36' : '150,146,138'},.35)`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 14, 6 + Math.random() * 9, Math.random() * 3, 0, 7); g.fill(); } });
T.paBeige = mk((g, w, h) => { noise(g, w, h, '#D8D1C4', .04); g.fillStyle = 'rgba(120,100,70,.12)'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 2); for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h); });
T.paWood = mk((g, w, h) => { noise(g, w, h, '#9A6B45', .08); g.fillStyle = 'rgba(50,28,14,.35)'; for (let x = 0; x < w; x += 11) g.fillRect(x, 0, 2, h); });
T.paCobble = mk((g, w, h) => { g.fillStyle = '#58585C'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 12; x < w; x += 24) { g.fillStyle = `hsl(220,4%,${30 + Math.random() * 10}%)`; g.fillRect(x + 1, y + 1, 22, 14); } });
Object.assign(UNIT, { paStone: 1.2, paBeige: 1.2, paWood: .8, paCobble: 2 });
const stoneM = w => fm('paStone', w), beigeM = std(0xDCD5C8, { map: T.paBeige }), charM = std(0x3D3E41, { roughness: .7 }), woodM = std(0xffffff, { map: T.paWood }),
  blackM = std(0x1E1F21, { metalness: .4, roughness: .5 }), glassH = std(0x2F3E4C, { roughness: .1, metalness: .5 }), poolM = std(0x3BA7D9, { roughness: .1, metalness: .1 }),
  lawnA = std(0x5E9B45), lawnB = std(0x4E8B3B), lineM = std(0xF2F2EE), deckM = std(0xB08A62);

// ---------- Suelo de campo, calle principal y vegetación ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), std(0x587F3E)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
box(500, .03, 7, asphalt, 0, .015, 10.2);                                                     // calle principal (eje x)
for (let i = -40; i <= 40; i++) box(1.5, .035, .14, white, i * 3, .03, 10.2);
box(500, .16, 2, walk, 0, .08, 5.9); box(500, .16, 2, walk, 0, .08, 14.5); box(500, .18, .12, curb, 0, .09, 6.85); box(500, .18, .12, curb, 0, .09, 13.6);
movers.push(...[[9.1, 1, 0], [11.3, -1, 30], [9.1, 1, 52]].map(([z, dir, off], i) => ({ c: car(carCols[i + 1]), z, dir, off })));
movers.forEach(m => { m.c.rotation.y = m.dir > 0 ? 0 : Math.PI; });
const frondG = new THREE.BoxGeometry(1, .015, .15), trunkM = std(0x8C7A62), frondM = [0x4F8A3E, 0x5E9A47, 0x3F7A36].map(c => std(c, { side: THREE.DoubleSide }));
function palm(x, z, h = 3.2, p = scene) {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g); const lean = (rng() - .5) * .25;
  const t = cyl(.07, .1, h, trunkM, 0, h / 2, 0, g, 7); t.rotation.z = lean;
  const top = new THREE.Group(); top.position.set(-Math.sin(lean) * h / 2, h, 0); g.add(top);
  for (let i = 0; i < 12; i++) { const up = i >= 8, f = new THREE.Mesh(frondG, frondM[i % 3]); f.scale.x = up ? .8 : 1.2 + rng() * .4; f.position.x = f.scale.x / 2; const a = new THREE.Group(); a.rotation.y = (up ? (i - 8) / 4 + .12 : i / 8) * Math.PI * 2 + rng() * .3; a.rotation.z = up ? .35 + rng() * .3 : -.55 - rng() * .5; a.add(f); top.add(a); f.castShadow = true; }
  return g;
}
// vegetación densa alrededor (campo), sin edificios
for (let i = 0; i < 520; i++) {
  const a = rng() * Math.PI * 2, r = 13 + rng() * 64, x = Math.sin(a) * r * 1.1, z = Math.cos(a) * r - 10;
  if (z > 4 && z < 16) continue;                                                                // deja libre la calle
  if (Math.abs(x) < 12.5 && z < 6 && z > -28.5) continue;                                         // dentro de la privada
  rng() < .22 ? palm(x, z, 3 + rng() * 2) : tree2(x, z, 1.3 + rng() * 1.1);
}
for (let x = -40; x <= 40; x += 3.2) if (Math.abs(x) > 2) tree2(x + rng(), 17 + rng() * 2.5, 1.2 + rng() * .5);   // frente de la calle

// ---------- La privada: barda, acceso, calles internas y lotes ----------
const PX = 11.6, PZ0 = 5.2, PZ1 = -27.6;      // límites del terreno (x ±PX, z de PZ1 a PZ0)
const wall = (x0, x1, z0, z1) => vol(x0, x1, z0, z1, 0, 1.0, [stoneM(z1 - z0), stoneM(z1 - z0), std(0x8D8880), under, stoneM(x1 - x0), stoneM(x1 - x0)], scene);
wall(-PX, -1.8, PZ0 - .25, PZ0); wall(1.8, PX, PZ0 - .25, PZ0); wall(-PX, PX, PZ1, PZ1 + .25); wall(-PX, -PX + .25, PZ1, PZ0); wall(PX - .25, PX, PZ1, PZ0);
// acceso: caseta de piedra, marquesina negra y portón de madera
vol(-3.4, -1.8, 4.0, 5.3, 0, 1.5, [stoneM(1.3), stoneM(1.3), charM, under, stoneM(1.6), stoneM(1.6)], scene);
box(4.6, .06, 1.5, blackM, 0, 2.1, 5.7); for (const x of [-2.2, 2.2]) box(.09, 2.1, .09, blackM, x, 1.05, 6.35);
for (const s of [-1, 1]) box(1.75, 1.5, .08, woodM, s * .9, .75, 5.0);
const cobbleM = w => fm('paCobble', w);
const road = (x0, x1, z0, z1) => vol(x0, x1, z0, z1, 0, .04, [curb, curb, cobbleM(x1 - x0), under, curb, curb], scene);
road(-1.1, 1.1, -25, PZ0); road(-8.6, 8.6, -10.3, -8.7); road(-6.6, 6.6, -20.8, -19.2); road(-1.1, 1.1, 5.2, 6.9);
for (const [x, z] of [[-8.6, -9.5], [8.6, -9.5], [-6.6, -20], [6.6, -20], [0, -25]]) { const c = cyl(.8, .8, .04, std(0xffffff, { map: T.paCobble }), x, .02, z, scene, 20); c.receiveShadow = true; }
// palmeras a lo largo de las calles y del perímetro
for (let z = 3.4; z > -24; z -= 2.6) { if (Math.abs(z + 9.5) < 1.4 || Math.abs(z + 20) < 1.4) continue; palm(-1.55, z, 3.4 + rng() * .6); palm(1.55, z - 1.3, 3.4 + rng() * .6); }
for (let x = -10.6; x <= 10.6; x += 2.4) palm(x, PZ1 + .8, 3 + rng());
for (let z = 3; z > -27; z -= 2.6) { palm(-PX + .7, z, 3 + rng()); palm(PX - .7, z - 1.2, 3 + rng()); }
// juegos infantiles junto al acceso (render: esquina derecha)
{ const g = new THREE.Group(); g.position.set(4.6, 0, 3.6); scene.add(g); box(.8, .7, .8, std(0xF2B233), 0, .35, 0, g); box(.25, .06, 1.2, std(0x2E86DE), .5, .4, .2, g).rotation.x = .5; box(.6, .5, .1, std(0xE74C3C), -.6, .25, .4, g); }
// lotes: 20 terrenos en cuadrícula, con pasto en dos tonos y mojoneras blancas
const COLS = [[-10.9, -6.1], [-5.9, -1.3], [1.3, 5.9], [6.1, 10.9]];
const ROWS = [[4.6, -1.9], [-2.1, -8.5], [-10.5, -14.7], [-14.9, -19.0], [-21.0, -26.8]];
const lots = [];
ROWS.forEach(([z0, z1], r) => COLS.forEach(([x0, x1], c) => {
  const m = (r + c) % 2 ? lawnA : lawnB; vol(x0, x1, z1, z0, 0, .03, m, scene);
  for (const [a, b, c, d] of [[x0, x1, z0 - .03, z0], [x0, x1, z1, z1 + .03], [x0, x0 + .03, z1, z0], [x1 - .03, x1, z1, z0]]) vol(a, b, c, d, .03, .012, lineM, scene);   // contorno blanco del lote
  lots.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z0 - z1, r, c });
}));
const lotes = lots;   // 5 filas × 4 columnas = 20 terrenos

// ---------- Casas (3 modelos de la privada) ----------
function casaA(g) {   // cubo de travertino en voladizo sobre volumen carbón, puerta de duelas, cochera con techo negro
  vol(-1.5, 1.1, -1.3, 1.1, 0, 1.05, [charM, charM, charM, under, charM, charM], g);
  vol(-1.3, 1.5, -1.0, 1.4, 1.05, 1.05, beigeM, g);
  box(1.4, .5, .03, glassH, .1, 1.55, 1.42, g); box(.5, 1.0, .04, woodM, -.6, .5, 1.12, g); box(.9, .45, .03, glassH, .4, .6, 1.12, g);
  box(1.4, .06, 2.2, blackM, 2.0, 1.0, .1, g); for (const z of [-.9, 1.1]) box(.06, 1.0, .06, blackM, 2.65, .5, z, g);
}
function casaB(g) {   // casa beige con ventanales, terraza alta con barandal de vidrio, pérgola negra, alberca y pasto
  vol(-1.6, 1.6, -1.2, .8, 0, 1.05, beigeM, g); vol(-1.6, 1.6, -1.2, .3, 1.05, 1.0, beigeM, g);
  box(2.6, .7, .03, glassH, 0, .5, -1.22, g); box(2.4, .6, .03, glassH, 0, 1.55, -1.22, g); box(1.6, .7, .03, glassH, .4, .5, .82, g);
  box(3.2, .05, .5, std(0xDCE9F0, { transparent: true, opacity: .45 }), 0, 1.25, .55, g);
  box(3.4, .05, 1.0, blackM, 0, 1.02, -1.75, g); for (const x of [-1.6, 1.6]) box(.05, 1.0, .05, blackM, x, .5, -2.2, g);
  vol(-1.2, 1.2, -3.4, -2.4, 0, .05, poolM, g); vol(-1.4, 1.4, -3.6, -2.25, 0, .03, deckM, g);
}
function casaC(g) {   // volúmenes carbón y piedra, planta alta forrada de madera, barda de piedra con portón y marquesina
  vol(-1.5, 1.5, -1.3, .9, 0, 1.05, [stoneM(2.2), stoneM(2.2), charM, under, charM, charM], g);
  vol(-1.2, 1.5, -1.1, 1.0, 1.05, 1.0, [woodM, woodM, charM, under, woodM, woodM], g);
  box(1.6, .55, .03, glassH, .2, 1.55, 1.02, g); box(1.2, .6, .03, glassH, -.4, .5, .92, g);
  vol(-1.6, -.4, 1.7, 1.9, 0, .8, stoneM(1.2), g); vol(.6, 1.6, 1.7, 1.9, 0, .8, stoneM(1), g); box(1.0, .75, .04, woodM, .1, .38, 1.8, g);
  box(2.2, .05, .7, blackM, .1, .95, 1.75, g);
}
const MODELOS = [casaA, casaB, casaC];
// calle más cercana a cada lote → orientación del frente de la casa
const calles = [{ x: 0, z0: -25, z1: 5.2 }, { z: -9.5, x0: -8.6, x1: 8.6 }, { z: -20, x0: -6.6, x1: 6.6 }];
function frente(l) {
  let best = null;
  for (const s of calles) {
    const px = s.x !== undefined ? s.x : Math.max(s.x0, Math.min(s.x1, l.x)), pz = s.z !== undefined ? s.z : Math.max(s.z0, Math.min(s.z1, l.z));
    const d = Math.hypot(px - l.x, pz - l.z); if (!best || d < best.d) best = { d, ang: Math.atan2(px - l.x, pz - l.z) };
  }
  return best.ang;
}
// lotes con casa (algunos quedan vacíos, al azar pero siempre igual), de la entrada hacia el fondo
const conCasa = lotes.filter(() => rng() < .7).sort((a, b) => b.z - a.z);
const NL = conCasa.length, FH = 8 / NL;
const baseY = L => 0;
const lv = conCasa.map((l, i) => {
  const g = new THREE.Group(); g.position.set(l.x, 0, l.z); g.rotation.y = frente(l); scene.add(g);
  const inner = new THREE.Group(); inner.scale.setScalar(.95 + rng() * .1); g.add(inner); MODELOS[i % 3](inner);
  for (let k = 0; k < 3; k++) bush(inner, -1.6 + rng() * 3.2, .2, 1.6 + rng() * .5, .2 + rng() * .1);
  return g;
});
ESC.revelar = (g, i, k) => { const e = 1 - Math.pow(1 - k, 3); g.position.y = -(1 - e) * 2.4; g.children[0].rotation.y = (1 - e) * .25; };
ESC.etiqueta = b => b < .5 ? 'Terrenos' : b >= NL - .02 ? '<b>Privada completa</b>' : 'Casa <b>' + Math.ceil(b) + '</b> de ' + NL;

// ---------- Marca a nivel de calle ----------
const hojas = (g, w, h) => { g.strokeStyle = 'rgba(184,162,86,.12)'; g.lineWidth = 3; for (let x = 40; x < w; x += 46) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 28, h * .55); g.lineTo(x + 56, h); g.stroke(); } };
marcaCalle({ fondo: PA.verde, logo: paLogo, logoValla: .2, franjas: [PA.dorado, PA.crema, PA.dorado], patron: hojas, valla: [[-9.6, -4.4], [4.4, 9.6]], z: 5.42, totem: [-4.4, 7.4, .2] });
