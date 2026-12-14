/**
 * **La franja del código CIERRE20 se ve solo dentro de su ventana** (jueves 10-dic-2026 a las 00:00 al lunes 14-dic
 * a las 11:59:59 p. m., hora de Colombia; `2026-12-10T05:00:00.000Z` incluido, `2026-12-15T05:00:00.000Z` excluido).
 *
 * Corre los MISMOS bytes que van al navegador: `src/scripts/la-franja-del-codigo-cierre20.js` (que el componente incrusta
 * tal cual) y, si hay `dist/` (tras el build), el <script> que de verdad quedó en el HTML de la home, con los instantes que
 * le puso el build. Un DOM y un reloj fingidos, lo mínimo que el script toca. Es la prueba de la franja de la Black Week
 * (25 al 30-nov-2026) con la ventana, el id y los textos de CIERRE20.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import vm from 'node:vm';
import {
  DESDE_EL_CODIGO_CIERRE20, HASTA_EL_CODIGO_CIERRE20, DESDE_EL_CODIGO_CIERRE20_MS, HASTA_EL_CODIGO_CIERRE20_MS,
  ENLACE_DE_LA_FRANJA_DE_CIERRE20,
} from '../src/lib/el-codigo-cierre20.ts';

const FUENTE = readFileSync(new URL('../src/scripts/la-franja-del-codigo-cierre20.js', import.meta.url), 'utf8');
const D = DESDE_EL_CODIGO_CIERRE20_MS;
const H = HASTA_EL_CODIGO_CIERRE20_MS;

/** Una página fingida a la hora `ahora` (ms). Devuelve la franja, la variable publicada y cómo mover el reloj. */
function pagina({ ahora, host = 'certiveh.co', path = '/', search = '', alto = 44, scrollY = 0 } = {}) {
  let reloj = ahora;
  const temporizadores = [];
  const oyentes = {};
  const variables = {};
  const enlace = { href: ENLACE_DE_LA_FRANJA_DE_CIERRE20 };
  const cuenta = { textContent: '' };
  const franja = { hidden: true, offsetHeight: alto, querySelector: (sel) => (sel === '.cv-c20-cuenta' ? cuenta : sel === 'a[href]' ? enlace : null) };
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
      getElementById: (id) => (id === 'cv-c20' ? franja : null),
      documentElement: { style: { setProperty: (k, v) => { variables[k] = v; } } },
      addEventListener: (tipo, fn) => { (oyentes[tipo] ||= []).push(fn); },
    },
  };
  return {
    w, franja, enlace, cuenta, variables, oyentes,
    /** Cuántos temporizadores quedan por disparar. */
    pendientes: () => temporizadores.filter(Boolean).length,
    /**
     * Avanza el reloj a `t` y dispara, por orden de vencimiento, los temporizadores vencidos, cada uno EN SU INSTANTE
     * exacto (el navegador puntual: el caso que deja una cuenta un minuto atrás si se programa al milímetro).
     */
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
    /** Dispara solo los temporizadores vencidos cuya función se llama `nombre` (los demás se quedan como están). */
    dispararSolo(nombre, t) {
      reloj = t;
      temporizadores.forEach((x, j) => { if (x && x.en <= t && x.fn.name === nombre) { temporizadores[j] = null; x.fn(); } });
    },
    /** Sin dejar correr los temporizadores (pestaña dormida): solo cambia la hora. */
    cambiarLaHora(t) { reloj = t; },
  };
}

function correr(codigo, p) {
  vm.runInNewContext(codigo, { window: p.w });
}
const conLaFuente = (p) => correr(`${FUENTE}\nlaFranjaDelCodigoCierre20(window, ${D}, ${H});`, p);

const MIN = 60000;
const HORA = 60 * MIN;
const DIA = 24 * HORA;
/** Un instante en hora de Colombia (UTC-5, sin horario de verano). */
const col = (iso) => Date.parse(`${iso}-05:00`);

