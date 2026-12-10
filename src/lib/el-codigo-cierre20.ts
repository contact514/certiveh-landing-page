/**
 * **La ventana del código flash CIERRE20** (decisión de Julian del 2-dic-2026), la de la franja de la landing.
 *
 * CIERRE20 es un código PÚBLICO: el 20 % de lo que cobra CertiVeh, nunca de la tasa de la UPME; no aplica con aliados y
 * no se suma a otro código (un solo código por pago). Vale del jueves 10-dic-2026 a las 00:00 al lunes 14-dic a las
 * 11:59:59 p. m., hora de Colombia (UTC-5 fijo; Julian, 9-dic-2026: adelantado del viernes 11 a las 11:30 a. m.): `DESDE`
 * incluido y `HASTA` excluido (el martes 15-dic a las 00:00 ya no vale). La urgencia es real: CertiVeh recibe solicitudes del
 * certificado UPME hasta el lunes 14 de diciembre a las 11:59 p. m.
 *
 * La franja (`FranjaDelCodigoCierre20.astro`) sale en el HTML siempre OCULTA y la enciende el reloj del navegador
 * (`src/scripts/la-franja-del-codigo-cierre20.js`): un build de antes no la enseña antes de tiempo y un build de durante no
 * la deja pegada el martes.
 */
export const DESDE_EL_CODIGO_CIERRE20 = '2026-12-10T05:00:00.000Z';
export const HASTA_EL_CODIGO_CIERRE20 = '2026-12-15T05:00:00.000Z';

export const DESDE_EL_CODIGO_CIERRE20_MS = Date.parse(DESDE_EL_CODIGO_CIERRE20);
export const HASTA_EL_CODIGO_CIERRE20_MS = Date.parse(HASTA_EL_CODIGO_CIERRE20);

/** A dónde lleva la franja: el portal, como «Empezar ahora», con su campaña (como la de la Black Week). */
export const ENLACE_DE_LA_FRANJA_DE_CIERRE20 = 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=cierre20';
