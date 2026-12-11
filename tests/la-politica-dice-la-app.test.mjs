/**
 * **Política 2.4 (10-dic-2026): las aplicaciones móviles, la devolución del IVA, el Win Win y los Terceros Beneficiarios.**
 *
 * Vienen del borrador de la abogada del 7-dic-2026, que partía de una versión anterior a la 2.2. Este test fija dos cosas:
 * que lo nuevo está, y que NO se perdió lo que la 2.2 y la 2.3 añadieron y el borrador no traía (el numeral 6.7, Croma,
 * Anthropic, WhatsApp y las ofertas y precios). Y fija también lo que el borrador decía y el portal NO hace, para que no
 * se cuele en una próxima versión sin que alguien lo construya antes.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const p = readFileSync(new URL('../src/pages/politica-de-privacidad.astro', import.meta.url), 'utf8');

test('🔴 lo nuevo de la 2.4 está', () => {
  for (const dice of [
    'aplicativo digital disponible en versión web y en aplicaciones móviles para dispositivos iOS y Android',
    'los Terceros Beneficiarios cuyos datos sean registrados por los Usuarios, los Referidores del Programa CertiVeh Win Win',
    '4.7 Base de datos de Referidores del Programa CertiVeh Win Win',
    '<strong>Datos para el servicio de devolución del IVA:</strong>',
    '<strong>Datos de Terceros Beneficiarios:</strong>',
    'el token para el envío de notificaciones push y el sistema operativo del dispositivo (iOS o Android)',
    'mediante los permisos de cámara y de almacenamiento del dispositivo',
    'Enviar notificaciones push relacionadas con el estado del trámite',
    'Terceros Beneficiarios: la autorización la obtiene el Usuario que gestiona el trámite en su nombre',
    '10.4 Eliminación de la Cuenta de Usuario',
    'siempre que no tengan un trámite en curso',
    'Wompi y Mercado Pago (pasarelas de pago)',
    'PostHog, Inc. (analítica de producto)',
    // `analytics.ts` del portal no arranca fuera de *.certiveh.co, y la build de la app no lleva su clave (`.env.app`).
    'no se usa en las aplicaciones móviles',
    'Google LLC (Firebase Cloud Messaging)',
    '13.2 Transferencia a la UPME y a la DIAN',
    'la solicitud de devolución la remite el propio titular a la DIAN',
    'en la ficha de las aplicaciones móviles en App Store y Google Play',
  ]) assert.ok(p.includes(dice), dice);
});

test('🔴 no se perdió nada de la 2.2 y la 2.3 que el borrador no traía', () => {
  for (const dice of [
    '6.7 Datos de Medición Publicitaria',
    'Croma (consulta del RUNT)',
    'Anthropic, PBC (asistente de inteligencia artificial)',
    'Meta Platforms, Inc. (WhatsApp Business)',
    '<li>Ofertas y precios:',
    'Correo electrónico: contacto@certiveh.co',
  ]) assert.ok(p.includes(dice), dice);
});

test('🔴 lo que el borrador decía y el portal no hace no está', () => {
  // La contraseña la guarda Supabase Auth con bcrypt; «SHA-2» era un error de la 2.3.
  assert.ok(!p.includes('SHA-2'), 'SHA-2');
  assert.equal(p.match(/mediante el algoritmo bcrypt/g)?.length, 2);
  for (const noDice of [
    'casillas de aceptación independientes', // el registro tiene UNA casilla (Términos y Política)
    'casilla separada y opcional', // no hay casilla de mercadeo
    'cargar en la Plataforma la constancia escrita', // el portal no la pide: el Usuario declara tenerla (art. VI-A)
    'CertiVeh suprimirá los datos que no deba conservar', // la eliminación de la cuenta es un borrado blando
    'se almacenan cifradas, con acceso restringido', // la clave de la UPME no va en una columna cifrada
    'certiveh.contacto@gmail.com',
    '[COMPLETAR',
    'por confirmar con el equipo técnico',
  ]) assert.ok(!p.includes(noDice), noDice);
});
