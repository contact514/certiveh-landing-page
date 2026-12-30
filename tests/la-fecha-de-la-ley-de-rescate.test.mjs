/**
 * **La fecha de la Ley de Rescate (30-dic-2026, Julian).** La Ley 2646 de 2026 se sancionó y se promulgó el 24 de diciembre de 2026
 * (Diario Oficial No. 53.733) y rige desde su promulgación (art. 166). Regla de CertiVeh: solo se reciben facturas emitidas hasta el
 * 23 de diciembre de 2026, inclusive; la del 24 en adelante, no. Ya no hay «un día de margen» ni «por precaución», y nada dice que
 * la ley esté pendiente de sanción.
 *
 * Aquí: (1) un barrido de la fuente (todo `src/`, derivado del árbol, y `public/llms.txt`) sin las frases viejas, con control de que
 * el barrido llega; (2) los textos canónicos en sus sitios; (3) la FAQ visible de la ley == su JSON-LD en index y exotics; (4) si
 * hay dist/, el mismo barrido sobre el HTML construido.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const leer = (f) => readFileSync(join(RAIZ, f), 'utf8');

const VIEJAS = [
  'día de margen', 'dia de margen', 'por precaución', 'Por precaución', 'día anterior a la promulgación', 'día que precede a la promulgación',
  'falta su sanción', 'falta la sanción', 'pendiente de sanción', 'sin sancionar', 'Falta que se sancione', 'Falta que el Presidente la sancione',
  'Mientras la ley no se haya promulgado', 'Hasta que la ley se promulgue', 'Cuando se conozca la fecha', 'que aún no rige',
];

const LARGA = 'La Ley de Rescate rige desde el 24 de diciembre de 2026, así que solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.';
const FRANJA = 'Verificamos la fecha de la factura de tu vehículo: la Ley de Rescate rige desde el 24 de diciembre de 2026, así que solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.';

function ficheros(dir, ext) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? ficheros(p, ext) : ext.some((e) => n.endsWith(e)) ? [p] : [];
  });
}

test('barrido de la fuente: ningún fichero de src/ ni public/llms.txt dice las frases viejas', () => {
  const lista = [...ficheros(join(RAIZ, 'src'), ['.astro', '.ts', '.tsx', '.js', '.mjs', '.json', '.md', '.css']), join(RAIZ, 'public/llms.txt')];
  assert.ok(lista.length > 80, `solo ${lista.length} ficheros: el barrido no llega`);
  assert.ok(lista.some((p) => p.includes('/pages/blog/')) && lista.some((p) => p.endsWith('CertiVehLandingComplete.tsx')) && lista.some((p) => p.endsWith('llms.txt')));
  const malas = [];
  for (const p of lista) {
    const t = readFileSync(p, 'utf8');
    for (const v of VIEJAS) if (t.includes(v)) malas.push(`${relative(RAIZ, p)}: «${v}»`);
  }
  assert.deepEqual(malas, []);
});

test('el control del barrido: si una frase vieja vuelve, la encuentra', () => {
  const t = 'Verificamos la fecha de la factura de tu vehículo: por precaución, no recibimos facturas emitidas desde el día anterior a la promulgación de la Ley de Rescate.';
  assert.ok(VIEJAS.some((v) => t.includes(v)));
});

test('los textos canónicos, en sus sitios', () => {
  assert.ok(leer('src/lib/la-ventana-upme.ts').includes(`export const LA_FACTURA = '${FRANJA}';`));
  assert.ok(leer('src/app/components/FranjaDeLaPausaUpme.astro').includes(`<p class="cv-pu-letra">${FRANJA} <a`));
  const home = leer('src/app/components/CertiVehLandingComplete.tsx');
  assert.ok(home.includes('"Factura emitida hasta el 23 de diciembre de 2026", "Persona o empresa; con leasing, el locatario"'));
  assert.ok(home.includes('"Factura emitida hasta el 23 de diciembre de 2026 y con menos de 4 años y 11 meses"'));
  const llms = leer('public/llms.txt');
  assert.ok(llms.includes('Se sancionó y se promulgó el 24 de diciembre de 2026 en el Diario Oficial No. 53.733: es la Ley 2646 de 2026.'));
  assert.ok(llms.includes('solo recibe facturas emitidas hasta el 23 de diciembre de 2026'));
  assert.ok(leer('src/app/components/CamilaChat.tsx').includes('solo recibimos facturas emitidas hasta el 23 de diciembre de 2026; la del 24 de diciembre en adelante, no.'));
  // Los CTA del blog: la frase larga (con o sin enlace en «Ley de Rescate»).
  const blogs = ficheros(join(RAIZ, 'src/pages/blog'), ['.astro']);
  const conLaRegla = blogs.filter((p) => readFileSync(p, 'utf8').replace(/<a [^>]*>(Ley de Rescate)<\/a>/g, '$1').includes(LARGA.slice(4)));
  assert.ok(conLaRegla.length >= 17, `solo ${conLaRegla.length} artículos con la regla`);
  // Nunca la fecha mal: ni «hasta el 24» ni «desde el 25».
  for (const p of [...blogs, join(RAIZ, 'public/llms.txt'), join(RAIZ, 'src/pages/terminos-y-condiciones.astro'), join(RAIZ, 'src/app/components/CertiVehLandingComplete.tsx')]) {
    const t = readFileSync(p, 'utf8');
    for (const mala of ['hasta el 24 de diciembre de 2026', 'desde el 25 de diciembre de 2026', 'promulgó el 25', 'rige desde el 25'])
      assert.ok(!t.includes(mala), `${relative(RAIZ, p)}: ${mala}`);
  }
});

const respuestaDeLaHome = () => {
  const home = leer('src/app/components/CertiVehLandingComplete.tsx');
  return home.match(/\{ q: "¿Qué cambia con la Ley de Rescate\?", a: "((?:[^"\\]|\\.)*)" \}/)?.[1];
};
test('la FAQ de la ley: la respuesta visible dice la promulgación y la regla, y el JSON-LD de index y exotics es idéntico', () => {
  const a = respuestaDeLaHome();
  assert.ok(a);
  assert.ok(a.startsWith('La Ley de Rescate (Ley 2646 de 2026) se promulgó el 24 de diciembre de 2026 (Diario Oficial 53.733) y rige desde ese día.'));
  assert.ok(a.includes('solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.'));
  for (const pagina of ['src/pages/index.astro', 'src/pages/exotics.astro']) {
    const fuente = leer(pagina);
    const bloque = [...fuente.matchAll(/set:html=\{JSON\.stringify\(([\s\S]*?)\)\}\s*\/>/g)].map((m) => m[1]).find((b) => b.includes('"FAQPage"'));
    const faq = new Function(`return (${bloque})`)();
    const q = faq.mainEntity.find((p) => p.name === '¿Qué cambia con la Ley de Rescate?');
    assert.ok(q, pagina);
    assert.equal(q.acceptedAnswer.text, new Function(`return "${a}"`)(), pagina);
  }
});

const DIST = join(RAIZ, 'dist');
test('si hay dist/: ninguna página construida dice las frases viejas, y la home y los términos dicen la regla', { skip: !existsSync(join(DIST, 'index.html')) }, () => {
  const paginas = ficheros(DIST, ['.html']);
  assert.ok(paginas.length > 40, `solo ${paginas.length} páginas`);
  const malas = [];
  for (const p of paginas) {
    const t = readFileSync(p, 'utf8');
    for (const v of VIEJAS) if (t.includes(v)) malas.push(`${relative(DIST, p)}: «${v}»`);
  }
  assert.deepEqual(malas, []);
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  assert.ok(home.includes(FRANJA));
  assert.ok(home.includes('Factura emitida hasta el 23 de diciembre de 2026'));
  const tc = readFileSync(join(DIST, 'terminos-y-condiciones/index.html'), 'utf8').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.ok(tc.includes('haya sido emitida hasta el 23 de diciembre de 2026, inclusive.'));
});

/**
 * Ronda 1 de la auditoría legal (30-dic-2026): los mutantes que vivían. Sin distinguir mayúsculas; cualquier «rige desde el N»,
 * «se promulgó el N» o «vigente desde el N» de diciembre con N ≠ 24; cualquier «Diario Oficial (No.) N» con N ≠ 53.733; «pendiente de
 * promulgación»; «quitaría» fuera del análisis histórico del art. 66/69; la nota del 30-dic en los blogs de la ley; y el art. 60 en llms.txt.
 */
