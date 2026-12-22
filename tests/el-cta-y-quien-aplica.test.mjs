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
  assert.ok(css.includes('@media (max-width: 1100px) { .shared-nav { padding: 0 20px; } }'));
  assert.ok(css.includes('white-space: nowrap;'), 'el botón no parte en dos renglones');
});

const APLICA_UPME = ['Carros eléctricos e híbridos nuevos, no los híbridos ligeros', 'Factura ya emitida, antes de que rija la Ley de Rescate', 'Persona natural o empresa; con leasing, el locatario'];
const APLICA_IVA = ['Pagaste el IVA en la factura, antes de que rija la Ley de Rescate', 'Tu factura tiene menos de 4 años y 11 meses', 'Persona natural o empresa, con una cuenta bancaria a su nombre'];

test('las tarjetas: «Para quién» con lo que SÍ aplica, antes de «Incluye»', () => {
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
  const paginas = htmls(fileURLToPath(DIST));
  assert.ok(paginas.length > 40, `solo ${paginas.length} páginas`);
  const conElViejo = paginas.filter((p) => readFileSync(p, 'utf8').includes('Ir al portal'));
  assert.deepEqual(conElViejo, []);
});
