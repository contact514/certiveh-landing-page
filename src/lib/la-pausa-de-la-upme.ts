/**
 * **La pausa de las solicitudes del certificado UPME** (Julian, 13-dic-2026), en la franja de la landing.
 *
 * Desde el corte (el 15 de diciembre de 2026 a las 00:00 de Colombia, el mismo instante en que se apagan la franja del cierre y la
 * de CIERRE20) CertiVeh no recibe solicitudes del certificado UPME hasta saber qué pasa con la Ley de Rescate (además, la ventana
 * de la UPME cierra el 15 de diciembre). La Devolución de IVA sigue abierta. Sin fecha de vuelta: nunca «el 1 de febrero».
 *
 * `HASTA` es la reapertura de CertiVeh: `null` = hasta nuevo aviso (como `REAPERTURA_DE_CERTIVEH` de `CertiVehLandingComplete.tsx` y
 * del portal). DUEÑO: el equipo; al reabrir, aquí la fecha ISO, en el mismo cambio que las otras dos y la fila del robot.
 */
export const DESDE_LA_PAUSA_DE_LA_UPME = '2026-12-15T05:00:00.000Z';
export const HASTA_LA_PAUSA_DE_LA_UPME: string | null = null;

export const DESDE_LA_PAUSA_DE_LA_UPME_MS = Date.parse(DESDE_LA_PAUSA_DE_LA_UPME);
/** Sin reapertura, sin fin (`Infinity` también se escribe tal cual en el <script> de la franja). */
export const HASTA_LA_PAUSA_DE_LA_UPME_MS = HASTA_LA_PAUSA_DE_LA_UPME === null ? Infinity : Date.parse(HASTA_LA_PAUSA_DE_LA_UPME);

/** A dónde lleva la franja: el portal (con la ventana cerrada, su botón principal es «Pedir mi Devolución de IVA»), con su campaña. */
export const ENLACE_DE_LA_FRANJA_DE_LA_PAUSA = 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=pausa-upme';
