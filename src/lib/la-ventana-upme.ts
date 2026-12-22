/**
 * **La ventana de la UPME en la home** (Resolución UPME 563 de 2026, art. 6.1) y las frases de la recepción del certificado
 * (21-dic-2026). Las usa `CertiVehLandingComplete.tsx`; aquí para que los tests las ejecuten.
 *
 * La UPME recibe solicitudes del 1 de febrero al 15 de diciembre de cada año. Regla de CertiVeh (9-dic-2026): lo pagado y completo
 * antes del 15 de diciembre a las 00:00 (el 14 a las 11:59 p. m.) entra en la radicación de ese año; la cuenta regresiva va contra
 * ese corte. Con la ventana cerrada no hay cuenta: recibimos la solicitud y la radicamos cuando reabre, el 1 de febrero.
 *
 * 21-dic-2026 (Julian): CertiVeh vuelve a recibir solicitudes del certificado UPME (también el paquete) y las radica desde el 1 de
 * febrero de 2027. Por la Ley de Rescate (art. 60 del texto conciliado: los artículos 11 y 12 de la Ley 1715 no aplican a los
 * eléctricos o híbridos livianos de uso particular; rige desde su promulgación, art. 166), verificamos la fecha de la factura: por
 * precaución (Julian, 22-dic-2026), no se reciben las emitidas desde el día ANTERIOR a la promulgación. ⚠️ Ese día de margen va
 * escrito aquí; el portal lo lee de la base (`margen_dias`): si cambia, hay que cambiar estos textos. Nunca «antes del 1 de enero»
 * como regla de la ley: la frontera es la promulgación. Sin facturar (con la
 * cotización) no se reciben solicitudes por ahora.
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
export const LA_FACTURA = 'Verificamos la fecha de la factura de tu vehículo: por precaución, no recibimos facturas emitidas desde el día anterior a la promulgación de la Ley de Rescate.';
