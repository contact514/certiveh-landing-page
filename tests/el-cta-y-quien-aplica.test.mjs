/**
 * **El CTA de la barra y del pie dice «Empezar mi trámite», y las tarjetas de Servicios dicen para quién es cada servicio**
 * (Julian, 22-dic-2026). La pausa del 14-dic lo había dejado en «Ir al portal». Con el texto más largo, la barra pasa al menú del
 * celular por debajo de 1220 px (medido: entre 1101 y 1220 el botón partía en dos renglones). Si hay dist/, se mira el HTML.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const NAV = leer('../src/app/components/Navbar.tsx');
const PIE = leer('../src/app/components/SiteFooter.tsx');
const HOME = leer('../src/app/components/CertiVehLandingComplete.tsx');

test('la barra (escritorio y celular) y el pie dicen «Empezar mi trámite», no «Ir al portal»', () => {
  assert.equal(NAV.split('Empezar mi trámite <Icon name="arrowRight" size={15} color="white" />').length - 1, 2);
  assert.ok(PIE.includes('cta = { href: portalUrl, label: "Empezar mi trámite" },'));
  assert.ok(!NAV.includes('Ir al portal') && !PIE.includes('Ir al portal'));
});

test('la barra pasa al menú del celular por debajo de 1220 px; los márgenes siguen cambiando en 1100 (los copia la franja)', () => {
  const css = NAV.replace(/\s+/g, ' ');
  assert.ok(css.includes('@media (max-width: 1220px) { .shared-nav-links { display: none; } .shared-mobile-btn { display: flex; } .shared-mobile-overlay { display: block; } }'));
  assert.ok(css.includes('white-space: nowrap;'), 'el botón no parte en dos renglones');
  // El menú abierto con los mismos márgenes que la barra (32 px de 1101 a 1400, 20 px hasta 1100).
  assert.ok(css.includes('.shared-nav-links { gap: 20px; } .shared-mobile-menu { padding-inline: 32px; } }'));
  assert.ok(css.includes('.shared-nav { padding: 0 20px; } .shared-mobile-menu { padding-inline: 20px; } }'));
});

const APLICA_UPME = ['Carros eléctricos e híbridos comprados nuevos, no los híbridos ligeros', 'Factura anterior a la Ley de Rescate, con un día de margen', 'Persona o empresa; con leasing, el locatario'];
const APLICA_IVA = ['Carro eléctrico o híbrido (no ligero), con el IVA pagado en la factura', 'Factura anterior a la Ley de Rescate (con un día de margen) y con menos de 4 años y 11 meses', 'Persona o empresa, con una cuenta bancaria propia'];

test('las tarjetas: «Para quién» con lo que SÍ aplica, antes de «Incluye», y sus partes alineadas en fila con dos columnas', () => {
  assert.ok(HOME.replace(/\s+/g, ' ').includes('@supports (grid-template-rows: subgrid) { @media (min-width: 901px) { .svc-col { display: grid; grid-row: span 9; grid-template-rows: subgrid; row-gap: 0; align-content: start; }'));
  assert.ok(HOME.includes(`aplica: ${JSON.stringify(APLICA_UPME).replace(/","/g, '", "')},`));
  assert.ok(HOME.includes(`aplica: ${JSON.stringify(APLICA_IVA).replace(/","/g, '", "')},`));
  const tarjeta = HOME.slice(HOME.indexOf('<p className="d">{s.desc}</p>'), HOME.indexOf('<a className={`cv-btn ${i === 1'));
  assert.ok(tarjeta.indexOf('Para quién') < tarjeta.indexOf('s.aplica.map') && tarjeta.indexOf('s.aplica.map') < tarjeta.indexOf('Incluye') && tarjeta.indexOf('Incluye') < tarjeta.indexOf('s.features.map'));
  for (const t of [...APLICA_UPME, ...APLICA_IVA]) assert.doesNotMatch(t, /—|garantiz|pierdes|\b(BEV|PHEV|HEV|MHEV|EV)\b|cotizaci|antes del 1 de enero/, t);
});

const DIST = new URL('../dist/', import.meta.url);
const hayDist = existsSync(new URL('index.html', DIST));
function htmls(dir) {
  return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? htmls(p) : n.endsWith('.html') ? [p] : []; });
}
test('si hay dist/: la home pinta las dos listas y ninguna página dice «Ir al portal»', { skip: !hayDist }, () => {
  const h = readFileSync(new URL('index.html', DIST), 'utf8');
  for (const t of [...APLICA_UPME, ...APLICA_IVA]) assert.ok(h.includes(t), t);
  assert.equal(h.split('>Para quién</p>').length - 1, 2);
  // `grid-row: span 9` del subgrid: cada tarjeta tiene exactamente 9 hijos directos (si cambia, la alineación se rompe en silencio).
  const tarjetas = [...h.matchAll(/<article class="svc-col[^"]*">([\s\S]*?)<\/article>/g)].map((m) => m[1]);
  assert.equal(tarjetas.length, 2);
  for (const t of tarjetas) {
    let prof = 0, hijos = 0;
    for (const m of t.matchAll(/<(\/?)([a-z0-9]+)[^>]*?(\/?)>/g)) {
      if (['br', 'img', 'path', 'line', 'polyline', 'circle'].includes(m[2]) || m[3]) { if (prof === 0) hijos++; continue; }
      if (m[1]) prof--; else { if (prof === 0) hijos++; prof++; }
    }
    assert.equal(hijos, 9, 'hijos directos de la tarjeta');
  }
  const paginas = htmls(fileURLToPath(DIST));
  assert.ok(paginas.length > 40, `solo ${paginas.length} páginas`);
  const conElViejo = paginas.filter((p) => readFileSync(p, 'utf8').includes('Ir al portal'));
  assert.deepEqual(conElViejo, []);
});
