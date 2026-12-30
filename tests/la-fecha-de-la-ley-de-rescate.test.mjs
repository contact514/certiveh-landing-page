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