test('ronda 1: la fecha, el Diario y el estado de la ley, sin variantes que se escapen', () => {
  const lista = [...ficheros(join(RAIZ, 'src'), ['.astro', '.ts', '.tsx', '.js', '.mjs', '.json', '.md']), join(RAIZ, 'public/llms.txt')];
  assert.ok(lista.length > 80);
  const malas = [];
  for (const p of lista) {
    const t = readFileSync(p, 'utf8');
    const r = relative(RAIZ, p);
    if (r.startsWith('tests/')) continue;
    const bajo = t.toLowerCase();
    for (const v of VIEJAS) if (bajo.includes(v.toLowerCase())) malas.push(`${r}: «${v}»`);
    for (const v of ['pendiente de promulgación', 'pendiente de promulgacion', 'hasta el 24 de diciembre de 2026', 'desde el 25 de diciembre de 2026'])
      if (bajo.includes(v)) malas.push(`${r}: «${v}»`);
    for (const m of t.matchAll(/(rige desde el|se promulgó el|promulgada el|vigente desde el|promulgó el)\s+(\d{1,2}) de diciembre de 2026/gi))
      if (m[2] !== '24') malas.push(`${r}: «${m[0]}»`);
    for (const m of t.matchAll(/Diario Oficial(?: No\.)?\s+(\d{2}\.?\d{3})/g))
      if (m[1].replace('.', '') !== '53733') malas.push(`${r}: «${m[0]}»`);
    if (!r.endsWith('articulo-66-ley-de-rescate-carros-electricos-hibridos.astro') && !r.endsWith('ley-de-rescate-iva-carros-electricos-hibridos-ley-1715.astro') && /quitar[ií]a/i.test(t))
      malas.push(`${r}: «quitaría» fuera del análisis histórico`);
  }
  assert.deepEqual(malas, []);
  // El control: el barrido ve las variantes.
  assert.ok(/(rige desde el)\s+(\d{1,2}) de diciembre de 2026/i.test('Rige desde el 25 de diciembre de 2026') );
});