test('la ventana es EXACTAMENTE la de Julian (9-dic-2026): jueves 10-dic 00:00 al lunes 14-dic 11:59:59 p. m., hora de Colombia', () => {
  assert.equal(DESDE_EL_CODIGO_CIERRE20, '2026-12-10T05:00:00.000Z');
  assert.equal(HASTA_EL_CODIGO_CIERRE20, '2026-12-15T05:00:00.000Z');
  assert.equal(D, Date.parse('2026-12-10T05:00:00.000Z'));
  assert.equal(H, Date.parse('2026-12-15T05:00:00.000Z'));
  assert.equal(D, col('2026-12-10T00:00:00'));
  assert.equal(H, col('2026-12-15T00:00:00'));
  assert.equal(new Date(D).toLocaleString('es-CO', { timeZone: 'America/Bogota', hour12: false }).replace(/\s/g, ' '), '10/12/2026, 0:00:00');
  assert.equal(new Date(H - 1).toLocaleString('es-CO', { timeZone: 'America/Bogota', hour12: false }).replace(/\s/g, ' '), '14/12/2026, 23:59:59');
  assert.equal(ENLACE_DE_LA_FRANJA_DE_CIERRE20, 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=cierre20');
});

for (const [nombre, ahora, ve] of [
  ['el 8-dic (dos días antes)', col('2026-12-08T12:00:00'), false],
  ['el miércoles 9 a las 23:59:59.999 (1 ms antes)', Date.parse('2026-12-10T04:59:59.999Z'), false],
  ['el jueves 10 a las 00:00:00.000 (al empezar)', Date.parse('2026-12-10T05:00:00.000Z'), true],
  ['el viernes 11 a las 11:30 (cuando iba a empezar)', Date.parse('2026-12-11T16:30:00.000Z'), true],
  ['el sábado 12 a mediodía', col('2026-12-12T12:00:00'), true],
  ['el lunes 14 a las 11:59:59.999 p. m. (el último milisegundo)', Date.parse('2026-12-15T04:59:59.999Z'), true],
  ['el martes 15 a las 00:00:00.000 (al terminar)', Date.parse('2026-12-15T05:00:00.000Z'), false],
  ['el martes 15 a mediodía', col('2026-12-15T12:00:00'), false],
  ['una semana después', H + 7 * DIA, false],
]) {
  test(`${nombre}: ${ve ? 'se ve' : 'no se ve'}`, () => {
    const p = pagina({ ahora });
    conLaFuente(p);
    assert.equal(p.franja.hidden, !ve);
    assert.equal(p.variables['--cv-aviso-y'], ve ? '44px' : '0px');
  });
}

test('con la página abierta: se enciende sola al empezar y se apaga sola al terminar', () => {
  const p = pagina({ ahora: D - 2 * HORA });
  conLaFuente(p);
  assert.equal(p.franja.hidden, true);
  p.avanzarA(D - 1);
  assert.equal(p.franja.hidden, true);
  p.avanzarA(D);
  assert.equal(p.franja.hidden, false);
  assert.equal(p.variables['--cv-aviso-y'], '44px');
  p.avanzarA(H - 1);
  assert.equal(p.franja.hidden, false);
  p.avanzarA(H);
  assert.equal(p.franja.hidden, true);
  assert.equal(p.variables['--cv-aviso-y'], '0px');
  assert.equal(p.pendientes(), 0, 'no deja temporizadores corriendo');
});

test('abierta desde el 9-dic: el temporizador (como mucho cada hora) la enciende el 10 a las 00:00 en punto', () => {
  const p = pagina({ ahora: col('2026-12-09T08:00:00') });
  conLaFuente(p);
  assert.equal(p.franja.hidden, true);
  p.avanzarA(D - 1);
  assert.equal(p.franja.hidden, true);
  p.avanzarA(D);
  assert.equal(p.franja.hidden, false);
  assert.equal(p.cuenta.textContent, 'Termina en 5 d 0 h');
});

test('una pestaña dormida que vuelve el martes la apaga al volver (visibilitychange y pageshow)', () => {
  for (const evento of ['visibilitychange', 'pageshow']) {
    const p = pagina({ ahora: H - MIN });
    conLaFuente(p);
    assert.equal(p.franja.hidden, false);
    p.cambiarLaHora(H + HORA);
    for (const fn of p.oyentes[evento]) fn();
    assert.equal(p.franja.hidden, true, evento);
  }
});

test('al bajar, la barra sube con la franja hasta el borde y no pasa de 0', () => {
  const p = pagina({ ahora: D + 1000, alto: 60 });
  conLaFuente(p);
  assert.equal(p.variables['--cv-aviso-y'], '60px');
  p.w.scrollY = 25; for (const fn of p.oyentes.scroll) fn();
  assert.equal(p.variables['--cv-aviso-y'], '35px');
  p.w.scrollY = 500; for (const fn of p.oyentes.scroll) fn();
  assert.equal(p.variables['--cv-aviso-y'], '0px');
});

test('en el anfitrión de un aliado (exotics.) no se enciende ni hay cuenta', () => {
  const p = pagina({ ahora: D + HORA, host: 'exotics.certiveh.co' });
  conLaFuente(p);
  assert.equal(p.franja.hidden, true);
  assert.equal(p.cuenta.textContent, '');
  assert.equal(p.variables['--cv-aviso-y'], undefined, 'no publica --cv-aviso-y');
});

test('en la documentación de la API (/api-docs) no se enciende; en otra ruta que empieza igual, sí', () => {
  for (const path of ['/api-docs', '/api-docs/', '/api-docs/v1']) {
    const p = pagina({ ahora: D + HORA, path });
    conLaFuente(p);
    assert.equal(p.franja.hidden, true, path);
    assert.equal(p.cuenta.textContent, '', path);
  }
  const otra = pagina({ ahora: D + HORA, path: '/api-docs-de-otra-cosa' });
  conLaFuente(otra);
  assert.equal(otra.franja.hidden, false);
});

test('el enlace conserva las UTM con que llegó la visita y, si no trae, lleva las de la campaña (cierre20)', () => {
  const sin = pagina({ ahora: D + 1000, search: '?fbclid=abc' });
  conLaFuente(sin);
  assert.equal(sin.enlace.href, ENLACE_DE_LA_FRANJA_DE_CIERRE20);
  const con = pagina({ ahora: D + 1000, search: '?utm_source=meta&utm_campaign=cierre&x=1' });
  conLaFuente(con);
  assert.equal(con.enlace.href, 'https://portal.certiveh.co/?utm_source=meta&utm_campaign=cierre');
});

// ── La cuenta regresiva ──────────────────────────────────────────────────────────────────────────────────────
const CUENTAS = [
  ['jueves 10 a las 00:00, al empezar', D, 'Termina en 5 d 0 h'],
  ['viernes 11 a las 11:30', col('2026-12-11T11:30:00'), 'Termina en 3 d 12 h'],
  ['viernes 11 a las 12:00', col('2026-12-11T12:00:00'), 'Termina en 3 d 12 h'],
  ['viernes 11 a las 12:00:30 (cuenta por debajo)', col('2026-12-11T12:00:30'), 'Termina en 3 d 11 h'],
  ['sábado 12 a las 10:00', col('2026-12-12T10:00:00'), 'Termina en 2 d 14 h'],
  ['sábado 12 a las 23:59 (aún «N d N h»)', col('2026-12-12T23:59:00'), 'Termina en 2 d 0 h'],
  ['sábado 12, último milisegundo', col('2026-12-13T00:00:00') - 1, 'Termina en 2 d 0 h'],
  ['domingo 13 a las 00:00 (mañana, sin contador)', col('2026-12-13T00:00:00'), 'Termina mañana a las 11:59 p. m.'],
  ['domingo 13 a las 22:00', col('2026-12-13T22:00:00'), 'Termina mañana a las 11:59 p. m.'],
  ['domingo 13, último milisegundo', col('2026-12-14T00:00:00') - 1, 'Termina mañana a las 11:59 p. m.'],
  ['lunes 14 a las 00:00 (tope: nunca «24 h»)', col('2026-12-14T00:00:00'), 'Termina hoy en 23 h 59 min'],
  ['lunes 14 a las 18:40', col('2026-12-14T18:40:00'), 'Termina hoy en 5 h 20 min'],
  ['lunes 14 a las 22:00', col('2026-12-14T22:00:00'), 'Termina hoy en 2 h 0 min'],
  ['justo 1 h antes', H - HORA, 'Termina hoy en 1 h 0 min'],
  ['menos de 1 h', H - 45 * MIN - 30000, 'Termina en 45 min'],
  ['los últimos segundos (mínimo 1)', H - 30000, 'Termina en 1 min'],
  ['el último milisegundo (mínimo 1)', H - 1, 'Termina en 1 min'],
];
for (const [nombre, ahora, texto] of CUENTAS) {
  test(`la cuenta, ${nombre}: «${texto}»`, () => {
    const p = pagina({ ahora });
    conLaFuente(p);
    assert.equal(p.franja.hidden, false);
    assert.equal(p.cuenta.textContent, texto);
    assert.doesNotMatch(texto, /\d+ s\b|seg/, 'sin segundos');
  });
}

test('«hoy», «mañana» y «N d» van por la FECHA de Colombia, no por las horas que faltan', () => {
  const ctx = {};
  vm.runInNewContext(FUENTE, ctx);
  const cuenta = ctx.cuentaDeCierre20;
  // Un final que no cae a medianoche (martes 06:00 COL): el lunes a las 23:00 faltan 7 h, pero el final es MAÑANA.
  // (La hora «11:59 p. m.» es la de ESTA campaña, escrita en el texto; aquí solo se prueba el tramo, por fecha.)
  const fin = col('2026-12-15T06:00:00');
  assert.equal(cuenta(col('2026-12-14T23:00:00'), fin), 'Termina mañana a las 11:59 p. m.');
  assert.equal(cuenta(col('2026-12-15T00:30:00'), fin), 'Termina hoy en 5 h 30 min');
  assert.equal(cuenta(col('2026-12-13T23:00:00'), fin), 'Termina en 1 d 7 h');
});

test('del sábado al domingo y del domingo al lunes, con la página abierta (nunca «24 h»)', () => {
  const p = pagina({ ahora: col('2026-12-12T23:58:10') });
  conLaFuente(p);
  assert.equal(p.cuenta.textContent, 'Termina en 2 d 0 h');
  p.avanzarA(col('2026-12-13T00:00:00') + 1);
  assert.equal(p.cuenta.textContent, 'Termina mañana a las 11:59 p. m.');
  p.avanzarA(col('2026-12-13T23:59:59'));
  assert.equal(p.cuenta.textContent, 'Termina mañana a las 11:59 p. m.');
  p.avanzarA(col('2026-12-14T00:00:00') + 1);
  assert.equal(p.cuenta.textContent, 'Termina hoy en 23 h 59 min');
  p.avanzarA(col('2026-12-14T00:01:00') + 1);
  assert.equal(p.cuenta.textContent, 'Termina hoy en 23 h 58 min');
});

test('la cuenta avanza cada minuto, alineada al minuto, y al llegar a cero la franja se apaga sola', () => {
  const p = pagina({ ahora: H - 2 * MIN - 15000 }); // faltan 2 min 15 s
  conLaFuente(p);
  assert.equal(p.cuenta.textContent, 'Termina en 2 min');
  p.avanzarA(H - 2 * MIN - 1);
  assert.equal(p.cuenta.textContent, 'Termina en 2 min', 'no cambia antes del minuto');
  p.avanzarA(H - 2 * MIN);
  assert.equal(p.cuenta.textContent, 'Termina en 2 min', 'en el milisegundo exacto aún no ha cruzado');
  p.avanzarA(H - 2 * MIN + 1);
  assert.equal(p.cuenta.textContent, 'Termina en 1 min', 'cambia 1 ms después de cruzar el minuto');
  p.avanzarA(H - 1);
  assert.equal(p.franja.hidden, false);
  p.avanzarA(H);
  assert.equal(p.franja.hidden, true, 'a cero se oculta sin recargar');
  assert.equal(p.cuenta.textContent, '', 'y la cuenta queda vacía');
  assert.equal(p.variables['--cv-aviso-y'], '0px');
  assert.equal(p.pendientes(), 0, 'no deja temporizadores corriendo');
});

test('de horas a minutos sin recargar', () => {
  const p = pagina({ ahora: H - HORA - 90000 });
  conLaFuente(p);
  assert.equal(p.cuenta.textContent, 'Termina hoy en 1 h 1 min');
  p.avanzarA(H - HORA + 1);
  assert.equal(p.cuenta.textContent, 'Termina en 59 min');
});

test('si en H dispara primero el temporizador de la cuenta, él solo apaga la franja', () => {
  const p = pagina({ ahora: H - 30000 });
  conLaFuente(p);
  p.dispararSolo('contar', H + 1);
  assert.equal(p.franja.hidden, true);
  assert.equal(p.cuenta.textContent, '');
});

test('volver a la pestaña muchas veces no acumula temporizadores', () => {
  const p = pagina({ ahora: D + HORA });
  conLaFuente(p);
  for (let i = 0; i < 5; i++) {
    for (const fn of p.oyentes.visibilitychange) fn();
    for (const fn of p.oyentes.pageshow) fn();
  }
  assert.ok(p.pendientes() <= 2, `quedan ${p.pendientes()} temporizadores`);
});

test('antes de empezar no hay cuenta; al empezar aparece; una pestaña dormida la pone al día al volver', () => {
  const p = pagina({ ahora: D - HORA });
  conLaFuente(p);
  assert.equal(p.cuenta.textContent, '');
  p.avanzarA(D);
  assert.equal(p.cuenta.textContent, 'Termina en 5 d 0 h');
  p.cambiarLaHora(col('2026-12-14T18:40:00'));
  for (const fn of p.oyentes.visibilitychange) fn();
  assert.equal(p.cuenta.textContent, 'Termina hoy en 5 h 20 min');
});

// ── El HTML construido ───────────────────────────────────────────────────────────────────────────────────────
const DIST = new URL('../dist/', import.meta.url);
const HOME = new URL('../dist/index.html', import.meta.url);
function paginasDelDist(dir = DIST.pathname, fuera = []) {
  for (const n of readdirSync(dir)) {
    const r = `${dir}${n}`;
    if (statSync(r).isDirectory()) paginasDelDist(`${r}/`, fuera);
    else if (n.endsWith('.html')) fuera.push(r);
  }
  return fuera;
}

test('el <script> que quedó en el HTML construido hace lo mismo con los instantes del build', { skip: !existsSync(HOME) && 'sin dist/ (corre el build)' }, () => {
  const html = readFileSync(HOME, 'utf8');
  const franja = html.indexOf('id="cv-c20"');
  assert.ok(franja > 0, 'la home lleva la franja');
  assert.match(html.slice(franja - 40, franja + 200), /<aside id="cv-c20"[^>]*\bhidden\b/, 'sale oculta en el HTML');
  const aside = html.slice(franja, html.indexOf('</aside>', franja));
  assert.match(aside, /<time class="cv-c20-fin"[^>]*datetime="2026-12-15T05:00:00\.000Z"[^>]*><span class="cv-c20-cuenta" aria-hidden="true"[^>]*><\/span><span class="cv-c20-para-lectores"[^>]*>Termina el lunes 14 de diciembre a las 11:59(?:&nbsp;| )p\.(?:&nbsp;| )m\.<\/span><\/time>/, 'el <time> con el instante del final, la cuenta vacía y oculta a lectores, y la frase fija para ellos');
  assert.equal(/aria-live/.test(aside), false, 'sin aria-live');
  const enlaceHtml = aside.slice(aside.indexOf('<a class="cv-c20-enlace'), aside.indexOf('</a>') + 4).replace(/ data-astro-cid-[a-z0-9]+/g, '').replace(/\u00a0/g, '&nbsp;');
  assert.equal(enlaceHtml, '<a class="cv-c20-enlace" href="https://portal.certiveh.co/?utm_source=landing&utm_campaign=cierre20" target="_blank" rel="noopener noreferrer"><strong>20% de descuento con el código&nbsp;<span class="cv-c20-codigo" translate="no">CIERRE20</span></strong>, hasta el lunes 14 de diciembre a las 11:59&nbsp;p.&nbsp;m.<svg class="cv-c20-flecha" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></a>', 'la línea principal, byte a byte (con sus espacios duros)');
  const letraHtml = aside.slice(aside.indexOf('<p class="cv-c20-letra'), aside.indexOf('</p>') + 4).replace(/ data-astro-cid-[a-z0-9]+/g, '');
  assert.equal(letraHtml, '<p class="cv-c20-letra">Sobre lo que cobra CertiVeh, no sobre la tasa de la UPME, y sin sumarse a otro código. A esa misma hora pausamos solo las solicitudes del certificado UPME, hasta saber qué pasa con la Ley de Rescate (<a class="cv-c20-mas" href="/blog/articulo-66-ley-de-rescate-carros-electricos-hibridos">qué dice el proyecto</a>). Las solicitudes de Devolución de IVA (5% del valor del vehículo) siguen abiertas.</p>', 'la letra pequeña, byte a byte');
  const hojas = [...html.matchAll(/<link rel="stylesheet" href="\/(_astro\/[^"]+\.css)"/g)]
    .map((m) => readFileSync(new URL(`../dist/${m[1]}`, import.meta.url), 'utf8')).join('\n');
  const regla = (hojas.match(/\.cv-c20-cuenta(?:\[[^\]]+\])?\{([^}]*)\}/) || [])[1] || '';
  assert.match(regla, /font-variant-numeric:tabular-nums/, 'cifras tabulares');
  assert.match(regla, /white-space:nowrap/, 'la cuenta no se parte');
  assert.equal(/background|border|radius|shadow|#[0-9a-f]{3,8}\b|rgb/i.test(regla), false, 'sin caja, fondo, borde ni color suelto');
  assert.match(hojas, /\.cv-c20-fin(?:\[[^\]]+\])?:has\(\.cv-c20-cuenta(?:\[[^\]]+\])?:empty\)\{display:none\}/, 'vacía no ocupa sitio');
  const i = html.indexOf('<script>', franja);
  const codigo = html.slice(i + '<script>'.length, html.indexOf('</script>', i));
  assert.match(codigo, new RegExp(`laFranjaDelCodigoCierre20\\(window, ${Date.parse('2026-12-10T05:00:00.000Z')}, ${Date.parse('2026-12-15T05:00:00.000Z')}\\);$`));
  for (const [ahora, ve, cuenta] of [[D - 1, false, ''], [D, true, 'Termina en 5 d 0 h'], [col('2026-12-13T22:00:00'), true, 'Termina mañana a las 11:59 p. m.'], [col('2026-12-14T18:40:00'), true, 'Termina hoy en 5 h 20 min'], [H - 1, true, 'Termina en 1 min'], [H, false, '']]) {
    const p = pagina({ ahora });
    correr(codigo, p);
    assert.equal(p.franja.hidden, !ve, new Date(ahora).toISOString());
    assert.equal(p.cuenta.textContent, cuenta, new Date(ahora).toISOString());
  }
});

test('en el dist: toda página con la barra lleva la franja OCULTA, salvo /exotics y /api-docs, que no la llevan', { skip: !existsSync(HOME) && 'sin dist/ (corre el build)' }, () => {
  let conBarra = 0;
  for (const f of paginasDelDist()) {
    const html = readFileSync(f, 'utf8');
    const rel = f.slice(DIST.pathname.length);
    const aliado = /^(?:exotics|api-docs)\//.test(rel);
    const n = html.split('id="cv-c20"').length - 1;
    if (aliado) { assert.equal(n, 0, `/${rel} no lleva la franja`); continue; }
    if (!/shared-nav/.test(html)) continue;
    conBarra++;
    assert.equal(n, 1, `/${rel} lleva la franja una vez`);
    assert.match(html, /<aside id="cv-c20"[^>]*\bhidden\b/, `/${rel}: oculta en el HTML`);
  }
  assert.ok(conBarra >= 20, `páginas con barra: ${conBarra}`);
});
