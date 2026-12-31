/**
 * **La tasa de la UPME, con la UVT de cada año, en un solo sitio** (Res. UPME 563 de 2026, art. 10).
 *
 * La tasa se paga en UVT «del año vigente»: la UVT de un año mueve a la vez el importe y los bordes de los tramos.
 *
 * ── Este fichero NO IMPORTA NADA, y es a propósito ──
 *
 * Vive CINCO veces, byte a byte idéntico, igual que `tipos-de-activo.ts`:
 *
 *   certiveh-portal-login/src/lib/tasa-upme.ts                     (navegador, portal)
 *   certiveh-portal-login/supabase/functions/_shared/tasa-upme.ts  (Deno, portal)
 *   certiveh-case-command/src/lib/tasa-upme.ts                     (navegador, panel)
 *   certiveh-case-command/supabase/functions/_shared/tasa-upme.ts  (Deno, panel)
 *   certiveh-landing-page/src/lib/tasa-upme.ts                     (landing: build y navegador)
 *
 * Cada repo compara sus copias carácter a carácter y fija el SHA-256 (la landing, en cada build). **Si tocas una, ejecuta
 * `scripts/copiar-la-tasa-upme.sh` en el portal**: copia este fichero a las otras cuatro y rehace los SHA.
 *
 * Las cifras salen SIN escalar: `scaleCop` (el divisor de precios del ambiente de pruebas) vive en cada orilla.
 *
 * ── Las decisiones de Julian (1, 2 y 9-dic-2026) ──
 *
 *  1. Lo que se COBRA y se factura como ingreso para terceros (`laTasaCobradaEn`): la tasa con la UVT del año del instante en que
 *     el servidor inicia el cobro (`CAMBIOS_DE_LA_TASA_UPME`): la UVT 2026 hasta la reapertura de la recepción
 *     (`RECEPCION_CON_LA_VENTANA_CERRADA_DESDE`, 21-dic-2026) y la UVT 2027 desde ahí: lo que se recibe desde entonces se radica desde
 *     el 1-feb-2027 y la UPME lo cobra con la UVT 2027. Nada más. (La regla del 2-dic «la MENOR de las dos desde el corte» se RETIRÓ el
 *     9-dic-2026, decisión de Julian, junto con su devolución por la tasa menor: desde el corte no se crea ni se paga ningún
 *     trámite UPME, así que no hay a quién aplicársela.)
 *  2. Lo que CUESTA (Gross Profit, Finanzas): la tasa del año en que se radica. Lo que «entra» (pagado y sin nada pendiente
 *     del cliente) desde el corte de entrada (`CORTES_DE_LA_VENTANA_UPME`, el 15-dic-2026 a las 00:00 COT desde el 9-dic) se
 *     radica el año siguiente (`anioDeLaTasaDelCosto`).
 */

/**
 * **Desde qué instante CertiVeh vuelve a recibir y cobrar trámites del certificado con la ventana de la UPME cerrada** (Julian,
 * 21-dic-2026). Es el MISMO instante que `app_settings.upme_recibimos_con_la_ventana_cerrada.desde` (migración 20280122100000 del
 * panel): desde él se cobra con la UVT 2027, porque todo lo que se recibe se radica desde el 1-feb-2027.
 */
export const RECEPCION_CON_LA_VENTANA_CERRADA_DESDE = '2026-12-22T00:00:00-05:00';

/** Una UVT. `oficial: false` = la cifra de un PROYECTO de resolución: se cobra con ella, pero el 010 no la acepta. */
export interface UvtDeUnAnio {
  readonly cop: number;
  readonly oficial: boolean;
  readonly fuente: string;
}

/**
 * **La UVT de cada año. ÚNICO sitio donde se cambia.** Cuando la DIAN firme la del año siguiente: su cifra, `oficial: true` y la
 * resolución en `fuente` (y `scripts/copiar-la-tasa-upme.sh`). Con `oficial: true` la acepta también el formulario 010.
 * Si la cifra firmada difiere de la del proyecto, lo ya cobrado no cambia (se guardó con su UVT en `billing.tasa_upme`); la
 * diferencia con lo que pague CertiVeh al radicar la asume CertiVeh o se ajusta aparte (decisión de Julian si llega a pasar).
 */
