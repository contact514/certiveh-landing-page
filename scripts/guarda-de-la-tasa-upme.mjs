/**
 * **La tasa de la UPME que publica la landing, vigilada en cada build** (1-dic-2026).
 *
 * `src/lib/tasa-upme.ts` es la quinta copia, byte a byte, del módulo de la tasa del portal y del panel (`src/lib` y
 * `supabase/functions/_shared`). Su SHA-256 tiene que ser `SHA_TASA_UPME`, la misma constante que fijan los tests de los dos
 * repos. La reescribe `scripts/copiar-la-tasa-upme.sh` del portal: nunca a mano. Control del instrumento: una copia alterada
 * a propósito tiene que dar otra huella.
 *
 * Uso: `node scripts/guarda-de-la-tasa-upme.mjs` (lo corre `pnpm build`).
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const COPIA = join(RAIZ, 'src/lib/tasa-upme.ts');

/** La huella de las cinco copias. La reescribe el script del portal; nunca a mano. */
export const SHA_TASA_UPME = '209658e89688c0c99e8a1cc180e63ccb4be19492b3fe68d738897f4c5a9219e4';

const sha = (texto) => createHash('sha256').update(texto).digest('hex');

export function comprobarLaCopia(texto = readFileSync(COPIA, 'utf8')) {
  const huella = sha(texto);
  if (huella !== SHA_TASA_UPME) {
    throw new Error(`src/lib/tasa-upme.ts no es la copia de los dos repos (SHA ${huella}, esperado ${SHA_TASA_UPME}). ` +
      'Cópiala con scripts/copiar-la-tasa-upme.sh del portal.');
  }
  if (sha(texto + ' ') === SHA_TASA_UPME) throw new Error('control del instrumento: una copia alterada da la misma huella');
  return huella;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  comprobarLaCopia();
  console.log('[guarda-de-la-tasa-upme] tasa-upme.ts es la copia de los dos repos');
}
