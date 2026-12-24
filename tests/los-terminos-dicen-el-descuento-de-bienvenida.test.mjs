/**
 * **100 · O-3 del dictamen legal (18-nov-2026): los Términos dicen el «Descuento de bienvenida» que da Camila.** Sustituye a la
 * prueba de los 48 minutos (80 r3, BAJO-6): el Código de descuento de 48 minutos deja de ofrecerse y su lugar lo ocupa el Código de
 * bienvenida, de 72 h. Camila enlaza `certiveh.co/terminos-y-condiciones#descuento-de-bienvenida`: el ancla tiene que existir, y la
 * cláusula, decir lo mismo que Camila (72 h, un solo pago, no se acumula, el IVA sobre lo descontado, la gracia de 15 min).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const tyc = readFileSync(new URL('../src/pages/terminos-y-condiciones.astro', import.meta.url), 'utf8');
const vigencia = readFileSync(new URL('../src/lib/vigencia-de-los-codigos.ts', import.meta.url), 'utf8');

test('🔴 el ancla que enlaza Camila existe, una sola vez, en el párrafo del descuento', () => {
  assert.equal(tyc.split('id="descuento-de-bienvenida"').length - 1, 1);
  // 24-dic-2026 (Julian): la promoción del 10 % para todos, por tiempo limitado; como le sale a todos, ya no es «de bienvenida»
  // (el ancla se queda: la enlazan el banner y Camila).
  assert.match(tyc, /<p id="descuento-de-bienvenida"><strong>Descuento del 10 %\.<\/strong> Desde el \{VIGENTE_DESDE_LA_PROMOCION_DEL_10\} y por tiempo limitado, hasta la fecha de terminación que se publique en este párrafo, el Operador de la Plataforma ofrece a los Usuarios un descuento del diez por ciento \(10 %\), con estas condiciones:<\/p>/);
  const i = tyc.indexOf('id="descuento-de-bienvenida"');
  const promo = tyc.slice(tyc.indexOf('>', i), tyc.indexOf('Los descuentos de bienvenida ofrecidos desde', i));
  assert.doesNotMatch(promo, /bienvenida/i, 'el párrafo de la promoción no dice «bienvenida» (solo la línea de historia)');
});

test('🔴 la cláusula dice lo que dice Camila: 72 h, la gracia, un solo pago, no se acumula, el IVA sobre lo descontado, sin la UPME', () => {
  const i = tyc.indexOf('id="descuento-de-bienvenida"');
  const clausula = tyc.slice(i, tyc.indexOf('</div>', i));
  for (const dice of [
    'setenta y dos (72) horas desde que se ofrece',
    'hasta quince (15) minutos después',
    'Sirve en un solo pago y no se acumula con otros códigos',
    'El IVA se liquida sobre la tarifa ya descontada',
    'No se aplica al valor que cobra la UPME',
    'personal e intransferible',
    'el Operador de la Plataforma respetará el descuento',
    'Ningún Usuario paga más que la tarifa publicada',
    // 24-dic-2026: el 10 %, para todos una vez por persona, sin aliados, con la cuenta regresiva en la Cuenta de Usuario.
    'Es el diez por ciento (10 %) de la tarifa del servicio antes de IVA',
    'haya pagado o no un trámite antes, una sola vez',
    'No se ofrece en las cuentas ni en los trámites gestionados a través de un Aliado Comercial',
    'cuya cédula (o, si es una empresa, cuyo NIT) ya consta, al ofrecerlo, en otra Cuenta de Usuario que lo recibió',
    'la cuenta regresiva y la fecha y la hora exactas de vencimiento, en hora de Colombia',
    'que la pantalla de pago de esa Cuenta de Usuario ya trae escrito',
  ]) assert.ok(clausula.includes(dice), dice);
});

test('🔴 las definiciones: el Código de descuento del 10 %, el Código de bienvenida (historia) y el de 48 minutos hasta la fecha del de bienvenida', () => {
  assert.match(tyc, /<strong>Código de descuento del 10 %:<\/strong> El código personal[^<]*«Descuento del 10 %»[^<]*Empieza por «CV» y vale durante setenta y dos \(72\) horas desde que se ofrece\./);
  assert.match(tyc, /<strong>Código de bienvenida:<\/strong> El código personal con el que se aplicaban los descuentos de bienvenida ofrecidos hasta el 9 de diciembre de 2026[^<]*Empezaba por «CV»/);
  assert.match(tyc, /<strong>Código de descuento de 48 minutos:<\/strong> Hasta el \{VIGENTE_DESDE_LA_BIENVENIDA\}, el código personal[^<]*cuarenta y ocho \(48\) minutos siguientes a su asignación/);
  assert.match(tyc, /<strong>Beneficios personales\.<\/strong> Hasta el \{VIGENTE_DESDE_LA_BIENVENIDA\}, el Operador de la Plataforma podrá asignar[^<]*Código de descuento de 48 minutos/);
});

test('🔴 lit. a: a todos (24-dic-2026), ya no «a algunos Usuarios nuevos, y no a todos» ni por WhatsApp; lit. g: el código no se restablece, sin salvedad', () => {
  assert.ok(tyc.includes('Se ofrece en la Plataforma la primera vez que el Usuario entra a su Cuenta de Usuario o a la pantalla de pago mientras el descuento esté disponible.'));
  const i = tyc.indexOf('id="descuento-de-bienvenida"');
  const clausula = tyc.slice(i, tyc.indexOf('</div>', i));
  assert.doesNotMatch(clausula, /algunos Usuarios nuevos|y no a todos|por WhatsApp|puede ser distinto entre Usuarios, y a algunos/);
  // Lo del experimento (19-nov al 9-dic), dicho como historia.
  assert.ok(clausula.includes('Los descuentos de bienvenida ofrecidos desde el {VIGENTE_DESDE_LA_BIENVENIDA} y hasta el 9 de diciembre de 2026, con un porcentaje que podía ser distinto entre Usuarios, conservaron, hasta su vencimiento, las condiciones de la redacción de este artículo vigente en esas fechas.'));
  // Auditoría legal A-1 (24-dic): la terminación se publica en el párrafo; la fecha de inicio tiene su guarda.
  assert.ok(clausula.includes('La fecha y la hora desde las que deja de ofrecerse, en hora de Colombia, se publican en este párrafo.'));
  assert.match(vigencia, /export const VIGENTE_DESDE_LA_PROMOCION_DEL_10: string = (PENDIENTE_DE_FIJAR|'\d{1,2} de [a-z]+ de 20\d\d');/);
  assert.match(tyc, /laGuardaDeLaVigencia\(process\.env, laVigenciaDeLaPromocionDel10EstaPendiente\(\), 'VIGENTE_DESDE_LA_PROMOCION_DEL_10'\)/);
  assert.ok(tyc.includes('se devuelve lo efectivamente pagado. El código no se restablece.</p>'));
  assert.doesNotMatch(tyc, /salvo que siga vigente/);
});

test('🔴 el anexo del IVA: el Código de bienvenida desde su fecha, en cualquiera de sus modalidades, incluida la Premium', () => {
  // 24-dic-2026: el Código de bienvenida ya es historia (hasta el 9-dic); desde la promoción, el Código de descuento del 10 %.
  assert.ok(tyc.includes('Desde el {VIGENTE_DESDE_LA_BIENVENIDA} y hasta el 9 de diciembre de 2026, le fue aplicable también el Código de bienvenida, en cualquiera de sus modalidades, incluida la Premium'));
  assert.ok(tyc.includes('desde el {VIGENTE_DESDE_LA_PROMOCION_DEL_10}, el Código de descuento del 10 %, en las mismas modalidades'));
  assert.ok(tyc.includes('Es distinto del Código Win Win, de los códigos promocionales y del Código de bienvenida.</li>'));
  assert.ok(tyc.includes('Es distinto del Código Win Win, de los códigos promocionales y del Código de descuento del 10 %.</li>'));
});

test('🔴 su fecha va aparte y la guarda la mira (sin fijar, impide publicar; fijada, esta prueba sigue en verde)', () => {
  assert.match(vigencia, /export const VIGENTE_DESDE_LA_BIENVENIDA: string = (PENDIENTE_DE_FIJAR|'[^']+');/);
  assert.match(vigencia, /export const laVigenciaDeLaBienvenidaEstaPendiente = \(\): boolean => VIGENTE_DESDE_LA_BIENVENIDA === PENDIENTE_DE_FIJAR;/);
  assert.match(tyc, /laGuardaDeLaVigencia\(process\.env, laVigenciaDeLaBienvenidaEstaPendiente\(\), 'VIGENTE_DESDE_LA_BIENVENIDA'\)/);
});