export const UVT_DE_LA_TASA_UPME: Readonly<Record<number, UvtDeUnAnio>> = {
  2026: { cop: 52_374, oficial: true, fuente: 'Res. DIAN 000238 del 15-dic-2025' },
  2027: { cop: 55_673, oficial: true, fuente: 'Res. DIAN 000045 del 23-dic-2026 (Diario Oficial 53.733 del 24-dic-2026)' },
};

/**
 * **Desde qué instante se COBRA con la UVT de cada año** (ISO con zona, incluido). La primera fila cubre también todo lo
 * anterior: lo que se cobró antes de 2026 se calcula como hoy, con la de 2026.
 */
export const CAMBIOS_DE_LA_TASA_UPME: ReadonlyArray<{ readonly anio: number; readonly desde: string }> = [
  { anio: 2026, desde: '2026-01-01T00:00:00-05:00' },
  // Julian, 21-dic-2026: desde que se vuelve a recibir con la ventana cerrada, la de 2027 (se radica desde el 1-feb-2027). Antes,
  // la regla del 1-dic («del 15 de diciembre al 1 de enero se mantiene la de 2026») ponía el cambio el 1-ene a las 00:00 COT.
  { anio: 2027, desde: RECEPCION_CON_LA_VENTANA_CERRADA_DESDE },
];

/**
 * **El corte de ENTRADA de cada ciclo** (decisión de Julian del 9-dic-2026: la medianoche del lunes 14 de diciembre; la UPME cierra
 * el 15-dic a medianoche). Lo que «entra» desde aquí se radica el año siguiente: su COSTO es la tasa de ese año (decisión 2). Es el
 * MISMO instante que `app_settings.upme_cierre_de_la_ventana.corte` (`2026-12-15T05:00:00Z`): el sello del freno
 * (`entro_para_la_ventana`) solo cuenta si es de ESTE corte, así que los dos se mueven a la par.
 */
export const CORTES_DE_LA_VENTANA_UPME: Readonly<Record<number, string>> = {
  2026: '2026-12-15T00:00:00-05:00', // Julian, 9-dic-2026: el corte de entrada, el 15-dic a las 00:00 COT (lunes 14 a las 11:59:59 p. m.).
};

/**
 * **Cuándo REABRE la ventana de la UPME cada año** (Res. UPME 563 de 2026, art. 6.1: del 1-feb al 15-dic; el mismo valor que
 * `app_settings.upme_cierre_de_la_ventana.reapertura`). Entre el cierre y la reapertura no se radica ni se paga ninguna tasa: un
 * comprobante de la UPME fechado en enero es de una tasa pagada en el ciclo ANTERIOR (`anioDelCicloDeUnComprobante`).
 */
export const REAPERTURA_DE_LA_VENTANA_UPME: Readonly<Record<number, string>> = {
  2027: '2027-02-01T00:00:00-05:00',
};

/** Margen de la frontera para RECONSTRUIR un cobro (nunca para decidir lo que se cobra). Ver `aniosQueExplicanLaTasa`. */
export const MARGEN_DEL_ANIO_ANTERIOR_MS = 60 * 60 * 1000;
export const MARGEN_DEL_ANIO_SIGUIENTE_MS = 10 * 60 * 1000;

/** El instante (ms) de una fecha; `null` si no es legible. */
function instanteDeLaTasa(fecha: unknown): number | null {
  if (fecha instanceof Date) return Number.isFinite(fecha.getTime()) ? fecha.getTime() : null;
  if (typeof fecha === 'number') return Number.isFinite(fecha) ? fecha : null;
  if (typeof fecha === 'string' && fecha.trim() !== '') { const t = Date.parse(fecha); return Number.isFinite(t) ? t : null; }
  return null;
}

/** El instante (ms) o LANZA, con el nombre de quien pregunta. */
function instanteOLanza(quien: string, fecha: unknown): number {
  const t = instanteDeLaTasa(fecha);
  if (t === null) throw new Error(`${quien}: instante ilegible (${String(fecha)})`);
  return t;
}

/** La UVT de un año. Un año sin UVT LANZA: nunca se cobra con una cifra inventada. */
export function uvtDeLaTasa(anio: number): number {
  const u = UVT_DE_LA_TASA_UPME[anio];
  if (u === undefined) throw new Error(`No hay UVT de ${anio} en UVT_DE_LA_TASA_UPME (tasa-upme.ts).`);
  return u.cop;
}

