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
 * ── Las decisiones de Julian del 1-dic-2026 ──
 *
 *  1. Lo que se COBRA y se factura como ingreso para terceros: la tasa con la UVT del año del instante en que el servidor
 *     inicia el cobro (`CAMBIOS_DE_LA_TASA_UPME`). Hasta el 31-dic-2026 a las 23:59:59 COT, la UVT 2026, también entre el 15 y
 *     el 31-dic aunque se radique en febrero; desde el 1-ene-2027 a las 00:00 COT, la UVT 2027. Lo que se pagó con la de 2026 no
 *     paga más: la diferencia la pone CertiVeh.
 *  2. Lo que CUESTA (Gross Profit, Finanzas): la tasa del año en que se radica. Lo que «entra» (pagado y sin nada pendiente
 *     del cliente) desde el corte de entrada (`CORTES_DE_LA_VENTANA_UPME`: 15-dic-2026 a las 12:00 m. COT) se radica el año
 *     siguiente (`anioDeLaTasaDelCosto`).
 */

/** Una UVT. `oficial: false` = la cifra de un PROYECTO de resolución: se cobra con ella, pero el 010 no la acepta. */
export interface UvtDeUnAnio {
  readonly cop: number;
  readonly oficial: boolean;
  readonly fuente: string;
}

/**
 * **La UVT de cada año. ÚNICO sitio donde se cambia.** Cuando la DIAN firme la de 2027: su cifra, `oficial: true` y la
 * resolución en `fuente` (y `scripts/copiar-la-tasa-upme.sh`). Con `oficial: true` la acepta también el formulario 010.
 */
export const UVT_DE_LA_TASA_UPME: Readonly<Record<number, UvtDeUnAnio>> = {
  2026: { cop: 52_374, oficial: true, fuente: 'Res. DIAN 000238 del 15-dic-2025' },
  2027: { cop: 55_673, oficial: false, fuente: 'Proyecto de resolución DIAN del 25-nov-2026 (comentarios hasta el 4-dic-2026)' },
};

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
 * que «entra» desde aquí se radica el año siguiente y su COSTO es la tasa de ese año. Si el freno del robot
 * (`app_settings.upme_cierre_de_la_ventana`) usa otro instante, este manda para el COSTO; el sello del freno
 * (`entro_para_la_ventana`) solo cuenta si es de ESTE corte.
 */
