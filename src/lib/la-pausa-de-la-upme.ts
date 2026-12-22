/**
 * **La franja del certificado UPME** en la landing. El nombre del archivo es de la pausa (13 al 21-dic-2026); desde el 21-dic-2026
 * (Julian) la franja es la de la RECEPCIÓN: CertiVeh vuelve a recibir solicitudes del certificado UPME y las radica desde el 1 de
 * febrero de 2027, cuando reabre la ventana de la UPME (Res. UPME 563 de 2026, art. 6.1).
 *
 * Se ve desde `DESDE`, el MISMO instante en que el portal vuelve a recibir y cobrar con la ventana cerrada
 * (`RECEPCION_CON_LA_VENTANA_CERRADA_DESDE` de `tasa-upme.ts`, la copia del portal; 2026-12-22 00:00 COT), sin depender de la hora a
 * la que se publique la landing, hasta `HASTA`, el 1 de febrero de 2027 a las 00:00 de Colombia: desde ahí la radicación ya no es
 * «desde el 1 de febrero» y la franja se apaga sola.
 */
import { RECEPCION_CON_LA_VENTANA_CERRADA_DESDE } from './tasa-upme.ts';

export const DESDE_LA_PAUSA_DE_LA_UPME = new Date(RECEPCION_CON_LA_VENTANA_CERRADA_DESDE).toISOString();
export const HASTA_LA_PAUSA_DE_LA_UPME = '2027-02-01T05:00:00.000Z';

export const DESDE_LA_PAUSA_DE_LA_UPME_MS = Date.parse(DESDE_LA_PAUSA_DE_LA_UPME);
export const HASTA_LA_PAUSA_DE_LA_UPME_MS = Date.parse(HASTA_LA_PAUSA_DE_LA_UPME);

/** A dónde lleva la franja: el portal, con su campaña. */
export const ENLACE_DE_LA_FRANJA_DE_LA_PAUSA = 'https://portal.certiveh.co/?utm_source=landing&utm_campaign=reapertura-upme';
