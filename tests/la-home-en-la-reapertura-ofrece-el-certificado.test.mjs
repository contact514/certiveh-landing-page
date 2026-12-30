/**
 * **La reapertura de la recepción del certificado UPME (21-dic-2026, Julian): la home y el sitio lo vuelven a ofrecer, verdadero.**
 *
 * - La ventana de la UPME (Res. 563, art. 6.1) en hora de Colombia: abierta del 1-feb al corte del 15-dic; cerrada, «la radicamos
 *   desde el 1 de febrero de <año>», con el año de la reapertura que toca. Se EJECUTA `src/lib/la-ventana-upme.ts`.
 * - La factura frente a la entrada en vigor de la Ley de Rescate (su promulgación, el 24-dic-2026): solo facturas hasta el 23-dic-2026,
 *   nunca «el 1 de enero».
 * - Sin facturar (con la cotización) no se recibe: nada lo ofrece.
 * - Si hay dist/: el HTML y el JSON-LD de la home y de exotics ofrecen el certificado y el paquete, y ninguna página conserva la pausa.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANIO_ANTES_DE_MONTAR, DESFASE_BOGOTA_MS, LA_FACTURA, anioQueReabre, estadoVentanaUpme, recibimos } from '../src/lib/la-ventana-upme.ts';
import { ENLACE_DE_LA_LEY_DE_RESCATE } from '../src/lib/el-cierre-de-la-upme.ts';

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const HOME = leer('../src/app/components/CertiVehLandingComplete.tsx');
const COT = (iso) => Date.parse(`${iso}-05:00`);

test('la ventana en hora de Colombia: abierta del 1-feb 00:00 al 15-dic 00:00; cerrada, el año en que reabre', () => {
  assert.equal(DESFASE_BOGOTA_MS, 5 * 3_600_000);
  const casos = [
    ['2026-12-14T23:59:59', true, null],
    ['2026-12-15T00:00:00', false, 2027],
    ['2026-12-21T10:00:00', false, 2027],
    ['2026-12-31T23:59:59', false, 2027],
    ['2027-01-01T00:00:00', false, 2027],
    ['2027-01-31T23:59:59', false, 2027],
    ['2027-02-01T00:00:00', true, null],
    ['2027-12-14T23:59:59', true, null],
    ['2027-12-15T00:00:00', false, 2028],
  ];
  for (const [iso, abierta, anio] of casos) {
    assert.equal(estadoVentanaUpme(COT(iso)).abierta, abierta, iso);
    assert.equal(anioQueReabre(COT(iso)), anio, iso);
  }
  // El objetivo: el corte con la ventana abierta, la reapertura con ella cerrada.
  assert.equal(estadoVentanaUpme(COT('2026-12-21T10:00:00')).objetivo, COT('2027-02-01T00:00:00'));
  assert.equal(estadoVentanaUpme(COT('2027-03-01T10:00:00')).objetivo, COT('2027-12-15T00:00:00'));
  // Un visitante en UTC el 1-feb a las 03:00 todavía está el 31-ene en Bogotá: cerrada.
  assert.equal(estadoVentanaUpme(Date.parse('2027-02-01T03:00:00Z')).abierta, false);
  assert.equal(ANIO_ANTES_DE_MONTAR, 2027);
});

test('las frases: la recepción con el año y la factura frente a la entrada en vigor, nunca «el 1 de enero»', () => {
  assert.equal(recibimos(2027), 'Recibimos tu solicitud del certificado UPME y la radicamos desde el 1 de febrero de 2027, cuando reabre la ventana de la UPME.');
  assert.equal(LA_FACTURA, 'Verificamos la fecha de la factura de tu vehículo: la Ley de Rescate rige desde el 24 de diciembre de 2026, así que solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.');  // 30-dic-2026: la ley se promulgó el 24-dic-2026; se reciben facturas hasta el 23 (cambio deliberado)
  assert.equal(ENLACE_DE_LA_LEY_DE_RESCATE, '/blog/ley-de-rescate-aprobada-beneficios-carros-electricos-hibridos');
  assert.ok(existsSync(new URL(`../src/pages${ENLACE_DE_LA_LEY_DE_RESCATE}.astro`, import.meta.url)), 'el enlace lleva a una página que existe');
});

test('la home ya no tiene la pausa: ni el estado, ni sus frases, ni la calculadora del IVA suelto', () => {
  for (const fuera of ['useEnPausa', 'enPausa', 'textoAlPortal', 'TEXTO_NEUTRO_DE_LA_PAUSA', 'PAUSAMOS', 'EL_IVA_SIGUE', 'TITULO_EN_PAUSA',
    'cotizacionDelIvaSuelto', 'REAPERTURA_DE_CERTIVEH', 'CORTE_DE_2026_MS', '"En pausa"', 'Pedir mi Devolución de IVA', 'ivaSuelto'])
    assert.ok(!HOME.includes(fuera), fuera);
  // La recepción se dice en la franja y en la sección de la ventana, no además en el hero (M3 de la auditoría, como en la pausa).
  assert.equal(HOME.split('recibimos(').length - 1, 1);
  const hero = HOME.slice(HOME.indexOf('function Hero()'), HOME.indexOf('// ── ', HOME.indexOf('function Hero()') + 10));
  assert.ok(!hero.includes('h-hero-nota') && !hero.includes('recibimos('), 'el hero no repite la franja');
  assert.ok(!HOME.includes('Empezar hoy te deja el trámite andando'), 'la promesa del modal (B5) no vuelve');
});

test('sin facturar no se ofrece: ni en la FAQ, ni en el paso 01, ni en la maqueta del portal', () => {
  const faq = HOME.slice(HOME.indexOf('function FAQ()'), HOME.indexOf('// ── CTA FINAL'));
  assert.ok(faq.includes('"Recibimos solicitudes del certificado UPME solo con la factura de compra: con la cotización del concesionario, por ahora no.'));
  for (const fuera of ['Si aún no te facturan', 'reemplaza la factura', 'Si pediste el certificado con la cotización', 'No, todavía no'])
    assert.ok(!HOME.includes(fuera), fuera);
});

// Las respuestas de la FAQ van duplicadas en el JSON-LD de index.astro y exotics.astro: las mismas, letra por letra.
const PREGUNTAS = ['¿Cuándo puedo radicar mi solicitud?', '¿Qué cambia con la Ley de Rescate?', '¿Qué documentos necesito?',
  '¿Aún no te facturan el carro, o todavía no tienes placa?', '¿Qué pasa si la UPME rechaza mi solicitud?'];
const respuestaDeLaHome = (q) => HOME.match(new RegExp(`\\{ q: "${q.replace(/[?¿()]/g, '\\$&')}",\\s*a: "((?:[^"\\\\]|\\\\.)*)" \\}`))?.[1];
for (const pagina of ['index.astro', 'exotics.astro']) {
  test(`el JSON-LD de ${pagina}: las preguntas de la FAQ con las mismas respuestas que la home`, () => {
    const a = leer(`../src/pages/${pagina}`);
    for (const q of PREGUNTAS) {
      const r = respuestaDeLaHome(q);
      assert.ok(r, `la home no tiene «${q}»`);
      assert.ok(a.includes(`"name": "${q}",`), `${pagina} no tiene «${q}»`);
      assert.ok(a.includes(`"text": "${r}"`), `${pagina}: «${q}» con otra respuesta`);
    }
    assert.ok(!a.includes('certificadoEnPausa') && !a.includes('la-pausa-de-la-upme'));
  });
}

const DIST = new URL('../dist/', import.meta.url);
const hayDist = existsSync(new URL('index.html', DIST));
const ld = (h, tipo) => [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((j) => j['@type'] === tipo);

for (const pagina of ['index.html', 'exotics/index.html']) {
  test(`si hay dist/: el JSON-LD de ${pagina} ofrece el certificado y el paquete`, { skip: !hayDist }, () => {
    const h = readFileSync(new URL(pagina, DIST), 'utf8');
    const app = ld(h, 'SoftwareApplication');
    assert.match(app.description, /^CertiVeh gestiona tu certificado UPME y la devolución de IVA/);
    assert.equal(app.offers.price, '494000');
    assert.equal(app.offers.availability, 'https://schema.org/InStock');
    assert.match(app.offers.description, /^Certificado UPME desde \$494\.000 COP \+ IVA\. Gestión de la devolución de IVA desde \$606\.000 COP \+ IVA\./);
    const howTo = ld(h, 'HowTo');
    assert.equal(howTo.name, 'Cómo obtener el certificado UPME con CertiVeh');
    assert.deepEqual(howTo.step.map((s) => s.name), ['Sube tus documentos', 'Revisa y confirma', 'Solo pagas una vez', 'Hacemos el trámite por ti', 'Recibe tu certificado']);
    assert.ok(!JSON.stringify(howTo).includes('cotización'));
    const faq = ld(h, 'FAQPage');
    assert.ok(faq.mainEntity.some((q) => q.name === '¿Qué cambia con la Ley de Rescate?'));
  });
}

test('si hay dist/: la home prerenderizada ofrece el certificado y dice la recepción, sin la pausa', { skip: !hayDist }, () => {
  const h = readFileSync(new URL('index.html', DIST), 'utf8');
  for (const debe of [
    'La UPME reabre el 1 de febrero de <!-- -->2027',
    'Recibimos tu solicitud del certificado UPME y la radicamos desde el 1 de febrero de 2027, cuando reabre la ventana de la UPME. Verificamos la fecha de la factura de tu vehículo: la Ley de Rescate rige desde el 24 de diciembre de 2026, así que solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.',
    'CertiVeh gestiona el certificado UPME y la devolución de tu IVA ante la DIAN.',
    'Desde $606.000',
    '+ IVA · contratando junto al certificado UPME',
    'Radicación automática UPME',
    '¿Cuánto vale tu beneficio?',
  ]) assert.ok(h.includes(debe), debe);
  assert.equal(h.split('Recibimos tu solicitud del certificado UPME').length - 1, 2, 'la franja y la sección de la ventana, no el hero');
  for (const fuera of ['En pausa', 'en pausa', 'Pausamos', 'pausamos', 'Pedir mi Devolución de IVA', '¿Cuánto te devuelve la DIAN?', 'siguen abiertas', 'h-hero-nota'])
    assert.ok(!h.includes(fuera), fuera);
});

// El barrido: todas las páginas del build, derivadas del árbol (con control del instrumento).
function htmls(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? htmls(p) : n.endsWith('.html') ? [p] : [];
  });
}
test('si hay dist/: ninguna página conserva la pausa ni ofrece pedir el certificado con la cotización', { skip: !hayDist }, () => {
  const paginas = htmls(fileURLToPath(DIST));
  assert.ok(paginas.length > 40, `solo ${paginas.length} páginas: el barrido no llega`);
  assert.ok(paginas.some((p) => p.includes('/blog/')) && paginas.some((p) => p.includes('/vehiculos/')), 'llega al blog y a las fichas');
  const malas = [];
  for (const p of paginas) {
    const h = readFileSync(p, 'utf8').replace(/<script[\s\S]*?<\/script>/g, (s) => (s.includes('application/ld+json') ? s : ''));
    for (const fuera of ['las pausamos', 'pausamos las solicitudes', 'en pausa', 'hasta saber qué pasa con la Ley de Rescate',
      'la cotización del concesionario reemplaza', 'Si aún no te facturan', 'también antes de la factura', 'antes del 1 de enero',
      'o con la cotización del concesionario', 'o de la cotización del concesionario'])
      if (h.includes(fuera)) malas.push(`${p.replace(fileURLToPath(DIST), '')}: ${fuera}`);
    // En el blog, además (B5 de la auditoría): sin «garantiza» y sin el plazo de 24 horas que nadie promete. Las siglas sí van, como
    // «palabra (SIGLA)» (decisión de Julian, CLAUDE.md del repo).
    if (p.includes('/blog/')) {
      const texto = h.replace(/<[^>]+>/g, ' ');
      for (const re of [/garantiza/, /menos de 24 horas/]) if (re.test(texto)) malas.push(`${p.replace(fileURLToPath(DIST), '')}: ${re}`);
    }
  }
  assert.deepEqual(malas, []);
});

test('llms.txt: sin la pausa, con la recepción, la ley y el artículo nuevo', () => {
  const l = leer('../public/llms.txt');
  for (const fuera of ['pausa', 'reemplaza la factura', 'antes del 1 de enero', 'Si se pidió con la cotización', 'por precaución', 'día anterior a la promulgación', 'pendiente de sanción', 'aún no rige']) assert.ok(!l.includes(fuera), fuera);
  for (const debe of ['las radica desde el 1 de febrero de 2027', 'la Ley de Rescate rige desde el 24 de diciembre de 2026, así que solo recibe facturas emitidas hasta el 23 de diciembre de 2026', '## Ley de Rescate (Ley 2646 de 2026, estado al 30 de diciembre de 2026)',
    'https://certiveh.co/blog/ley-de-rescate-aprobada-beneficios-carros-electricos-hibridos/']) assert.ok(l.includes(debe), debe);
});
