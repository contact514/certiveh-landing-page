/**
 * **Contradicciones de la landing con el portal, Camila y los Términos** (22-dic-2026):
 * - la base del 5 %: el IVA pagado sobre la base gravable de la factura, antes de impuestos y YA con los descuentos (el portal:
 *   «Ya con los descuentos de la factura, sin IVA ni otros impuestos»; Camila), nunca el precio de lista antes del descuento;
 * - el IVA de los vehículos a gas: no se presta (Términos, el portal y Camila);
 * - antes de la compra: la regla general existe, pero hoy CertiVeh solo recibe con la factura emitida.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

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

// El barrido sale del árbol (src/ y public/llms.txt), no de una lista a mano, con control del instrumento.
function ficheros(dir) {
  return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? ficheros(p) : /\.(astro|tsx?|mjs|js|txt)$/.test(n) ? [p] : []; });
}
test('en todo src/ y llms.txt: ni «antes o después de la compra» sin el aviso de hoy, ni la base antes de descuentos, ni el IVA del gas ofrecido', () => {
  const raiz = fileURLToPath(new URL('../', import.meta.url));
  const todos = [...ficheros(join(raiz, 'src')), join(raiz, 'public/llms.txt')].filter((f) => !f.includes('terminos-y-condiciones') && !f.includes('politica-de-privacidad'));
  assert.ok(todos.length > 100, `solo ${todos.length} ficheros`);
  assert.ok(todos.some((f) => f.includes('/blog/')) && todos.some((f) => f.endsWith('llms.txt')));
  const malas = [];
  for (const f of todos) {
    const s = readFileSync(f, 'utf8');
    for (const m of s.matchAll(/(se puede obtener|puede obtenerse|se puede pedir|puede pedirse) antes o después de la compra[^.]*\./gi))
      if (!/solo recibimos solicitudes con la factura/.test(s.slice(m.index, m.index + 200))) malas.push(`${f}: ${m[0]}`);
    for (const re of [/antes de impuestos y descuentos/i, /precio de lista sin IVA/i, /impuestos o descuentos/i, /valor bruto del vehículo/i, /se coordina con el equipo/i])
      if (re.test(s)) malas.push(`${f}: ${re}`);
  }
  assert.deepEqual(malas, []);
});
