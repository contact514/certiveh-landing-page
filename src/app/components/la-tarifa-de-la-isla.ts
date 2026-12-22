import { createContext, useContext, useEffect, useState } from 'react';
// Ruta relativa (no el alias `@/`): así el test de `node --test` carga el hook real (ajuste de precios, ronda 4).
import { tarifaPorId, tarifaVigente, type Tarifa } from '../../lib/tipos-de-activo.ts';
import { proximoCambioDeLaTasa } from '../../lib/tasa-upme.ts';

/**
 * **La tarifa de una isla React** (ajuste de precios, lote 4; ESPEC §5.1).
 *
 * El HTML pre-renderizado lleva la tarifa del BUILD (la que pasa el frontmatter de Astro por su id). Al hidratar,
 * la isla pinta con esa misma (sin desajuste de hidratación) y DESPUÉS cambia a la vigente con el reloj del
 * cliente: tras T la home muestra la tarifa nueva aunque el build sea de antes.
 */
export function useTarifaDeLaIsla(idDelBuild?: string): Tarifa {
  const [tarifa, setTarifa] = useState<Tarifa>(() => (idDelBuild ? tarifaPorId(idDelBuild) : null) ?? tarifaVigente(new Date()));
  useEffect(() => { setTarifa(tarifaVigente(new Date())); }, []);
  return tarifa;
}

/**
 * **El instante con que una isla calcula la tasa de la UPME** (`tasa-upme.ts`: la UVT 2027 desde la reapertura de la recepción, `RECEPCION_CON_LA_VENTANA_CERRADA_DESDE`, 2026-12-22 00:00 COT).
 * Como la tarifa: pinta con el instante del BUILD (sin desajuste de hidratación) y, tras hidratar, con el reloj del cliente;
 * además se repinta SOLO en el instante del próximo cambio (un temporizador) y al volver a la pestaña. Sin build, el reloj.
 */
export function useInstanteDeLaTasaDeLaIsla(instanteDelBuild?: number): number {
  const [ahora, setAhora] = useState<number>(() => (typeof instanteDelBuild === 'number' && Number.isFinite(instanteDelBuild) ? instanteDelBuild : Date.now()));
  useEffect(() => { setAhora(Date.now()); }, []);
  useEffect(() => {
    const p = proximoCambioDeLaTasa(ahora);
    const releer = () => setAhora(Date.now());
    const alVolver = () => { if (typeof document !== 'undefined' && document.visibilityState === 'visible') releer(); };
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', alVolver);
    const id = p ? setTimeout(releer, Math.min(Math.max(0, p.ms - Date.now()) + 50, 2_147_483_647)) : null;
    return () => {
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', alVolver);
      if (id !== null) clearTimeout(id);
    };
  }, [ahora]);
  return ahora;
}

/** El instante de la tasa que leen los componentes de dentro de la isla. */
export const InstanteDeLaTasaDeLaIsla = createContext<number | null>(null);
export function useInstanteDeLaTasa(): number {
  return useContext(InstanteDeLaTasaDeLaIsla) ?? Date.now();
}

/** La tarifa que leen los componentes de dentro de la isla. */
export const TarifaDeLaIsla = createContext<Tarifa | null>(null);
export function useTarifa(): Tarifa {
  return useContext(TarifaDeLaIsla) ?? tarifaVigente(new Date());
}
