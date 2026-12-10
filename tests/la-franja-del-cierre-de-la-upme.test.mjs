/**
 * **La franja del cierre de la UPME se ve del 1 de diciembre al corte del lunes 14 a las 11:59 p. m.** (hora de Colombia;
 * `2026-12-01T05:00:00.000Z` incluido, `2026-12-15T05:00:00.000Z` excluido; decisión de Julian del 9-dic-2026) y se apaga sola.
 *
 * Corre los MISMOS bytes que van al navegador: `src/scripts/la-franja-del-cierre-de-la-upme.js` (que el componente
 * incrusta tal cual) y, si hay `dist/` (tras el build), el <script> que de verdad quedó en el HTML de la home, con los
 * instantes que le puso el build. Un DOM y un reloj fingidos, lo mínimo que el script toca.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import {
  DESDE_LA_FRANJA_DEL_CIERRE, HASTA_LA_FRANJA_DEL_CIERRE, DESDE_LA_FRANJA_DEL_CIERRE_MS, HASTA_LA_FRANJA_DEL_CIERRE_MS,
  ENLACE_DE_LA_FRANJA_DEL_CIERRE, CORTE_DEL_CIERRE, ENLACE_DEL_ARTICULO_66,
} from '../src/lib/el-cierre-de-la-upme.ts';
import { DESDE_EL_CODIGO_CIERRE20_MS, HASTA_EL_CODIGO_CIERRE20_MS } from '../src/lib/el-codigo-cierre20.ts';

const FUENTE = readFileSync(new URL('../src/scripts/la-franja-del-cierre-de-la-upme.js', import.meta.url), 'utf8');
const D = DESDE_LA_FRANJA_DEL_CIERRE_MS;
const H = HASTA_LA_FRANJA_DEL_CIERRE_MS;
const COMPONENTE = readFileSync(new URL('../src/app/components/FranjaDelCierreDeLaUpme.astro', import.meta.url), 'utf8');

function pagina({ ahora, host = 'certiveh.co', path = '/', search = '', alto = 44, scrollY = 0 } = {}) {
  let reloj = ahora;
  const temporizadores = [];
  const oyentes = {};
  const variables = {};
  const enlace = { href: ENLACE_DE_LA_FRANJA_DEL_CIERRE };
  const cuenta = { textContent: '' };
  const franja = { hidden: true, offsetHeight: alto, querySelector: (sel) => (sel === '.cv-cu-cuenta' ? cuenta : sel === 'a[href]' ? enlace : null) };
  const w = {
    Date: { now: () => reloj },
    URLSearchParams,
    location: { hostname: host, pathname: path, search },
    scrollY,
    setTimeout: (fn, ms) => { temporizadores.push({ fn, en: reloj + ms }); return temporizadores.length; },
    clearTimeout: (id) => { if (id) temporizadores[id - 1] = null; },
    requestAnimationFrame: (fn) => fn(),
    addEventListener: (tipo, fn) => { (oyentes[tipo] ||= []).push(fn); },
    document: {
      visibilityState: 'visible',
      getElementById: (id) => (id === 'cv-cu' ? franja : null),
      documentElement: { style: { setProperty: (k, v) => { variables[k] = v; } } },
      addEventListener: (tipo, fn) => { (oyentes[tipo] ||= []).push(fn); },
    },
  };
  return {
    w, franja, enlace, cuenta, variables, oyentes,
    avanzarA(t) {
      for (;;) {
        let i = -1;
        temporizadores.forEach((x, j) => { if (x && x.en <= t && (i < 0 || x.en < temporizadores[i].en)) i = j; });
        if (i < 0) break;
        const { fn, en } = temporizadores[i];
        temporizadores[i] = null;
        reloj = Math.max(reloj, en);
        fn();
      }
      reloj = t;
    },
    cambiarLaHora(t) { reloj = t; },
  };
}
const correr = (codigo, p) => vm.runInNewContext(codigo, { window: p.w });
const conLaFuente = (p) => correr(`${FUENTE}\nlaFranjaDelCierreDeLaUpme(window, ${D}, ${H});`, p);
const bogota = (iso) => Date.parse(`${iso}-05:00`);

test('los instantes: del 1-dic 00:00 al corte del 15-dic a las 00:00 de Colombia (el lunes 14 a las 11:59 p. m.), y el corte que se le dice al cliente', () => {
  assert.equal(DESDE_LA_FRANJA_DEL_CIERRE, '2026-12-01T05:00:00.000Z');
  assert.equal(HASTA_LA_FRANJA_DEL_CIERRE, '2026-12-15T05:00:00.000Z');
  assert.equal(CORTE_DEL_CIERRE, 'lunes 14 de diciembre a las 11:59 p. m.');
  assert.equal(new Date(H).toISOString(), new Date(bogota('2026-12-15T00:00:00')).toISOString()); // las 00:00 del 15 en Colombia
});

for (const [que, ahora, ve] of [
  ['el 30-nov a las 23:59:59.999 de Colombia', D - 1, false],
  ['el 1-dic a las 00:00 de Colombia', D, true],
  ['el jueves 3-dic al mediodía', bogota('2026-12-03T12:00:00'), true],
  ['el lunes 14-dic a las 11:59:59.999 p. m.', H - 1, true],
  ['el martes 15-dic a las 00:00', H, false],
  ['el miércoles 9-dic (ya no es fecha de nada)', bogota('2026-12-09T23:59:00'), true],
  ['el 16-dic', bogota('2026-12-16T10:00:00'), false],
]) {
  test(`${que}: ${ve ? 'se ve' : 'no se ve'}`, () => {
    const p = pagina({ ahora });
    conLaFuente(p);
    assert.equal(p.franja.hidden, !ve);
    assert.equal(p.variables['--cv-aviso-y'], ve ? '44px' : '0px');
    assert.equal(p.cuenta.textContent, ve ? p.cuenta.textContent : '');
  });
}

test('la cuenta, por el día de Colombia', () => {
  for (const [iso, texto] of [
    ['2026-12-01T00:00:00', 'Quedan 13 días'],
    ['2026-12-03T23:59:00', 'Quedan 11 días'],
    ['2026-12-11T09:00:00', 'Quedan 3 días'],
    ['2026-12-13T00:00:00', 'Mañana es el último día'],
    ['2026-12-14T00:00:00', 'Hoy es el último día'],
    ['2026-12-14T23:59:00', 'Hoy es el último día'],
  ]) {
    const p = pagina({ ahora: bogota(iso) });
    conLaFuente(p);
    assert.equal(p.cuenta.textContent, texto, iso);
  }
});

test('con la página abierta: cambia la cuenta a medianoche y se apaga sola a las 00:00 del 15', () => {
  const p = pagina({ ahora: bogota('2026-12-12T20:00:00') });
  conLaFuente(p);
  assert.equal(p.cuenta.textContent, 'Quedan 2 días');
  p.avanzarA(bogota('2026-12-13T00:00:01'));
  assert.equal(p.cuenta.textContent, 'Mañana es el último día');
  p.avanzarA(bogota('2026-12-14T08:00:00'));
  assert.equal(p.cuenta.textContent, 'Hoy es el último día');
  assert.equal(p.franja.hidden, false);
  p.avanzarA(H + 1);
  assert.equal(p.franja.hidden, true);
  assert.equal(p.cuenta.textContent, '');
  assert.equal(p.variables['--cv-aviso-y'], '0px');
});

test('al volver a la pestaña dormida después del final, se apaga', () => {
  const p = pagina({ ahora: bogota('2026-12-14T23:00:00') });
  conLaFuente(p);
  assert.equal(p.franja.hidden, false);
  p.cambiarLaHora(H + 3600000);
  p.oyentes.visibilitychange.forEach((f) => f());
  assert.equal(p.franja.hidden, true);
});

test('no se enciende en el portal de un aliado ni en la documentación de la API', () => {
  for (const o of [{ host: 'exotics.certiveh.co' }, { path: '/api-docs' }, { path: '/api-docs/' }]) {
    const p = pagina({ ahora: bogota('2026-12-03T12:00:00'), ...o });
    conLaFuente(p);
    assert.equal(p.franja.hidden, true, JSON.stringify(o));
  }
  const p = pagina({ ahora: bogota('2026-12-03T12:00:00'), path: '/api-docs-de-otra-cosa' });
  conLaFuente(p);
  assert.equal(p.franja.hidden, false);
});

test('conserva las UTM de la visita; sin ellas, las suyas', () => {
  const p = pagina({ ahora: bogota('2026-12-03T12:00:00'), search: '?utm_source=google&utm_campaign=marca&gclid=x' });
  conLaFuente(p);
  assert.equal(p.enlace.href, 'https://portal.certiveh.co/?utm_source=google&utm_campaign=marca');
  const q = pagina({ ahora: bogota('2026-12-03T12:00:00') });
  conLaFuente(q);
  assert.equal(q.enlace.href, ENLACE_DE_LA_FRANJA_DEL_CIERRE);
});

test('al bajar, publica lo que asoma (nunca menos de 0)', () => {
  const p = pagina({ ahora: bogota('2026-12-03T12:00:00'), alto: 60 });
  conLaFuente(p);
  assert.equal(p.variables['--cv-aviso-y'], '60px');
  p.w.scrollY = 25; p.oyentes.scroll.forEach((f) => f());
  assert.equal(p.variables['--cv-aviso-y'], '35px');
  p.w.scrollY = 400; p.oyentes.scroll.forEach((f) => f());
  assert.equal(p.variables['--cv-aviso-y'], '0px');
});

test('el texto dice la verdad: radicar antes del cierre, nunca el certificado este año, sin descuento', () => {
  // Lo que se pinta: entre el fin del frontmatter y el <style> (el docblock no cuenta).
  const marcado = COMPONENTE.slice(COMPONENTE.indexOf("---", 3) + 3, COMPONENTE.indexOf("<style>"));
  const html = marcado.replace(/\{CORTE_EN_LA_FRANJA\}/g, CORTE_DEL_CIERRE);
  assert.match(COMPONENTE, /const CORTE_EN_LA_FRANJA = CORTE_DEL_CIERRE\.replace\('11:59 p\. m\.', '11:59\\u00a0p\.\\u00a0m\.'\);/);
  for (const debe of ['La UPME recibe solicitudes hasta el 15 de diciembre.', 'Paga y completa tu trámite antes del lunes 14 de diciembre a las 11:59 p. m. para que entre en la radicación de este año',
    // 9-dic-2026: la urgencia legal, con «podría» y sin prometer protección, el enlace al artículo 66 y que la Devolución de IVA sigue.
    'El Congreso discute una ley que podría quitar los beneficios tributarios de los carros eléctricos e híbridos: con tu certificado UPME emitido antes, tu caso queda mejor parado.',
    'href={ENLACE_DEL_ARTICULO_66}', 'Qué dice el proyecto', 'La Devolución de IVA (5% del valor del vehículo) no depende de este cierre.']) assert.ok(html.includes(debe), debe);
  assert.doesNotMatch(html, /9 de diciembre|miércoles 9|12:00 m\.|1 de febrero/);
  assert.doesNotMatch(html, /certificado este año|te lo entregamos|garantiz|protegid|pierdes|descuento|BLACK20|—/i);
  assert.equal(ENLACE_DEL_ARTICULO_66, '/blog/articulo-66-ley-de-rescate-carros-electricos-hibridos');
  assert.ok(existsSync(new URL('../src/pages/blog/articulo-66-ley-de-rescate-carros-electricos-hibridos.astro', import.meta.url)), 'el artículo del 66 existe');
  assert.match(COMPONENTE, /<aside id="cv-cu"[^>]* hidden>/);
});

test('el HTML construido (si hay dist/): la franja oculta en la home, con los instantes de la librería', { skip: !existsSync(new URL('../dist/index.html', import.meta.url)) }, () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.match(html, /<aside id="cv-cu"[^>]*hidden/);
  // El <script> que va detrás de la franja: desde su apertura hasta la llamada (el código lleva «<», así que no vale [^<]*).
  const fin = html.indexOf("</aside>", html.indexOf("id=\"cv-cu\""));
  const ini = html.indexOf("<script>", fin) + "<script>".length;
  const m = html.slice(ini, html.indexOf("</script>", ini)).match(/^([\s\S]*laFranjaDelCierreDeLaUpme\(window, (\d+), (\d+)(?:, (\d+), (\d+))?\);)$/);
  assert.ok(m, 'no está el script de la franja en la home');
  assert.equal(Number(m[2]), D);
  assert.equal(Number(m[3]), H);
  // Los dos últimos instantes son los de CIERRE20 (desde el 2-dic la del cierre se APARTA durante su ventana; 9-dic-2026: desde el jueves 10).
  assert.equal(Number(m[4]), DESDE_EL_CODIGO_CIERRE20_MS);
  assert.equal(Number(m[5]), HASTA_EL_CODIGO_CIERRE20_MS);
  const C20 = DESDE_EL_CODIGO_CIERRE20_MS;
  for (const [ahora, ve] of [[D - 1, false], [D, true], [C20 - 1, true], [C20, false], [H - 1, false], [H, false]]) {
    const p = pagina({ ahora });
    correr(m[1], p);
    assert.equal(p.franja.hidden, !ve, String(ahora));
  }
});