/** Los años con UVT OFICIAL, en orden (el formulario 010 solo acepta estos). */
export function aniosConUvtOficial(): number[] {
  return Object.keys(UVT_DE_LA_TASA_UPME).map(Number).filter((a) => UVT_DE_LA_TASA_UPME[a].oficial).sort((a, b) => a - b);
}

/** Los años con UVT (oficial o de proyecto), en orden. */
function aniosConUvt(): number[] {
  return Object.keys(UVT_DE_LA_TASA_UPME).map(Number).sort((a, b) => a - b);
}

/** El pago en UVT de la tabla del art. 10 para una inversión expresada en UVT. */
export function pagoEnUvt(inversionUvt: number): number {
  if (inversionUvt < 275) return 1.2;
  if (inversionUvt < 826) return 3.4;
  if (inversionUvt < 1_652) return 6.7;
  if (inversionUvt < 3_305) return 13.4;
  return Math.min(13.4 + (inversionUvt - 3_305) * 0.405 * 0.005, 275);
}

/**
 * **Desde qué año la inversión se expresa en UVT con dos cifras decimales** (Res. UPME 563, art. 10: «expresados en UVT con dos
 * cifras decimales»; la calculadora oficial de la UPME REDONDEA: `Math.round(Price*100/UVT)/100`). Antes (2026) se dividía sin redondear y así se cobró y se guardó: no se cambia hacia atrás (un peso de
 * diferencia en algunos valores, p. ej. $184M o $500M).
 */
export const DOS_DECIMALES_EN_UVT_DESDE = 2027;

/** La inversión en UVT de `anio`: con dos decimales (redondeo al más cercano) desde `DOS_DECIMALES_EN_UVT_DESDE`. */
export function inversionEnUvt(valorSinIva: number, anio: number): number {
  const uvt = uvtDeLaTasa(anio);
  // Desde 2027, la operación de la calculadora de la UPME: `Math.round(Price*100/UVT)/100`.
  return anio >= DOS_DECIMALES_EN_UVT_DESDE ? Math.round(valorSinIva * 100 / uvt) / 100 : valorSinIva / uvt;
}

/**
 * **El pago en UVT como lo calcula la UPME** (su calculadora oficial, `https://app.upme.gov.co/Calculadora/Calculator.js`, leída el
 * 22-dic-2026): la inversión ya en UVT con dos decimales; en los tramos, el valor fijo; desde 3.305 UVT, 13,4 UVT más el incremento
 * REDONDEADO a dos decimales, con tope de 275 UVT. Transcrito operación por operación (el mismo orden de la coma flotante):
 * `Math.min((13.4 + (Math.round(((inv-3305)*(0.405*0.005)*100))/100)),275)`. Lo confirman los pagos reales por PSE a la UPME de
 * oct-2026 (`finanzas_movimientos`, concepto `tasa_upme`): todos son múltiplos exactos de 0,01 UVT.
 */
export function pagoEnUvtDeLaUpme(inversionUvtConDosDecimales: number): number {
  const inv = inversionUvtConDosDecimales;
  if (inv < 3_305) return pagoEnUvt(inv);
  return Math.min((13.4 + (Math.round(((inv - 3305) * (0.405 * 0.005) * 100)) / 100)), 275);
}

/**
 * **La tasa de un valor sin IVA con la UVT de `anio`**, en pesos, sin escalar. Desde 2027, exactamente la calculadora de la UPME
 * (inversión redondeada a dos decimales, `pagoEnUvtDeLaUpme` y `Math.round(pago * UVT)`). En 2026, como se cobró y se guardó (sin
 * los redondeos en UVT: hasta ~$260 de diferencia con lo que liquidaba la UPME en la fórmula; no se cambia hacia atrás).
 */
export function tasaUpmeConUvtDe(valorSinIva: number, anio: number): number {
  const uvt = uvtDeLaTasa(anio);
  if (anio < DOS_DECIMALES_EN_UVT_DESDE) return Math.round(pagoEnUvt(valorSinIva / uvt) * uvt);
  return Math.round(pagoEnUvtDeLaUpme(Math.round(valorSinIva * 100 / uvt) / 100) * uvt);
}

