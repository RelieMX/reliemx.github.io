// ---------- Entorno urbano común (avenida, calle lateral, banquetas, autos, ciudad de contexto) ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), std(0xE2DCD2)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
// avenida principal (eje x) y calle lateral (eje z)
box(500, .03, 8, asphalt, 0, .015, 13.5); box(7, .031, 500, asphalt, -17, .016, 0);
for (let i = -40; i <= 40; i++) { if (Math.abs(i * 3 + 17) < 5) continue; box(1.5, .035, .14, white, i * 3, .03, 11.6); box(1.5, .035, .14, white, i * 3, .03, 15.4); }
box(500, .035, .1, std(0xEBBC4E), 0, .03, 13.42); box(500, .035, .1, std(0xEBBC4E), 0, .03, 13.6);
for (let i = 0; i < 9; i++) { box(.55, .036, 2.6, white, -20.2 + i * .8, .032, 7.9 + 0); box(.55, .036, 2.6, white, -20.2 + i * .8, .032, 19.1); }   // cebras
for (let i = 0; i < 8; i++) box(6.4, .036, .5, white, -17, .032, 9.9 + i * .95 - 0);
// banquetas con guarnición
const sidewalk = (x, z, w, d) => { box(w, .16, d, walk, x, .08, z); };
sidewalk(4, 8.6, 40, 2.2); sidewalk(4, 18.6, 40, 2.2); sidewalk(-30, 8.6, 19, 2.2); sidewalk(-30, 18.6, 19, 2.2);
sidewalk(-12.6, -6, 2.2, 27); sidewalk(-21.4, -6, 2.2, 27);
box(40, .18, .12, curb, 4, .09, 9.7); box(40, .18, .12, curb, 4, .09, 17.5);
// camellón con jardinera
box(60, .2, .9, curb, 10, .1, 22.6); box(59.6, .22, .7, grassM, 10, .12, 22.6);
// plaza adoquinada del desarrollo
const pave = tex(textCanvas(512, 512, (g, w, h) => { g.fillStyle = '#B49A8B'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 64) { const o = (y / 32) % 2 ? 32 : 0; g.fillStyle = `hsl(18,${16 + Math.random() * 8}%,${58 + Math.random() * 8}%)`; g.fillRect(x + o + 1, y + 1, 62, 30); } }));
pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(6, 5);
box(24, .14, 16, std(0xffffff, { map: pave, roughness: .9 }), 2.5, .07, -.6);
// postes de luz
for (let x = -10; x <= 22; x += 8) { lamp(x, 9.5, 1); if (Math.abs(x + 4 - 2.4) > 3) lamp(x + 4, 17.7, -1); }
// árboles
for (let x = -9; x <= 21; x += 5) tree2(x + 2, 8.3, 1.15);
for (let x = -26; x <= 30; x += 4.5) if (Math.abs(x - 2) > 4) tree2(x, 22.6, .9);
for (let x = -26; x <= 30; x += 6) if (Math.abs(x + 1 - 2.4) > 3.5) tree2(x + 1, 18.9, 1.1);
for (let z = -18; z <= 4; z += 5) { tree2(-12.6, z, 1.1); tree2(-21.6, z + 2, 1); }
// autos (algunos estacionados, otros circulando)
[[-6, 10.4], [-2.6, 10.4], [9.5, 10.4], [16.5, 10.4]].forEach(([x, z], i) => { const c = car(carCols[i]); c.position.set(x, 0, z); });
movers.push(...[[12.5, 1, 0], [12.5, 1, 22], [14.6, -1, 8], [14.6, -1, 31], [12.5, 1, 45]].map(([z, dir, off], i) => ({ c: car(carCols[(i + 2) % 6]), z, dir, off })));
movers.forEach(m => { m.c.rotation.y = m.dir > 0 ? 0 : Math.PI; });
// ciudad de contexto: casas bajas cercanas y torres lejanas, con la paleta cálida
const winT = mk((g, w, h) => { g.fillStyle = '#E7E1D8'; g.fillRect(0, 0, w, h); for (let y = 18; y < h; y += 64) for (let x = 14; x < w; x += 64) { g.fillStyle = Math.random() < .25 ? '#C9D7E6' : '#7E93AC'; g.fillRect(x, y, 34, 34); } });
const facCols = [0xF1ECE4, 0xE3DACD, 0xD7D2CB, 0xEDE3D4, 0xCFC7BC];
function block(x, z, w, d, h) { const t = winT.clone(); t.repeat.set(Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(h / 1.6))); t.needsUpdate = true; const col = facCols[Math.floor(rng() * facCols.length)]; const m = std(col, { map: t }); const b = box(w, h, d, [m, m, std(col), std(col), m, m], x, h / 2, z); box(w + .2, .25, d + .2, std(0xC9C2B8), x, h + .12, z); return b; }
for (let i = 0; i < 70; i++) {
  const a = rng() * Math.PI * 2, r = 30 + rng() * 55, x = Math.sin(a) * r, z = Math.cos(a) * r - 4;
  if (Math.abs(z - 13.5) < 7 || Math.abs(x + 17) < 6) continue;
  const far = r > 55, w = 4 + rng() * 5, h = far ? 5 + rng() * 8 : 2.5 + rng() * 4;
  block(x, z, w, 4 + rng() * 5, h); if (!far && rng() < .5) tree2(x + w * .7, z + 1, 1.1);
}
