// Utilidades compartidas por todas las experiencias. Los datos de cada proyecto viven en <proyecto>/datos.json.
// Carga datos.json y devuelve { ...datos, metricas: [{ id, label, valor, fmt, frase: [texto] }] } con {v} y {proyecto} ya resueltos.
export async function cargarDatos(url = 'datos.json') {
  const d = await fetch(url, { cache: 'no-cache' }).then(r => r.json());
  const fill = (t, m) => (t || '').replaceAll('{v}', m ? fmt(m) : '').replaceAll('{proyecto}', d.proyecto).replaceAll('{siguiente}', String(Number(d.anio || 2026) + 1));
  const metricas = (d.metricas || []).filter(m => m && m.valor !== '' && m.valor != null).map(m => {
    const x = { id: m.id, label: m.etiqueta, valor: Number(m.valor), fmt: m.formato || 'n', nota: m.nota ? fill(m.nota) : '', pieza: m.pieza || null };
    x.frase = [fill(m.frase, x)]; x.detalle = m.detalle ? fill(m.detalle, x) : ''; return x;
  });
  const tarjetas = Object.fromEntries(Object.entries(d.tarjetas || {}).map(([k, t]) => [k, { ...t, titulo: fill(t.titulo), texto: fill(t.texto) }]));
  return { ...d, nombre: d.proyecto, metricas, tarjetas };
}

// cifra grande de la escena: los números de seis cifras se abrevian (518,651 → 518K); la tarjeta lleva la cifra exacta
export function fmtCorto(m) {
  if (m.fmt === 'n' && m.valor >= 100000) return Math.floor(m.valor / 1000) + 'K';
  return fmt(m);
}
// cierra la frase con punto solo si no termina ya en signo (¡…!, ¿…?)
export const punto = t => /[.!?…]$/.test(t) ? t : t + '.';

export function fmt(m) {
  if (m.fmt === 'x') return m.valor.toFixed(1) + 'x';
  if (m.fmt === 'M') return m.valor.toFixed(1) + 'M';
  if (m.fmt === '$M') return '$' + m.valor.toFixed(1) + 'M';
  if (m.fmt === '$') return '$' + m.valor.toLocaleString('es-MX');
  if (m.fmt === '%') return m.valor.toLocaleString('es-MX', { maximumFractionDigits: 1 }) + '%';
  return m.valor.toLocaleString('es-MX');
}

export const C = { ink: 0x1B1F3B, ink2: 0x262B52, coral: 0xFF5A3C, sand: 0xEFE7DD, sky: 0x9EC5E8, white: 0xffffff };

// Crea una textura de texto en canvas (para letreros, ventanas, banderolas…)
export function textCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; draw(g, w, h); return c;
}

// Ajusta renderer + cámara al tamaño del contenedor
export function fit(renderer, camera, el) {
  const ro = new ResizeObserver(() => {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  });
  ro.observe(el); return ro;
}

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