/** Los bordes de los tramos (en pesos) con la UVT de `anio`: 1,2 / 3,4 / 6,7 / 13,4 UVT y el inicio de la fórmula. */
export function bordesDeLaTasa(anio: number): { readonly hasta12: number; readonly hasta34: number; readonly hasta67: number; readonly hasta134: number } {
  const uvt = uvtDeLaTasa(anio);
  // Con la inversión en dos decimales (desde 2027), el tramo cambia en el primer peso cuya inversión REDONDEADA llega al borde:
  // (borde − 0,005) UVT, hacia arriba. Antes, el borde exacto en pesos.
  const b = (uvts: number) => (anio >= DOS_DECIMALES_EN_UVT_DESDE ? Math.ceil((uvts - 0.005) * uvt) : uvts * uvt);
  return { hasta12: b(275), hasta34: b(826), hasta67: b(1_652), hasta134: b(3_305) };
}

/** **El año de la UVT VIGENTE para cobrar en `instante`** (`CAMBIOS_DE_LA_TASA_UPME`). Ilegible LANZA (como `tarifaVigente`). */
export function anioDeLaUvtVigente(instante: Date | string | number): number {
  const t = instanteOLanza('anioDeLaUvtVigente', instante);
  let anio = CAMBIOS_DE_LA_TASA_UPME[0].anio;
  for (const c of CAMBIOS_DE_LA_TASA_UPME) if (Date.parse(c.desde) <= t) anio = c.anio;
  return anio;
}

/** El año civil de un instante en Colombia (UTC−5, sin horario de verano). */
function anioEnColombia(ms: number): number {
  return new Date(ms - 5 * 60 * 60 * 1000).getUTCFullYear();
}

/**
 * **El año con UVT cargada que corresponde a `a`**: él mismo si la tiene; si no, el último anterior que la tenga (o el primero). Es el
 * respaldo de todo lo que deriva un año de una fecha (el costo, el ciclo de un comprobante, Finanzas): un año sin UVT nunca lanza aquí.
 */
export function anioConUvt(a: number): number {
  const anios = aniosConUvt();
  if (a < anios[0]) return anios[0];
  return UVT_DE_LA_TASA_UPME[a] !== undefined ? a : anios.filter((x) => x <= a).pop() ?? anios[0];
}

/**
 * **El año en que se RADICA lo que entra en `instante`**: el suyo, o el siguiente si entra después del corte de entrada de su año
 * (`CORTES_DE_LA_VENTANA_UPME`; el instante exacto del corte entra, como `paid_at <= _corte` en el SQL del freno). Sin UVT cargada
 * para ese año, el último que la tenga.
 */
export function anioEnQueSeRadicaLoQueEntra(instante: Date | string | number): number {
  const t = instanteOLanza('anioEnQueSeRadicaLoQueEntra', instante);
  const anio = anioEnColombia(t);
  const corte = CORTES_DE_LA_VENTANA_UPME[anio];
  return anioConUvt(corte !== undefined && t > Date.parse(corte) ? anio + 1 : anio);
}

/**
 * **El año del CICLO (la UVT) con que se pagó la tasa que respalda un comprobante de la UPME** subido en `instante`: su año civil en
 * Colombia, salvo si cae ANTES de la reapertura de ese año (`REAPERTURA_DE_LA_VENTANA_UPME`): entonces es del ciclo anterior (la ventana
 * estaba cerrada desde el 16-dic, y el comprobante es de 2026 aunque se suba el 5-ene-2027). El 1-feb a las 00:00 ya es del año nuevo.
 */
export function anioDelCicloDeUnComprobante(instante: Date | string | number): number {
  const t = instanteOLanza('anioDelCicloDeUnComprobante', instante);
  const civil = anioEnColombia(t);
  const reapertura = REAPERTURA_DE_LA_VENTANA_UPME[civil];
  return reapertura !== undefined && t < Date.parse(reapertura) ? civil - 1 : civil;
}

/** Lo que se cobra: la tasa, con el año de su UVT y por qué regla salió. `cop` es SIEMPRE `tasaUpmeConUvtDe(valor, anio)`. */
export interface TasaCobrada {
  readonly cop: number;
  readonly anio: number;
  /** `vigente`: la UVT del año del instante. (La regla `menor_al_radicar` del 2-dic se retiró el 9-dic-2026; lo guardado en
   *  `billing.tasa_upme` no lleva regla, así que nada ya cobrado cambia.) */
  readonly regla: 'vigente';
}

