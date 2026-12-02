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
 * ── Las decisiones de Julian (1 y 2-dic-2026) ──
 *
 *  1. Lo que se COBRA y se factura como ingreso para terceros (`laTasaCobradaEn`): la tasa con la UVT del año del instante en que
 *     el servidor inicia el cobro (`CAMBIOS_DE_LA_TASA_UPME`): hasta el 31-dic-2026 a las 23:59:59 COT la UVT 2026 y desde el
 *     1-ene-2027 a las 00:00 COT la UVT 2027... SALVO lo que entra desde el corte de entrada (`CORTES_DE_LA_VENTANA_UPME`, 15-dic-2026
 *     a las 12:00 m. COT) hasta el 31-dic, que se radica el año siguiente: a eso se le cobra **la MENOR** de las dos tasas (2-dic-2026:
 *     «siempre cobrarle el valor menor, solo si te aseguras de que en realidad va a pagar menos»). Si la de 2027 es mayor, se cobra la
 *     de 2026 y la diferencia la pone CertiVeh; si es menor (los tres tramos que bajan), se cobra la de 2027, y solo si está ASEGURADA
 *     (`tasaAseguradaConUvtDe`: con la UVT oficial, o con el margen de un proyecto). Lo que se pagó con la de 2026 no paga más.
 *  2. Lo que CUESTA (Gross Profit, Finanzas): la tasa del año en que se radica. Lo que «entra» (pagado y sin nada pendiente
 *     del cliente) desde el corte de entrada se radica el año siguiente (`anioDeLaTasaDelCosto`).
 *  3. Quien pagó la tasa de 2026 y se radica en 2027 con una tasa MENOR recibe la diferencia con una nota crédito (el panel:
 *     `tasaRealDeLaNota` y la cola de devoluciones por la tasa menor). Nunca paga más.
 */

/** Una UVT. `oficial: false` = la cifra de un PROYECTO de resolución: se cobra con ella, pero el 010 no la acepta. */
export interface UvtDeUnAnio {
  readonly cop: number;
  readonly oficial: boolean;
  readonly fuente: string;
}

/**
 * **La UVT de cada año. ÚNICO sitio donde se cambia.** Cuando la DIAN firme la de 2027: su cifra, `oficial: true` y la
 * resolución en `fuente` (y `scripts/copiar-la-tasa-upme.sh`). Con `oficial: true` la acepta también el formulario 010 y la
 * tasa menor se asegura con el borde exacto (`uvtPisoDeLaTasa`).
 */
export const UVT_DE_LA_TASA_UPME: Readonly<Record<number, UvtDeUnAnio>> = {
  2026: { cop: 52_374, oficial: true, fuente: 'Res. DIAN 000238 del 15-dic-2025' },
  2027: { cop: 55_673, oficial: false, fuente: 'Proyecto de resolución DIAN del 25-nov-2026 (comentarios hasta el 4-dic-2026)' },
};

/**
 * **El margen con que se asegura el tramo más barato mientras la UVT sea de un PROYECTO** (Julian, 2-dic-2026: «solo si te
 * aseguras de que en realidad va a pagar menos»). La tasa del año siguiente solo se cobra si el vehículo cae en su tramo también
 * con una UVT un 1 % menor que la del proyecto (`uvtPisoDeLaTasa`): así, si la DIAN fija la cifra algo más baja y el borde se
 * corre, el vehículo sigue en el tramo barato y el cliente paga de verdad menos. Con la UVT oficial el margen es cero.
 * Con el proyecto de 2027 ($55.673 → piso $55.116) las zonas que ESPERAN a la UVT oficial son $15.156.900 a $15.310.074,
 * $45.525.816 a $45.985.897 y $91.051.632 a $91.971.795 (se les cobra la de 2026 y, radicadas en 2027, se les devuelve).
 */
export const MARGEN_DE_LA_UVT_EN_PROYECTO = 0.01;

/**
 * **Desde qué instante se COBRA con la UVT de cada año** (ISO con zona, incluido). La primera fila cubre también todo lo
 * anterior: lo que se cobró antes de 2026 se calcula como hoy, con la de 2026.
 */
