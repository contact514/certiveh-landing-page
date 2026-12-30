/**
 * **La ventana de la UPME en la home** (Resolución UPME 563 de 2026, art. 6.1) y las frases de la recepción del certificado
 * (21-dic-2026). Las usa `CertiVehLandingComplete.tsx`; aquí para que los tests las ejecuten.
 *
 * La UPME recibe solicitudes del 1 de febrero al 15 de diciembre de cada año. Regla de CertiVeh (9-dic-2026): lo pagado y completo
 * antes del 15 de diciembre a las 00:00 (el 14 a las 11:59 p. m.) entra en la radicación de ese año; la cuenta regresiva va contra
 * ese corte. Con la ventana cerrada no hay cuenta: recibimos la solicitud y la radicamos cuando reabre, el 1 de febrero.
 *
 * 21-dic-2026 (Julian): CertiVeh vuelve a recibir solicitudes del certificado UPME (también el paquete) y las radica desde el 1 de
 * febrero de 2027. Por la Ley de Rescate (Ley 2646 de 2026, art. 60: los artículos 11 y 12 de la Ley 1715 no aplican a los
 * eléctricos o híbridos livianos de uso particular; rige desde su promulgación, art. 166), verificamos la fecha de la factura. La ley
 * se promulgó el 24-dic-2026 (Diario Oficial No. 53.733), así que (Julian, 30-dic-2026) solo se reciben facturas emitidas hasta el
 * 23-dic-2026, inclusive: la del 24 en adelante, no. La regla del 22-dic-2026 (un día de más antes de la promulgación) se retiró. ⚠️ La fecha va escrita aquí y
 * en los textos del sitio; el portal aplica la regla con sus propios datos: si cambia, hay que cambiar los dos lados. Nunca «antes
 * del 1 de enero» como regla de la ley: la frontera es la promulgación. Sin facturar (con la cotización) no se reciben solicitudes
 * por ahora.
 */

// ⚠️ **Las fechas se cuentan en hora de Colombia, no en la del navegador.** Con `new Date(año, 11, 15)` un visitante en Madrid veía
// cerrar la ventana seis horas antes que la UPME. Colombia no tiene horario de verano: UTC-5 todo el año, un desfase fijo.
export const DESFASE_BOGOTA_MS = 5 * 3_600_000;

/** Abierta del 1 de febrero (00:00 COT) al corte del 15 de diciembre (00:00 COT); `objetivo` es el corte o la próxima reapertura. */
export function estadoVentanaUpme(ahoraMs: number): { abierta: boolean; objetivo: number } {
  const anio = new Date(ahoraMs - DESFASE_BOGOTA_MS).getUTCFullYear();
  const abre = Date.UTC(anio, 1, 1) + DESFASE_BOGOTA_MS;
  const corte = Date.UTC(anio, 11, 15, 0) + DESFASE_BOGOTA_MS;
  if (ahoraMs >= abre && ahoraMs < corte) return { abierta: true, objetivo: corte };
  const reabre = ahoraMs < abre ? abre : Date.UTC(anio + 1, 1, 1) + DESFASE_BOGOTA_MS;
  return { abierta: false, objetivo: reabre };
}

/** Con la ventana cerrada, el año en que reabre; abierta, `null`. */
export function anioQueReabre(ahoraMs: number): number | null {
  const e = estadoVentanaUpme(ahoraMs);
  return e.abierta ? null : new Date(e.objetivo - DESFASE_BOGOTA_MS).getUTCFullYear();
}

/** Antes de montar (prerender y sin JavaScript) se pinta la ventana cerrada con este año: el build es de antes del 1-feb-2027 y, si
 * alguien lo ve después, el reloj lo corrige al montar. */
export const ANIO_ANTES_DE_MONTAR = 2027;

export const recibimos = (anio: number) =>
  `Recibimos tu solicitud del certificado UPME y la radicamos desde el 1 de febrero de ${anio}, cuando reabre la ventana de la UPME.`;
export const LA_FACTURA = 'Verificamos la fecha de la factura de tu vehículo: la Ley de Rescate rige desde el 24 de diciembre de 2026, así que solo recibimos facturas emitidas hasta el 23 de diciembre de 2026.';
