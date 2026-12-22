/**
 * **Los Términos tras la reapertura de la recepción UPME** (decisión de Julian del 22-dic-2026: «ajustarlo yo ya»).
 *
 * Desde el 22-dic-2026 el Operador recibe y cobra solicitudes del certificado con la ventana de la UPME cerrada y las radica
 * desde el 1-feb-2027 (Res. UPME 563 de 2026, num. 6.1); la modalidad sin facturar no recibe solicitudes nuevas (las pagadas
 * siguen con el art. XII-A); y solo se reciben solicitudes con la factura anterior al día de la promulgación de la Ley de
 * Rescate (`ley_de_rescate_promulgacion` del portal), sin decir nada de la renta. Aquí se fija que la página lo dice, en la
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
      'También puede recibir y cobrar solicitudes mientras la UPME no las recibe, para radicarlas cuando la UPME vuelva a recibirlas; en ese caso, la Plataforma informa al Usuario antes del pago la fecha desde la cual se radicará su solicitud.',
      'el Operador de la Plataforma no recibe solicitudes nuevas en esta modalidad ni el pago de las que estén pendientes de pago',
      'Las solicitudes ya pagadas en esta modalidad se siguen rigiendo por el presente artículo.',
      'Las solicitudes de esta modalidad que el Operador de la Plataforma reciba con la ventana de la UPME cerrada se radican cuando la UPME vuelva a recibirlas',
      'esa aceptación se le sigue aplicando',
      'solo se reciben solicitudes cuya factura de compra del vehículo tenga una fecha de emisión anterior al día de la promulgación de esa ley',
      'Si la factura es de ese día o posterior, la Plataforma lo informa al Usuario, no recibe la solicitud y no cobra el servicio.',
      'Mientras la ley no se haya promulgado, ninguna solicitud se deja de recibir por esta causa.',
      'se aplica también a este servicio: no se reciben ni se cobran solicitudes cuya factura de venta del vehículo sea del día de la promulgación de esa ley o posterior.',
    ]) assert.ok(t.includes(frase), frase);
  }
});

test('no vuelven las frases que dejaron de ser verdad', () => {
  for (const t of textos()) {
    assert.ok(!t.includes('se resuelven con el Usuario conforme al artículo XII-A, numeral 8'));
    assert.ok(!t.includes('En los pagos de la modalidad sin facturar hechos entre el 10 de diciembre y el 31 de enero, el Usuario acepta'));
    assert.ok(!t.includes('en los casos del artículo XII-A, la cotización del concesionario'));
  }
});

test('la regla de la Ley de Rescate solo dice la política y su efecto: nada de la renta ni de «garantiza»', () => {
  const ley = plano(FUENTE.slice(FUENTE.indexOf('id="fecha-de-la-factura"'), FUENTE.indexOf('</p>', FUENTE.indexOf('id="fecha-de-la-factura"'))));
  assert.ok(ley.length > 200, 'el párrafo existe');
  assert.doesNotMatch(ley, /renta|deducci|garantiza|pierde|—/i);
});