test('ronda 1: la nota del 30-dic en los blogs de la ley, y el art. 60 con su ley en llms.txt', () => {
  for (const b of ['articulo-66-ley-de-rescate-carros-electricos-hibridos', 'certificado-upme-antes-de-comprar-factura-sin-iva', 'cierre-ventana-upme-15-diciembre-2026',
    'ley-de-rescate-aprobada-beneficios-carros-electricos-hibridos', 'ley-de-rescate-iva-carros-electricos-hibridos-ley-1715'])
    assert.ok(leer(`src/pages/blog/${b}.astro`).includes('Actualización del 30 de diciembre de 2026'), b);
  const llms = leer('public/llms.txt');
  assert.ok(/art[ií]culo 60/.test(llms) && !/art[ií]culo 6[1-9]\b[^.]*Ley 1715/.test(llms));
  assert.ok(llms.includes('Ley 2646 de 2026') && llms.includes('53.733'));
});

/**
 * Ronda 2 de la auditoría (30-dic-2026). (a) Ninguna fecha de factura distinta de la regla: nunca «antes del 23 de diciembre de 2026»;
 * junto a «factura» (150 caracteres a cada lado), «hasta el N de diciembre de 2026» solo con N = 23 y «antes del N…» solo con N = 24.
 * (b) Cualquier fórmula de vigencia o promulgación con cualquier día de cualquier mes de 2026 o 2027 dice el 24 de diciembre de 2026.
 * (c) Nunca «desde el 1 de enero de 2027» cerca de «Ley de Rescate» (la ley rige desde su promulgación, no desde una fecha fija).
 * Las excepciones son de OTRAS cosas, con su motivo, y cada una se cuenta para que no se vuelva un comodín.
 */
