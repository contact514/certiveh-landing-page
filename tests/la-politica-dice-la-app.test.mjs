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
    'aplicativo digital disponible en versión web y en aplicación móvil para dispositivos Android',
    'los Terceros Beneficiarios cuyos datos sean registrados por los Usuarios, los Referidores del Programa CertiVeh Win Win',
    '4.7 Base de datos de Referidores del Programa CertiVeh Win Win',
    '<strong>Datos para el servicio de devolución del IVA:</strong>',
    '<strong>Datos de Terceros Beneficiarios:</strong>',
    // Los push están APAGADOS (VITE_PUSH_ENCENDIDO=false en la v6 y sin AVISOS_PUSH en el servidor): se dicen en condicional.
    'cuando CertiVeh habilite las notificaciones push y el Usuario las autorice en su dispositivo, el token para su envío',
    // El manifiesto de la v6 solo pide INTERNET: la cámara y los archivos van por el selector del sistema, sin permisos.
    'tome con la cámara o seleccione en su dispositivo, solo cuando elige cargar un documento del trámite',
    'Enviar notificaciones push relacionadas con el estado del trámite',
    'Terceros Beneficiarios: la autorización la obtiene el Usuario que gestiona el trámite en su nombre',
    // El botón está SOLO en la app (MiCuenta.tsx, ES_LA_APP); desde la web, por correo (/eliminar-cuenta). Bloquea, no borra.
    '10.4 Cierre de la Cuenta de Usuario',
    'desde la aplicación móvil o escribiendo a contacto@certiveh.co desde el correo registrado',
    'siempre que no tengan un trámite en curso ni un pago en proceso',
    'El cierre bloquea el acceso a la cuenta y cierra las sesiones abiertas, pero no borra los datos',
    'Wompi y Mercado Pago (pasarelas de pago)',
    'PostHog, Inc. (analítica de producto)',
    // `analytics.ts` del portal no arranca fuera de *.certiveh.co, y la build de la app no lleva su clave (`.env.app`).
    'no se usa en la aplicación móvil',
    'Google LLC (inicio de sesión con Google, Play Integrity y Firebase Cloud Messaging)',
    'su placa parcialmente oculta',
    // La app de las tiendas consulta a Capgo al abrir (capacitor.config.ts: autoUpdate onlyDownload).
    'Capgo (actualizaciones de la aplicación móvil)',
    '13.2 Transferencia a la UPME y a la DIAN',
    'la solicitud de devolución la remite el propio titular a la DIAN',
    'en la ficha de la aplicación móvil en Google Play',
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

test('🔴 la 2.4 no dice lo que la app de hoy no es (auditoría del 23-dic-2026)', () => {
  const texto = p.split('---').slice(2).join('---');
  // No hay app de iOS en la App Store (lookup de Apple con co.certiveh.app: 0 resultados).
  for (const noDice of ['iOS', 'App Store', 'Apple Inc.', 'aplicaciones móviles', 'permisos de cámara',
    'cuando el Usuario las haya habilitado', 'directamente desde la Plataforma', 'Eliminación de la Cuenta', 'bloqueados',
    "'11 de diciembre de 2026'"]) assert.ok(!texto.includes(noDice), noDice);
  // La fecha de la 2.4 se fija al publicar; sin fijar, la guarda tumba el build (como la de la 2.3).
  assert.match(p, /laGuardaDeLaVigencia\(process\.env, laVigenciaDeLaPolitica24EstaPendiente\(\), 'VIGENTE_DESDE_LA_POLITICA_2_4'\)/);
});

test('🔴 la fecha de la 2.4, si está fijada, no es anterior a la auditoría (23-dic-2026)', () => {
  // La guarda de la vigencia solo tumba el build con PENDIENTE_DE_FIJAR. Esto impide además fijar una fecha pasada,
  // como el «11 de diciembre de 2026» que traía el PR: la 2.4 no puede regir antes de publicarse.
  const v = readFileSync(new URL('../src/lib/vigencia-de-los-codigos.ts', import.meta.url), 'utf8');
  const m = v.match(/export const VIGENTE_DESDE_LA_POLITICA_2_4: string = ([^;]+);/);
  assert.ok(m, 'no encuentro VIGENTE_DESDE_LA_POLITICA_2_4');
  if (m[1].trim() === 'PENDIENTE_DE_FIJAR') return;
  const f = m[1].match(/'(\d{1,2})(?:\.º)? de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre) de (\d{4})'/);
  assert.ok(f, `fecha con forma inesperada: ${m[1]}`);
  const mes = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'].indexOf(f[2]) + 1;
  const fecha = Number(f[3]) * 10000 + mes * 100 + Number(f[1]);
  assert.ok(fecha >= 20261223, `la 2.4 no puede regir desde ${m[1]}`);
});