export const CAMBIOS_DE_LA_TASA_UPME: ReadonlyArray<{ readonly anio: number; readonly desde: string }> = [
  { anio: 2026, desde: '2026-01-01T00:00:00-05:00' },
  // Julian, 1-dic-2026: «del 15 de diciembre al 1 de enero se mantiene la de 2026». Desde el 1-ene a las 00:00 COT, la de 2027.
  { anio: 2027, desde: '2027-01-01T00:00:00-05:00' },
];

/**
 * **El corte de ENTRADA de cada ciclo** (decisión definitiva de Julian del 1-dic-2026; la UPME cierra el 15-dic a medianoche). Lo
 * que «entra» desde aquí se radica el año siguiente: su COSTO es la tasa de ese año y se le COBRA la menor de las dos (decisión 1).
 * Si el freno del robot (`app_settings.upme_cierre_de_la_ventana`) usa otro instante, este manda; el sello del freno
 * (`entro_para_la_ventana`) solo cuenta si es de ESTE corte.
 */
export const CORTES_DE_LA_VENTANA_UPME: Readonly<Record<number, string>> = {
  2026: '2026-12-15T12:00:00-05:00', // Julian, 1-dic-2026 (definitiva): el corte de entrada, a las 12:00 m. COT.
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

/**
 * **La UVT con que se ASEGURA el tramo de un año**: la oficial tal cual; la de un proyecto, un `MARGEN_DE_LA_UVT_EN_PROYECTO`
 * por debajo (redondeada al peso hacia abajo). Solo clasifica el vehículo en su tramo; el importe se calcula siempre con la UVT real.
 */
export function uvtPisoDeLaTasa(anio: number): number {
  const u = UVT_DE_LA_TASA_UPME[anio];
  if (u === undefined) throw new Error(`No hay UVT de ${anio} en UVT_DE_LA_TASA_UPME (tasa-upme.ts).`);
  return u.oficial ? u.cop : Math.floor(u.cop * (1 - MARGEN_DE_LA_UVT_EN_PROYECTO));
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

/** **La tasa de un valor sin IVA con la UVT de `anio`**, en pesos, sin escalar. */
export function tasaUpmeConUvtDe(valorSinIva: number, anio: number): number {
  const uvt = uvtDeLaTasa(anio);
  return Math.round(pagoEnUvt(valorSinIva / uvt) * uvt);
}

/**
 * **La tasa de `anio` que se da por SEGURA para un valor**: el tramo se decide con la UVT piso (`uvtPisoDeLaTasa`) y el importe
 * con la UVT real. Con la UVT oficial es `tasaUpmeConUvtDe`; con la de un proyecto, un vehículo cerca del borde de arriba de un
 * tramo cae al tramo siguiente (más caro), y por eso la tasa menor no se le cobra hasta que la UVT sea oficial.
 */
export function tasaAseguradaConUvtDe(valorSinIva: number, anio: number): number {
  const uvt = uvtDeLaTasa(anio);
  return Math.round(pagoEnUvt(valorSinIva / uvtPisoDeLaTasa(anio)) * uvt);
}

/** Los bordes de los tramos (en pesos) con la UVT de `anio`: 1,2 / 3,4 / 6,7 / 13,4 UVT y el inicio de la fórmula. */
export function bordesDeLaTasa(anio: number): { readonly hasta12: number; readonly hasta34: number; readonly hasta67: number; readonly hasta134: number } {
  const uvt = uvtDeLaTasa(anio);
  return { hasta12: 275 * uvt, hasta34: 826 * uvt, hasta67: 1_652 * uvt, hasta134: 3_305 * uvt };
}

/** Los bordes ASEGURADOS de `anio` (con la UVT piso): hasta aquí la tasa menor de ese año se cobra aunque la UVT sea de proyecto. */
export function bordesAseguradosDeLaTasa(anio: number): { readonly hasta12: number; readonly hasta34: number; readonly hasta67: number; readonly hasta134: number } {
  const uvt = uvtPisoDeLaTasa(anio);
  return { hasta12: 275 * uvt, hasta34: 826 * uvt, hasta67: 1_652 * uvt, hasta134: 3_305 * uvt };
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
  /** `vigente`: la UVT del año del instante. `menor_al_radicar`: la del año en que se radica, por ser menor y segura (decisión 1). */
  readonly regla: 'vigente' | 'menor_al_radicar';
}

/**
 * **La tasa que se COBRA por un valor en `instante`** (decisión 1): la de la UVT vigente; pero si lo que entra en `instante` se radica
 * en un año POSTERIOR con UVT cargada y su tasa ASEGURADA es menor, esa (y con ese año se guarda y se factura). Nunca la mayor.
 */
export function laTasaCobradaEn(valorSinIva: number, instante: Date | string | number): TasaCobrada {
  const t = instanteOLanza('laTasaCobradaEn', instante);
  const vigente = anioDeLaUvtVigente(t);
  const base: TasaCobrada = { cop: tasaUpmeConUvtDe(valorSinIva, vigente), anio: vigente, regla: 'vigente' };
  const radica = anioEnQueSeRadicaLoQueEntra(t);
  if (radica <= vigente || UVT_DE_LA_TASA_UPME[radica] === undefined) return base;
  if (tasaAseguradaConUvtDe(valorSinIva, radica) < base.cop) {
    return { cop: tasaUpmeConUvtDe(valorSinIva, radica), anio: radica, regla: 'menor_al_radicar' };
  }
  return base;
}

/** **La tasa que se COBRA por un valor en `instante`**, sin escalar (`laTasaCobradaEn(...).cop`). */
export function tasaUpmeCobradaEn(valorSinIva: number, instante: Date | string | number): number {
  return laTasaCobradaEn(valorSinIva, instante).cop;
}

/**
 * Un instante en que puede cambiar lo que se cobra: un cambio de UVT o un corte de entrada (con UVT del año siguiente cargada).
 * `ms` es el PRIMER instante del régimen nuevo: el del cambio de año (incluido) o el milisegundo siguiente al corte (el instante
 * exacto del corte todavía entra, como `paid_at <= _corte` en el SQL del freno).
 */
export interface CambioDeLaTasa {
  readonly ms: number;
  readonly desde: string;
  /** El año de la UVT que empieza a poder cobrarse desde ahí. */
  readonly anio: number;
  readonly motivo: 'cambio_de_anio' | 'corte_de_entrada';
}

/** Todos los instantes en que puede cambiar lo que se cobra, en orden. */
export function cambiosDeLaTasa(): CambioDeLaTasa[] {
  const cambios: CambioDeLaTasa[] = CAMBIOS_DE_LA_TASA_UPME
    .filter((c) => UVT_DE_LA_TASA_UPME[c.anio] !== undefined)
    .map((c) => ({ ms: Date.parse(c.desde), desde: c.desde, anio: c.anio, motivo: 'cambio_de_anio' as const }));
  for (const ciclo of Object.keys(CORTES_DE_LA_VENTANA_UPME).map(Number)) {
    if (UVT_DE_LA_TASA_UPME[ciclo + 1] === undefined) continue;
    const desde = CORTES_DE_LA_VENTANA_UPME[ciclo];
    cambios.push({ ms: Date.parse(desde) + 1, desde, anio: ciclo + 1, motivo: 'corte_de_entrada' });
  }
  return cambios.sort((a, b) => a.ms - b.ms);
}

/** El próximo instante, después de `instante`, en que puede cambiar lo que se cobra (para repintar o releer); `null` si no hay. */
export function proximoCambioDeLaTasa(instante: Date | string | number): CambioDeLaTasa | null {
  const t = instanteDeLaTasa(instante);
  if (t === null) return null;
  return cambiosDeLaTasa().find((c) => c.ms > t) ?? null;
}

/**
 * **El próximo instante en que CAMBIA la tasa que se cobra por ESTE valor**, con la de antes y la de después; `null` si no cambia
 * más. Un vehículo de un tramo que baja cambia en el corte de entrada; los demás, en el cambio de año.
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
 * de la regla (lo cobrado de menos lo asume CertiVeh; lo cobrado de más se avisa y se devuelve).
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
