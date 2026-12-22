/**
 * **La tasa de la UPME de la landing** (`tasa-upme.ts`, 1-dic-2026): la quinta copia es la de los dos repos (su guarda), y la isla
 * cambia SOLA en cada cambio de la tasa (desde el 21-dic-2026: la reapertura de la recepción, 2026-12-22 00:00 COT; temporizador),
 * sin rebuild. El reloj, fingido.
 */
import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('la guarda acepta la copia y rechaza una alterada', async () => {
  const { comprobarLaCopia, SHA_TASA_UPME } = await import('../scripts/guarda-de-la-tasa-upme.mjs');
  const texto = readFileSync(new URL('../src/lib/tasa-upme.ts', import.meta.url), 'utf8');
  assert.equal(comprobarLaCopia(texto), SHA_TASA_UPME);
  assert.throws(() => comprobarLaCopia(texto.replace('55_673', '55_674')), /no es la copia/);
});

test('la isla: con el instante del build al pintar, el reloj al hidratar y el cambio de año por temporizador', async () => {
  let estados = [], efectos = [], i = 0;
  mock.module('react', {
    namedExports: {
      useState: (inicial) => { const k = i++; if (!(k in estados)) estados[k] = typeof inicial === 'function' ? inicial() : inicial; return [estados[k], (v) => { estados[k] = typeof v === 'function' ? v(estados[k]) : v; }]; },
      useEffect: (fn) => { efectos.push(fn); },
      createContext: (d) => ({ d }),
      useContext: () => null,
    },
  });
  const { useInstanteDeLaTasaDeLaIsla } = await import('../src/app/components/la-tarifa-de-la-isla.ts');
  const { anioDeLaUvtVigente } = await import('../src/lib/tasa-upme.ts');
  mock.timers.enable({ apis: ['Date', 'setTimeout'], now: Date.parse('2026-12-21T23:59:58-05:00') }); // el último cambio por delante es la reapertura de la recepción
  try {
    const build = Date.parse('2026-12-20T10:00:00-05:00');
    i = 0; const pintado = useInstanteDeLaTasaDeLaIsla(build);
    assert.equal(pintado, build, 'pinta con el instante del build (sin desajuste de hidratación)');
    const fx = efectos; efectos = [];
    const limpiezas = fx.map((f) => f()).filter(Boolean);
    i = 0; const hidratado = useInstanteDeLaTasaDeLaIsla(build);
    assert.equal(anioDeLaUvtVigente(hidratado), 2026);
    // El efecto del temporizador, con el estado nuevo.
    const fx2 = efectos; efectos = [];
    fx2.map((f) => f());
    mock.timers.tick(2_100);
    i = 0; const tras = useInstanteDeLaTasaDeLaIsla(build);
    assert.equal(anioDeLaUvtVigente(tras), 2027, 'a las 00:00:00 del 22-dic (la reapertura de la recepción) el temporizador la pasa a la UVT 2027');
    limpiezas.forEach((l) => typeof l === 'function' && l());
  } finally {
    mock.timers.reset();
  }
});
