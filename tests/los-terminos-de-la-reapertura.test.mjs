/**
 * **Los Términos tras la reapertura de la recepción UPME** (decisión de Julian del 22-dic-2026: «ajustarlo yo ya»).
 *
 * Desde el 22-dic-2026 el Operador recibe y cobra solicitudes del certificado con la ventana de la UPME cerrada y las radica
 * desde el 1-feb-2027 (Res. UPME 563 de 2026, num. 6.1); la modalidad sin facturar no recibe solicitudes nuevas (las pagadas
 * siguen con el art. XII-A); y solo se reciben solicitudes con la factura emitida hasta el 23-dic-2026 (la Ley 2646 de 2026, de
 * Rescate, se promulgó el 24-dic-2026 en el Diario Oficial 53.733; decisión de Julian del 30-dic-2026), sin decir nada de la renta. Aquí se fija que la página lo dice, en la
 * fuente y en el HTML construido, y que no vuelven las frases que dejaron de ser verdad.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const FUENTE = readFileSync(new URL('../src/pages/terminos-y-condiciones.astro', import.meta.url), 'utf8');
const HTML_URL = new URL('../dist/terminos-y-condiciones/index.html', import.meta.url);
const plano = (t) => t.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const textos = () => {
  const t = [plano(FUENTE)];
  if (existsSync(HTML_URL)) t.push(plano(readFileSync(HTML_URL, 'utf8')));
  return t;
};

test('dice la recepción con la ventana cerrada, el bloqueo de la modalidad sin facturar y la regla de la factura', () => {
  for (const t of textos()) {
    for (const frase of [
      'También puede recibir y cobrar solicitudes mientras la UPME no las recibe, para radicarlas cuando la UPME vuelva a recibirlas; en ese caso, el Operador de la Plataforma informa al Usuario antes del pago la fecha desde la cual se radicará su solicitud.',
      'Mientras el Operador de la Plataforma lo disponga, no recibe solicitudes nuevas en esta modalidad ni el pago de las que estén pendientes de pago',
      'Las solicitudes ya pagadas en esta modalidad se siguen rigiendo por el presente artículo.',
      'Las solicitudes de esta modalidad que el Operador de la Plataforma reciba con la ventana de la UPME cerrada se radican cuando la UPME vuelva a recibirlas',
      'aceptó de forma expresa, antes de pagar, el texto de la casilla que se le mostró, y esa aceptación se le sigue aplicando.',
      'que preveía resolverlas con el Usuario entre la radicación y la devolución del dinero pagado, se le sigue aplicando esa regla (artículo XXVI)',
      'La Ley 2646 de 2026 (Ley de Rescate Económico), promulgada en el Diario Oficial No. 53.733 del 24 de diciembre de 2026, rige a partir de su promulgación (artículo 166), y su artículo 60 dispone que los beneficios tributarios de los artículos 11 y 12 de la Ley 1715 de 2014 no son aplicables a los vehículos eléctricos o híbridos livianos de uso particular.',
      'solo se reciben solicitudes cuya factura de compra del vehículo haya sido emitida hasta el 23 de diciembre de 2026, inclusive.',  // 30-dic-2026 (deliberado)
      'Si la factura es del 24 de diciembre de 2026 o posterior, la Plataforma lo informa al Usuario, no recibe la solicitud y no cobra el servicio.',
      'Esta regla no se aplica a los vehículos dedicados a gas natural vehicular.',
      'se aplica también a este servicio: no se reciben ni se cobran solicitudes cuya factura de venta del vehículo sea posterior al 23 de diciembre de 2026.',
    ]) assert.ok(t.includes(frase), frase);
  }
});

test('la cabecera dice la última modificación sin cambiar la versión', () => {
  assert.ok(FUENTE.includes('<p class="tc-date">Última modificación: {TERMINOS_MODIFICADOS_EN}</p>'));
  const VERSION = readFileSync(new URL('../src/lib/version-de-los-terminos.ts', import.meta.url), 'utf8');
  assert.ok(VERSION.includes("export const TERMINOS_MODIFICADOS_EN = 'diciembre de 2026';"));
  if (existsSync(HTML_URL)) assert.ok(plano(readFileSync(HTML_URL, 'utf8')).includes('Última modificación: diciembre de 2026'));
});

test('no vuelven las frases que dejaron de ser verdad', () => {
  for (const t of textos()) {
    assert.ok(!t.includes('se resuelven con el Usuario conforme al artículo XII-A, numeral 8'));
    assert.ok(!t.includes('En los pagos de la modalidad sin facturar hechos entre el 10 de diciembre y el 31 de enero, el Usuario acepta'));
    assert.ok(!t.includes('en los casos del artículo XII-A, la cotización del concesionario'));
    // 30-dic-2026: la ley ya se promulgó (24-dic-2026) y no hay día de margen.
    for (const vieja of ['un día de margen', 'por precaución', 'día anterior a la promulgación', 'día que precede a la promulgación',
      'Mientras la ley no se haya promulgado', 'regirá a partir de su promulgación', 'aprobó el proyecto de Ley de Rescate'])
      assert.ok(!t.includes(vieja), vieja);
  }
});

test('lo añadido solo dice la política y su efecto: nada de la renta, de «garantiza» ni m-dash (fuente y HTML)', () => {
  const trozos = (t) => [
    t.slice(t.indexOf('Fecha de la factura y Ley de Rescate.'), t.indexOf('gas natural vehicular.', t.indexOf('Fecha de la factura y Ley de Rescate.'))),
    t.slice(t.indexOf('También puede recibir y cobrar solicitudes'), t.indexOf('el numeral 8 del artículo XII-A.', t.indexOf('También puede recibir y cobrar solicitudes'))),
    t.slice(t.indexOf('La regla sobre la fecha de la factura'), t.indexOf('posterior al 23 de diciembre de 2026.', t.indexOf('La regla sobre la fecha de la factura'))),
  ];
  if (!existsSync(HTML_URL)) console.warn('⚠️  sin dist/: solo se mira la fuente (corre antes astro build)');
  for (const t of textos()) for (const trozo of trozos(t)) {
    assert.ok(trozo.length > 150, trozo.slice(0, 40));
    assert.doesNotMatch(trozo, /renta|deducci|garantiza|pierde|—/i);
  }
});
