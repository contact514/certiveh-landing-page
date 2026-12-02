/**
 * **El FAQ que se ve y el FAQ que lee Google dicen lo mismo** (1-dic-2026, «¿Qué documentos necesito?»).
 *
 * La lista de `FAQ()` en `CertiVehLandingComplete.tsx` es la fuente. Su copia en el JSON-LD `FAQPage` de `index.astro` y de
 * `exotics.astro` se escribe a mano, y el 27-nov la respuesta de los documentos cambió en la home y quedó vieja en las dos
 * copias. La ficha de cada modelo (`vehiculos/[slug].astro`) tiene su propio FAQ, visible y en JSON-LD, y la pregunta de los
 * documentos tiene que decir ahí, palabra por palabra, lo mismo que en la home (y que en el portal, `ServiceInfo.tsx`).
 *
 * Se lee la fuente: el acordeón de la home solo pinta la respuesta abierta, así que el `dist` no la trae entera.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), 'utf8');

/** Las preguntas visibles de la home, tal como las declara `FAQ()`. */
function faqVisible() {
  const fuente = leer('src/app/components/CertiVehLandingComplete.tsx');
  const inicio = fuente.indexOf('const items = [', fuente.indexOf('function FAQ()'));
  const fin = fuente.indexOf('\n  ];', inicio);
  assert.ok(inicio > 0 && fin > inicio, 'no encontré la lista `items` de FAQ()');
  // Solo literales de texto y comentarios: se evalúa como JavaScript tal cual.
  const items = new Function(`return ${fuente.slice(inicio + 'const items = '.length, fin + 4)}`)();
  assert.ok(items.length >= 10, `FAQ() trae ${items.length} preguntas`);
  return items.map(({ q, a }) => [q, a]);
}

/** Las preguntas del bloque `FAQPage` de una página de Astro con el JSON-LD escrito en el propio `.astro`. */
function faqDelJsonLd(ruta) {
  const fuente = leer(ruta);
  const bloques = [...fuente.matchAll(/set:html=\{JSON\.stringify\(([\s\S]*?)\)\}\s*\/>/g)]
    .map((m) => m[1])
    .filter((b) => b.includes('"FAQPage"'));
  assert.equal(bloques.length, 1, `${ruta} debería tener un solo bloque FAQPage`);
  const faq = new Function(`return (${bloques[0]})`)();
  return faq.mainEntity.map((p) => [p.name, p.acceptedAnswer.text]);
}

for (const ruta of ['src/pages/index.astro', 'src/pages/exotics.astro']) {
  test(`🔴 el JSON-LD de ${ruta} es el FAQ visible, pregunta por pregunta y palabra por palabra`, () => {
    assert.deepEqual(faqDelJsonLd(ruta), faqVisible());
  });
}

test('🔴 la ficha de cada modelo dice lo mismo que la home en «¿Qué documentos necesito?», visible y en JSON-LD', () => {
  const home = new Map(faqVisible()).get('¿Qué documentos necesito?');
  assert.ok(home, 'la home ya no tiene la pregunta de los documentos');
  const ficha = leer('src/pages/vehiculos/[slug].astro');
  const ld = ficha.match(/name: '¿Qué documentos necesito\?',\s*acceptedAnswer: \{\s*'@type': 'Answer',\s*text: '([^']*)'/);
  assert.ok(ld, 'no encontré la pregunta de los documentos en el JSON-LD de la ficha');
  assert.equal(ld[1], home);
  const visible = ficha.match(/<span>¿Qué documentos necesito\?<\/span>[\s\S]*?<div class="v-faq-body"[^>]*>([^<]*)<\/div>/);
  assert.ok(visible, 'no encontré la pregunta de los documentos en el FAQ visible de la ficha');
  assert.equal(visible[1], home);
});

test('🔴 «¿Qué documentos necesito?» separa el certificado UPME de la devolución de IVA y no pide la tarjeta', () => {
  const a = new Map(faqVisible()).get('¿Qué documentos necesito?');
  assert.match(a, /^Para el certificado UPME, /);
  assert.match(a, /el RUT de la empresa no se pide para el certificado\./);
  assert.match(a, /Para la devolución de IVA se suman tu RUT, si todavía no lo has subido, y el certificado bancario/);
  assert.match(a, /si eres empresa, también el certificado de cámara de comercio del mismo mes en que se radica\./);
  assert.match(a, /la tarjeta de propiedad no hace falta/);
  assert.doesNotMatch(a, /solo se pide para la devolución/);
  assert.doesNotMatch(a, /[—–]/);
});
