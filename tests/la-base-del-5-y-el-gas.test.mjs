/**
 * **Contradicciones de la landing con el portal, Camila y los Términos** (22-dic-2026):
 * - la base del 5 %: el IVA pagado sobre la base gravable de la factura, antes de impuestos y YA con los descuentos (el portal:
 *   «Ya con los descuentos de la factura, sin IVA ni otros impuestos»; Camila), nunca el precio de lista antes del descuento;
 * - el IVA de los vehículos a gas: no se presta (Términos, el portal y Camila);
 * - antes de la compra: la regla general existe, pero hoy CertiVeh solo recibe con la factura emitida.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leer = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const FUENTES = ['../public/llms.txt', '../src/app/components/CertiVehLandingComplete.tsx', '../src/pages/index.astro', '../src/pages/exotics.astro',
  '../src/app/components/EmpresasLanding.tsx', '../src/pages/otros-activos.astro'];

test('ninguna fuente dice que la base es el precio de lista ni «antes de descuentos», ni ofrece el IVA del gas', () => {
  for (const f of FUENTES) {
    const s = leer(f);
    for (const fuera of ['precio de lista sin IVA, antes de impuestos y descuentos', 'calculado sobre el precio de lista', 'antes de impuestos y descuentos',
      'sin IVA ni otros impuestos o descuentos', 'también arma el expediente para pedir la devolución del IVA', 'CertiVeh también arma el expediente para pedirla',
      'se coordina con el equipo', 'El certificado UPME puede obtenerse antes o después de la compra.'])
      assert.ok(!s.includes(fuera), `${f}: ${fuera}`);
  }
});

test('la base, el gas y antes de la compra, dichos como son', () => {
  const l = leer('../public/llms.txt');
  assert.ok(l.includes('El valor del vehículo es la base gravable de la factura: el valor antes de impuestos (IVA, impoconsumo) y ya con los descuentos que trae la factura'));
  assert.ok(l.includes('La gestión de la devolución del IVA no se presta para vehículos a gas natural'));
  const h = leer('../src/app/components/CertiVehLandingComplete.tsx');
  assert.ok(h.includes('<p className="pp-ayuda">Ya con los descuentos de la factura, sin IVA ni otros impuestos</p>'));
  const antes = 'La norma permite pedirlo antes o después de la compra, pero por ahora en CertiVeh solo recibimos solicitudes con la factura ya emitida.';
  for (const f of ['../src/app/components/CertiVehLandingComplete.tsx', '../src/pages/index.astro', '../src/pages/exotics.astro']) assert.ok(leer(f).includes(antes), f);
  for (const f of ['../src/app/components/EmpresasLanding.tsx', '../src/pages/otros-activos.astro'])
    assert.ok(leer(f).includes('CertiVeh no presta la gestión de la devolución'), f);
});
