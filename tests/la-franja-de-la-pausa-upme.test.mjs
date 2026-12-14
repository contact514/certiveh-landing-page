/**
 * **La franja de la pausa del certificado UPME (cv-pu, 13-dic-2026) y las otras dos: nunca dos a la vez, sin hueco en el corte.**
 *
 * - Cierre de la UPME (cv-cu): hasta el corte (15-dic 05:00Z), apartada por CIERRE20 del 10 al corte.
 * - CIERRE20 (cv-c20): del 10-dic 05:00Z al corte.
 * - Pausa (cv-pu): DESDE el corte, sin fin (`Infinity`: hasta nuevo aviso).
 * Corre los MISMOS bytes de los tres scripts sobre una página fingida con las tres franjas, un reloj y una cola de temporizadores;
 * y, si hay dist/, comprueba lo que quedó en el HTML de la home.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { DESDE_LA_FRANJA_DEL_CIERRE_MS, HASTA_LA_FRANJA_DEL_CIERRE_MS } from '../src/lib/el-cierre-de-la-upme.ts';
import { DESDE_EL_CODIGO_CIERRE20_MS, HASTA_EL_CODIGO_CIERRE20_MS } from '../src/lib/el-codigo-cierre20.ts';
import { DESDE_LA_PAUSA_DE_LA_UPME_MS, HASTA_LA_PAUSA_DE_LA_UPME_MS, HASTA_LA_PAUSA_DE_LA_UPME, ENLACE_DE_LA_FRANJA_DE_LA_PAUSA } from '../src/lib/la-pausa-de-la-upme.ts';

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const CIERRE = leer('../src/scripts/la-franja-del-cierre-de-la-upme.js');
const C20 = leer('../src/scripts/la-franja-del-codigo-cierre20.js');
const PAUSA = leer('../src/scripts/la-franja-de-la-pausa-upme.js');
const ALTO = { 'cv-cu': 44, 'cv-c20': 74, 'cv-pu': 62 };
const LLAMADAS = {
  'cv-cu': `${CIERRE}\nlaFranjaDelCierreDeLaUpme(window, ${DESDE_LA_FRANJA_DEL_CIERRE_MS}, ${HASTA_LA_FRANJA_DEL_CIERRE_MS}, ${DESDE_EL_CODIGO_CIERRE20_MS}, ${HASTA_EL_CODIGO_CIERRE20_MS});`,
  'cv-c20': `${C20}\nlaFranjaDelCodigoCierre20(window, ${DESDE_EL_CODIGO_CIERRE20_MS}, ${HASTA_EL_CODIGO_CIERRE20_MS});`,
  'cv-pu': `${PAUSA}\nlaFranjaDeLaPausaUpme(window, ${DESDE_LA_PAUSA_DE_LA_UPME_MS}, ${HASTA_LA_PAUSA_DE_LA_UPME_MS});`,
};
const CORTE = Date.parse('2026-12-15T05:00:00.000Z');

function pagina(ahora, { host = 'certiveh.co', path = '/', search = '' } = {}) {
  let reloj = ahora;
  const temporizadores = [];
  const variables = {};
  const franjas = {};
  for (const id of Object.keys(ALTO)) {
    const enlace = { href: ENLACE_DE_LA_FRANJA_DE_LA_PAUSA };
    franjas[id] = { id, hidden: true, get offsetHeight() { return this.hidden ? 0 : ALTO[id]; },
      querySelector: (sel) => (sel === 'a[href]' ? enlace : /cuenta/.test(sel) ? { textContent: '' } : null), enlace };
  }
  const w = {
    Date: { now: () => reloj }, URLSearchParams,
    location: { hostname: host, pathname: path, search }, scrollY: 0,
    setTimeout: (fn, ms) => { temporizadores.push({ fn, en: reloj + ms }); return temporizadores.length; },
    clearTimeout: (id) => { if (id) temporizadores[id - 1] = null; },
    requestAnimationFrame: (fn) => fn(),
    addEventListener: () => {},
    document: { visibilityState: 'visible', getElementById: (id) => franjas[id] || null,
      documentElement: { style: { setProperty: (k, v) => { variables[k] = v; } } }, addEventListener: () => {} },
  };
  const p = {
    w, franjas, variables,
    visibles: () => Object.values(franjas).filter((f) => !f.hidden).map((f) => f.id),
    avanzarA(t, alReves = false) {
      for (;;) {
        let i = -1;
        temporizadores.forEach((x, j) => {
          if (!x || x.en > t) return;
          if (i < 0 || x.en < temporizadores[i].en || (alReves && x.en === temporizadores[i].en)) i = j;
        });
        if (i < 0) break;
        const { fn, en } = temporizadores[i];
        temporizadores[i] = null;
        reloj = Math.max(reloj, en);
        fn();
      }
      reloj = t;
    },
  };
  return p;
}
function cargar(p, orden = ['cv-cu', 'cv-c20', 'cv-pu']) {
  for (const id of orden) vm.runInNewContext(LLAMADAS[id], { window: p.w });
  return p;
}
function laQueToca(t) {
  if (t >= CORTE) return 'cv-pu';
  if (t >= DESDE_EL_CODIGO_CIERRE20_MS) return 'cv-c20';
  if (t >= DESDE_LA_FRANJA_DEL_CIERRE_MS) return 'cv-cu';
  return null;
}

test('las fechas: la pausa empieza en el corte (15-dic 00:00 COT), el mismo instante en que terminan las otras dos, y no termina', () => {
  assert.equal(DESDE_LA_PAUSA_DE_LA_UPME_MS, CORTE);
  assert.equal(HASTA_LA_FRANJA_DEL_CIERRE_MS, CORTE);
  assert.equal(HASTA_EL_CODIGO_CIERRE20_MS, CORTE);
  assert.equal(HASTA_LA_PAUSA_DE_LA_UPME, null);
  assert.equal(HASTA_LA_PAUSA_DE_LA_UPME_MS, Infinity);
});

for (const t of [CORTE - 1, CORTE, CORTE + 1, Date.parse('2027-02-01T05:00:00Z'), Date.parse('2027-06-01T12:00:00Z')]) {
  for (const orden of [['cv-cu', 'cv-c20', 'cv-pu'], ['cv-pu', 'cv-c20', 'cv-cu']]) {
    test(`al cargar el ${new Date(t).toISOString()} (${orden[0]} primero): una sola, la que toca, y la barra en su sitio`, () => {
      const p = cargar(pagina(t), orden);
      const toca = laQueToca(t);
      assert.deepEqual(p.visibles(), [toca]);
      assert.equal(p.variables['--cv-aviso-y'], `${ALTO[toca]}px`);
    });
  }
}

for (const [nombre, alReves] of [['en orden', false], ['con los temporizadores del mismo instante al revés', true]]) {
  test(`con la página abierta del 14-dic 23:00 al 16-dic, minuto a minuto, ${nombre}: nunca dos, nunca hueco`, () => {
    const desde = CORTE - 3_600_000;
    const p = cargar(pagina(desde));
    for (let t = desde; t <= CORTE + 86_400_000; t += 60_000) {
      p.avanzarA(t, alReves);
      const toca = laQueToca(t);
      assert.deepEqual(p.visibles(), [toca], new Date(t).toISOString());
      assert.equal(p.variables['--cv-aviso-y'], `${ALTO[toca]}px`, new Date(t).toISOString());
    }
  });
}

test('en exotics.* y en /api-docs no se enciende; conserva las UTM de la visita', () => {
  const t = CORTE + 1;
  assert.deepEqual(cargar(pagina(t, { host: 'exotics.certiveh.co' }), ['cv-pu']).visibles(), []);
  assert.deepEqual(cargar(pagina(t, { path: '/api-docs/' }), ['cv-pu']).visibles(), []);
  const p = cargar(pagina(t, { search: '?utm_source=google&utm_campaign=x' }), ['cv-pu']);
  assert.equal(p.franjas['cv-pu'].enlace.href, 'https://portal.certiveh.co/?utm_source=google&utm_campaign=x');
});

test('el texto: verdadero y sin promesas (sin fecha de vuelta, sin «1 de febrero», sin m-dash ni siglas)', () => {
  const a = leer('../src/app/components/FranjaDeLaPausaUpme.astro');
  const html = a.slice(a.indexOf('<aside'), a.indexOf('</aside>'));
  for (const debe of ['Pausamos las solicitudes del certificado UPME', 'hasta saber qué pasa con la Ley de Rescate',
    'Las solicitudes de Devolución de IVA (5% del valor del vehículo) siguen abiertas', 'Avisaremos aquí cuando volvamos a recibirlas',
    'Qué dice el proyecto', ' hidden>']) assert.ok(html.includes(debe), debe);
  assert.doesNotMatch(html, /—|1 de febrero|garantiz|pierdes|[Tt]e avisaremos|\bBEV\b|\bPHEV\b|\bMHEV\b/);
});

test('si hay dist/: la home trae la franja oculta y su llamada con el corte y Infinity', { skip: !existsSync(new URL('../dist/index.html', import.meta.url)) }, () => {
  const h = leer('../dist/index.html');
  assert.match(h, /<aside id="cv-pu"[^>]*hidden/);
  assert.ok(h.includes(`laFranjaDeLaPausaUpme(window, ${CORTE}, Infinity);`));
});