const EXCEPCIONES_DE_FECHA = [
  // El Reglamento del Código Win Win (Términos): su versión 1.0 rige desde el 14 de mayo de 2026. No es la Ley de Rescate.
  { fichero: 'src/pages/terminos-y-condiciones.astro', texto: 'vigente desde el 14 de mayo de 2026', veces: 2 },
  { fichero: 'src/pages/terminos-y-condiciones.astro', texto: 'rige desde el 14 de mayo de 2026', veces: 1 },
  // El Comunicado DIAN 152: no hace falta PEDIR la devolución antes del 31-dic-2026 (plazo para radicar, no fecha de la factura).
  { fichero: 'src/pages/blog/ley-de-rescate-aprobada-beneficios-carros-electricos-hibridos.astro', texto: 'hacerlo antes del 31 de diciembre de 2026', veces: 1 },
  { fichero: 'public/llms.txt', texto: 'hacerlo antes del 31 de diciembre de 2026', veces: 1 },
];
const VIGENCIA = /(rige desde el|entró en vigor el|en vigor desde el|vigente desde el|en vigencia desde el|aplica desde el|se promulgó el|promulgada el)\s+(\d{1,2}) de ([a-záéíóú]+) de (2026|2027)/gi;
/** Las fechas malas de un texto (sin las excepciones permitidas en ese fichero). */
function fechasMalas(t, r) {
  const permitidas = EXCEPCIONES_DE_FECHA.filter((e) => e.fichero === r).map((e) => e.texto.toLowerCase());
  const permitida = (i, largo) => permitidas.some((p) => {
    const bajo = t.toLowerCase();
    for (let j = bajo.indexOf(p); j !== -1; j = bajo.indexOf(p, j + 1)) if (j <= i && i + largo <= j + p.length) return true;
    return false;
  });
  const malas = [];
  if (/antes del 23 de diciembre de 2026/i.test(t)) malas.push('«antes del 23 de diciembre de 2026»');
  for (const m of t.matchAll(/(hasta el|antes del)\s+(\d{1,2}) de diciembre de 2026/gi)) {
    const v = t.slice(Math.max(0, m.index - 150), m.index + m[0].length + 150).toLowerCase();
    if (!v.includes('factura')) continue;
    const bien = m[1].toLowerCase() === 'hasta el' ? '23' : '24';
    if (m[2] !== bien && !permitida(m.index, m[0].length)) malas.push(`«${m[0]}» junto a «factura»`);
  }
  for (const m of t.matchAll(VIGENCIA))
    if (!(m[2] === '24' && m[3].toLowerCase() === 'diciembre' && m[4] === '2026') && !permitida(m.index, m[0].length)) malas.push(`«${m[0]}»`);
  for (const m of t.matchAll(/desde el 1 de enero de 2027/gi))
    if (/ley de rescate/i.test(t.slice(Math.max(0, m.index - 300), m.index + m[0].length + 300))) malas.push(`«${m[0]}» cerca de «Ley de Rescate»`);
  return malas;
}
test('ronda 2: ninguna fecha de factura, de vigencia ni de promulgación distinta de la regla, en src/ y llms.txt', () => {
  const lista = [...ficheros(join(RAIZ, 'src'), ['.astro', '.ts', '.tsx', '.js', '.mjs', '.json', '.md']), join(RAIZ, 'public/llms.txt')];
  assert.ok(lista.length > 80);
  const malas = [];
  for (const p of lista) {
    const r = relative(RAIZ, p);
    for (const m of fechasMalas(readFileSync(p, 'utf8'), r)) malas.push(`${r}: ${m}`);
  }
  assert.deepEqual(malas, []);
  // Las excepciones existen tal cual y no más veces (si desaparecen o se multiplican, se revisan).
  for (const e of EXCEPCIONES_DE_FECHA) {
    const n = leer(e.fichero).toLowerCase().split(e.texto.toLowerCase()).length - 1;
    assert.equal(n, e.veces, `${e.fichero}: «${e.texto}» ${n} veces`);
  }
});
test('ronda 2, el control: los mutantes no pasan', () => {
  for (const t of [
    'solo recibimos facturas emitidas antes del 23 de diciembre de 2026.',
    'solo recibimos facturas emitidas hasta el 22 de diciembre de 2026.',
    'la factura debe ser de antes del 25 de diciembre de 2026.',
    'La Ley de Rescate entró en vigor el 25 de diciembre de 2026.',
    'La ley está vigente desde el 1 de enero de 2027.',
    'La Ley 2646 aplica desde el 26 de diciembre de 2026.',
    'La Ley de Rescate cambia las reglas desde el 1 de enero de 2027.',
    'promulgada el 23 de diciembre de 2026',
  ]) assert.ok(fechasMalas(t, 'x').length > 0, t);
  assert.deepEqual(fechasMalas('Solo recibimos facturas emitidas hasta el 23 de diciembre de 2026; la ley rige desde el 24 de diciembre de 2026.', 'x'), []);
  assert.deepEqual(fechasMalas('Una factura emitida antes del 24 de diciembre de 2026.', 'x'), []);
});

