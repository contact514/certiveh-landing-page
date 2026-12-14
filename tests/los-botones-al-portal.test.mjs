/**
 * Los botones al portal de las páginas estáticas (14-dic-2026): «Ir al portal» en el HTML; antes del corte, `data-abierta`; desde el
 * corte, `data-en-pausa`; cambia solo en el corte con la página abierta. Y la cotización de la home con la Devolución de IVA suelta.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { DESDE_LA_PAUSA_DE_LA_UPME_MS as CORTE } from '../src/lib/la-pausa-de-la-upme.ts';
import { cotizacionDeLaHome } from '../src/lib/precios-de-la-landing.ts';
import { costoIvaBundled, costoIvaStandalone, tarifaVigente } from '../src/lib/tipos-de-activo.ts';

const JS = readFileSync(new URL('../src/scripts/los-botones-al-portal.js', import.meta.url), 'utf8');

function pagina(ahora) {
  let reloj = ahora;
  const tim = [];
  const boton = (abierta, pausa) => { const texto = { textContent: 'Ir al portal' };
    return { texto, getAttribute: (k) => (k === 'data-abierta' ? abierta : k === 'data-en-pausa' ? pausa : null), querySelector: () => texto }; };
  const botones = [boton('Empezar mi trámite ahora', 'Pedir mi Devolución de IVA'), boton('Empezar mi trámite', 'Pedir mi Devolución de IVA')];
  const w = { Date: { now: () => reloj }, setTimeout: (fn, ms) => { tim.push({ fn, en: reloj + ms }); return tim.length; }, clearTimeout: (i) => { if (i) tim[i - 1] = null; },
    addEventListener: () => {}, document: { visibilityState: 'visible', addEventListener: () => {}, querySelectorAll: () => botones } };
  vm.runInNewContext(`${JS}\nlosBotonesAlPortal(window, ${CORTE}, Infinity);`, { window: w });
  return { botones, avanzarA(t) { for (;;) { const i = tim.findIndex((x) => x && x.en <= t); if (i < 0) break; const { fn, en } = tim[i]; tim[i] = null; reloj = en; fn(); } reloj = t; } };
}

test('antes del corte, el texto de siempre; desde el corte, «Pedir mi Devolución de IVA»', () => {
  assert.deepEqual(pagina(CORTE - 1).botones.map((b) => b.texto.textContent), ['Empezar mi trámite ahora', 'Empezar mi trámite']);
  assert.deepEqual(pagina(CORTE).botones.map((b) => b.texto.textContent), ['Pedir mi Devolución de IVA', 'Pedir mi Devolución de IVA']);
});

test('con la página abierta, cambia solo en el corte (al milisegundo)', () => {
  const p = pagina(CORTE - 3 * 3_600_000);
  p.avanzarA(CORTE - 1);
  assert.equal(p.botones[0].texto.textContent, 'Empezar mi trámite ahora');
  p.avanzarA(CORTE + 1);
  assert.equal(p.botones[0].texto.textContent, 'Pedir mi Devolución de IVA');
});

test('la cotización de la home con la Devolución de IVA suelta (desde el corte) usa su precio, no el del paquete', () => {
  const t = tarifaVigente(new Date(CORTE));
  const v = 150_000_000;
  assert.equal(cotizacionDeLaHome(v, true, t, CORTE, true).honorariosIvaRefund, costoIvaStandalone(v, t));
  assert.equal(cotizacionDeLaHome(v, true, t, CORTE).honorariosIvaRefund, costoIvaBundled(v, t));
});

test('si hay dist/: las fichas, el directorio y nosotros salen con «Ir al portal» y sin «Empezar mi trámite»', { skip: !existsSync(new URL('../dist/nosotros/index.html', import.meta.url)) }, () => {
  for (const p of ['../dist/vehiculos/index.html', '../dist/nosotros/index.html']) {
    const h = readFileSync(new URL(p, import.meta.url), 'utf8').replace(/data-abierta="[^"]*"/g, '');
    assert.ok(h.includes('<span data-al-portal-texto>Ir al portal</span>'), p);
    assert.doesNotMatch(h, />\s*Empezar mi trámite/, p);
  }
});
