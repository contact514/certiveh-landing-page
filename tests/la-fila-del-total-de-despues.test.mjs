/**
 * **La fila del total de DESPUÉS del cambio de la tasa dice «Total desde el …»** (pulido de la auditoría final, 3-dic-2026).
 *
 * Bajo «Total», una fila «Desde el 1-ene-2027 (tasa UPME de 2027)  $1.333.878 COP» invitaba a leer la cifra como la tasa de la
 * UPME. Las dos gemelas con el mismo patrón: la de la UVT («Total desde el 1-ene-2027 (con la tasa UPME de 2027)») y la del corte
 * de entrada («Total desde el … (se radica en 2027)»; desde el 9-dic-2026 no sale: la regla de la tasa menor se retiró). Se mira el fuente de la ficha y, si hay `dist/`
 * (tras el build), lo que de verdad quedó en el HTML de cada vehículo con un cambio por delante.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { CAMBIOS_DE_LA_TASA_UPME } from '../src/lib/tasa-upme.ts';

const FICHA = readFileSync(new URL('../src/pages/vehiculos/[slug].astro', import.meta.url), 'utf8');

test('el fuente de la ficha compone la fila como «Total desde el …» con el motivo entre paréntesis', () => {
  // El año pegado con un espacio de no separación (a 390 «2027)» quedaba huérfano).
  assert.match(FICHA, /<span>Total \{hastaElCambio\.desdeCortoEnFrase\}\{' \(con la tasa UPME de\\u00a0' \+ cambioDeLaTasa\?\.anio \+ '\)'\}<\/span>/);
  assert.match(FICHA, /desdeCortoEnFrase: aMedianoche \? `desde el \$\{dia\(primero\)\}` : `desde el \$\{dia\(primero\)\} a las \$\{hora\}`/);
  // La forma vieja no vuelve: ni «Desde el» con mayúscula en la fila, ni «(tasa UPME de» sin «con la».
  assert.ok(!/\{hastaElCambio\.desdeCorto\}/.test(FICHA), 'la fila ya no usa `desdeCorto` (empezaba por «Desde el»)');
  assert.ok(!FICHA.includes("' (tasa UPME de '"), 'el paréntesis de la UVT lleva «con la tasa UPME de»');
});

const DIST = new URL('../dist/vehiculos/', import.meta.url);
test('en dist/, cada fila de después del cambio empieza por «Total desde el» y acaba en su motivo', { skip: !existsSync(DIST) && 'sin dist/ (haz el build)' }, () => {
  const filas = [];
  for (const slug of readdirSync(DIST)) {
    const ruta = new URL(`${slug}/index.html`, DIST);
    if (!existsSync(ruta)) continue;
    const html = readFileSync(ruta, 'utf8');
    const m = html.match(/<div class="m" data-solo-antes-del-cambio>\s*<span>([^<]*)<\/span>\s*<span>([^<]*)<\/span>\s*<\/div>/);
    if (m) filas.push({ slug, texto: m[1], cifra: m[2] });
  }
  // Con un cambio de la tasa por delante del build, cada ficha lleva la fila; sin ninguno (desde el 21-dic-2026 el último es la
  // reapertura de la recepción, 2026-12-22 00:00 COT), ninguna. Se compara con el reloj del test: el build es de justo antes.
  const hayCambioPorDelante = Date.now() < Date.parse(CAMBIOS_DE_LA_TASA_UPME.at(-1).desde);
  if (!hayCambioPorDelante) { assert.equal(filas.length, 0, 'sin cambio de tasa por delante, ninguna ficha debería llevar la fila de después'); return; }
  assert.ok(filas.length > 0, 'ningún vehículo con un cambio de tasa por delante en dist/');
  for (const f of filas) {
    assert.match(f.texto, /^Total desde el \d{1,2}-[a-z]{3}-\d{4}( a las \d{1,2}:\d{2} (a\. m\.|p\. m\.|m\.))? \((se radica en\u00a0\d{4}|con la tasa UPME de\u00a0\d{4})\)$/, `${f.slug}: ${f.texto}`);
    assert.match(f.cifra, /^\$[\d.]+ COP$/, `${f.slug}: ${f.cifra}`);
  }
  // Desde el 9-dic-2026 (la regla de la tasa menor se retiró) el único cambio por delante es la UVT del 1-ene: la gemela del corte no sale.
  assert.ok(filas.every((f) => !f.texto.includes('(se radica en\u00a0')), 'la gemela del corte de entrada no debería salir: la regla de la tasa menor se retiró el 9-dic-2026');
  assert.ok(filas.some((f) => f.texto.includes('(con la tasa UPME de\u00a0')), 'falta la gemela de la UVT');
});