/**
 * **La tasa que se COBRA por un valor en `instante`** (decisión 1): la de la UVT vigente. Hasta el 31-dic-2026 la de 2026; desde el
 * 1-ene-2027 a las 00:00 COT la de 2027. El corte de entrada NO cambia lo que se cobra (desde él no se cobra ningún UPME).
 */
export function laTasaCobradaEn(valorSinIva: number, instante: Date | string | number): TasaCobrada {
  const t = instanteOLanza('laTasaCobradaEn', instante);
  const vigente = anioDeLaUvtVigente(t);
  return { cop: tasaUpmeConUvtDe(valorSinIva, vigente), anio: vigente, regla: 'vigente' };
}

/** **La tasa que se COBRA por un valor en `instante`**, sin escalar (`laTasaCobradaEn(...).cop`). */
export function tasaUpmeCobradaEn(valorSinIva: number, instante: Date | string | number): number {
  return laTasaCobradaEn(valorSinIva, instante).cop;
}

/**
 * Un instante en que puede cambiar lo que se cobra: un cambio de UVT (`CAMBIOS_DE_LA_TASA_UPME`). `ms` es el PRIMER instante del
 * régimen nuevo (el del cambio de año, incluido). El corte de entrada ya no es un cambio de lo que se cobra (9-dic-2026).
 */
export interface CambioDeLaTasa {
  readonly ms: number;
  readonly desde: string;
  /** El año de la UVT que empieza a cobrarse desde ahí. */
  readonly anio: number;
  readonly motivo: 'cambio_de_anio';
}

/** Todos los instantes en que puede cambiar lo que se cobra, en orden. */
export function cambiosDeLaTasa(): CambioDeLaTasa[] {
  return CAMBIOS_DE_LA_TASA_UPME
    .filter((c) => UVT_DE_LA_TASA_UPME[c.anio] !== undefined)
    .map((c) => ({ ms: Date.parse(c.desde), desde: c.desde, anio: c.anio, motivo: 'cambio_de_anio' as const }))
    .sort((a, b) => a.ms - b.ms);
}

/** El próximo instante, después de `instante`, en que puede cambiar lo que se cobra (para repintar o releer); `null` si no hay. */
export function proximoCambioDeLaTasa(instante: Date | string | number): CambioDeLaTasa | null {
  const t = instanteDeLaTasa(instante);
  if (t === null) return null;
  return cambiosDeLaTasa().find((c) => c.ms > t) ?? null;
}

/**
 * **El próximo instante en que CAMBIA la tasa que se cobra por ESTE valor**, con la de antes y la de después; `null` si no cambia
 * más (hoy: el 1-ene-2027 a las 00:00 COT para todos los vehículos cuya tasa cambia con la UVT 2027).
 */
export function proximoCambioDeLaTasaDe(valorSinIva: number, instante: Date | string | number): (CambioDeLaTasa & { readonly antes: TasaCobrada; readonly despues: TasaCobrada }) | null {
  const t = instanteDeLaTasa(instante);
  if (t === null) return null;
  const antes = laTasaCobradaEn(valorSinIva, t);
  for (const c of cambiosDeLaTasa()) {
    if (c.ms <= t) continue;
    const despues = laTasaCobradaEn(valorSinIva, c.ms);
    if (despues.cop !== antes.cop || despues.anio !== antes.anio) return { ...c, antes, despues };
  }
  return null;
}

/**
 * **Los años cuya tasa puede EXPLICAR un cobro de `valor` iniciado en `instante`** (la factura y el aviso de importe; nunca lo que se
 * cobra). El de la regla primero; después, el de la tasa que regía justo ANTES de un cambio ocurrido hace como mucho
 * `MARGEN_DEL_ANIO_ANTERIOR_MS` (un pago preparado a las 23:59 y aprobado a las 00:0x) y el de la que regirá justo DESPUÉS de un
 * cambio que llega en como mucho `MARGEN_DEL_ANIO_SIGUIENTE_MS` (reloj adelantado). Quien lo lee solo acepta una tasa MENOR que la
 * de la regla (lo cobrado de menos lo asume CertiVeh; lo cobrado de más se avisa).
 */
