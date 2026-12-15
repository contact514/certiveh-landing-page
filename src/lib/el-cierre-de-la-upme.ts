/**
 * **El cierre de la ventana de la UPME de 2026 en la franja de la landing.**
 *
 * La UPME recibe solicitudes del 1 de febrero al 15 de diciembre de cada año (Res. UPME 563 de 2026, art. 6.1). La regla de
 * CertiVeh (decisión de Julian del 9-dic-2026): lo que esté pagado y completo antes del lunes 14 de diciembre de 2026 a las
 * 11:59 p. m. (hora de Colombia; el 15 a las 00:00) entra en la radicación de este año. Desde esa hora y mientras la ventana esté
 * cerrada no se puede empezar ni pagar un trámite UPME; la Devolución de IVA sigue. NADA de «lo radicamos desde el 1 de febrero».
 * Es la misma hora de los mensajes de WhatsApp, de Camila, del reloj de la home y de la fila del robot: si cambia, cambia en todos.
 *
 * La franja (`FranjaDelCierreDeLaUpme.astro`) sale en el HTML siempre OCULTA y la enciende el reloj del navegador
 * (`src/scripts/la-franja-del-cierre-de-la-upme.js`): se ve desde `DESDE` (incluido) hasta `HASTA` (excluido: el corte, el
 * 15 de diciembre a las 00:00 de Colombia) y se apaga sola, aunque el build sea de antes. Del 10-dic a las 00:00 al corte la
 * tapa la franja de CIERRE20 (`FranjaDelCodigoCierre20.astro`), que termina en el mismo instante.
 */
export const DESDE_LA_FRANJA_DEL_CIERRE = '2026-12-01T05:00:00.000Z';
export const HASTA_LA_FRANJA_DEL_CIERRE = '2026-12-15T05:00:00.000Z';

export const DESDE_LA_FRANJA_DEL_CIERRE_MS = Date.parse(DESDE_LA_FRANJA_DEL_CIERRE);
export const HASTA_LA_FRANJA_DEL_CIERRE_MS = Date.parse(HASTA_LA_FRANJA_DEL_CIERRE);

/** El corte, como se le dice al cliente. */
export const CORTE_DEL_CIERRE = 'lunes 14 de diciembre a las 11:59 p. m.';

/** La urgencia legal de la franja lleva al artículo del blog sobre la Ley de Rescate: art. 66 en la ponencia del 1.er debate, art. 69 en la del 2.º (14-dic-2026). La URL se queda. */
export const ENLACE_DEL_ARTICULO_66 = '/blog/articulo-66-ley-de-rescate-carros-electricos-hibridos';

/** A dónde lleva la franja: el portal, como «Empezar ahora», con su campaña. */
export const ENLACE_DE_LA_FRANJA_DEL_CIERRE = 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=cierre-upme';
