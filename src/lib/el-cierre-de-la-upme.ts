/**
 * **El cierre de la ventana de la UPME de 2026 en la franja de la landing.**
 *
 * La UPME recibe solicitudes del 1 de febrero al 15 de diciembre de cada año (Res. UPME 563 de 2026, art. 6.1). Para
 * alcanzar a radicar antes del cierre, CertiVeh le pide al cliente pagar y subir sus documentos completos a más tardar
 * el miércoles 9 de diciembre de 2026 (hasta las 11:59 p. m., hora de Colombia). Es la misma fecha de los mensajes de
 * WhatsApp, de Camila y del anuncio de Google: si cambia, cambia en todos.
 *
 * La franja (`FranjaDelCierreDeLaUpme.astro`) sale en el HTML siempre OCULTA y la enciende el reloj del navegador
 * (`src/scripts/la-franja-del-cierre-de-la-upme.js`): se ve desde `DESDE` (incluido) hasta `HASTA` (excluido, el jueves
 * 10 de diciembre a las 00:00 de Colombia) y se apaga sola, aunque el build sea de antes.
 */
export const DESDE_LA_FRANJA_DEL_CIERRE = '2026-12-01T05:00:00.000Z';
export const HASTA_LA_FRANJA_DEL_CIERRE = '2026-12-10T05:00:00.000Z';

export const DESDE_LA_FRANJA_DEL_CIERRE_MS = Date.parse(DESDE_LA_FRANJA_DEL_CIERRE);
export const HASTA_LA_FRANJA_DEL_CIERRE_MS = Date.parse(HASTA_LA_FRANJA_DEL_CIERRE);

/** La fecha límite, como se le dice al cliente. */
export const FECHA_LIMITE_DEL_CIERRE = 'miércoles 9 de diciembre';

/** A dónde lleva la franja: el portal, como «Empezar ahora», con su campaña. */
export const ENLACE_DE_LA_FRANJA_DEL_CIERRE = 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=cierre-upme';
