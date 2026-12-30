/**
 * **La franja del certificado UPME (cv-pu): desde el 21-dic-2026, la de la recepción, y la ÚNICA franja de la landing.**
 *
 * - cv-pu: DESDE la reapertura de la recepción (2026-12-22 05:00Z, el mismo instante que el portal: `RECEPCION_CON_LA_VENTANA_CERRADA_DESDE`)
 *   HASTA el 1 de febrero de 2027 a las 00:00 de Colombia
 *   (05:00Z), cuando reabre la ventana de la UPME y la radicación deja de ser «desde el 1 de febrero».
 * - 15-dic-2026 (Julian): la del cierre con la cuenta regresiva (cv-cu) y la de CIERRE20 (cv-c20) salieron del código; aquí se fija que
 *   no vuelvan (ni sus componentes, ni sus scripts, ni su montaje, ni en el HTML).
 * Corre los MISMOS bytes de su script sobre una página fingida, con un reloj y una cola de temporizadores; y, si hay dist/, comprueba
 * lo que quedó en el HTML de la home.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { RECEPCION_CON_LA_VENTANA_CERRADA_DESDE } from '../src/lib/tasa-upme.ts';
import { DESDE_LA_PAUSA_DE_LA_UPME_MS, HASTA_LA_PAUSA_DE_LA_UPME_MS, HASTA_LA_PAUSA_DE_LA_UPME, ENLACE_DE_LA_FRANJA_DE_LA_PAUSA } from '../src/lib/la-pausa-de-la-upme.ts';

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const PAUSA = leer('../src/scripts/la-franja-de-la-pausa-upme.js');
const ALTO = { 'cv-pu': 62 };
const LLAMADAS = {
  'cv-pu': `${PAUSA}\nlaFranjaDeLaPausaUpme(window, ${DESDE_LA_PAUSA_DE_LA_UPME_MS}, ${HASTA_LA_PAUSA_DE_LA_UPME_MS});`,
};
const CORTE = Date.parse('2026-12-22T05:00:00.000Z'); // la reapertura de la recepción (el nombre viene de la pausa)
const REABRE = Date.parse('2027-02-01T05:00:00.000Z');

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
function cargar(p, orden = ['cv-pu']) {
  for (const id of orden) vm.runInNewContext(LLAMADAS[id], { window: p.w });
  return p;
}
function laQueToca(t) {
  return t >= CORTE && t < REABRE ? 'cv-pu' : null;
}
const lasVisibles = (t) => (laQueToca(t) ? [laQueToca(t)] : []);
const elAlto = (t) => (laQueToca(t) ? `${ALTO[laQueToca(t)]}px` : '0px');

test('las fechas: desde la reapertura de la recepción (22-dic 00:00 COT, la del portal) hasta la de la UPME (1-feb-2027 00:00 COT)', () => {
  assert.equal(DESDE_LA_PAUSA_DE_LA_UPME_MS, CORTE);
  assert.equal(DESDE_LA_PAUSA_DE_LA_UPME_MS, Date.parse(RECEPCION_CON_LA_VENTANA_CERRADA_DESDE));
  assert.equal(HASTA_LA_PAUSA_DE_LA_UPME, '2027-02-01T05:00:00.000Z');
  assert.equal(HASTA_LA_PAUSA_DE_LA_UPME_MS, REABRE);
});

for (const t of [CORTE - 1, CORTE, CORTE + 1, Date.parse('2026-12-23T15:00:00Z'), REABRE - 1, REABRE, Date.parse('2027-06-01T12:00:00Z')]) {
  test(`al cargar el ${new Date(t).toISOString()}: la franja solo del corte a la reapertura, y la barra en su sitio`, () => {
    const p = cargar(pagina(t));
    assert.deepEqual(p.visibles(), lasVisibles(t));
    if (laQueToca(t)) assert.equal(p.variables['--cv-aviso-y'], elAlto(t));
  });
}

for (const [nombre, alReves] of [['en orden', false], ['con los temporizadores del mismo instante al revés', true]]) {
  test(`con la página abierta del 21-dic 23:00 al 23-dic, minuto a minuto, ${nombre}: se enciende en la reapertura de la recepción`, () => {
    const desde = CORTE - 3_600_000;
    const p = cargar(pagina(desde));
    for (let t = desde; t <= CORTE + 86_400_000; t += 60_000) {
      p.avanzarA(t, alReves);
      assert.deepEqual(p.visibles(), lasVisibles(t), new Date(t).toISOString());
      if (laQueToca(t)) assert.equal(p.variables['--cv-aviso-y'], elAlto(t), new Date(t).toISOString());
    }
  });
}

for (const [nombre, alReves] of [['en orden', false], ['con los temporizadores del mismo instante al revés', true]]) {
  test(`con la página abierta del 31-ene 23:00 al 1-feb-2027 01:00, minuto a minuto, ${nombre}: se apaga en la reapertura`, () => {
    const desde = REABRE - 3_600_000;
    const p = cargar(pagina(desde));
    for (let t = desde; t <= REABRE + 3_600_000; t += 60_000) {
      p.avanzarA(t, alReves);
      assert.deepEqual(p.visibles(), lasVisibles(t), new Date(t).toISOString());
      assert.equal(p.variables['--cv-aviso-y'], elAlto(t), new Date(t).toISOString());
    }
  });
}

test('abierta desde el 23-dic: el temporizador (como mucho cada hora) la apaga a la hora exacta de la reapertura', () => {
  const p = cargar(pagina(Date.parse('2026-12-23T15:00:00Z')));
  assert.deepEqual(p.visibles(), ['cv-pu']);
  p.avanzarA(REABRE - 1);
  assert.deepEqual(p.visibles(), ['cv-pu']);
  p.avanzarA(REABRE);
  assert.deepEqual(p.visibles(), []);
  assert.equal(p.variables['--cv-aviso-y'], '0px');
});

test('en exotics.* y en /api-docs no se enciende; conserva las UTM de la visita', () => {
  const t = CORTE + 1;
  assert.deepEqual(cargar(pagina(t, { host: 'exotics.certiveh.co' }), ['cv-pu']).visibles(), []);
  assert.deepEqual(cargar(pagina(t, { path: '/api-docs/' }), ['cv-pu']).visibles(), []);
  const p = cargar(pagina(t, { search: '?utm_source=google&utm_campaign=x' }), ['cv-pu']);
  assert.equal(p.franjas['cv-pu'].enlace.href, 'https://portal.certiveh.co/?utm_source=google&utm_campaign=x');
});

test('el texto: la recepción, la radicación desde el 1 de febrero de 2027 y la factura frente a la entrada en vigor (nunca «el 1 de enero»)', () => {
  const a = leer('../src/app/components/FranjaDeLaPausaUpme.astro');
  const html = a.slice(a.indexOf('<aside'), a.indexOf('</aside>'));
  for (const debe of ['<strong>Recibimos tu solicitud del certificado UPME:</strong> la radicamos desde el 1 de febrero de 2027, cuando reabre la ventana de la UPME.',
    'Verificamos la fecha de la factura de tu vehículo: la Ley de Rescate rige desde el 24 de diciembre de 2026, así que solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.',
    '<a class="cv-pu-mas" href={ENLACE_DE_LA_LEY_DE_RESCATE}>Qué cambia con la ley</a>', 'aria-label="Solicitudes del certificado UPME"', ' hidden>']) assert.ok(html.includes(debe), debe);
  assert.doesNotMatch(html, /—|[Pp]ausa|1 de enero|precauci|margen|día anterior|garantiz|pierdes|Devolución de IVA \(5% del valor del vehículo\) siguen|\bBEV\b|\bPHEV\b|\bMHEV\b/);
  assert.equal(ENLACE_DE_LA_FRANJA_DE_LA_PAUSA, 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=reapertura-upme');
});

test('si hay dist/: la home trae la franja oculta, su texto, su enlace y su llamada con el corte y la reapertura; ninguna de las retiradas', { skip: !existsSync(new URL('../dist/index.html', import.meta.url)) }, () => {
  const h = leer('../dist/index.html');
  assert.match(h, /<aside id="cv-pu"[^>]*hidden/);
  assert.ok(h.includes(`laFranjaDeLaPausaUpme(window, ${CORTE}, ${REABRE});`));
  assert.ok(h.includes('href="/blog/ley-de-rescate-aprobada-beneficios-carros-electricos-hibridos"'));
  assert.ok(h.includes('la radicamos desde el 1 de febrero de 2027, cuando reabre la ventana de la UPME.'));
  for (const fuera of ['id="cv-cu"', 'id="cv-c20"', 'laFranjaDelCierreDeLaUpme', 'laFranjaDelCodigoCierre20', 'CIERRE20']) assert.ok(!h.includes(fuera), fuera);
});

test('15-dic-2026: la del cierre con la cuenta regresiva y la de CIERRE20 ya no existen (ni componente, ni script, ni montaje)', () => {
  for (const f of ['../src/app/components/FranjaDelCierreDeLaUpme.astro', '../src/app/components/FranjaDelCodigoCierre20.astro',
    '../src/scripts/la-franja-del-cierre-de-la-upme.js', '../src/scripts/la-franja-del-codigo-cierre20.js', '../src/lib/el-codigo-cierre20.ts']) {
    assert.ok(!existsSync(new URL(f, import.meta.url)), f);
  }
  const layout = leer('../src/layouts/BaseLayout.astro');
  assert.doesNotMatch(layout, /FranjaDelCierreDeLaUpme|FranjaDelCodigoCierre20|franjaDelCodigoCierre20/);
  assert.equal((layout.match(/<FranjaDeLaPausaUpme/g) ?? []).length, 1, 'la franja se monta una vez');
});