export function aniosQueExplicanLaTasa(valorSinIva: number, instante: Date | string | number): number[] {
  const t = instanteOLanza('aniosQueExplicanLaTasa', instante);
  const anios = [laTasaCobradaEn(valorSinIva, t).anio];
  for (const c of cambiosDeLaTasa()) {
    if (t - c.ms >= 0 && t - c.ms <= MARGEN_DEL_ANIO_ANTERIOR_MS) anios.push(laTasaCobradaEn(valorSinIva, c.ms - 1).anio);
    if (c.ms - t > 0 && c.ms - t <= MARGEN_DEL_ANIO_SIGUIENTE_MS) anios.push(laTasaCobradaEn(valorSinIva, c.ms).anio);
  }
  return anios.filter((a, i) => anios.indexOf(a) === i);
}

/** Lo que el servidor guarda al facturar en `confirmed_data.billing.tasa_upme`. `cop` en pesos de la factura. */
export interface TasaUpmeGuardada {
  readonly cop: number;
  readonly anio_uvt: number;
  readonly uvt: number;
}

/** Lo que se guarda para una tasa cobrada de `cop` pesos con la UVT de `anio`. */
export function laTasaParaGuardar(cop: number, anio: number): TasaUpmeGuardada {
  return { cop, anio_uvt: anio, uvt: uvtDeLaTasa(anio) };
}

/**
 * **La tasa guardada en un `billing`, validada.** Solo un objeto con `cop` entero ≥ 0, `anio_uvt` con UVT conocida y `uvt` entera
 * positiva (la de aquel cobro, sin compararla con la tabla de hoy); cualquier otra cosa es `null` (y quien lee cae al cálculo por el instante del cobro).
 */
export function laTasaGuardada(billing: unknown): TasaUpmeGuardada | null {
  if (!billing || typeof billing !== 'object') return null;
  const g = (billing as { tasa_upme?: unknown }).tasa_upme;
  if (!g || typeof g !== 'object') return null;
  const { cop, anio_uvt, uvt } = g as Record<string, unknown>;
  if (typeof cop !== 'number' || !Number.isInteger(cop) || cop < 0) return null;
  if (typeof anio_uvt !== 'number' || UVT_DE_LA_TASA_UPME[anio_uvt] === undefined) return null;
  // La UVT guardada es la de AQUEL cobro: no se compara con la tabla de hoy (si la DIAN fija otra cifra, lo ya guardado sigue valiendo).
  if (typeof uvt !== 'number' || !Number.isInteger(uvt) || uvt <= 0) return null;
  return { cop, anio_uvt, uvt };
}

/**
 * **El año de la UVT con que CertiVeh PAGA la tasa de un trámite** (el COSTO del Gross Profit y de Finanzas).
 *
 * Lo que entra antes del corte del freno de su año se radica ese año; lo que entra desde el corte, el siguiente.
 *  - `sello`: la decisión del freno para ESE corte (`confirmed_data.entro_para_la_ventana.entro`), si la hay. Manda. El freno la
 *    sella en su PRIMERA vuelta tras el corte para todo lo pagado sin radicar (`sellarLaEntrada`): el costo es exacto desde esa vuelta.
 *  - Sin sello, `instanteDeEntrada` (aproximación: el instante del cobro o, sin pagar, ahora) frente al corte
 *    (`anioEnQueSeRadicaLoQueEntra`).
 * Un año sin UVT cargada se queda en el último que la tiene.
 */
export function anioDeLaTasaDelCosto(instanteDeEntrada: Date | string | number, sello?: { readonly corte: string; readonly entro: boolean } | null): number {
  const t = instanteOLanza('anioDeLaTasaDelCosto', instanteDeEntrada);
  if (sello && typeof sello.entro === 'boolean') {
    const ciclo = Object.keys(CORTES_DE_LA_VENTANA_UPME).map(Number)
      .find((c) => Date.parse(CORTES_DE_LA_VENTANA_UPME[c]) === Date.parse(sello.corte));
    if (ciclo !== undefined) return anioConUvt(sello.entro ? ciclo : ciclo + 1);
  }
  return anioEnQueSeRadicaLoQueEntra(t);
}

/** **La tasa que CUESTA un valor** (la que CertiVeh paga a la UPME), sin escalar. */
export function tasaUpmeDelCosto(valorSinIva: number, instanteDeEntrada: Date | string | number, sello?: { readonly corte: string; readonly entro: boolean } | null): number {
  return tasaUpmeConUvtDe(valorSinIva, anioDeLaTasaDelCosto(instanteDeEntrada, sello));
}
