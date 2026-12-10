/**
 * **La franja del cierre de la UPME y la del código CIERRE20 nunca se ven a la vez, y no dejan hueco.**
 *
 * - Cierre de la UPME (cv-cu): del 1-dic 05:00Z al 10-dic 05:00Z (9-dic-2026: antes, al 11-dic 16:30Z); las dos terminan en el corte, 15-dic 05:00Z.
 * - CIERRE20 (cv-c20): del 10-dic 05:00Z al 15-dic 05:00Z.
 *
 * Las dos publican `--cv-aviso-y` en <html> (la barra fija se pone debajo): la que se ve manda, la oculta no la pisa,
 * dispare primero el temporizador que dispare. Corre los MISMOS bytes de los dos scripts sobre UNA página fingida con
 * las dos franjas, un solo reloj y una sola cola de temporizadores; y, si hay dist/, los <script> que quedaron en la home.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import vm from 'node:vm';
import { DESDE_LA_FRANJA_DEL_CIERRE_MS, HASTA_LA_FRANJA_DEL_CIERRE_MS } from '../src/lib/el-cierre-de-la-upme.ts';
import { DESDE_EL_CODIGO_CIERRE20_MS, HASTA_EL_CODIGO_CIERRE20_MS } from '../src/lib/el-codigo-cierre20.ts';

const CIERRE = readFileSync(new URL('../src/scripts/la-franja-del-cierre-de-la-upme.js', import.meta.url), 'utf8');
const C20 = readFileSync(new URL('../src/scripts/la-franja-del-codigo-cierre20.js', import.meta.url), 'utf8');
const CU_D = DESDE_LA_FRANJA_DEL_CIERRE_MS;
const CU_H = HASTA_LA_FRANJA_DEL_CIERRE_MS;
const C20_D = DESDE_EL_CODIGO_CIERRE20_MS;
const C20_H = HASTA_EL_CODIGO_CIERRE20_MS;
const MIN = 60000;
const HORA = 60 * MIN;
const ALTO = { 'cv-cu': 44, 'cv-c20': 74 };

const LLAMADA_CIERRE = `laFranjaDelCierreDeLaUpme(window, ${CU_D}, ${CU_H}, ${C20_D}, ${C20_H});`;
const LLAMADA_C20 = `laFranjaDelCodigoCierre20(window, ${C20_D}, ${C20_H});`;

/** Una página con las dos franjas, un reloj y una cola de temporizadores compartidos. */
function pagina(ahora, { host = 'certiveh.co', path = '/' } = {}) {
  let reloj = ahora;
  const temporizadores = [];
  const oyentes = {};
  const variables = {};
  const franjas = {};
  for (const id of ['cv-cu', 'cv-c20']) {
    const cuenta = { textContent: '' };
    const enlace = { href: 'https://portal.certiveh.co/' };
    franjas[id] = {
      id, hidden: true, get offsetHeight() { return this.hidden ? 0 : ALTO[id]; },
      querySelector: (sel) => (sel === 'a[href]' ? enlace : /cuenta/.test(sel) ? cuenta : null),
      cuenta,
    };
  }
  const w = {
    Date: { now: () => reloj },
    URLSearchParams,
    location: { hostname: host, pathname: path, search: '' },
    scrollY: 0,
    setTimeout: (fn, ms) => { temporizadores.push({ fn, en: reloj + ms }); return temporizadores.length; },
    clearTimeout: (id) => { if (id) temporizadores[id - 1] = null; },
    requestAnimationFrame: (fn) => fn(),
    addEventListener: (tipo, fn) => { (oyentes[tipo] ||= []).push(fn); },
    document: {
      visibilityState: 'visible',
      getElementById: (id) => franjas[id] || null,
      documentElement: { style: { setProperty: (k, v) => { variables[k] = v; } } },
      addEventListener: (tipo, fn) => { (oyentes[tipo] ||= []).push(fn); },
    },
  };
  return {
    w, franjas, variables, oyentes,
    visibles: () => Object.values(franjas).filter((f) => !f.hidden).map((f) => f.id),
    /** Dispara los temporizadores vencidos en su instante; `alReves` invierte el orden de los que vencen a la vez. */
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
}
/** Carga la página: los dos scripts, en el orden del HTML (cierre primero) o al revés. */
function cargar(p, cierreLlamada = LLAMADA_CIERRE, c20Llamada = LLAMADA_C20, { c20Primero = false, cierre = CIERRE, c20 = C20 } = {}) {
  const uno = () => vm.runInNewContext(`${cierre}\n${cierreLlamada}`, { window: p.w });
  const dos = () => vm.runInNewContext(`${c20}\n${c20Llamada}`, { window: p.w });
  if (c20Primero) { dos(); uno(); } else { uno(); dos(); }
  return p;
}
/** La que debe verse en `t` (o null). */
function laQueToca(t) {
  if (t >= C20_D && t < C20_H) return 'cv-c20';
  if (t >= CU_D && t < CU_H) return 'cv-cu';
  return null;
}
function comprobar(p, t, que = '') {
  const toca = laQueToca(t);
  const iso = `${new Date(t).toISOString()} ${que}`;
  assert.deepEqual(p.visibles(), toca ? [toca] : [], iso);
  assert.equal(p.variables['--cv-aviso-y'], `${toca ? ALTO[toca] : 0}px`, `--cv-aviso-y ${iso}`);
}

test('las ventanas: CIERRE20 cae dentro de la del cierre y las dos terminan en el MISMO instante (el corte, 15-dic 00:00 COT; 9-dic-2026)', () => {
  assert.equal(new Date(CU_D).toISOString(), '2026-12-01T05:00:00.000Z');
  assert.equal(new Date(CU_H).toISOString(), '2026-12-15T05:00:00.000Z');
  assert.equal(new Date(C20_D).toISOString(), '2026-12-10T05:00:00.000Z');
  assert.equal(new Date(C20_H).toISOString(), '2026-12-15T05:00:00.000Z');
  assert.ok(CU_D < C20_D && C20_H === CU_H);
});

const BORDES = [CU_D, C20_D, C20_H, CU_H];
for (const borde of BORDES) {
  test(`al cargar en el borde ${new Date(borde).toISOString()} (±1 ms): una sola, la que toca`, () => {
    for (const t of [borde - 1, borde, borde + 1]) {
      for (const c20Primero of [false, true]) comprobar(cargar(pagina(t), undefined, undefined, { c20Primero }), t, c20Primero ? '(c20 primero)' : '');
    }
  });
}

test('el jueves 10 a las 00:00 hay una (sin hueco); el martes 15 a las 00:00 en punto es el corte y ya no hay ninguna (9-dic-2026)', () => {
  assert.equal(cargar(pagina(C20_D)).visibles().length, 1, new Date(C20_D).toISOString());
  assert.deepEqual(cargar(pagina(C20_D - 1)).visibles(), ['cv-cu']);
  assert.deepEqual(cargar(pagina(C20_D)).visibles(), ['cv-c20']);
  assert.deepEqual(cargar(pagina(C20_H - 1)).visibles(), ['cv-c20']);
  // Las dos terminan en el mismo instante (el corte de CertiVeh): desde ahí no se ve ninguna, ni la del cierre.
  assert.deepEqual(cargar(pagina(C20_H)).visibles(), []);
  assert.deepEqual(cargar(pagina(CU_H)).visibles(), []);
});

for (const [nombre, c20Primero, alReves] of [
  ['en el orden del HTML', false, false],
  ['con los temporizadores del mismo instante al revés', false, true],
  ['cargando CIERRE20 primero', true, false],
  ['cargando CIERRE20 primero y al revés', true, true],
]) {
  test(`con la página abierta del 30-nov al 16-dic, minuto a minuto, ${nombre}: nunca dos, nunca hueco, la barra en su sitio`, () => {
    const desde = Date.parse('2026-12-01T00:00:00.000Z');
    const hasta = Date.parse('2026-12-16T00:00:00.000Z');
    const p = cargar(pagina(desde), undefined, undefined, { c20Primero });
    let n = 0;
    for (let t = desde; t <= hasta; t += MIN) {
      p.avanzarA(t, alReves);
      comprobar(p, t, nombre);
      n++;
    }
    for (const b of BORDES) for (const t of [b - 1, b, b + 1]) {
      const q = cargar(pagina(b - HORA), undefined, undefined, { c20Primero });
      q.avanzarA(t, alReves);
      comprobar(q, t, `abierta, ${nombre}`);
    }
    assert.ok(n > 21000, `${n} minutos`);
  });
}

test('una pestaña dormida que vuelve después de una frontera queda con la que toca', () => {
  for (const [antes, despues] of [[C20_D - HORA, C20_D + HORA], [C20_H - HORA, C20_H + HORA], [C20_D - HORA, C20_H + HORA]]) {
    const p = cargar(pagina(antes));
    p.w.Date.now = () => despues;
    for (const fn of p.oyentes.visibilitychange) fn();
    comprobar(p, despues, 'al volver');
  }
});

test('en un aliado (exotics.) y en /api-docs no se ve ninguna', () => {
  for (const o of [{ host: 'exotics.certiveh.co' }, { path: '/api-docs' }]) {
    for (const t of [CU_D + HORA, C20_D + HORA, C20_H + HORA]) {
      const p = cargar(pagina(t, o));
      assert.deepEqual(p.visibles(), [], JSON.stringify(o));
    }
  }
});

test('donde no va la franja de CIERRE20 (/exotics: el cierre se monta sin apartarse) el cierre sigue todo el tiempo', () => {
  const p = pagina(C20_D + HORA);
  delete p.franjas['cv-c20'];
  vm.runInNewContext(`${CIERRE}\nlaFranjaDelCierreDeLaUpme(window, ${CU_D}, ${CU_H});`, { window: p.w });
  assert.deepEqual(p.visibles(), ['cv-cu']);
});

// H6 de la auditoría (2-dic-2026): lo que hace que el cierre se aparte es UNA prop en BaseLayout. Si alguien la quita al resolver un
// conflicto, las pruebas de arriba (que corren los scripts a mano) seguirían en verde: por eso se mira el fuente.
test('🔴 BaseLayout monta el cierre con `conLaFranjaDeCierre20={franjaDelCodigoCierre20}` y la de CIERRE20 solo con la prop', () => {
  const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
  assert.match(layout, /<FranjaDelCierreDeLaUpme conLaFranjaDeCierre20=\{franjaDelCodigoCierre20\} \/>/, 'el cierre recibe la prop');
  assert.match(layout, /\{franjaDelCodigoCierre20 && <FranjaDelCodigoCierre20 \/>\}/, 'CIERRE20 solo donde va');
  assert.equal((layout.match(/<FranjaDelCierreDeLaUpme/g) ?? []).length, 1, 'el cierre se monta una vez');
  assert.equal((layout.match(/<FranjaDelCodigoCierre20/g) ?? []).length, 1, 'CIERRE20 se monta una vez');
  // Y la prop llega al script: la llamada del cierre lleva la ventana de CIERRE20 solo cuando la prop viene.
  const cierre = readFileSync(new URL('../src/app/components/FranjaDelCierreDeLaUpme.astro', import.meta.url), 'utf8');
  assert.match(cierre, /conLaFranjaDeCierre20 \? `, \$\{DESDE_EL_CODIGO_CIERRE20_MS\}, \$\{HASTA_EL_CODIGO_CIERRE20_MS\}` : ''/);
});

const HOME = new URL('../dist/index.html', import.meta.url);
test('en el dist: la home monta las dos ocultas, el cierre con la ventana de CIERRE20 para apartarse, y sus scripts no se pisan', { skip: !existsSync(HOME) && 'sin dist/' }, () => {
  const html = readFileSync(HOME, 'utf8');
  const script = (id) => {
    const fin = html.indexOf('</aside>', html.indexOf(`id="${id}"`));
    const ini = html.indexOf('<script>', fin) + '<script>'.length;
    return html.slice(ini, html.indexOf('</script>', ini));
  };
  assert.match(html, /<aside id="cv-cu"[^>]*hidden/);
  assert.match(html, /<aside id="cv-c20"[^>]*hidden/);
  const cu = script('cv-cu');
  const c20 = script('cv-c20');
  assert.ok(cu.endsWith(LLAMADA_CIERRE), cu.slice(-140));
  assert.ok(c20.endsWith(LLAMADA_C20), c20.slice(-140));
  for (const b of BORDES) for (const t of [b - 1, b, b + 1]) {
    const p = pagina(t);
    vm.runInNewContext(cu, { window: p.w });
    vm.runInNewContext(c20, { window: p.w });
    comprobar(p, t, 'dist');
  }
  const ex = readFileSync(new URL('../dist/exotics/index.html', import.meta.url), 'utf8');
  assert.equal(ex.includes('id="cv-c20"'), false, '/exotics no lleva CIERRE20');
  const exCu = ex.slice(ex.indexOf('<script>', ex.indexOf('</aside>', ex.indexOf('id="cv-cu"'))));
  assert.match(exCu.slice(0, exCu.indexOf('</script>')), new RegExp(`laFranjaDelCierreDeLaUpme\\(window, ${CU_D}, ${CU_H}\\);$`), '/exotics: el cierre sin apartarse');
});