test('r4 (M4): la renta no se ata a la fecha por una anáfora («A esos vehículos…» tras «facturados desde el 24»)', () => {
  for (const r of ['src/pages/vehiculos/[slug].astro', 'src/pages/vehiculos/index.astro']) {
    assert.ok(!/A esos vehículos[^.]{0,80}renta/.test(leer(r)), r);
    assert.ok(leer(r).includes('La Ley de Rescate (artículo 60) también quita la deducción en renta a los vehículos livianos de uso particular; como la renta es un impuesto de periodo, desde cuándo aplica a tu declaración lo revisas con tu contador.'), r);
  }
  assert.ok(!leer('src/pages/blog/resolucion-upme-400-2026-ventana-continua-certificado.astro').includes('beneficios tributarios (para vehículos livianos de uso particular, solo con factura hasta el 23'));
});

test('ronda 2: las fichas de vehículo dicen la condición de la fecha en la FAQ visible, en su JSON-LD y bajo el beneficio', () => {
  const f = leer('src/pages/vehiculos/[slug].astro');
  // C1 (auditoría final): el IVA con la fecha de la factura; la renta sin fecha propia (impuesto de periodo, art. 338).
  const IVA = 'Para los vehículos livianos de uso particular, la Ley de Rescate quita la Devolución de IVA a los facturados desde el 24 de diciembre de 2026: solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.';
  const RENTA = 'La Ley de Rescate (artículo 60) también quita la deducción en renta a los vehículos livianos de uso particular; como la renta es un impuesto de periodo, desde cuándo aplica a tu declaración lo revisas con tu contador.';
  const RENTA_SOLA = 'Para los vehículos livianos de uso particular, la Ley de Rescate (artículo 60) quita la deducción en renta: desde cuándo aplica a tu declaración, revísalo con tu contador.';
  const CONDICION = `${IVA} ${RENTA}`;
  assert.ok(f.includes(`const LA_LEY_Y_EL_IVA = '${IVA}';`));
  assert.ok(f.includes(`const LA_LEY_Y_LA_RENTA = '${RENTA}';`));
  assert.ok(f.includes('const LA_CONDICION_DE_LA_LEY = `${LA_LEY_Y_EL_IVA} ${LA_LEY_Y_LA_RENTA}`;'));
  assert.ok(f.includes('en Colombia. ${LA_CONDICION_DE_LA_LEY}`;'));
  assert.ok(f.includes('discriminada como IVA en tu factura. ${LA_LEY_Y_EL_IVA}`;'));
  assert.ok(f.includes(`desde la entrada en operación del vehículo. ${RENTA_SOLA}\`;`));
  // La FAQ visible y el JSON-LD salen de las mismas constantes.
  for (const c of ['faqElegible', 'faqIva', 'faqRenta']) {
    assert.ok(f.includes(`text: ${c},`), `JSON-LD sin ${c}`);
    assert.ok(new RegExp(`<div class="v-faq-body" id="v-faq-\\d">\\{${c}\\}</div>`).test(f), `FAQ visible sin ${c}`);
  }
  assert.ok(f.includes('(incluye base gravable en renta). {LA_CONDICION_DE_LA_LEY}</div>'));
  assert.ok(!/es elegible para los beneficios tributarios que otorga el certificado UPME en Colombia\.`/.test(f), 'la FAQ sin la condición');
  // En el HTML construido, las 16 fichas.
  const dist = join(DIST, 'vehiculos');
  if (!existsSync(dist)) return;
  const fichas = readdirSync(dist).filter((n) => existsSync(join(dist, n, 'index.html')));
  assert.equal(fichas.length, 16, `${fichas.length} fichas`);
  for (const n of fichas) {
    const html = readFileSync(join(dist, n, 'index.html'), 'utf8');
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((j) => j['@type'] === 'FAQPage');
    assert.ok(ld, n);
    const visibles = [...html.matchAll(/<div class="v-faq-body" id="v-faq-(\d)">([\s\S]*?)<\/div>/g)].map((m) => m[2].replace(/<[^>]+>/g, '').replace(/&#36;/g, '$'));
    const textoLd = ld.mainEntity.map((q) => q.acceptedAnswer.text);
    for (const i of [0, 1, 2]) assert.equal(visibles[i], textoLd[i], `${n}: la pregunta ${i + 1}`);
    assert.ok(textoLd[0].endsWith(CONDICION), n);
    assert.ok(textoLd[1].endsWith(IVA) && textoLd[2].endsWith(RENTA_SOLA), n);
    assert.ok(html.includes(CONDICION), `${n}: bajo el beneficio`);
  }
});

test('ronda 2: el blog de la factura sin IVA, sin «Vas a comprar» y con el CTA de quien ya compró', () => {
  const b = leer('src/pages/blog/certificado-upme-antes-de-comprar-factura-sin-iva.astro');
  assert.ok(!/vas a comprar/i.test(b) && !/voy%20a%20comprar/i.test(b));
  assert.ok(b.includes('<p><strong>¿Ya compraste?</strong> Si tu factura es de hasta el 23 de diciembre de 2026, tramitamos tu certificado UPME y tu Devolución de IVA (5% del valor del vehículo).'));
  assert.ok(b.includes('Para los vehículos livianos de uso particular, la Ley de Rescate quita también la deducción en renta (artículo 60): desde cuándo aplica a tu declaración, revísalo con tu contador.'));
  assert.ok(!b.includes('te sirve igual'));
  // El art. 66: su descripción (la de Google) ya no habla en condicional.
  const a66 = leer('src/pages/blog/articulo-66-ley-de-rescate-carros-electricos-hibridos.astro');
  const desc = a66.match(/description="([^"]*)"/)[1];
  assert.ok(!/quitar[ií]a|aplicar[ií]a/.test(desc) && desc.includes('artículo 60 de la Ley 2646 de 2026'));
  assert.ok(!/quitar[ií]a|aplicar[ií]a/.test(a66.match(/<div class="banner-subtitle">([\s\S]*?)<\/div>/)[1]));
});

/**
 * La nota de la Ley de Rescate arriba de cada artículo del blog que habla de la exclusión del IVA, de su devolución o de la deducción
 * en renta (30-dic-2026). El conjunto sale del árbol; vale la nota compartida (`NotaDeLaLeyDeRescate.astro`) o la nota propia de los
 * blogs de la ley. En la fuente, como primer bloque de `.article-body`; en dist/, el texto antes del primer párrafo del cuerpo.
 */
const HABLA_DE_LOS_BENEFICIOS = /exclusi[óo]n del IVA|devoluci[óo]n (?:del |de )?IVA|deducci[óo]n (?:del 50\s?% )?en (?:la )?renta/i;
const NOTA_COMPARTIDA = 'La Ley de Rescate (Ley 2646 de 2026) rige desde el 24 de diciembre de 2026: su artículo 60 quita la exclusión del IVA y la deducción en renta de la Ley 1715 a los vehículos eléctricos e híbridos livianos de uso particular.';
test('la nota de la Ley de Rescate: arriba de cada artículo del blog que habla de los beneficios', () => {
  const blogs = ficheros(join(RAIZ, 'src/pages/blog'), ['.astro']).filter((p) => !p.endsWith('/index.astro'));
  const conBeneficios = blogs.filter((p) => HABLA_DE_LOS_BENEFICIOS.test(readFileSync(p, 'utf8')));
  // Control: el barrido llega y el filtro no deja fuera los que sabemos.
  assert.ok(blogs.length >= 20, `solo ${blogs.length} artículos`);
  for (const s of ['flotas-electricas-hibridas-beneficios-tributarios-empresas', 'cita-dian-devolucion-iva-carro-electrico-hibrido', 'deduccion-renta-vehiculo-electrico-hibrido-colombia', 'resolucion-upme-400-2026-ventana-continua-certificado'])
    assert.ok(conBeneficios.some((p) => p.endsWith(`/${s}.astro`)), s);
  assert.ok(conBeneficios.length >= 19, `solo ${conBeneficios.length} con los beneficios`);
  const sinNota = [];
  for (const p of conBeneficios) {
    const t = readFileSync(p, 'utf8');
    const cuerpo = t.indexOf('<div class="article-body">');
    const primero = t.slice(cuerpo + '<div class="article-body">'.length).trimStart();
    const compartida = /^<NotaDeLaLeyDeRescate(?: flotas)? \/>/.test(primero) && t.includes("import NotaDeLaLeyDeRescate from '../../app/components/NotaDeLaLeyDeRescate.astro';");
    // La nota propia de un blog de la ley: antes del primer <h2> del cuerpo (en `ley-1715` va justo detrás del párrafo de entrada).
    const h2 = primero.indexOf('<h2');
    const propia = /<div class="callout red">\s*<strong>Actualización del 30 de diciembre de 2026\.<\/strong>/.test(primero.slice(0, h2 < 0 ? 3000 : h2));
    if (!compartida && !propia) sinNota.push(relative(RAIZ, p));
    if (compartida && !t.includes('dateModified="2026-12-30"')) sinNota.push(`${relative(RAIZ, p)}: dateModified`);
  }
  assert.deepEqual(sinNota, []);
  // El componente: su texto, el de las flotas, y la pieza de las notas de la ley.
  const c = leer('src/app/components/NotaDeLaLeyDeRescate.astro');
  assert.ok(c.includes(`const NOTA_DE_LA_LEY = '${NOTA_COMPARTIDA}';`));
  assert.ok(c.includes("  : 'Lo que sigue vale para las facturas emitidas hasta el 23 de diciembre de 2026 (y para el gas natural, al que no aplica).';"));
  assert.ok(c.includes('<div class="callout red" data-nota-de-la-ley-de-rescate><strong>Actualización del 30 de diciembre de 2026.</strong> {NOTA_DE_LA_LEY} {resto}</div>'));
  assert.equal(leer('src/pages/blog/flotas-electricas-hibridas-beneficios-tributarios-empresas.astro').split('<NotaDeLaLeyDeRescate flotas />').length, 2);
  // En dist/: cada página con la nota antes del primer párrafo del cuerpo.
  if (!existsSync(join(DIST, 'blog'))) return;
  const malas = [];
  for (const p of conBeneficios) {
    const slug = p.split('/').pop().replace(/\.astro$/, '');
    const html = readFileSync(join(DIST, 'blog', slug, 'index.html'), 'utf8');
    const cuerpo = html.indexOf('class="article-body"');
    const nota = html.indexOf('<strong>Actualización del 30 de diciembre de 2026.</strong>', cuerpo);
    const h2 = html.indexOf('<h2', cuerpo);
    if (cuerpo < 0 || nota < 0 || (h2 >= 0 && nota > h2)) malas.push(slug);
    // La nota compartida, antes del primer párrafo del cuerpo y con su texto entero.
    const compartida = html.indexOf('data-nota-de-la-ley-de-rescate', cuerpo);
    if (compartida >= 0 && (compartida > html.indexOf('<p', cuerpo) || !html.includes(NOTA_COMPARTIDA))) malas.push(`${slug}: la compartida`);
  }
  assert.deepEqual(malas, []);
});

/**
 * C1 de la auditoría final (30-dic-2026): la renta es un impuesto de periodo (art. 338 de la Constitución, explicado en
 * `ley-de-rescate-aprobada…`), así que ninguna frase ata la deducción en renta a la fecha de la factura: ni «facturados desde…», ni
 * «desde el 24 de diciembre» (salvo la vigencia de la ley: «rige/vigente desde el 24»), ni «hasta el 23 de diciembre». Se mira la
 * MISMA oración (cortada en «. », fin de párrafo, de fila de tabla o de viñeta; una fila entera cuenta como una oración), hasta 120 caracteres a cada lado de «deducción en renta» o
 * «deducir en renta». Lo del IVA sí va con la fecha de la factura.
 */
const LA_RENTA = /deduc(?:ción|cion|ir)(?: del 50\s?%)? en (?:la )?renta/gi;
const FECHA_DE_FACTURA = /facturad[oa]s? desde|(?<!(?:rige|vigente|en vigor|en vigencia|que rige)\s)desde el 24 de diciembre|hasta el 23 de diciembre/i;
// Sin excepciones hoy (revisado 30-dic-2026). La tabla «Tu factura / … / Deducción en renta» de la Ley de Rescate aprobada no casa:
// su cabecera es otra fila (`</tr>` corta) y sus celdas no dicen «deducción en renta». Una excepción futura va aquí, con su motivo.
const EXCEPCIONES_DE_LA_RENTA = [];
function rentaConFecha(t, r) {
  const permitidas = EXCEPCIONES_DE_LA_RENTA.filter((e) => e.fichero === r);
  const malas = [];
  for (const m of t.matchAll(LA_RENTA)) {
    if (permitidas.some((e) => t.slice(Math.max(0, m.index - 4), m.index + m[0].length + 5) === e.texto)) continue;
    const antes = t.slice(Math.max(0, m.index - 120), m.index);
    const despues = t.slice(m.index + m[0].length, m.index + m[0].length + 120);
    const corte = /\.\s|<\/(?:p|li|tr)>|\n\s*-\s|\n\s*\n/g;
    const ini = [...antes.matchAll(corte)].pop();
    const fin = despues.search(corte);
    const oracion = antes.slice(ini ? ini.index + ini[0].length : 0) + m[0] + (fin < 0 ? despues : despues.slice(0, fin));
    if (FECHA_DE_FACTURA.test(oracion)) malas.push(`«${oracion.replace(/\s+/g, ' ').trim()}»`);
  }
  return malas;
}
test('C1: ninguna frase ata la deducción en renta a la fecha de la factura, en src/ y llms.txt', () => {
  const lista = [...ficheros(join(RAIZ, 'src'), ['.astro', '.ts', '.tsx', '.js', '.mjs', '.json', '.md']), join(RAIZ, 'public/llms.txt')];
  assert.ok(lista.length > 80 && lista.some((p) => p.includes('/vehiculos/')) && lista.some((p) => p.endsWith('llms.txt')));
  const malas = [];
  let vistas = 0;
  for (const p of lista) {
    const t = readFileSync(p, 'utf8');
    vistas += [...t.matchAll(LA_RENTA)].length;
    for (const m of rentaConFecha(t, relative(RAIZ, p))) malas.push(`${relative(RAIZ, p)}: ${m}`);
  }
  assert.ok(vistas > 40, `solo ${vistas} menciones de la deducción en renta: el barrido no llega`);
  assert.deepEqual(malas, []);
  for (const e of EXCEPCIONES_DE_LA_RENTA) assert.equal(leer(e.fichero).split(e.texto).length - 1, e.veces, e.texto);
  // En dist/, las fichas (los textos salen de constantes y plantillas).
  if (existsSync(join(DIST, 'vehiculos'))) {
    const fichas = ficheros(join(DIST, 'vehiculos'), ['.html']);
    assert.ok(fichas.length >= 17);
    for (const p of fichas) for (const m of rentaConFecha(readFileSync(p, 'utf8'), 'dist')) malas.push(`${relative(DIST, p)}: ${m}`);
    assert.deepEqual(malas, []);
  }
});
test('C1, el control: los mutantes no pasan y la vigencia de la ley sí', () => {
  for (const t of [
    'Para los vehículos livianos de uso particular facturados desde el 24 de diciembre de 2026, la Ley de Rescate quita también la deducción en renta (artículo 60).',
    'Si tu factura es de hasta el 23 de diciembre de 2026, conservas la deducción en renta.',
    'La deducción en renta no aplica desde el 24 de diciembre de 2026.',
    'Puedes deducir en renta el 50% si tu factura es de hasta el 23 de diciembre de 2026.',
    '<td>Hasta el 23 de diciembre de 2026</td> la deducción en renta, con el certificado.',
  ]) assert.ok(rentaConFecha(t, 'x').length > 0, t);
  for (const t of [
    'La Ley de Rescate rige desde el 24 de diciembre de 2026: su artículo 60 quita la exclusión del IVA y la deducción en renta.',
  ]) assert.deepEqual(rentaConFecha(t, 'x'), [], t);
});
