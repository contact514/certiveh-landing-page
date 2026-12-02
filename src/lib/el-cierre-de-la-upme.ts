/**
 * **El cierre de la ventana de la UPME de 2026 en la franja de la landing.**
 *
 * La UPME recibe solicitudes del 1 de febrero al 15 de diciembre de cada año (Res. UPME 563 de 2026, art. 6.1). La regla de
 * CertiVeh: lo que esté pagado y completo antes del martes 15 de diciembre de 2026 a las 3:00 p. m. (hora de Colombia) entra en
 * la radicación de este año; lo que entre después lo radicamos desde el 1 de febrero. Es la misma hora de los mensajes de
 * WhatsApp, de Camila y del anuncio de Google: si cambia, cambia en todos.
 *
 * La franja (`FranjaDelCierreDeLaUpme.astro`) sale en el HTML siempre OCULTA y la enciende el reloj del navegador
 * (`src/scripts/la-franja-del-cierre-de-la-upme.js`): se ve desde `DESDE` (incluido) hasta `HASTA` (excluido: el corte, el
 * martes 15 de diciembre a las 3:00 p. m. de Colombia) y se apaga sola, aunque el build sea de antes.
 */
export const DESDE_LA_FRANJA_DEL_CIERRE = '2026-12-01T05:00:00.000Z';
export const HASTA_LA_FRANJA_DEL_CIERRE = '2026-12-15T20:00:00.000Z';

export const DESDE_LA_FRANJA_DEL_CIERRE_MS = Date.parse(DESDE_LA_FRANJA_DEL_CIERRE);
export const HASTA_LA_FRANJA_DEL_CIERRE_MS = Date.parse(HASTA_LA_FRANJA_DEL_CIERRE);

/** El corte, como se le dice al cliente. */
export const CORTE_DEL_CIERRE = 'martes 15 de diciembre a las 3:00 p. m.';

/** A dónde lleva la franja: el portal, como «Empezar ahora», con su campaña. */
export const ENLACE_DE_LA_FRANJA_DEL_CIERRE = 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=cierre-upme';