export const CORTES_DE_LA_VENTANA_UPME: Readonly<Record<number, string>> = {
  2026: '2026-12-15T12:00:00-05:00', // Julian, 1-dic-2026 (definitiva): el corte de entrada, a las 12:00 m. COT.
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

/** Los bordes de los tramos (en pesos) con la UVT de `anio`: 1,2 / 3,4 / 6,7 / 13,4 UVT y el inicio de la fórmula. */
export function bordesDeLaTasa(anio: number): { readonly hasta12: number; readonly hasta34: number; readonly hasta67: number; readonly hasta134: number } {
  const uvt = uvtDeLaTasa(anio);
  return { hasta12: 275 * uvt, hasta34: 826 * uvt, hasta67: 1_652 * uvt, hasta134: 3_305 * uvt };
}

/** **El año de la UVT con que se COBRA en `instante`.** Ilegible LANZA (como `tarifaVigente`). */
export function anioDeLaTasaCobrada(instante: Date | string | number): number {
  const t = instanteDeLaTasa(instante);
  if (t === null) throw new Error(`anioDeLaTasaCobrada: instante ilegible (${String(instante)})`);
  let anio = CAMBIOS_DE_LA_TASA_UPME[0].anio;
  for (const c of CAMBIOS_DE_LA_TASA_UPME) if (Date.parse(c.desde) <= t) anio = c.anio;
  return anio;
}

/** **La tasa que se COBRA por un valor en `instante`**, sin escalar. */
export function tasaUpmeCobradaEn(valorSinIva: number, instante: Date | string | number): number {
  return tasaUpmeConUvtDe(valorSinIva, anioDeLaTasaCobrada(instante));
}

/** El instante (ms) del próximo cambio de la tasa después de `instante`, con su año; `null` si no hay ninguno. */
export function proximoCambioDeLaTasa(instante: Date | string | number): { readonly anio: number; readonly desde: string; readonly ms: number } | null {
  const t = instanteDeLaTasa(instante);
  if (t === null) return null;
  for (const c of CAMBIOS_DE_LA_TASA_UPME) {
    const ms = Date.parse(c.desde);
    if (ms > t && UVT_DE_LA_TASA_UPME[c.anio] !== undefined) return { anio: c.anio, desde: c.desde, ms };
  }
  return null;
}

/**
 * **Los años que pueden EXPLICAR un cobro iniciado en `instante`** (la factura y el aviso de importe; nunca lo que se cobra).
 * El vigente primero; el anterior si el cambio fue hace como mucho `MARGEN_DEL_ANIO_ANTERIOR_MS` (un pago preparado a las 23:59
 * y aprobado a las 00:0x); el siguiente si entra en vigor en como mucho `MARGEN_DEL_ANIO_SIGUIENTE_MS` (reloj adelantado).
 */
export function aniosQueExplicanLaTasa(instante: Date | string | number): number[] {
  const t = instanteDeLaTasa(instante);
  if (t === null) throw new Error(`aniosQueExplicanLaTasa: instante ilegible (${String(instante)})`);
  const anios = [anioDeLaTasaCobrada(t)];
  const i = CAMBIOS_DE_LA_TASA_UPME.findIndex((c) => c.anio === anios[0]);
  const actual = CAMBIOS_DE_LA_TASA_UPME[i];
  const anterior = i > 0 ? CAMBIOS_DE_LA_TASA_UPME[i - 1] : undefined;
  const siguiente = CAMBIOS_DE_LA_TASA_UPME[i + 1];
  if (anterior && actual && t - Date.parse(actual.desde) <= MARGEN_DEL_ANIO_ANTERIOR_MS) anios.push(anterior.anio);
  if (siguiente && UVT_DE_LA_TASA_UPME[siguiente.anio] !== undefined && Date.parse(siguiente.desde) - t <= MARGEN_DEL_ANIO_SIGUIENTE_MS) anios.push(siguiente.anio);
  return anios;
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

/** El año civil de un instante en Colombia (UTC−5, sin horario de verano). */
function anioEnColombia(ms: number): number {
  return new Date(ms - 5 * 60 * 60 * 1000).getUTCFullYear();
}

/**
 * **El año de la UVT con que CertiVeh PAGA la tasa de un trámite** (el COSTO del Gross Profit y de Finanzas).
 *
 * Lo que entra antes del corte del freno de su año se radica ese año; lo que entra desde el corte, el siguiente.
 *  - `sello`: la decisión del freno para ESE corte (`confirmed_data.entro_para_la_ventana.entro`), si la hay. Manda. El freno la
 *    sella en su PRIMERA vuelta tras el corte para todo lo pagado sin radicar (`sellarLaEntrada`): el costo es exacto desde esa vuelta.
 *  - Sin sello, `instanteDeEntrada` (aproximación: el instante del cobro o, sin pagar, ahora) frente al corte; el instante exacto
 *    del corte cuenta como dentro (`paid_at <= _corte`, como el SQL del freno).
 * Un año sin UVT cargada se queda en el último que la tiene.
 */
export function anioDeLaTasaDelCosto(instanteDeEntrada: Date | string | number, sello?: { readonly corte: string; readonly entro: boolean } | null): number {
  const t = instanteDeLaTasa(instanteDeEntrada);
  if (t === null) throw new Error(`anioDeLaTasaDelCosto: instante ilegible (${String(instanteDeEntrada)})`);
  const conUvt = (a: number) => {
    const anios = Object.keys(UVT_DE_LA_TASA_UPME).map(Number).sort((x, y) => x - y);
    if (a < anios[0]) return anios[0];
    return UVT_DE_LA_TASA_UPME[a] !== undefined ? a : anios.filter((x) => x <= a).pop() ?? anios[0];
  };
  if (sello && typeof sello.entro === 'boolean') {
    const ciclo = Object.keys(CORTES_DE_LA_VENTANA_UPME).map(Number)
      .find((c) => Date.parse(CORTES_DE_LA_VENTANA_UPME[c]) === Date.parse(sello.corte));
    if (ciclo !== undefined) return conUvt(sello.entro ? ciclo : ciclo + 1);
  }
  const anio = anioEnColombia(t);
  const corte = CORTES_DE_LA_VENTANA_UPME[anio];
  // `>`: el instante exacto del corte ENTRÓ, como en `entro_antes_del_corte` del freno (`paid_at <= _corte`).
  return conUvt(corte !== undefined && t > Date.parse(corte) ? anio + 1 : anio);
}

/** **La tasa que CUESTA un valor** (la que CertiVeh paga a la UPME), sin escalar. */
export function tasaUpmeDelCosto(valorSinIva: number, instanteDeEntrada: Date | string | number, sello?: { readonly corte: string; readonly entro: boolean } | null): number {
  return tasaUpmeConUvtDe(valorSinIva, anioDeLaTasaDelCosto(instanteDeEntrada, sello));
}
