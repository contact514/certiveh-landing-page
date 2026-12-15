import { useState, useEffect, useCallback, useRef, createContext, useContext } from "react";
import { Navbar } from "./Navbar";
import { SiteFooter } from "./SiteFooter";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Banknote, Calendar, Check, CheckCircle2, ChevronDown, Copy, Download, ExternalLink, FileText, Gift, HelpCircle, Info, Receipt, Users } from "lucide-react";
import { cotizacionDeLaHome, cotizacionDelIvaSuelto, preciosDesde } from '@/lib/precios-de-la-landing.ts';
import { InstanteDeLaTasaDeLaIsla, TarifaDeLaIsla, useInstanteDeLaTasa, useInstanteDeLaTasaDeLaIsla, useTarifa, useTarifaDeLaIsla } from './la-tarifa-de-la-isla.ts';
import { VIGENTE_DESDE, laVigenciaEstaPendiente } from '@/lib/vigencia-de-los-codigos.ts';
import { CSS_CALC, CSS_CALC_MOVIL, CSS_RIEL, CSS_RIEL_MOVIL, CSS_UI } from './piezas-de-la-marca.ts';

/**
 * **El corte de caducidad del IVA, calculado y no escrito a mano.**
 *
 * El plazo son 5 años desde la factura (Art. 2536 CC · Concepto DIAN 673/2026), así que el mes de
 * corte se mueve solo cada mes. Estaba escrito a mano —«finales de 2021» / «anterior a septiembre
 * de 2021»— y eso dejaba **un hueco justo en el mes del corte**: una factura de septiembre de 2021
 * no era «de finales de 2021» ni «anterior a septiembre de 2021», o sea que la cohorte que vence
 * ESTE MES, la única a la que de verdad le urge, no se veía nombrada en ninguno de los dos casos.
 *
 * Y aunque se hubiera parcheado el hueco, dentro de un mes volvería: unas fechas fijas en un aviso
 * de caducidad envejecen exactamente igual que el plazo del que hablan.
 *
 * ⚠️ **El texto va en probabilidad y no en indicativo, a propósito.** Decía «el plazo ya se
 * venció», que es un veredicto jurídico dado en la home por una función sin tests, y el coste
 * de un falso positivo es un cliente que se rinde teniendo derecho. Además hay un caso real en
 * que el indicativo sería falso: una factura del 29 de febrero leída el 1 de marzo cinco años
 * después —un día cada cuatro años— vence ESE día, no antes. Con «es muy probable» el aviso
 * empuja igual y deja la última palabra en la fecha exacta, que es lo que se le pide al lector.
 */
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

function corteDeCaducidadIva(hoy = new Date()) {
  // ⚠️ **Al DÍA, no al mes.** La primera versión fijaba el día a 1 y decía «si tu factura es de
  // {mes}, se te vence este mes». El plazo corre al día, así que a fin de mes **9 de cada 10 de
  // esa cohorte ya lo tenían vencido** y les decíamos que estaban a tiempo. Medido el 8-sep-2026:
  // 7 de 30 ya caducados; el día 28 serían 27 de 30.
  const corte = new Date(hoy.getFullYear() - 5, hoy.getMonth(), hoy.getDate());
  // Un 29 de febrero no existe cinco años antes y JavaScript lo desborda al 1 de marzo, o sea
  // ADELANTA el corte y daría por vencido a quien no lo está. `setDate(0)` retrocede al último
  // día del mes anterior, que es el 28.
  if (corte.getMonth() !== hoy.getMonth()) corte.setDate(0);
  return { dia: corte.getDate(), mes: MESES[corte.getMonth()], anio: corte.getFullYear() };
}

const PortalUrlContext = createContext("https://portal.certiveh.co");
const getPortalUrl = () => {
  if (typeof window !== 'undefined' && window.location.hostname === 'exotics.certiveh.co') {
    return "https://exotics.portal.certiveh.co";
  }
  return "https://portal.certiveh.co";
};
const usePortalUrl = () => {
  const [url, setUrl] = useState("https://portal.certiveh.co");
  useEffect(() => {
    const base = getPortalUrl();
    const params = new URLSearchParams(window.location.search);
    const utms = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
    const kept = new URLSearchParams();
    utms.forEach(k => { const v = params.get(k); if (v) kept.set(k, v); });
    setUrl(kept.toString() ? `${base}?${kept}` : base);
  }, []);
  return url;
};

// ─────────────────────────────────────────────────────────────────────────────
// CertiVeh, Landing Page · estándar visual 2026-11 (DESIGN_SYSTEM.md §0)
//
// Dirección: «el producto en acción». Lo que en otras landings son tarjetas con iconos aquí son piezas
// del trámite de verdad: la calculadora con la tarifa vigente en el primer pantallazo, el riel de pasos
// del portal en «Así de simple», el módulo Win Win del portal. Colores, tipo y forma salen de
// `src/styles/marca.css` (variables --cv-*); esta hoja solo compone las secciones de la home.
//
// Lo que esta página NO usa, a propósito: degradados de marca, texto en degradado, sombras y brillos en
// reposo, vidrio, iconos en cuadritos, números 01/02/03, cifras en marca de agua, mayúsculas espaciadas.
// ─────────────────────────────────────────────────────────────────────────────

const CSS = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { background: var(--cv-bg); color: var(--cv-ink); font-family: var(--cv-font); font-size: var(--cv-body); line-height: 1.5; letter-spacing: -0.01em; overflow-x: hidden; -webkit-font-smoothing: antialiased; }
  .h-wrap { padding-inline: var(--cv-m); max-width: 1520px; margin: 0 auto; }
  .h-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: clamp(12px, 2vw, 28px); }
  .h-intro { grid-column: 1 / span 7; }
  .h-intro p { margin-top: 18px; max-width: 58ch; }
  .h-sec { padding-top: var(--cv-gap-sec); scroll-margin-top: var(--cv-ancla-sec); }
  .h-num { font-variant-numeric: normal; }
  [hidden] { display: none !important; }

  /* ── HERO: el video a pantalla completa, el texto a la izquierda y la calculadora encima ── */
  .h-hero { position: relative; padding: calc(64px + clamp(40px, 6vw, 96px)) 0 clamp(40px, 5vw, 72px); color: #fff; background: #0b1220; overflow: hidden; }
  .h-hero-media { position: absolute; inset: 0; }
  .h-hero-media video, .h-hero-media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .h-hero-media::after { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(9,14,26,.88) 0%, rgba(9,14,26,.72) 45%, rgba(9,14,26,.35) 100%); } /* taste-skill-ignore: velo neutro sobre el video */
  .h-hero .h-grid { position: relative; z-index: 1; align-items: start; }
  .h-hero-copy { grid-column: 1 / span 7; padding-bottom: 40px; }
  .h-hero-lead { font-size: var(--cv-lead); font-weight: 600; margin-top: 28px; letter-spacing: -0.02em; }
  .h-hero-lead .flip { color: var(--cv-mint); }
  .h-hero-lead + .h-hero-sup { margin-top: 10px; }
  .h-hero-nota { margin-top: 16px; max-width: 58ch; font-size: var(--cv-small); line-height: 1.5; color: #cbd5e1; text-wrap: pretty; }
  .h-hero-nota a { color: #fff; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
  /* La palabra que rota más larga («Accede a depreciación acelerada», ~296 px) no cabe en una línea por debajo de ~340 px:
     al llegar esa palabra la línea pasaba a dos y la portada saltaba (CLS 0,108 a 320). Ahí se reservan las dos líneas
     (2 × interlineado de 1,5) para todas las palabras; desde 350 px caben todas en una. */
  @media (max-width: 349px) { .h-hero-lead { min-height: 3em; } }
  .h-acts { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 32px; }
  .h-figs { margin-top: 44px; display: grid; gap: 4px; }
  .h-fig { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: baseline; gap: 16px; background: rgba(9,14,26,.62); border-radius: var(--cv-r); padding: 16px 18px; }
  .h-fig dt { font-size: var(--cv-small); color: #cbd5e1; }
  .h-fig dd { font-size: clamp(1.5rem, 1.1rem + 1.4vw, 2.125rem); font-weight: var(--cv-wh); letter-spacing: var(--cv-trk); color: var(--cv-mint); }
  .h-fig-wait { display: inline-block; width: 120px; height: 28px; border-radius: 4px; background: rgba(255,255,255,.12); }
  .h-trust { list-style: none; margin-top: 26px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px 20px; font-size: var(--cv-small); font-weight: 600; }
  .h-hero .cv-sq::before { background: var(--cv-mint); }
  .h-stage { grid-column: 8 / span 5; }
  @media (min-width: 901px) {
    .h-solo-movil { display: none; }
    .h-empezar { background: var(--cv-accent); color: #fff; }
    .h-empezar:hover { background: var(--cv-accent-hover); }
  }

${CSS_CALC}
  /* ── FRANJA DE LO QUE CUBRIMOS (carrusel continuo) ── */
  .cover { background: var(--cv-tone); overflow: hidden; }
  .cover-track { display: flex; width: max-content; animation: cvMarquee 48s linear infinite; }
  .cover:hover .cover-track { animation-play-state: paused; }
  .cover ul { list-style: none; display: flex; gap: 0 28px; padding: 22px 14px; font-size: var(--cv-small); font-weight: 600; }
  .cover li { white-space: nowrap; }
  @keyframes cvMarquee { to { transform: translateX(-50%); } }

  /* ── BALDOSAS (aliados y prensa) ── */
  .board { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .board.five { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .tile { background: var(--cv-tone); border-radius: var(--cv-r); padding: 24px; min-height: 220px; display: flex; flex-direction: column; justify-content: space-between; gap: 18px; text-decoration: none; color: var(--cv-ink); transition: background-color .15s; }
  a.tile:hover { background: var(--cv-tone-2); }
  a.tile:focus-visible { outline: 3px solid var(--cv-accent); outline-offset: 3px; }
  /* Prensa: el logo del medio en gris y, al pasar el ratón o llegar con el teclado, en su color. */
  a.tile .mark img { transition: filter .2s ease; }
  a.tile:hover .mark img, a.tile:focus-visible .mark img { filter: none; }
  .tile.head { grid-column: span 2; background: var(--cv-accent); color: #fff; }
  .tile.head .tile-h { font-size: clamp(1.75rem, 1.2rem + 1.6vw, 2.75rem); font-weight: var(--cv-wh); letter-spacing: var(--cv-trk); line-height: 1.02; }
  .tile.head p { color: #d6f5e8; max-width: 48ch; }
  .tile .mark { height: 72px; display: flex; align-items: center; }
  .tile .mark img { max-height: var(--cv-logo-h, 56px); max-width: var(--cv-logo-w, 78%); width: auto; object-fit: contain; filter: grayscale(1) contrast(1.1); }
  .tile .note { font-size: .8125rem; color: var(--cv-soft); }
  /* Aliados: los logos en su color (prensa sigue en gris) y Grecco a tres columnas, con sus cinco marcas. */
  .aliados .tile .mark { height: 72px; }
  .aliados .tile .mark img, .aliados .marcas img { display: block; filter: none; height: var(--h); width: auto; max-width: 100%; max-height: none; }
  .aliados .tile.grecco { grid-column: span 3; }
  .aliados .tile.grecco .mark { height: auto; }
  .aliados .marcas { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 14px 32px; }
  .tile .quote { font-size: 1.0625rem; font-weight: 600; line-height: 1.3; }
  .tile .meta { font-size: .875rem; color: var(--cv-soft); display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
  .tile .meta b { color: var(--cv-accent); font-weight: 700; }

  /* ── VENTANA UPME: campo oscuro plano (la sección es temporal; el video vive en el hero) ── */
  .win { background: var(--cv-field); color: #fff; margin-top: var(--cv-gap-sec); scroll-margin-top: var(--cv-ancla-campo); }
  .win .h-wrap { padding-block: clamp(56px, 8vw, 110px); }
  .win h2 { max-width: 22ch; }
  .win p.s { max-width: 56ch; margin-top: 18px; color: #e2e8f0; }
  .win .clock-k { margin-top: 40px; font-weight: 600; color: #cbd5e1; }
  .clock { display: grid; grid-template-columns: repeat(4, auto); justify-content: start; gap: clamp(18px, 4vw, 64px); margin-top: 8px; font-variant-numeric: tabular-nums; }
  .clock b { display: block; font-size: clamp(3.5rem, 2rem + 7vw, 9.5rem); font-weight: var(--cv-wh); letter-spacing: calc(var(--cv-trk) * 1.3); line-height: .9; }
  .clock span { font-size: var(--cv-small); color: #cbd5e1; font-weight: 600; }
  .win .acts { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; margin-top: 40px; }
  .win .fine { font-size: var(--cv-small); color: #cbd5e1; }
  .win .link, .h-link { font-weight: 600; color: #fff; text-decoration: none; border-bottom: 2px solid currentColor; padding-bottom: 1px; }

  /* ── BENEFICIOS: baldosas escalonadas ── */
  /* Misma composición que la mini landing del portal (\`.cv-ml-escalon\` de ServiceInfo): la de IVA alta en la
     columna izquierda ocupando las dos filas; a la derecha renta en tono arriba y depreciación en el campo oscuro
     debajo. Las tres a 8 px y estiradas: la verde termina donde termina la oscura (ni escalón suelto ni hueco). */
  .steps3 { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: auto auto; gap: 8px; margin-top: 56px; }
  .bt { border-radius: var(--cv-r); padding: clamp(24px, 3vw, 40px); display: flex; flex-direction: column; gap: 12px; background: var(--cv-tone); }
  .bt .fig { font-size: clamp(3.5rem, 2.2rem + 4.4vw, 7rem); font-weight: var(--cv-wh); letter-spacing: calc(var(--cv-trk) * 1.3); line-height: .85; color: var(--cv-accent); }
  .bt h3 { font-size: clamp(1.5rem, 1.2rem + 1vw, 2rem); font-weight: var(--cv-wh); letter-spacing: var(--cv-trk); margin-top: 8px; }
  .bt .law { font-size: var(--cv-small); color: var(--cv-soft); }
  .bt .ex { font-weight: 700; font-size: 1.125rem; margin-top: auto; padding-top: 8px; }
  .bt.a { grid-column: 1 / span 6; grid-row: 1 / span 2; min-height: 560px; background: var(--cv-accent); color: #fff; }
  .bt.a .fig { color: #fff; }
  .bt.a .law { color: #e6f8f0; }
  .bt.b { grid-column: 7 / span 6; grid-row: 1; min-height: 300px; }
  .bt.c { grid-column: 7 / span 6; grid-row: 2; background: var(--cv-field); color: #fff; }
  .bt.c .fig { color: var(--cv-mint); }
  .bt.c .law { color: var(--cv-field-soft); }

  /* ── SERVICIOS: los dos a la vista ── */
  .duo { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 56px; }
  .svc-col { background: var(--cv-tone); border-radius: var(--cv-r); padding: clamp(28px, 3.4vw, 52px); display: flex; flex-direction: column; }
  .svc-col.dark { background: var(--cv-field); color: #fff; }
  .svc-head { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; flex-wrap: wrap; }
  .svc-col h3 { font-size: clamp(2rem, 1.3rem + 2.4vw, 3.5rem); font-weight: var(--cv-wh); letter-spacing: var(--cv-trk); line-height: 1; }
  .svc-col .kick { font-size: var(--cv-small); font-weight: 600; color: var(--cv-soft); }
  .svc-col .pausa { font-size: var(--cv-small); line-height: 1.5; color: var(--cv-soft); margin: auto 0 22px; }
  .svc-col .pausa + .cv-btn { margin-top: 0; }
  .svc-col .price.en-pausa { color: var(--cv-soft); }
  .svc-col .price { font-size: clamp(2.5rem, 1.7rem + 2.6vw, 4.25rem); font-weight: var(--cv-wh); letter-spacing: calc(var(--cv-trk) * 1.3); line-height: .95; margin-top: 28px; color: var(--cv-accent); }
  .svc-col .per { font-size: var(--cv-small); color: var(--cv-soft); margin-top: 10px; }
  .svc-col.dark .kick, .svc-col.dark .per { color: var(--cv-field-soft); }
  .svc-col.dark .price { color: var(--cv-mint); }
  .svc-col .d { margin-top: 22px; max-width: 46ch; }
  .svc-col ul { list-style: none; margin: 18px 0 30px; display: grid; gap: 8px; font-size: 1rem; }
  .svc-col.dark .cv-sq::before { background: var(--cv-mint); }
  .svc-col .cv-btn { margin-top: auto; }

${CSS_RIEL}
${CSS_UI}
  /* ── Piezas del portal, como se ven en el portal (tanda 5, 72d8a7f89): TramiteWidget, SolicitudStep1/2/3, WinWinModule.
     Colores, medidas y radios de sus clases de Tailwind y de su index.css (--muted-foreground 215 16% 44%, --border
     150 14% 89%, --secondary 150 16% 95%, radios de 6 px y 4 px en los campos). Fuera del portal solo «Datos de ejemplo». */
  [data-ui] { --pp-muted: hsl(215 16% 44%); --pp-border: hsl(150 14% 89%); --pp-sec: hsl(150 16% 95%); letter-spacing: normal; line-height: 1.5; }
  /* Tracking normal y los interlineados de Tailwind del portal (text-sm 14/20, text-base 16/24, text-xl 20/28). */
  .tc { background: #fff; border: 1px solid var(--pp-border); border-radius: 6px; width: min(460px, 100%); color: var(--cv-ink); font-family: var(--cv-font); text-align: left; overflow: hidden; container: tc / inline-size; --tcp: 16px; } /* taste-skill-ignore: pieza de interfaz del portal (data-ui) */
  .tc-h { display: flex; flex-direction: column; gap: 12px; padding: var(--tcp) var(--tcp) 4px; }
  .tc-who-row { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
  .tc-img { width: 40px; height: 40px; flex: none; border-radius: 6px; overflow: hidden; background: var(--pp-sec); display: flex; align-items: center; justify-content: center; }
  .tc-img img { max-width: 85%; max-height: 85%; object-fit: contain; display: block; }
  .tc-who { min-width: 0; }
  .tc-id { font-size: 13px; font-weight: 400; color: var(--pp-muted); margin-bottom: 2px; }
  .tc-folio { font-variant-numeric: tabular-nums; white-space: nowrap; }
  .tc-folio::before { content: " · "; }
  .tc-t { font-size: 18px; font-weight: 700; letter-spacing: -0.025em; line-height: 1.375; overflow-wrap: break-word; }
  .tc-pl { font-size: 14px; line-height: 20px; color: var(--pp-muted); margin-top: 4px; display: flex; align-items: center; gap: 8px; }
  .tc-pct { flex: none; display: flex; align-items: baseline; gap: 8px; text-align: left; }
  .tc-pct b { font-size: 24px; font-weight: 700; letter-spacing: -0.025em; line-height: 1; }
  .tc-pct span { font-size: 13px; font-weight: 500; color: var(--pp-muted); }
  .tc-b { padding: var(--tcp); }
  .tc-st-w { margin-bottom: 16px; }
  /* TramiteBadge size="legible": la insignia del estado, como en el portal (redonda, con su borde y su tinte). */
  .tc-badge { display: inline-flex; align-items: center; gap: 4px; font-size: 13px; font-weight: 600; padding: 4px 10px; border-radius: 999px; border: 1px solid #bae6fd; background: #f0f9ff; color: #0369a1; } /* taste-skill-ignore: insignia del portal (data-ui) */
  .tc-badge.ok { border-color: #a7f3d0; background: #ecfdf5; color: #047857; }
  .tc-iva { display: flex; align-items: center; gap: 12px; min-height: 44px; margin-bottom: 16px; padding: 14px 16px; border-radius: 6px; background: rgba(4,120,87,.05); }
  .tc-iva-tx { flex: 1; min-width: 0; }
  .tc-iva-t { display: block; font-size: 15px; font-weight: 600; line-height: 1.35; color: var(--cv-ink); }
  .tc-iva-s { display: block; font-size: 13px; line-height: 1.45; color: var(--pp-muted); margin-top: 2px; }
  .tc-iva .go { flex: none; width: 32px; height: 32px; color: #047857; display: flex; align-items: center; justify-content: center; }
  .tc-rail-x { overflow-x: auto; margin: 0 calc(var(--tcp) * -1) 16px; padding: 0 var(--tcp) 4px; scrollbar-width: none; }
  .tc-rail { display: flex; min-width: 476px; padding-top: 8px; list-style: none; }
  .tc-rail li { flex: 1; display: flex; flex-direction: column; align-items: center; }
  .tc-rail .ln { display: flex; align-items: center; width: 100%; }
  .tc-rail .ln i { flex: 1; height: 2px; background: var(--pp-border); }
  .tc-rail .ln i.on { background: var(--cv-accent); }
  .tc-rail .ln i.no { background: transparent; }
  .tc-rail .dot { width: 24px; height: 24px; flex: none; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; background: var(--pp-sec); color: var(--pp-muted); }
  .tc-rail .done .dot, .tc-rail .now .dot { background: var(--cv-accent); color: #fff; }
  .tc-rail small { font-size: 13px; font-weight: 500; line-height: 1.25; text-align: center; margin-top: 6px; padding: 0 2px; color: var(--pp-muted); text-wrap: balance; }
  .tc-rail .done small { color: var(--cv-ink); }
  .tc-rail .now small { color: #047857; font-weight: 600; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  /* El riel cabe siempre entero: horizontal cuando la tarjeta da para los 476 px del portal (≥ 512 px) y vertical, como el
     portal en el celular, cuando no (el panel fijo de escritorio mide 300-460 px; el portal ahí es más ancho). */
  /* En el panel fijo el riel va en vertical con las medidas del portal en el celular (rótulo de 15 px, 10 px entre nodos).
     Solo en pantallas de escritorio de menos de 720 px de alto va compacto (14 px y 2 px entre nodos), para que la tarjeta
     entera quepa bajo la barra. */
  @media (min-width: 901px) and (max-height: 719px) { .flow-panel .tc-rail small { font-size: 14px; } .flow-panel .tc-rail { --tc-gap: 2px; } }
  /* El paso de la devolución de IVA lleva su riel, como el portal, cuando la tarjeta entera (~620 px) cabe bajo la barra:
     pantallas de 1050 px de alto o más. Por debajo, el panel no repite el riel (el mismo del paso anterior, ya visto entero). */
  @media (min-width: 901px) and (max-height: 1049px) { .flow-panel .tc-iva-paso .tc-rail-x { display: none; } }
  @media (min-width: 901px) and (max-height: 800px) { #como-funciona .flow-sticky { top: 84px; } }
  @media (min-width: 901px) and (max-height: 650px) { #como-funciona .flow-sticky { top: 72px; padding-block: 8px; } }
  /* Las piezas de los pasos 1 y 2 son más altas que el panel en pantallas bajas. Ahí el panel enseña un tramo CONTIGUO de la
     misma pantalla, el que se ve en el portal al desplazar, nunca una composición: en el paso 1, la factura y la placa, sin la
     pregunta de arriba (≤ 800 px de alto); en el paso 2, desde «Tipo de propulsión» (< 1050 px) o desde «Propietario registrado» (≤ 760 px). */
  @media (min-width: 901px) and (max-height: 800px) { .flow-panel .pp-q { display: none; } }
  @media (min-width: 901px) and (max-height: 1049px) { .flow-panel .pp-f-marca, .flow-panel .pp-f-linea { display: none; } }
  @media (min-width: 901px) and (max-height: 760px) { .flow-panel .pp-f-prop, .flow-panel .pp-b-dueno > .pp-sep { display: none; } }
  @container tc (max-width: 511px) {
    .tc-rail-x { overflow: visible; }
    .tc-rail { --tc-gap: 10px; flex-direction: column; gap: var(--tc-gap); min-width: 0; }
    .tc-rail li:not(:last-child)::after { content: ""; position: absolute; left: 11px; top: 24px; bottom: calc(-1 * var(--tc-gap)); width: 2px; background: var(--pp-border); } /* el conector de cv-riel-paso */
    .tc-rail li.done:not(:last-child)::after { background: var(--cv-accent); }
    .tc-rail li { flex-direction: row; align-items: flex-start; gap: 12px; position: relative; }
    .tc-rail .ln { width: auto; }
    .tc-rail .ln i { display: none; }
    .tc-rail small { font-size: 15px; text-align: left; margin-top: 0; padding-top: 2px; line-height: 1.25; }
  }
  /* El pie: la línea del borde y los botones del portal (principal btn-cta; secundario en tono), 44 px en el celular y 52 desde 640. */
  .tc-f { display: flex; flex-direction: column; gap: 12px; padding-top: 16px; border-top: 1px solid var(--pp-border); } /* taste-skill-ignore: pieza de interfaz del portal (data-ui) */
  .tc-acts { display: flex; flex-direction: column; gap: 8px; width: 100%; }
  .tc-btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 44px; font-size: 14px; font-weight: 600; line-height: 20px; padding: 12px 20px; border-radius: 6px; background: #047857; color: #fff; }
  .tc-btn.g { background: var(--pp-sec); color: var(--cv-ink); }
  @media (min-width: 640px) {
    .tc { --tcp: 20px; }
    .tc-h { flex-direction: row; align-items: center; }
    .tc-t { font-size: 20px; }
    .tc-pct { display: block; text-align: right; }
    .tc-pct b { display: block; font-size: 32px; }
    .tc-pct span { display: block; margin-top: 4px; }
    .tc-f { flex-direction: row; align-items: center; }
    .tc-acts { flex-direction: row; width: auto; }
    .tc-btn { width: auto; font-size: 16px; line-height: 24px; padding: 14px 24px; }
  }
  /* Tarjeta estrecha (panel de escritorio de 901 a 1024): el porcentaje en su línea y los botones apilados a todo el ancho. */
  @container tc (max-width: 360px) {
    .tc-h { flex-direction: column; align-items: flex-start; }
    .tc-pct { display: flex; text-align: left; }
    .tc-pct span { margin-top: 0; }
    .tc-f, .tc-acts { flex-direction: column; width: 100%; }
    .tc-btn { width: 100%; font-size: 14px; line-height: 20px; padding: 12px 20px; }
  }
  /* SolicitudStep1/2/3 dentro de una pieza blanca (en el portal van sobre la página blanca). */
  .pp { background: #fff; border-radius: 6px; padding: 16px; width: min(460px, 100%); display: flex; flex-direction: column; gap: 12px; color: var(--cv-ink); font-family: var(--cv-font); text-align: left; }
  .pp .ej { font-size: 13px; color: var(--pp-muted); margin: 0; }
  .pp-doc { background: var(--pp-sec); border-radius: 6px; padding: 20px; display: flex; flex-direction: column; gap: 14px; }
  .pp-doc-h { display: flex; align-items: flex-start; gap: 12px; }
  .pp-doc-i { width: 24px; height: 40px; flex: none; display: flex; align-items: center; color: var(--pp-muted); }
  .pp-doc-i.ok { color: #047857; }
  .pp-doc-tx { flex: 1; min-width: 0; }
  .pp-doc-t { font-size: 14px; line-height: 20px; font-weight: 600; margin: 0; }
  .pp-por { display: inline-flex; align-items: center; gap: 4px; margin-left: 6px; vertical-align: middle; font-size: 13px; font-weight: 600; color: var(--pp-muted); } /* WhyTooltip */
  .pp-doc-a { font-size: 13px; line-height: 1.375; color: var(--pp-muted); margin: 2px 0 0; }
  .pp-doc-f { font-size: 13px; line-height: 18px; color: var(--pp-muted); margin: 2px 0 0; } /* text-xs (12 px) en el portal: aquí 13, el mínimo legible del sistema */
  .pp-doc-ok { display: flex; align-items: center; justify-content: space-between; }
  .pp-doc-ok > span:first-child { display: flex; align-items: center; gap: 6px; font-size: 14px; line-height: 20px; font-weight: 500; color: #047857; }
  .pp-doc-cambiar { font-size: 13px; font-weight: 600; color: var(--pp-muted); }
  /* PreguntaDelPaso dentro de la pieza (en el portal, dentro de .cv-pieza, sin caja propia): el icono en su hueco de 32 px, el
     título de bloque (15/600) y las opciones con su borde; la elegida con el borde y el tinte del color principal. */
  .pp-q { display: flex; flex-direction: column; gap: 12px; }
  .pp-q-h { display: flex; align-items: center; gap: 10px; }
  .pp-q-i { width: 32px; height: 32px; flex: none; display: flex; align-items: center; justify-content: center; color: #047857; }
  .pp-q-t { font-size: 15px; line-height: 1.35; font-weight: 600; letter-spacing: -0.03em; margin: 0; }
  .pp-q-ops { display: flex; flex-direction: column; gap: 8px; margin-left: 42px; }
  .pp-q-op { border: 1px solid var(--pp-border); border-radius: 6px; padding: 12px; } /* taste-skill-ignore: opción de la pregunta del portal (data-ui) */
  .pp-q-op.on { border-color: #047857; background: rgba(4,120,87,.05); }
  .pp-q-l { display: flex; align-items: flex-start; gap: 12px; font-size: 14px; line-height: 20px; font-weight: 600; }
  .pp-radio { width: 16px; height: 16px; flex: none; margin-top: 2px; border-radius: 50%; border: 1px solid #767676; background: #fff; } /* taste-skill-ignore: el radio nativo del portal (data-ui) */
  .pp-q-op.on .pp-radio { border-color: #047857; background: #047857; box-shadow: inset 0 0 0 3px #fff; } /* taste-skill-ignore: el punto del radio marcado (data-ui) */
  .pp-q-a { font-size: 13px; line-height: 1.45; color: var(--pp-muted); margin: 4px 0 0 28px; }
  /* «Placa del vehículo» encontrada (TarjetaConPlaca): la placa bajo el título, el aviso en verde con «Cambiar la placa» y la tarjeta como opción. */
  .pp-placa { margin: 6px 0 0; line-height: 1; }
  .pp-placa .plate { font-size: 13px; line-height: 1.35; letter-spacing: 0.04em; }
  .pp-placa-b { display: flex; flex-direction: column; gap: 6px; }
  .pp-doc-ok svg { flex: none; }
  .pp-placa-b .pp-doc-a { margin: 0; }
  .pp-link { font-size: 13px; line-height: 19.5px; font-weight: 600; color: #047857; margin: 0; flex: none; }
  /* SolicitudStep2: FieldRow (space-y-2), el rótulo text-sm medium foreground/80 con el asterisco, los campos auth-input
     (48 px, tono, contorno muted, radio 4) y los combobox/select con su ChevronDown de 16 px; la marca verificada a la
     derecha del rótulo («Verificado UPME» desde 640, text-xs en el portal: aquí 13). Entre secciones, la línea del portal y 24 px. */
  .pp-form { gap: 16px; }
  .pp-fld { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
  .pp-lab { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  /* El rótulo de FieldRow: flex items-center gap-1, el asterisco con ml-0.5 y el icono Info en su propio hueco. Si el texto
     parte, el asterisco y el icono quedan a la derecha del bloque, centrados en vertical, como en el portal. */
  .pp-fld label { display: flex; align-items: center; gap: 4px; font-size: 14px; line-height: 20px; font-weight: 500; color: rgba(15,23,42,.8); }
  .pp-fld label > span:not(.pp-tip) { color: #dc2626; margin-left: 2px; }
  .pp-tip { display: flex; flex: none; }
  .pp-info { display: block; color: var(--pp-muted); }
  .pp-ok { display: flex; align-items: center; gap: 4px; font-size: 13px; line-height: 18px; color: #047857; }
  .pp-ok > span { display: none; }
  @media (min-width: 640px) { .pp-ok > span { display: inline; } }
  .pp-in { display: flex; align-items: center; min-height: 48px; padding: 12px 16px; background: var(--pp-sec); border-radius: 4px; box-shadow: inset 0 0 0 1px var(--pp-muted); font-size: 16px; line-height: 24px; white-space: nowrap; overflow: hidden; } /* taste-skill-ignore: campo de formulario del portal (data-ui) */
  .pp-cb { justify-content: space-between; gap: 8px; }
  .pp-cb svg { flex: none; color: var(--pp-muted); }
  .pp-off { background: transparent; box-shadow: none; border: 1px dashed var(--pp-muted); color: var(--pp-muted); } /* taste-skill-ignore: campo deshabilitado del portal (data-ui) */
  .pp-ayuda { font-size: 13px; line-height: 18px; color: var(--pp-muted); margin: 0; } /* text-xs en el portal: aquí 13 */
  .pp-bloque { display: flex; flex-direction: column; gap: 16px; }
  .pp-sep { height: 1px; background: var(--pp-border); margin: 8px 0; } /* taste-skill-ignore: el separador de secciones de SolicitudStep2 (data-ui) */
  .pp-sec { font-size: 13px; line-height: 19.5px; font-weight: 600; color: #047857; margin: 0; }
  /* La rejilla sm:grid-cols-2 del portal la decide aquí el ancho de la PIEZA, no la ventana: dos columnas solo con ≥ 520 px
     de pieza (el portal, en dos columnas, nunca baja de ~260 por campo). En una columna «Fecha de compra» va después del
     valor, fuera del tramo. */
  .pp-form { container: pp / inline-size; }
  .pp-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; }
  .pp-f-fecha { display: none; }
  @container pp (min-width: 520px) { .pp-grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); } .pp-f-fecha { display: flex; } }
  /* El resumen del pago de SolicitudStep3: la caja en el tinte de la marca, filas a 14 px y el total como cifra mayor. */
  .pp-pago { border-radius: 6px; border: 1px solid rgba(4,120,87,.2); background: rgba(4,120,87,.05); padding: 20px; display: flex; flex-direction: column; gap: 12px; } /* taste-skill-ignore: pieza de interfaz del portal (data-ui) */
  .pp-r { display: flex; justify-content: space-between; align-items: center; padding: 4px 0; gap: 12px; }
  .pp-r span { font-size: 14px; line-height: 20px; color: var(--pp-muted); }
  .pp-r b { font-size: 14px; line-height: 20px; font-weight: 600; font-variant-numeric: tabular-nums; }
  .pp-r.l1 { box-shadow: inset 0 1px 0 rgba(4,120,87,.1); } /* taste-skill-ignore: separador del portal, border-t primary/10 (data-ui) */
  .pp-r.l2, .pp-tot { box-shadow: inset 0 1px 0 rgba(4,120,87,.2); } /* taste-skill-ignore: separador del portal, border-t primary/20 (data-ui) */
  .pp-tot { padding: 10px 0 0; }
  .pp-tot span { font-size: 15px; line-height: 22.5px; font-weight: 700; color: var(--cv-ink); }
  .pp-tot b { font-size: clamp(1.375rem, 1rem + 1.2vw, 1.875rem); font-weight: 700; line-height: 1.1; letter-spacing: -0.02em; color: #047857; white-space: nowrap; }
  /* ── CONFIANZA: tres columnas livianas ── */
  .poster { list-style: none; margin-top: 48px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 44px clamp(20px, 3vw, 48px); }
  .poster li::before { content: ""; display: block; width: 28px; height: 4px; background: var(--cv-accent); margin-bottom: 18px; }
  .poster h3 { font-size: 1.375rem; font-weight: var(--cv-wh); letter-spacing: -0.015em; line-height: 1.2; }
  .poster p { color: var(--cv-soft); margin-top: 8px; max-width: 40ch; }

  /* ── ASÍ PROTEGEMOS: cada problema con su solución dentro ── */
  .prot-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: clamp(12px, 2vw, 28px); align-items: start; }
  .prot-head { grid-column: 1 / span 4; }
  .prot-head p { margin-top: 18px; max-width: 34ch; }
  .prot-list { grid-column: 6 / span 7; display: grid; gap: 8px; }
  .prot-k { font-size: var(--cv-small); font-weight: 600; color: var(--cv-soft); margin-bottom: 4px; }
  .pcase { background: var(--cv-tone); border-radius: var(--cv-r); padding: clamp(20px, 2.4vw, 32px); }
  .pcase h3 { font-size: clamp(1.25rem, 1.05rem + .6vw, 1.5rem); font-weight: var(--cv-wh); letter-spacing: -0.02em; line-height: 1.2; }
  .pcase .pq { margin-top: 8px; color: var(--cv-soft); max-width: 56ch; }
  .pfix { background: #fff; border-radius: var(--cv-r); padding: 16px 18px 16px 22px; margin-top: 18px; box-shadow: inset 5px 0 0 var(--cv-accent); } /* taste-skill-ignore: barra de acento de la respuesta */
  .pfix span { display: block; font-size: var(--cv-small); font-weight: 600; color: var(--cv-accent); }
  .pfix p { margin-top: 2px; font-weight: 600; }

  /* ── TESTIMONIOS: una cita principal y dos al lado, rectas ── */
  .vgrid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: clamp(12px, 2vw, 28px); margin-top: 40px; background: var(--cv-field); color: #fff; border-radius: var(--cv-r); padding: clamp(32px, 5vw, 80px) clamp(20px, 4vw, 64px); }
  .vlead { grid-column: 1 / span 7; padding-right: clamp(0px, 3vw, 48px); }
  .vlead blockquote { font-size: clamp(1.375rem, 1.1rem + 1vw, 1.75rem); line-height: 1.25; letter-spacing: -0.02em; font-weight: 600; }
  .vside { grid-column: 8 / span 5; display: grid; gap: 36px; align-content: start; }
  .vq blockquote { font-size: 1.0625rem; line-height: 1.5; color: #e2e8f0; }
  .vgrid figcaption { margin-top: 16px; }
  .vgrid figcaption b { display: block; font-weight: 700; }
  .vgrid figcaption span { display: block; font-size: .9375rem; color: var(--cv-field-soft); margin-top: 2px; }

  /* ── WIN WIN: campo verde con el módulo real del portal ── */
  .ww { margin-top: var(--cv-gap-sec); background: var(--cv-accent); color: #fff; padding-block: clamp(64px, 8vw, 120px); scroll-margin-top: var(--cv-ancla-campo); }
  .ww .h-grid { align-items: center; }
  .ww-copy { grid-column: 1 / span 6; }
  .ww-copy .sub { font-weight: 600; margin-top: 12px; color: #fff; } /* AA sobre el campo verde: la menta daba 4,28:1 */
  .ww-steps { list-style: none; margin-top: 36px; padding-left: 36px; position: relative; display: grid; gap: 24px; }
  .ww-steps::before { content: ""; position: absolute; left: 9px; top: 10px; bottom: 10px; width: 3px; background: rgba(255,255,255,.28); }
  .ww-steps li { position: relative; }
  .ww-steps li::before { content: ""; position: absolute; left: -36px; top: 4px; width: 21px; height: 21px; border-radius: 50%; background: var(--cv-mint); }
  .ww-steps h3 { font-size: 1.3125rem; font-weight: var(--cv-wh); letter-spacing: -0.02em; }
  .ww-steps p { margin-top: 4px; color: #dff5ea; max-width: 48ch; }
  .ww .fine { font-size: var(--cv-small); color: #ecfdf5; margin-top: 26px; } /* 5,21:1 (antes #c9ecdc, 4,31:1) */
  .ww .cv-btn { margin-top: 20px; }
  .ww-ui { grid-column: 8 / span 5; display: grid; place-items: center; }
  /* El módulo Win Win del portal (WinWinModule.tsx): cabecera en el verde de la marca con el código, y las cifras debajo.
     Sobre el campo verde de la sección lleva un filo blanco translúcido para separarse. */
  .ww-mod { width: min(420px, 100%); border-radius: 6px; overflow: hidden; box-shadow: 0 0 0 1px rgba(255,255,255,.35); font-family: var(--cv-font); text-align: left; } /* taste-skill-ignore: pieza de interfaz del portal (data-ui) */
  .ww-mod-h { background: var(--cv-accent); color: #fff; padding: 24px; }
  .ww-mod-k { display: flex; align-items: center; gap: 8px; font-size: 14px; line-height: 20px; font-weight: 600; margin-bottom: 12px; }
  .ww-mod-code { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-bottom: 16px; }
  .ww-mod-code span { flex: 1 1 0; min-width: 160px; text-align: center; white-space: nowrap; background: rgba(255,255,255,.15); border-radius: 6px; padding: 10px 6px; font-weight: 700; font-size: 19px; letter-spacing: 0; } /* la caja del código como WinWinModule: ocupa el ancho que queda; 19 px = texto grande, AA a 3:1 sobre el blanco al 15 % */
  @media (min-width: 640px) { .ww-mod-code span { padding-inline: 16px; } }
  .ww-mod-code i { flex: none; font-style: normal; background: rgba(255,255,255,.15); border-radius: 6px; width: 44px; height: 44px; display: grid; place-items: center; font-size: 17px; }
  .ww-mod-s { font-size: 14px; line-height: 20px; color: #fff; }
  .ww-mod-b { background: #fff; color: var(--cv-ink); padding: 20px; }
  .ww-mod-n { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.6fr); gap: 8px; }
  .ww-mod-n div { text-align: center; padding: 10px; border-radius: 6px; background: var(--cv-tone); }
  .ww-mod-n b { display: block; font-size: 20px; line-height: 28px; font-weight: 700; }
  .ww-mod-n span { display: block; font-size: 13px; line-height: 19.5px; color: hsl(215 16% 44%); }
  .ww-mod-n .sal { background: #ecfdf5; }
  /* Como el portal en un celular estrecho (< 420 px): Referidos y Pagados en una fila y el saldo debajo, a todo el ancho. */
  @media (max-width: 419px) { .ww-mod-n { grid-template-columns: 1fr 1fr; } .ww-mod-n .sal { grid-column: 1 / -1; } }
  @media (min-width: 640px) { .ww-mod-n { gap: 12px; } .ww-mod-n div { padding: 12px; } }
  .ww-mod-n .sal b { color: var(--cv-accent); font-size: 15px; line-height: 22.5px; white-space: nowrap; }
  @media (min-width: 640px) { .ww-mod-n .sal b { font-size: 20px; line-height: 28px; } }
  .ww-mod-n .sal span { color: var(--cv-accent); }
  .ww-mod-btn { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; text-align: center; margin-top: 16px; padding: 10px; border-radius: 6px; background: rgba(4,120,87,.05); box-shadow: inset 0 0 0 1px rgba(4,120,87,.2); color: var(--cv-accent); font-weight: 600; font-size: 13px; } /* taste-skill-ignore: pieza de interfaz del portal (data-ui) */
  .ww-mod-ver { display: flex; align-items: center; justify-content: space-between; min-height: 44px; padding: 8px 0; margin-top: 16px; font-size: 13px; font-weight: 600; color: hsl(215 16% 44%); }
  .ww-mod-ver > span { display: flex; align-items: center; gap: 6px; }
  .ww-mod-ret { padding-top: 8px; margin-top: 16px; }
  .ww-mod-ret-t { font-size: 14px; line-height: 20px; font-weight: 600; margin: 0 0 12px; }
  .ww-mod-ret-s { font-size: 14px; line-height: 20px; color: hsl(215 16% 44%); margin: 0; }

  /* ── PREGUNTAS: baldosas que se abren ── */
  .faq-grid { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: clamp(12px, 2vw, 28px); align-items: start; }
  .faq-grid > h2 { grid-column: 1 / span 4; position: sticky; top: 96px; }
  .qs { grid-column: 5 / span 8; display: grid; gap: 8px; }
  .faq-item { background: var(--cv-tone); border-radius: var(--cv-r); transition: background-color .15s; }
  .faq-item.open { background: var(--cv-accent); color: #fff; }
  .faq-btn { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 72px; padding: 18px 24px; background: none; border: 0; color: inherit; cursor: pointer; text-align: left; font: 600 1.1875rem/1.3 var(--cv-font); letter-spacing: -0.02em; }
  .faq-btn:focus-visible { outline: 3px solid var(--cv-accent); outline-offset: 3px; border-radius: var(--cv-r); }
  .pm { flex: none; position: relative; width: 16px; height: 16px; }
  .pm::before, .pm::after { content: ""; position: absolute; left: 0; top: 6.5px; width: 16px; height: 3px; background: currentColor; transition: transform .2s; }
  .pm::after { transform: rotate(90deg); }
  .faq-item.open .pm::after { transform: rotate(0); }
  .faq-body { padding: 0 24px 24px; max-width: 62ch; font-size: 1.0625rem; color: #eafaf2; }

  /* ── CIERRE ── */
  .close { padding-block: var(--cv-gap-sec); scroll-margin-top: var(--cv-ancla-sec); }
  .close-grid { align-items: end; }
  .close h2 { grid-column: 1 / span 7; }
  .close-r { grid-column: 8 / span 5; }
  .close-r p { max-width: 52ch; }
  .close-r .cv-btn { margin-top: 30px; }
  .close-r ul { list-style: none; margin-top: 26px; display: flex; flex-wrap: wrap; gap: 10px 26px; font-size: var(--cv-small); font-weight: 600; }

  /* ── MODAL DE PLAZO ── */
  .urgency-modal-overlay { position: fixed; inset: 0; background: rgba(9,14,26,.72); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 20px; overscroll-behavior: contain; }
  /* Alto máximo y scroll propio (18-nov-2026): la ventana mide ~670 px y va centrada; medido en Chromium, a 1366 × 640 su X
     quedaba 14 px por encima de la pantalla (a 375 × 667, 16; a 360 × 640, 41; al 125 %, 76) y, con el scroll de la página
     bloqueado, sólo se cerraba con Esc o tocando el margen. Cuando cabe no cambia nada. */
  .urgency-modal { position: relative; background: var(--cv-field); color: #fff; border-radius: var(--cv-r); box-shadow: 0 24px 80px rgba(0,0,0,.5); max-width: 520px; width: 100%; padding: 44px; max-height: calc(100dvh - 40px); overflow-y: auto; overscroll-behavior: contain; } /* taste-skill-ignore: elemento que flota (modal o botón fijo) */
  .urgency-modal-close { position: absolute; top: 14px; right: 14px; width: 40px; height: 40px; border-radius: var(--cv-r); background: var(--cv-field-2); border: 0; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #cbd5e1; }
  .urgency-modal-close:hover { color: #fff; }
  .urgency-k { font-size: var(--cv-small); font-weight: 600; color: #fca5a5; }
  .urgency-modal h2 { font-size: clamp(1.5rem, 1.2rem + 1.4vw, 2rem); font-weight: 400; color: #cbd5e1; line-height: 1.2; margin-top: 18px; letter-spacing: var(--cv-trk); }
  .urgency-modal h3 { font-size: clamp(1.5rem, 1.2rem + 1.4vw, 2rem); font-weight: var(--cv-wh); color: var(--cv-mint); line-height: 1.2; margin: 4px 0 22px; letter-spacing: var(--cv-trk); }
  .urgency-modal p { line-height: 1.6; color: #e2e8f0; margin-bottom: 14px; }
  .urgency-modal p strong { color: var(--cv-mint); }
  .urgency-modal .fine { font-size: var(--cv-small); color: var(--cv-field-soft); }
  .urgency-modal .cv-btn { width: 100%; margin-top: 16px; }

  /* ── WhatsApp: el único botón que flota ── */
  .whatsapp-fab { position: fixed; right: 18px; bottom: calc(18px + env(safe-area-inset-bottom, 0px)); z-index: 9999; width: 56px; height: 56px; border-radius: 50%; background: #1f9d55; display: grid; place-items: center; box-shadow: 0 10px 24px rgba(15,23,42,.25); } /* taste-skill-ignore: elemento que flota (modal o botón fijo) */
  .whatsapp-fab:focus-visible { outline: 3px solid var(--cv-ink); outline-offset: 3px; }

  /* ── entrada al aparecer: solo lo que está fuera del primer pantallazo ── */
  .rv { transition: opacity .6s cubic-bezier(.2,.7,.2,1), transform .6s cubic-bezier(.2,.7,.2,1); }
  .rv.pend { opacity: 0; transform: translateY(24px); }

  /* ── celular ── */
  @media (max-width: 900px) {
    .h-hero-copy, .h-stage, .h-intro { grid-column: 1 / -1; }
    .h-hero-media::after { background: linear-gradient(180deg, rgba(9,14,26,.82) 0%, rgba(9,14,26,.7) 60%, rgba(9,14,26,.85) 100%); } /* taste-skill-ignore: velo neutro sobre el video */
${CSS_CALC_MOVIL}
    .board, .board.five { grid-template-columns: 1fr 1fr; gap: 6px; }
    .tile { min-height: 150px; padding: 18px; }
    .tile.head { grid-column: 1 / -1; }
    .tile .mark { height: 44px; }
    .tile .mark img { max-height: 38px; }
    .aliados .tile.grecco, .aliados .tile.ancha { grid-column: 1 / -1; }
    .aliados .tile .mark { height: 56px; }
    .aliados .tile .mark img, .aliados .marcas img { height: calc(var(--h) * .8); max-height: none; }
    .aliados .marcas { gap: 12px 24px; }
    .aliados .tile.sin-nota { min-height: 0; } /* sin nota debajo, la baldosa no se queda medio vacía */
    /* En una columna, apiladas en su orden (IVA, renta, depreciación) con la separación única de 8 px entre
       baldosas (DESIGN_SYSTEM §0.5), la misma de /otros-activos y de la mini landing. */
    .steps3 { grid-template-rows: none; gap: 8px; }
    .bt.a, .bt.b, .bt.c { grid-column: 1 / -1; grid-row: auto; min-height: 0; }
    .duo { grid-template-columns: 1fr; }
${CSS_RIEL_MOVIL}
    .poster { grid-template-columns: 1fr; gap: 30px; }
    .prot-head, .prot-list { grid-column: 1 / -1; }
    .prot-head { margin-bottom: 28px; }
    .vlead, .vside { grid-column: 1 / -1; }
    .vside { margin-top: 36px; }
    .vlead { padding-right: 0; }
    .ww-copy, .ww-ui { grid-column: 1 / -1; }
    .ww-ui { margin-top: 40px; }
    .faq-grid > h2 { grid-column: 1 / -1; position: static; margin-bottom: 28px; }
    .qs { grid-column: 1 / -1; }
    .faq-btn { min-height: 64px; font-size: 1.0625rem; padding: 16px 18px; }
    .faq-body { padding: 0 18px 20px; font-size: 1rem; }
    .close h2, .close-r { grid-column: 1 / -1; }
    .close-r { margin-top: 24px; }
    .clock { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
    .urgency-modal { padding: 32px 22px; }
  }
  /* ── celular: lo que se ve en reposo, completo y sin depender de una animación (taste skill: nada queda a medias
     mientras entra; en un teléfono la entrada se veía como un título gris a medio aparecer) ── */
  @media (max-width: 900px) {
    .rv, .rv.pend { opacity: 1; transform: none; transition: none; }
    /* Así de simple: cada pieza entera, como se ve en el portal en ese estado (decisión de Julian, 5-nov: sin recortes). */
    #como-funciona .tc { width: 100%; }
    .win .link { display: inline-flex; align-items: center; min-height: 44px; border-bottom: 0; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
  }
  @media (max-width: 640px) {
    /* Prensa: una columna; cada medio es una fila completa (logo, titular, formato y enlace) y no queda hueco junto
       a la última impar. Antes, dos columnas de 170 px partían cada titular en ocho líneas. */
    /* Aliados: la baldosa del título sin alto mínimo (quedaba media baldosa verde vacía) y la última, si queda sola,
       a todo el ancho: sin hueco a su lado. */
    .tile { min-height: 120px; }
    .tile.head { min-height: 0; }
    .board > .tile:last-child:nth-child(even) { grid-column: 1 / -1; }
    #prensa .board { grid-template-columns: 1fr; }
    #prensa .tile { min-height: 0; gap: 12px; grid-column: 1 / -1 !important; } /* gana al span 2 en línea de la última */
    #prensa .tile .mark { height: 36px; }
    #prensa .tile .mark img { max-height: 30px; max-width: 150px; } /* el logo al peso de los de dos columnas */
    /* Así protegemos: la solución dentro del problema, con menos relleno anidado */
    .pcase { padding: 18px; }
    .pfix { margin-top: 14px; padding: 12px 14px 12px 18px; }
  }
  @media (min-width: 901px) { .prot-head { position: sticky; top: 110px; } }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
    .rv.pend { opacity: 1; transform: none; }
  }
`;

// ── Flecha de los botones ──────────────────────────────────────────────────
const Arr = () => <span className="cv-arr" aria-hidden="true">→</span>;

// ── Entrada de cada pieza: solo lo que está fuera del primer pantallazo, y nunca se queda oculto ──
function useEntradas() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vh = window.innerHeight;
    const pend: Element[] = [];
    document.querySelectorAll(".rv").forEach(el => { if (el.getBoundingClientRect().top > vh) { el.classList.add("pend"); pend.push(el); } });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target as HTMLElement;
      const i = Array.prototype.indexOf.call(t.parentElement?.children ?? [], t);
      t.style.transitionDelay = Math.min(Math.max(i, 0), 5) * 75 + "ms";
      t.classList.remove("pend"); io.unobserve(t);
    }), { rootMargin: "0px 0px -8% 0px" });
    pend.forEach(el => io.observe(el));
    // red de seguridad: nada se queda oculto si el observador no llega a disparar
    const red = setTimeout(() => pend.forEach(el => el.classList.remove("pend")), 6000);
    return () => { io.disconnect(); clearTimeout(red); };
  }, []);
}


// ── FlipWords ─────────────────────────────────────────────────────────────────
// Las palabras rotan con un desplazamiento corto; sin desenfoque (era un rasgo de plantilla).
function FlipWords({ words, duration = 2800 }: { words: string[]; duration?: number }) {
  const [current, setCurrent] = useState(words[0]);
  const [animating, setAnimating] = useState(false);
  const next = useCallback(() => {
    setCurrent(words[(words.indexOf(current) + 1) % words.length]);
    setAnimating(true);
  }, [current, words]);
  useEffect(() => {
    if (!animating) { const t = setTimeout(next, duration); return () => clearTimeout(t); }
  }, [animating, duration, next]);
  return (
    // `initial={false}`: la primera palabra se pinta visible desde el HTML del servidor (sin esperar a
    // hidratar). Antes salía con opacity 0 y, sin JavaScript o con «reducir movimiento», no aparecía.
    <AnimatePresence initial={false} onExitComplete={() => setAnimating(false)}>
      <motion.span key={current} className="flip"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12, position: "absolute" }}
        transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
        style={{ display: "inline-block", position: "relative" }}
      >{current}</motion.span>
    </AnimatePresence>
  );
}

// ── LO QUE CUBRIMOS (la franja en movimiento; con «reducir movimiento» queda quieta) ──
function Ticker() {
  const enPausa = useEnPausa();
  const todos = ["Eléctricos e híbridos (no los ligeros)","Devolución de IVA · 5%","Deducción en renta · 50%","Depreciación acelerada · 3 años","Radicación automática UPME","Menos de 5 minutos","Sin portal gubernamental","Certificado UPME digital","Gestión de la devolución de IVA ante la DIAN"];
  // 15-dic-2026: en la pausa (y antes de montar), sin lo que solo es del certificado.
  const items = enPausa === false ? todos : todos.filter((t) => t !== "Radicación automática UPME" && t !== "Certificado UPME digital");
  return (
    <div className="cover">
      <div className="cover-track">
        <ul aria-label="Lo que cubrimos">{items.map(t => <li key={t} className="cv-sq">{t}</li>)}</ul>
        <ul aria-hidden="true">{items.map(t => <li key={t} className="cv-sq">{t}</li>)}</ul>
      </div>
    </div>
  );
}

// ── VENTANA UPME (Resolución UPME 563 de 2026, art. 6.1) ─────────────────────
// ⚠️ La 563 (5-ago-2026) DEROGÓ la 400 de 2026 y la 135 de 2025 y mantuvo la misma ventana. Citar
// la 400 como vigente es citar una norma derogada.
// La UPME recibe solicitudes del 1 de febrero al 15 de diciembre de cada año; las que llegan
// fuera de ese plazo «se entienden como no presentadas». Regla de CertiVeh (9-dic-2026): lo que entre pagado y completo
// antes del 15 de diciembre a las 00:00 (el lunes 14 a las 11:59 p. m.) entra en la radicación de ese año. Por eso la cuenta
// regresiva va contra las 00:00 del 15 de diciembre (nuestro corte; la UPME recibe hasta el final de ese día). Desde ahí NO hay
// cuenta ni «radicamos de nuevo en»: solo el hecho (cerrada, hasta nuevo aviso: ni «hasta el 1 de febrero») y que la Devolución de IVA sigue.
// 13-dic-2026 (Julian): cerrada, dice POR QUÉ (pausamos las solicitudes del certificado hasta saber qué pasa con la Ley de Rescate) y
// enlaza al artículo del proyecto; el mismo texto que la franja de la pausa (`FranjaDeLaPausaUpme.astro`) y el portal.
//
// ⚠️ **Las fechas se cuentan en hora de Colombia, no en la del navegador.** Con `new Date(año,
// 11, 15)` un visitante en Madrid veía cerrar la ventana seis horas antes que la UPME. Colombia
// no tiene horario de verano, así que es UTC-5 todo el año y basta con un desfase fijo.
const DESFASE_BOGOTA_MS = 5 * 3_600_000;

// 🔴 Cuándo vuelve CertiVeh a recibir trámites del certificado UPME (A1 de la auditoría, 10-dic-2026). `null` = HASTA NUEVO AVISO: desde
// el corte de 2026 la sección se dice cerrada SIN FIN, también el 1 de febrero y después (que la UPME reabra no significa que CertiVeh
// reciba). DUEÑO: el equipo; al reabrir, aquí la fecha ISO (como `REAPERTURA_DE_CERTIVEH` del portal, `la-ventana-upme-en-el-portal.ts`),
// la fila del robot, y publicar. La landing no lee la base: esta constante es su única fuente.
const REAPERTURA_DE_CERTIVEH: string | null = null;
const CORTE_DE_2026_MS = Date.UTC(2026, 11, 15, 0) + DESFASE_BOGOTA_MS;

function estadoVentanaUpme(ahoraMs: number) {
  const anio = new Date(ahoraMs - DESFASE_BOGOTA_MS).getUTCFullYear();
  const abre = Date.UTC(anio, 1, 1) + DESFASE_BOGOTA_MS;    // 1 de febrero, 00:00 en Bogotá
  const corte = Date.UTC(anio, 11, 15, 0) + DESFASE_BOGOTA_MS; // 15 de diciembre, 00:00 en Bogotá: nuestro corte (el lunes 14 a las 11:59 p. m.)
  const hastaNuevoAviso = ahoraMs >= CORTE_DE_2026_MS && (REAPERTURA_DE_CERTIVEH === null || ahoraMs < Date.parse(REAPERTURA_DE_CERTIVEH));
  if (!hastaNuevoAviso && ahoraMs >= abre && ahoraMs < corte) return { abierta: true, objetivo: corte };
  const reabre = ahoraMs < abre ? abre : Date.UTC(anio + 1, 1, 1) + DESFASE_BOGOTA_MS;
  return { abierta: false, objetivo: reabre };
}

// 13/14-dic-2026 (Julian; auditoría A1, A2, M1, B1, B2): desde el corte, las solicitudes del certificado UPME están EN PAUSA hasta saber
// qué pasa con la Ley de Rescate (nuestra razón; la UPME, además, cierra el 15). Tres estados con el reloj del NAVEGADOR:
//   · `null` (antes de montar: el HTML prerenderizado y sin JavaScript): el texto NEUTRO, verdadero el 14 y desde el 15;
//   · `false` (abierta): lo de siempre;
//   · `true` (en pausa): «Solicitudes del certificado UPME en pausa».
// Sin «te avisaremos» (a un visitante anónimo no le podemos avisar): «Avisaremos aquí cuando volvamos a recibirlas».
const TITULO_EN_PAUSA = "Solicitudes del certificado UPME en pausa";
const PAUSAMOS = "Pausamos las solicitudes del certificado UPME hasta saber qué pasa con la Ley de Rescate.";
const AVISAREMOS_AQUI = "Avisaremos aquí cuando volvamos a recibirlas.";
const EL_IVA_SIGUE = "Las solicitudes de Devolución de IVA (5% del valor del vehículo) siguen abiertas.";
const TEXTO_NEUTRO_DE_LA_PAUSA = "Recibimos solicitudes del certificado UPME hasta el lunes 14 de diciembre de 2026 a las 11:59\u00a0p.\u00a0m.; desde el 15 las pausamos hasta saber qué pasa con la Ley de Rescate. " + EL_IVA_SIGUE;
const ENLACE_DEL_PROYECTO = "/blog/articulo-66-ley-de-rescate-carros-electricos-hibridos";

/** El botón al portal con los tres estados de la pausa (14-dic-2026): antes de montar (y sin JS) «Ir al portal»; abierta, el de siempre. */
function textoAlPortal(enPausa: boolean | null, enLaPausa = "Pedir mi Devolución de IVA", abierta = "Empezar mi trámite ahora"): string {
  return enPausa === null ? "Ir al portal" : enPausa ? enLaPausa : abierta;
}

/** ¿Están en pausa? `null` hasta montar (prerender y sin JavaScript). Se vuelve a mirar cada minuto (la pausa empieza a las 00:00). */
function useEnPausa(): boolean | null {
  const [enPausa, setEnPausa] = useState<boolean | null>(null);
  useEffect(() => {
    let t = 0;
    // Al milisegundo (reauditoría, 14-dic-2026): se vuelve a mirar justo en la próxima frontera (el corte, o la reapertura si hay
    // fecha), y como mucho cada hora (un temporizador de más de ~24,8 días desborda). También al volver a la pestaña.
    const mirar = () => {
      const ahora = Date.now();
      setEnPausa(!estadoVentanaUpme(ahora).abierta);
      window.clearTimeout(t);
      const fronteras = [CORTE_DE_2026_MS, REAPERTURA_DE_CERTIVEH === null ? Infinity : Date.parse(REAPERTURA_DE_CERTIVEH)];
      const falta = Math.min(...fronteras.filter((f) => f > ahora).map((f) => f - ahora), 3_600_000);
      t = window.setTimeout(mirar, falta + 1);
    };
    mirar();
    const alVolver = () => { if (document.visibilityState === "visible") mirar(); };
    document.addEventListener("visibilitychange", alVolver);
    window.addEventListener("pageshow", mirar);
    return () => { window.clearTimeout(t); document.removeEventListener("visibilitychange", alVolver); window.removeEventListener("pageshow", mirar); };
  }, []);
  return enPausa;
}

function VentanaUPME() {
  const portalUrl = usePortalUrl();

  // ⚠️ **`null` hasta montar, a propósito.** La landing se prerenderiza en el build: con la
  // hora del servidor en el HTML, cada visita hidrataría una cuenta distinta de la que el
  // navegador calcula (y un despliegue de noviembre seguiría diciendo «abierta» en enero).
  // Antes de montar se pinta el texto que es cierto todo el año y los dígitos en «--».
  const [ahora, setAhora] = useState<number | null>(null);
  useEffect(() => {
    setAhora(Date.now());
    const t = setInterval(() => setAhora(Date.now()), 1000);
    // 14-dic-2026: además del tic de cada segundo, un temporizador justo al corte (al milisegundo, como `useEnPausa`).
    const enElCorte = CORTE_DE_2026_MS - Date.now();
    const c = enElCorte > 0 && enElCorte < 2_147_000_000 ? window.setTimeout(() => setAhora(Date.now()), enElCorte + 1) : 0;
    return () => { clearInterval(t); window.clearTimeout(c); };
  }, []);

  const estado = ahora === null ? null : estadoVentanaUpme(ahora);
  const resta = estado && ahora !== null ? Math.max(0, estado.objetivo - ahora) : null;
  const unidades = [
    { val: resta === null ? null : Math.floor(resta / 86_400_000), label: "Días" },
    { val: resta === null ? null : Math.floor((resta % 86_400_000) / 3_600_000), label: "Horas" },
    { val: resta === null ? null : Math.floor((resta % 3_600_000) / 60_000), label: "Min" },
    { val: resta === null ? null : Math.floor((resta % 60_000) / 1000), label: "Seg" },
  ];
  const pad = (n: number | null) => (n === null ? "--" : String(n).padStart(2, "0")); // taste-skill-ignore: dígitos de un reloj
  const cerrada = estado?.abierta === false;
  const neutra = estado === null;
  return (
    <section id="ventana-upme" className="win" aria-labelledby="ventana-upme-titulo">
      <div className="h-wrap">
        <h2 id="ventana-upme-titulo" className="h-h2 cv-sec-title">
          {neutra ? <>Solicitudes del certificado UPME</> : cerrada ? <>{TITULO_EN_PAUSA}</> : <>La UPME recibe solicitudes hasta el 15 de diciembre</>}
        </h2>
        <p className="s cv-sec-intro">
          {neutra
            ? TEXTO_NEUTRO_DE_LA_PAUSA
            : cerrada
            ? `${PAUSAMOS} ${AVISAREMOS_AQUI} ${EL_IVA_SIGUE}`
            : "Si tu trámite está pagado y completo antes del lunes 14 de diciembre a las 11:59\u00a0p.\u00a0m., entra en la radicación de este año. Tú subes tus documentos y nosotros radicamos tu solicitud ante la UPME."}
        </p>
        {!cerrada && !neutra && (
          <>
            <p className="clock-k">Para radicar este año quedan</p>
            <div className="clock" role="timer" aria-label="Tiempo que queda para radicar este año">
              {unidades.map((u) => (
                <div key={u.label}><b>{pad(u.val)}</b><span>{u.label}</span></div>
              ))}
            </div>
          </>
        )}
        <div className="acts">
          <a className="cv-btn cv-btn-a" href={portalUrl} target="_blank" rel="noopener noreferrer">
            {neutra ? "Ir al portal" : cerrada ? "Pedir mi Devolución de IVA" : "Empezar mi trámite ahora"} <Arr />
          </a>
          <span className="fine">Resolución UPME 563 de 2026 · Hora de Colombia</span>
          {!cerrada && !neutra && <a className="link" href="/blog/cierre-ventana-upme-15-diciembre-2026">Qué pasa si no alcanzas a radicar</a>}
          {(cerrada || neutra) && <a className="link" href={ENLACE_DEL_PROYECTO}>Qué dice el proyecto</a>}
        </div>
      </div>
    </section>
  );
}

// ── HERO ──────────────────────────────────────────────────────────────────────
// El video ocupa todo el primer pantallazo (es permanente: no depende de la sección temporal de la
// ventana UPME) y la calculadora, que es lo único que el visitante puede HACER en la página, va encima.
function Hero() {
  const portalUrl = usePortalUrl();
  const enPausa = useEnPausa();
  // 15-dic-2026: «un certificado UPME» solo con las solicitudes abiertas. Antes de montar (y sin JS) gira sin ella; el HTML
  // estático solo pinta la primera palabra.
  const flipWords = enPausa === false
    ? ["devolución de IVA","deducción en renta","depreciación acelerada","un certificado UPME"]
    : ["devolución de IVA","deducción en renta","depreciación acelerada"];

  const fmtM = (n: number) => {
    const m = Math.round(n / 1_000_000);
    return "$" + m.toLocaleString("es-CO") + "M+";
  };

  const videoRef = useCallback((el: HTMLVideoElement | null) => {
    if (!el) return;
    el.muted = true;
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");
    const tryPlay = () => { el.play().catch(() => {}); };
    tryPlay();
    el.addEventListener("canplay", tryPlay, { once: true });
    el.addEventListener("loadeddata", tryPlay, { once: true });
    document.addEventListener("touchstart", tryPlay, { once: true });
  }, []);

  const [stats, setStats] = useState<{ vehiculos_gestionados: number; deducciones_renta: number; iva_por_devolver: number } | null>(null);

  useEffect(() => {
    const fetchStats = () => {
      fetch("https://ykolfdgnlaxahtbuurgj.supabase.co/functions/v1/public-stats")
        .then(r => r.json())
        .then(data => {
          if (data.vehiculos_gestionados) setStats(data);
        })
        .catch(() => {});
    };
    /* Una sola vez por visita (24-nov-2026). Antes se repetía cada 60 s mientras la pestaña
     * estuviera abierta, aunque nadie la mirara, y cada petición leía en la base todos los casos
     * pagados: ~12.000 lecturas al día, una sola oficina hizo 2.470. Las cifras van redondeadas a
     * millones y la función las guarda diez minutos, así que repetir no mostraba nada nuevo. */
    fetchStats();
  }, []);

  return (
    <section id="hero" aria-label="Portada - CertiVeh" className="h-hero cv-hero-full">
      <div className="h-hero-media" aria-hidden="true">
        <video ref={videoRef} autoPlay muted loop playsInline preload="auto" poster="/hero-bg-poster.webp">
          <source src="/hero-bg.mp4" type="video/mp4" />
        </video>
      </div>
      <div className="h-wrap h-grid">
        <div className="h-hero-copy">
          <h1 className="cv-hero-title">Reclama los beneficios tributarios de tu carro eléctrico o híbrido en Colombia</h1>
          <p className="h-hero-lead">Accede a <span style={{ position: "relative", display: "inline-block" }}><FlipWords words={flipWords} duration={2800}/></span></p>
          {/* 15-dic-2026: con el certificado en pausa (y antes de montar: todo build es posterior al corte), lo que ofrecemos hoy. */}
          <p className="h-hero-sup cv-hero-sub">{enPausa === false
            ? "Tramitamos tu certificado UPME, el documento que desbloquea tus beneficios tributarios, y gestionamos tu devolución de IVA ante la DIAN. Tú subes tus documentos y nosotros preparamos tu solicitud."
            : "Si ya tienes tu certificado UPME, gestionamos tu Devolución de IVA (5% del valor del vehículo) ante la DIAN. Tú subes tus documentos y nosotros preparamos tu solicitud."}</p>
          {/* 15-dic-2026: en la pausa, la nota dice SOLO la pausa; lo del IVA (5 % y la condición del certificado) ya lo dice el subtítulo. */}
          <p className="h-hero-nota">{enPausa === false ? TEXTO_NEUTRO_DE_LA_PAUSA : PAUSAMOS} <a href={ENLACE_DEL_PROYECTO}>Qué dice el proyecto</a></p>
          <div className="h-acts">
            {/* «Calcular mi beneficio» solo lleva a la calculadora: en escritorio ya está al lado y se oculta;
                en el celular queda debajo de las cifras y el botón ahorra el scroll. Entonces, en escritorio,
                la acción principal (verde) es empezar el trámite. */}
            <a className="cv-btn cv-btn-a h-solo-movil" href="#calculadora">Calcular mi beneficio <Arr /></a>
            <a className="cv-btn cv-btn-w h-empezar" href={portalUrl} target="_blank" rel="noopener noreferrer">{enPausa === null ? "Ir al portal" : enPausa ? "Pedir mi Devolución de IVA" : "Empezar mi trámite ahora"} <Arr /></a>
          </div>
          <dl className="h-figs">
            {[
              { num: stats ? fmtM(stats.vehiculos_gestionados) : null, label: "en vehículos gestionados" },
              { num: stats ? fmtM(stats.deducciones_renta) : null, label: "en deducciones de renta" },
              { num: stats ? fmtM(stats.iva_por_devolver) : null, label: "en IVA por devolver" },
            ].map(s => (
              <div className="h-fig" key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.num ?? <span className="h-fig-wait" aria-hidden="true" />}</dd>
              </div>
            ))}
          </dl>
          <ul className="h-trust">
            {["Tú no entras a la UPME","Notificaciones WhatsApp","Solo pagas una vez","100% en línea"].map(t => <li key={t} className="cv-sq">{t}</li>)}
          </ul>
        </div>
        <div className="h-stage"><Calculadora /></div>
      </div>
    </section>
  );
}

// ── ALIADOS ─────────────────────────────────────────────────────────────────
// Los logos van en su color (14-nov-2026); los de prensa siguen en gris. Las entidades vigiladas por la
// Superintendencia Financiera llevan su «Vigilado» junto al logo: el manual de Sufi lo exige («siempre debe ir
// junto al vigilado») y se aplica igual a Banco de Occidente y a Seguros Mundial. Vanti S.A. ESP es vigilada por
// la Superservicios, que pide «Vigilado Superservicios» en su publicidad (Res. SSPD 20131300030685 de 2013).
// Grecco y Commodo no son vigiladas y no lo llevan. `ancho` y `alto` son la proporción del fichero (sin CLS).
const VIGILADO = "Vigilado Superintendencia Financiera de Colombia";
const ALIADOS = [
  { src: "/aliados-banco-de-occidente.svg", alt: "Banco de Occidente", ancho: 257, alto: 51, note: `Banco de Occidente S.A. · ${VIGILADO}`, ancha: true },
  { src: "/aliados-sufi.svg", alt: "Sufi", ancho: 104, alto: 31, note: `Bancolombia S.A. · ${VIGILADO}`, ancha: true },
  { src: "/aliados-seguros-mundial.png", alt: "Seguros Mundial", ancho: 1826, alto: 395, note: `Compañía Mundial de Seguros S.A. · ${VIGILADO}`, ancha: true },
  { src: "/aliados-vanti.png", alt: "Vanti", ancho: 376, alto: 93, note: "Vanti S.A. ESP · Vigilado Superservicios", ancha: true },
  { src: "/aliados-commodo.svg", alt: "Commodo", ancho: 846, alto: 208, note: "", ancha: true },
];
const MARCAS_GRECCO = [
  { src: "/marca-kia.svg", alt: "Kia", ancho: 24, alto: 6 },
  { src: "/marca-honda.svg", alt: "Honda", ancho: 24, alto: 24 },
  { src: "/marca-jetour.png", alt: "Jetour", ancho: 842, alto: 80 },
  { src: "/marca-jac.png", alt: "JAC Motors", ancho: 309, alto: 120 },
  { src: "/marca-dongfeng.png", alt: "Dongfeng", ancho: 838, alto: 120 },
];
// Mismo peso visual para logos de proporciones muy distintas (Honda es un cuadrado, Jetour 10:1): la altura sale
// de un área común, no de una altura común. En el celular `.aliados` la escala al 80 %.
const altoOptico = (proporcion: number, area: number, tope = 64) =>
  ({ "--h": `${Math.min(tope, Math.round(Math.sqrt(area / proporcion)))}px` }) as React.CSSProperties;
function Aliados() {
  return (
    <section aria-label="Aliados de CertiVeh" className="h-wrap" style={{ paddingTop: "clamp(56px, 7vw, 96px)" }}>
      <div className="board five aliados">
        <div className="tile head rv"><h2 className="tile-h">Aliados que confían en CertiVeh</h2></div>
        <div className="tile grecco rv">
          <div className="mark"><img src="/aliados-grecco-motors.png" alt="Grecco Motors" width={679} height={150} loading="lazy" style={altoOptico(679 / 150, 10000)} /></div>
          <ul className="marcas" aria-label="Marcas de Grecco Motors">
            {MARCAS_GRECCO.map(m => <li key={m.src}><img src={m.src} alt={m.alt} width={m.ancho} height={m.alto} loading="lazy" style={altoOptico(m.ancho / m.alto, 2400, 34)} /></li>)}
          </ul>
          <p className="note">Grecco Kia, Grecco Honda, Grecco Jetour, Grecco JAC y Grecco Dongfeng</p>
        </div>
        {ALIADOS.map(a => (
          <div className={`tile rv${a.ancha ? " ancha" : ""}${a.note ? "" : " sin-nota"}`} key={a.src}>
            <div className="mark"><img src={a.src} alt={a.alt} width={a.ancho} height={a.alto} loading="lazy" style={altoOptico(a.ancho / a.alto, 6400)} /></div>
            {a.note && <p className="note">{a.note}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

// ── BENEFICIOS ────────────────────────────────────────────────────────────────
function Beneficios() {
  // ⚠️ **«te devuelven» EN EL EJEMPLO DE LA TARJETA DE IVA ES UNA DECISIÓN EXPLÍCITA DE JULIAN**
  // (9-sep-2026), reafirmada después de que yo señalara el motivo por el que estaba retirado.
  //
  // El motivo sigue siendo cierto y conviene tenerlo escrito: **la DIAN estudia y decide**, y por
  // encima de 1.000 UVT paga en TIDIS en vez de consignar. Por eso el resto del producto usa
  // «solicitas» / «puedes solicitar», y por eso el portal tiene una guarda —el barrido del pago de
  // la DIAN— que prohíbe prometer el depósito en `src/`.
  //
  // Aquí se acepta porque es un CHIP de ejemplo aritmético junto al porcentaje, no una promesa de
  // servicio, y porque el dueño lo pidió sabiendo el motivo. **Lo que NO se puede hacer es
  // extenderlo**: en la descripción de la tarjeta, en la de Servicio 2, en la FAQ, en el portal o
  // en los agentes, el verbo sigue siendo «solicitar». Si alguna vez se propaga, esto deja de ser
  // un chip y pasa a ser la promesa que el producto no puede cumplir.
  const cards = [
    { icon: "percent",  tag: "IVA",     title: "Devolución de IVA",        pct: "5%", accentColor: "var(--emerald-600)", iconBg: "rgba(5,150,105,0.1)", bgColor: "var(--emerald-50)", borderColor: "var(--emerald-200)", desc: "Con el certificado UPME puedes solicitar a la DIAN la devolución del 100% del IVA pagado en la compra (5% del valor).", ejemplo: "$150M → te devuelven $7.500.000", norma: "Art. 12, Ley 1715/2014 (mod. art. 9, Ley 2099/2021)" },
    { icon: "fileText", tag: "Renta",   title: "Deducción en renta",     pct: "50%", accentColor: "var(--teal-500)", iconBg: "rgba(20,184,166,0.1)", bgColor: "var(--teal-50)", borderColor: "var(--teal-200)", desc: "Personas naturales y jurídicas pueden deducir hasta el 50% del valor del vehículo en su declaración de renta.", ejemplo: "$150M → deduces $75.000.000", norma: "Art. 11, Ley 1715/2014 (mod. art. 8, Ley 2099/2021)" },
    { icon: "zap",      tag: "Depreciación", title: "Depreciación acelerada",   pct: "3 años",  accentColor: "var(--teal-500)", iconBg: "rgba(20,184,166,0.1)", bgColor: "var(--teal-50)", borderColor: "var(--teal-200)", desc: "Independientes y empresas deprecian el vehículo en 3 años en lugar de 5, reduciendo la base gravable más rápido.", ejemplo: "Solo independientes y empresas", norma: "Art. 14, Ley 1715/2014 (mod. art. 11, Ley 2099/2021) y Decreto 895/2022" },
  ];
  const [iva, renta, dep] = cards;
  const Baldosa = ({ c, cls }: { c: typeof cards[number]; cls: string }) => (
    <article className={`bt ${cls} rv`}>
      <div className="fig">{c.pct}</div>
      <h3>{c.title}</h3>
      <p>{c.desc}</p>
      <p className="law">{c.norma}</p>
      <p className="ex">{c.ejemplo}</p>
    </article>
  );
  return (
    <section id="beneficios" aria-label="Beneficios tributarios" className="h-sec h-wrap">
      <div className="h-grid"><div className="h-intro rv">
        <h2 className="h-h2 cv-sec-title">Tres beneficios tributarios. Una sola gestión.</h2>
        <p className="cv-sec-intro">El Estado colombiano creó estos incentivos para promover la movilidad eléctrica e híbrida. La mayoría de propietarios nunca los reclama, por la complejidad del proceso.</p>
      </div></div>
      <div className="steps3">
        <Baldosa c={iva} cls="a" />
        <Baldosa c={renta} cls="b" />
        <Baldosa c={dep} cls="c" />
      </div>
    </section>
  );
}

// ── SERVICIOS ────────────────────────────────────────────────────────────────
function Servicios() {
  const portalUrl = usePortalUrl();
  const enPausa = useEnPausa();
  // Las cifras de las tarjetas salen de la tarifa (ajuste de precios, lote 4).
  const desde = preciosDesde(useTarifa());
  const servicios = [
    {
      icon: "shield",
      tag: "Servicio 1",
      title: "Certificado UPME",
      desc: "Gestionamos todo el trámite por ti: creamos tu cuenta, llenamos formularios y radicamos tu solicitud. Tú solo subes tus documentos.",
      price: desde.pesos.certificado,
      priceNote: "+ IVA + costo trámite UPME",
      features: ["Radicamos por ti ante la UPME", "Radicamos modelos no listados", "Respuesta a requerimientos UPME", "Certificado digital descargable", "Desbloquea tus beneficios"],
      accentColor: "var(--emerald-600)",
      iconBg: "rgba(5,150,105,0.1)",
    },
    {
      icon: "receipt",
      tag: "Servicio 2",
      title: "Devolución de IVA",
      // ⚠️ **LA CITA SE DICE AQUÍ, UNA VEZ, Y CON SU CONDICIÓN** («si tu seccional la exige»): una
      // promesa sin condición es falsa, solo la exigen seis seccionales. Desde el 20-nov-2026 ya no
      // hay viñeta de la cita (un dato, una vez); el reenvío vive en la viñeta «Correo listo para
      // que lo reenvíes».
      //
      // Esta descripción llegó a decir la cita TRES veces y el reenvío DOS, en un bloque que el
      // lector ve de una sola ojeada. Y este mismo aviso ya se escribió una vez diciendo que
      // «aquí no se repite ni la cita ni el reenvío» — falso sobre su propia línea de debajo, que
      // sí nombra la cita, y falso sobre la nota, que también la nombraba. Prohibir la palabra no
      // vale: lo que hay que repartir es qué AFIRMA cada sitio.
      //
      // ⚠️ **Y ABRE POR LO QUE HACEMOS, NO POR LO QUE SALE MAL** (Julian, 9-sep-2026). La versión
      // anterior arrancaba con «si la pides tú, gastas el cupo y tu trámite se atasca»: tres
      // líneas de consecuencia y ninguna de servicio, en la tarjeta que existe para describir el
      // servicio. El hecho de la cita única SE QUEDA —es el argumento y lo exigen las guardas del
      // portal— pero como razón de que la pidamos nosotros, no como amenaza.
      //
      // Y «$6.000.000 de vuelta» prometía caja: la DIAN estudia y decide. El mismo verbo se
      // corrigió en la tarjeta de Beneficios y esta se quedó sin mirar.
      //
      // ⚠️ **NI EL EJEMPLO DE $6.000.000 NI LA CIFRA VAN AQUÍ** (Julian, 9-sep-2026). El dinero ya
      // lo cuenta la sección de Beneficios y la calculadora; en la tarjeta que describe el
      // servicio, repetirlo robaba las tres líneas que tenía para decir qué hacemos.
      //
      // ⚠️ **Y «pedimos la cita» VA CONDICIONADO, SIEMPRE.** Solo la exigen 6 de 34 seccionales:
      // sin la condición, esta frase es falsa para la mayoría de los que la leen. Es el motivo por
      // el que la condición vive aquí Y en la viñeta.
      desc: "Preparamos tus documentos, pedimos la cita por ti si tu seccional la exige y seguimos tu trámite hasta que la DIAN consigna tu devolución.",
      // 14-dic-2026: el precio del paquete solo mientras se reciba el certificado (con el reloj del navegador); antes de montar
      // (sin JavaScript) y en la pausa, el del IVA suelto, que es verdad todos los días.
      price: `Desde ${enPausa === false ? desde.pesos.ivaPaquete : desde.pesos.ivaSuelto}`,
      priceNote: enPausa === false ? "+ IVA · contratando junto al certificado UPME" : "+ IVA · si ya tienes tu certificado UPME",
      // ⚠️ **LA OBLIGACIÓN SE DESCRIBE POR SU RESULTADO, NO POR EL TRÁMITE.** Decía «(tú autenticas
      // el poder en notaría, presencial y a tu costa)» y hoy dice «(tú nos adjuntas el poder
      // autenticado)». Instrucción de Julian, 9-sep-2026, literal: *«no me gusta que se mencione lo
      // de la notaría, de que el usuario debe ir presencial y pagar; simplemente que debe adjuntar
      // el poder autenticado bajo esa modalidad»*.
      //
      // **LO QUE NO PUEDE PASAR ES QUE LA OBLIGACIÓN DESAPAREZCA.** Sigue siendo suya y sigue
      // dicha: «nos adjuntas» lo afirma igual de claro que «autenticas en notaría». Borrarla
      // entera sería la asimetría que esta tarjeta lleva tres rondas corrigiendo — enumerar lo que
      // hacemos nosotros y callar lo que le toca a él.
      //
      // Y los tres hechos que se retiran —notaría, presencial, quién paga— siguen escritos en
      // `llms.txt` y en el conocimiento de Camila y del agente de WhatsApp, que es donde se
      // contestan CUANDO PREGUNTA. Son una respuesta, no un argumento de venta.
      //
      // Este mismo cambio se aplicó el mismo día a `aviso-de-entrega.ts` del portal, con el mismo
      // razonamiento escrito. Si algún día se revierte uno, hay que revertir el otro.
      //
      // ⚠️ **TODO LO ANTERIOR ES HISTORIA DESDE EL 6-OCT-2026.** El poder a CertiVeh dejó de
      // ofrecerse (decisiones 110, 111 y 146 de Julian): el Formulario 010 lo firma siempre el
      // cliente, en línea, y Bogotá radica igual que las demás seccionales con cita. Ningún copy
      // de esta tarjeta nombra ya ese poder. El único poder que se sigue pidiendo es el del
      // copropietario, cuando la factura tiene varios compradores, y ese sí se autentica en
      // notaría: por eso ningún copy dice «sin notaría», y por eso «en línea» solo se dice de lo
      // que de verdad se firma en línea (el 010 y la declaración juramentada), nunca de «tus
      // documentos» en general: con copropietario, el mandato lo firman a mano él y el titular.
      // El hero, el paso 06 y la meta descripción dicen «firmas» a secas por eso mismo.
      //
      // ⚠️ **«Respuesta a requerimientos DIAN», Y ESTUVO MAL ESCRITA DOS VECES ANTES DE ACERTAR.**
      //
      // Primero no se puso, alegando que los T&C asignan esa atención al usuario. Después se puso
      // como «Te avisamos si la DIAN pide algo más», que es **falso**: Julian lo corrigió el
      // 9-sep-2026 con el dato que faltaba —«los requerimientos llegan al USUARIO, no a nosotros,
      // por lo tanto nosotros no somos los que avisamos; pero sí les ayudamos a solucionar esos
      // requerimientos o subsanaciones»—. O sea que la versión «prudente» inventaba un aviso que
      // no existe, que es peor que la que se quería evitar.
      //
      // Lo cierto, y lo que dice la viñeta: el requerimiento le llega a él y nosotros le ayudamos
      // a resolverlo. Por eso hace juego con «Respuesta a requerimientos UPME» de la tarjeta
      // hermana, y por eso NO dice «te avisamos».
      //
      // Sigue en pie que los T&C redactan esa atención como responsabilidad del Usuario: es el
      // §4 de `docs/decisiones-abiertas-para-julian.md`, un punto ya abierto para la abogada.
      // Ayudar a resolverlo no lo contradice; lo que lo contradiría es prometer que respondemos
      // nosotros en su nombre.
      //
      // ⚠️ **EL ORDEN ES EL DEL TRÁMITE** (Julian, 9-sep-2026): primero lo que armamos, luego lo que
      // le queda a él (reenviar y firmar), y al final lo que respondemos. Desde el 20-nov-2026 son
      // cuatro: «Pedimos tu cita, si hace falta» y «Seguimos tu trámite hasta…» salieron porque la
      // descripción de la tarjeta ya dice la cita con su condición exacta («si tu seccional la
      // exige») y el seguimiento hasta que la DIAN consigna. Un dato, una vez. La alineación con la tarjeta del certificado la da el `marginTop: auto` del bloque, no
      // que haya el mismo número de viñetas.
      //
      // ⚠️ **LA SEGUNDA LLEVA EL REENVÍO («Correo listo para que lo reenvíes») Y ESO NO ES ADORNO.**
      // Si alguien la recorta, el reenvío desaparece de la tarjeta entera y volvemos al fallo del
      // 3-sep: gente que no reenviaba y cuyo expediente NO SE RADICABA sin enterarse. Puede cambiar
      // de palabras o de sitio; no puede desaparecer. Vale para TODAS las seccionales, Bogotá
      // incluida: desde el 6-oct-2026 no hay videoatención ni poder a CertiVeh (decisiones 110, 111
      // y 146). «Firmas en línea, sin papeleo» (8-oct-2026, Julian: la gente no sabe qué es el 010
      // ni la declaración); qué se firma lo dice la FAQ de la devolución.
      //
      // ⚠️ **MEDIDAS (20-nov-2026; las cuatro también están en la minilanding del portal):** aquí,
      // de 360 a 1366 px, las cuatro primeras van en un renglón («Correo listo para que lo reenvíes»
      // mide 240 px; en la tarjeta del portal caben 269 a 375). Hubo una quinta, solo de la landing,
      // «Seguimos tu trámite hasta que la DIAN consigna»: partía en dos renglones hasta 390 px y
      // repetía la descripción de la tarjeta («…seguimos tu trámite hasta que la DIAN consigna tu
      // devolución»), así que salió el 20-nov-2026 (un dato, una vez, como la cita). Quien las
      // retoque, que cuente los renglones a 360, 375 y 390 px antes y después, aquí y en el portal.
      features: ["Generamos tu expediente", "Correo listo para que lo reenvíes", "Firmas en línea, sin papeleo", "Respuesta a requerimientos DIAN"],
      // ⚠️ **AQUÍ VIVÍA LA NOTA «¿Cómo se radica?», Y SE RETIRÓ EL 9-SEP-2026 (Julian).** Su aviso
      // decía «ESTA NOTA NO SE QUITA», y el motivo era bueno: es la única tarea que la DIAN no
      // admite hacer por él (exige que la radicación salga del correo inscrito en SU RUT, en
      // todas las seccionales) y callarla fue el fallo del 3-sep, con gente que no reenviaba y
      // cuyo expediente NO SE RADICABA sin enterarse.
      //
      // **Se puede quitar porque lo que protegía NO se ha ido, ha cambiado de sitio.** El reenvío
      // vive en la segunda viñeta («Correo listo para que lo reenvíes») y la declaración juramentada
      // en la FAQ de la devolución («Tú firmas en línea la declaración juramentada y el Formulario
      // 010…»); el paso 06 también dice que reenvía desde el correo de su RUT. Antes de tocar la
      // viñeta o la FAQ,
      // comprobar que queda la otra: el día que no quede ninguna, la tarjeta vuelve a enumerar
      // solo lo nuestro, que es la asimetría de siempre.
      accentColor: "var(--teal-500)",
      iconBg: "rgba(20,184,166,0.1)",
    },
  ] as Array<{ icon: string; tag: string; title: string; desc: string; price: string; priceNote: string; features: string[]; accentColor: string; iconBg: string }>;
  return (
    <section id="servicios" aria-label="Servicios CertiVeh" className="h-sec h-wrap">
      <div className="h-grid"><div className="h-intro rv">
        <h2 className="h-h2 cv-sec-title">Dos servicios. Cero burocracia.</h2>
        <p className="cv-sec-intro">{enPausa === false
          ? "CertiVeh gestiona el certificado UPME y la devolución de tu IVA ante la DIAN."
          : "Hoy recibimos solicitudes de Devolución de IVA; las del certificado UPME están en pausa."}</p>
      </div></div>
      <div className="duo">
        {servicios.map((s, i) => (
          <article key={s.title} className={`svc-col rv${i === 1 ? " dark" : ""}`}>
            <div className="svc-head"><h3>{s.title}</h3><p className="kick">{i === 0 && enPausa ? "En pausa" : s.tag}</p></div>
            <div className={`price${i === 0 && enPausa ? " en-pausa" : ""}`}>{s.price}</div>
            <p className="per">{s.priceNote}</p>
            <p className="d">{s.desc}</p>
            <ul>{s.features.map(f => <li key={f} className="cv-sq">{f}</li>)}</ul>
            {i === 0 && enPausa !== false && <p className="pausa">{enPausa ? PAUSAMOS : TEXTO_NEUTRO_DE_LA_PAUSA}</p>}
            {i === 0 && enPausa ? (
              <a className="cv-btn cv-btn-a" href={ENLACE_DEL_PROYECTO}>Qué dice el proyecto <Arr /></a>
            ) : (
              <a className={`cv-btn ${i === 1 ? "cv-btn-w" : "cv-btn-a"}`} href={portalUrl} target="_blank" rel="noopener noreferrer">
                {i === 0 ? (enPausa === null ? "Ir al portal" : "Empezar mi trámite") : "Solicitar devolución de IVA"} <Arr />
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

// ── ASÍ PROTEGEMOS TU BENEFICIO ───────────────────────────────────────────────
function PorQueNoSolo() {
  const items = [
    {
      num: "01", // taste-skill-ignore: clave interna del dato, no se pinta
      title: "Tu vehículo no aparece en el listado",
      problema: "Si la línea o modelo no está en el listado de la UPME, la solicitud requiere documentación técnica adicional para poder radicarse.",
      solucion: "Gestionamos la documentación técnica para radicar aunque tu modelo no aparezca en el listado.",
    },
    {
      num: "02", // taste-skill-ignore: clave interna del dato, no se pinta
      title: "Referencia equivocada en el certificado",
      problema: "Una diferencia mínima en la denominación puede invalidar el certificado. Versiones que parecen iguales se registran como referencias distintas.",
      solucion: "Verificamos la referencia exacta y reunimos la documentación adicional si no aparece en la base.",
    },
    {
      num: "03", // taste-skill-ignore: clave interna del dato, no se pinta
      title: "El valor debe registrarse antes de impuestos",
      problema: "El valor en el certificado debe ser antes de impuestos y descuentos. Registrar el total de la factura puede impedir la aplicación de los beneficios.",
      solucion: "Validamos todos los valores antes de radicar para que el certificado sea coherente con la DIAN.",
    },
    {
      num: "04", // taste-skill-ignore: clave interna del dato, no se pinta
      title: "Leasing, prenda o copropiedad",
      problema: "La UPME no tiene un proceso estándar documentado para estos escenarios. Sin experiencia previa, los errores son difíciles de corregir una vez radicados.",
      solucion: "Gestionamos estos escenarios con el proceso correcto para que el certificado quede bien emitido.",
    },
    {
      num: "05", // taste-skill-ignore: clave interna del dato, no se pinta
      title: "Certificado correcto hoy, auditoría después",
      problema: "El certificado recoge lo que registras sin verificar que los valores y referencias sean correctos. Un error es difícil de corregir una vez emitido.",
      solucion: "Revisamos que el certificado quede perfectamente emitido para que resista una eventual auditoría.",
    },
  ];
  return (
    <section aria-label="Así protegemos tu beneficio" className="h-sec h-wrap">
      <div className="prot-grid">
        <div className="prot-head rv">
          <h2 className="h-h2 cv-sec-title">Así protegemos tu beneficio.</h2>
          <p className="cv-sec-intro">Estos son los errores que hacen que la UPME rechace solicitudes. Los prevenimos antes de radicar.</p>
        </div>
        <div className="prot-list">
          <p className="prot-k">Problemas comunes</p>
          {items.map(item => (
            <article key={item.num} className="pcase rv">
              <h3>{item.title}</h3>
              <p className="pq">{item.problema}</p>
              <div className="pfix"><span>Cómo lo resuelve CertiVeh</span><p>{item.solucion}</p></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CÓMO FUNCIONA ─────────────────────────────────────────────────────────────
// El riel avanza con el scroll (o al tocar un paso) y a la derecha va la pieza del portal de ese paso.
// En el celular cada paso lleva su pieza debajo. Las piezas usan los rótulos reales del portal; las
// cifras del pago salen de la tarifa vigente para un vehículo de $120M.
const RIEL_PORTAL = ["En borrador","Solicitud enviada","Registro en UPME","Esperando ventana UPME","Trámite en UPME","Espera de certificado","Certificado emitido"];
/**
 * **Las piezas del portal, tal cual se ven en el portal** (decisión de Julian, 5-nov-2026: «todas las capturas de la
 * landing que muestren cosas del portal deben ser precisas al mostrar lo que realmente se ve en el portal»). Cada pieza
 * copia la estructura, los textos y el estilo de la pantalla real en ese estado (portal, tanda 5, 72d8a7f89):
 * `SolicitudStep1` (los documentos), `SolicitudStep2` (confirmar los datos), `SolicitudStep3` (el resumen del pago),
 * `TramiteWidget` + `RielDelTramite` + `PlacaDelVehiculo` + `TramiteBadge` (la tarjeta del trámite) y `WinWinModule`.
 * Lo único que no es del portal es la nota «Datos de ejemplo». Son piezas `aria-hidden`: no cuentan para el SEO.
 */
/** El formato de dinero del portal (`formatCOP`: «$ 120.000», con espacio duro tras el signo). */
const formatoDelPortal = (n: number) => new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(Math.round(n));
const FOTO_SEAGULL = "https://cdn.imagin.studio/getimage?customer=img&make=BYD&modelFamily=seagull&modelYear=2026&zoomType=fullscreen&angle=29";
/** La foto del vehículo, como en TramiteWidget: si no carga, la baldosa desaparece (`onError` → `showImage = false`). La
 *  imagen del HTML del servidor puede fallar antes de que React hidrate, así que al montar se mira también si ya falló. */
function FotoDelVehiculo() {
  const [ok, setOk] = useState(true);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => { const i = img.current; if (i && i.complete && i.naturalWidth === 0) setOk(false); }, []);
  if (!ok) return null;
  return <div className="tc-img"><img ref={img} src={FOTO_SEAGULL} alt="" width={34} height={34} loading="lazy" decoding="async" onError={() => setOk(false)} /></div>;
}

/** La tarjeta del trámite (TramiteWidget), en un estado de ejemplo. */
function TarjetaDelTramite({ paso, iva = false }: { paso: number; iva?: boolean }) {
  const pct = Math.round(((paso - 1) / (RIEL_PORTAL.length - 1)) * 100);
  const emitido = paso === RIEL_PORTAL.length;
  return (
    <div className={`tc${iva ? " tc-iva-paso" : ""}`} data-ui>
      <div className="tc-h">
        <div className="tc-who-row">
          <FotoDelVehiculo />
          <div className="tc-who">
            <div className="tc-id"><span>Certificado UPME</span><span className="tc-folio">ABCD1234</span></div>
            <div className="tc-t">BYD Seagull · 2026</div>
            <div className="tc-pl"><span className="plate">AB**23</span><span>·</span><span>Eléctrico</span></div>
          </div>
        </div>
        <div className="tc-pct"><b>{pct}%</b><span>completado</span></div>
      </div>
      <div className="tc-b">
        <div className="tc-st-w"><span className={`tc-badge${emitido ? " ok" : ""}`}>{emitido ? "¡Certificado emitido!" : "En trámite"}</span></div>
        {iva && (<div className="tc-iva"><span className="tc-iva-tx"><span className="tc-iva-t">Empezar mi expediente de devolución de IVA</span><span className="tc-iva-s">Ya la pagaste con tu certificado. No tienes que pagar nada más.</span></span><span className="go"><ArrowRight size={16} /></span></div>)}
        <div className="tc-rail-x"><ol className="tc-rail">
          {RIEL_PORTAL.map((s, k) => {
            const n = k + 1, estado = n < paso ? "done" : n === paso ? "now" : "";
            return (<li key={s} className={estado}>
              <div className="ln"><i className={k === 0 ? "no" : n <= paso ? "on" : ""} /><span className="dot">{estado === "done" ? <><Check width={13} height={13} strokeWidth={3} /><span className="sr-only">Hecho: </span></> : n}</span><i className={k === RIEL_PORTAL.length - 1 ? "no" : n < paso ? "on" : ""} /></div>
              <small>{s}</small>
            </li>);
          })}
        </ol></div>
        <div className="tc-f">
          <span className="tc-acts">{emitido && <span className={`tc-btn${iva ? " g" : ""}`}><Download size={14} />Descargar certificado</span>}<span className={`tc-btn${emitido ? " g" : ""}`}>Ver detalle <ArrowRight size={14} /></span></span>
        </div>
        <p className="ej" style={{ fontSize: 13, color: "#64748b", marginTop: 10 }}>Datos de ejemplo</p>
      </div>
    </div>
  );
}

/** Un documento de `SolicitudStep1`: la tarjeta en tono con su icono, su nombre, su ayuda, su formato y su estado. */
function DocDelPortal({ titulo, ayuda, listo }: { titulo: string; ayuda: string; listo?: boolean }) {
  return (
    <div className="pp-doc">
      <div className="pp-doc-h">
        <span className={`pp-doc-i${listo ? " ok" : ""}`}>{listo ? <CheckCircle2 size={20} /> : <FileText size={20} />}</span>
        <div className="pp-doc-tx"><p className="pp-doc-t">{titulo}<span className="pp-por"><HelpCircle size={14} />¿Por qué?</span></p><p className="pp-doc-a">{ayuda}</p><p className="pp-doc-f">JPG, PNG o PDF</p></div>
      </div>
      {listo && (<div className="pp-doc-ok"><span><Check size={16} strokeWidth={2.5} />Documento procesado</span><span className="pp-doc-cambiar">Cambiar</span></div>)}
    </div>
  );
}

function PiezaDelPaso({ i }: { i: number }) {
  const tarifa = useTarifa();
  const c = cotizacionDeLaHome(120_000_000, false, tarifa, useInstanteDeLaTasa());
  const pz = (n: number) => formatoDelPortal(n);
  switch (i) {
    /* Paso 1 con todo encendido (portal integracion/sinfact: lote 2 + V2): la pregunta con «Sí» marcada, la factura ARRIBA y
       «Placa del vehículo» con la placa que el RUNT dio al VIN de la factura, comprobada; la tarjeta solo como opción. Es el
       estado «encontrada» de `TarjetaConPlaca` (SolicitudStep1), con sus copies tal cual. Sin el RUT, que va debajo. */
    case 0: return (<div className="pp" data-ui>
      <div className="pp-q">
        <div className="pp-q-h"><span className="pp-q-i"><Receipt size={16} /></span><p className="pp-q-t">¿El carro ya fue facturado?</p></div>
        <div className="pp-q-ops">
          <div className="pp-q-op on"><div className="pp-q-l"><span className="pp-radio" /><span>Sí, ya fue facturado</span></div><p className="pp-q-a">Subes la factura y buscamos la placa con ella.</p></div>
          <div className="pp-q-op"><div className="pp-q-l"><span className="pp-radio" /><span>No, todavía no</span></div><p className="pp-q-a">Subes la cotización del concesionario. Con el certificado, pide que lo facturen sin IVA.</p></div>
        </div>
      </div>
      <DocDelPortal listo titulo="Factura de compra" ayuda="Factura del concesionario. Puede tener varias páginas" />
      <div className="pp-doc">
        <div className="pp-doc-h">
          <span className="pp-doc-i ok"><CheckCircle2 size={20} /></span>
          <div className="pp-doc-tx"><p className="pp-doc-t">Placa del vehículo<span className="pp-por"><HelpCircle size={14} />¿Por qué?</span></p><p className="pp-placa"><span className="plate">JKL482</span></p></div>
        </div>
        <div className="pp-placa-b">
          <div className="pp-doc-ok"><span><Check size={16} strokeWidth={2.5} />Encontramos tu vehículo en el RUNT</span><span className="pp-link">Cambiar la placa</span></div>
          <p className="pp-doc-a">No necesitas subir la tarjeta.</p>
          <p className="pp-link">Subir la foto de la tarjeta</p>
        </div>
      </div>
      <p className="ej">Datos de ejemplo</p>
    </div>);
    /* Paso 2: un tramo CONTIGUO de SolicitudStep2, de «Marca» al valor (desde 640 px, con «Fecha de compra» al lado, en su
       misma fila). Sin el botón: en el portal queda mucho más abajo. */
    case 1: return (<div className="pp pp-form" data-ui>
      <div className="pp-fld pp-f-marca"><div className="pp-lab"><label>Marca<span>*</span></label><span className="pp-ok"><CheckCircle2 size={12} /><span>Verificado UPME</span></span></div><span className="pp-in pp-cb">BYD<ChevronDown size={16} /></span></div>
      <div className="pp-fld pp-f-linea"><div className="pp-lab"><label>Línea / Modelo<span>*</span></label></div><span className="pp-in pp-cb">Seagull<ChevronDown size={16} /></span></div>
      <div className="pp-fld pp-f-prop"><div className="pp-lab"><label>Tipo de propulsión<span>*</span></label></div><span className="pp-in pp-cb">Eléctrico<ChevronDown size={16} /></span></div>
      <div className="pp-bloque pp-b-dueno"><div className="pp-sep" /><p className="pp-sec">Propietario registrado</p><div className="pp-grid">
        <div className="pp-fld"><div className="pp-lab"><label>Nombre del propietario<span>*</span></label></div><span className="pp-in pp-off">Juan Carlos Pérez</span></div>
        <div className="pp-fld"><div className="pp-lab"><label>Cédula del propietario<span>*</span></label></div><span className="pp-in pp-off">1234567890</span><p className="pp-ayuda">Solo dígitos</p></div>
      </div></div>
      <div className="pp-bloque"><div className="pp-sep" /><p className="pp-sec">Información de compra</p><div className="pp-grid">
        <div className="pp-fld"><div className="pp-lab"><label>Valor del vehículo sin IVA (COP)<span>*</span><span className="pp-tip"><Info size={14} className="pp-info" /></span></label></div><span className="pp-in">120.000.000</span><p className="pp-ayuda">Valor bruto del vehículo, sin IVA ni otros impuestos o descuentos</p></div>
        <div className="pp-fld pp-f-fecha"><div className="pp-lab"><label>Fecha de compra<span>*</span></label></div><span className="pp-in pp-cb">02/10/2026<Calendar size={16} /></span></div>
      </div></div>
      <p className="ej">Datos de ejemplo</p>
    </div>);
    case 2: return (<div className="pp pp-pago-w" data-ui><div className="pp-pago">
      <div className="pp-r"><span>Servicio de tramitación</span><b>{pz(c.honorariosBase)}</b></div>
      <div className="pp-r l1"><span>IVA (19%)</span><b>{pz(c.ivaServicio)}</b></div>
      <div className="pp-r l2"><span>Tasa oficial UPME</span><b>{pz(c.costoUPME)}</b></div>
      <div className="pp-r pp-tot"><span>Total a pagar</span><b>{pz(c.costoTotal)}</b></div>
    </div><p className="ej">Datos de ejemplo</p></div>);
    case 3: return <TarjetaDelTramite paso={5} />;
    case 4: return <TarjetaDelTramite paso={7} />;
    default: return <TarjetaDelTramite paso={7} iva />;
  }
}

function ComoFunciona() {
  const steps = [
    { num: "01", icon: "upload",      title: "Sube tus documentos",    subtitle: "Menos de 3 minutos",       desc: "Tu cédula y la factura: con ella buscamos la placa en el RUNT. Si aún no te facturan, la cotización del concesionario. El RUT puedes subirlo después de pagar.", detail: "Sin formularios manuales. Sin errores de digitación." }, // taste-skill-ignore: clave interna del dato, no se pinta
    { num: "02", icon: "checkCircle", title: "Revisa y confirma",      subtitle: "30 segundos",              desc: "Revisas los datos que leímos de tus documentos y corriges lo que haga falta.", detail: "Extracción automática de información con IA." }, // taste-skill-ignore: clave interna del dato, no se pinta
    { num: "03", icon: "lock",        title: "Solo pagas una vez",     subtitle: "Sin suscripciones",             desc: "Pagas nuestra tarifa de servicio. El costo del trámite ante la UPME va aparte.", detail: "Paga con tu método favorito. A cuotas con tu tarjeta de crédito, o en 4 sin interés con Bancolombia." }, // taste-skill-ignore: clave interna del dato, no se pinta
    // ⚠️ EL PASO 04 PROMETÍA «todo» Y «Tú no haces nada más», Y CON EL PASO 06 LAS DOS SON FALSAS.
    // Eran ciertas mientras los cinco pasos describían solo el certificado —ahí, en efecto, no le
    // queda nada—. Desde que la lista llega hasta la devolución de IVA, «todo» y «nada más»
    // contradicen al 06, que le pide firmar la juramentada y reenviar un correo. Es el defecto que
    // el aviso del subtítulo de la sección documenta, movido un renglón: el paso no miente, miente
    // lo que lo rodea.
    //
    // Se corrigen LOS DOS, y el título también, porque arreglar solo el subtítulo deja «Nosotros
    // hacemos todo» cuatro renglones por encima de un paso que reparte tareas. Ahora los dos van
    // acotados al certificado, que es lo que este paso describe de verdad.
    //
    // ⚠️ Y el subtítulo NO puede ser «Sin portales gubernamentales»: eso es, palabra por palabra,
    // lo que ya dice el `detail` de esta misma tarjeta, y las dos se pintan juntas. Se probó y se
    // retiró el mismo día.
    //
    // ⚠️⚠️ **Y EL TÍTULO NO PUEDE TERMINAR EN «el trámite». ROMPE EL BUILD, EN SILENCIO.** Estuvo
    // en «Nosotros hacemos el trámite» y el HTML generado salía con un **byte NUL dentro de la
    // palabra**: `Nosotros hacemos el tr\0ámite`. Se sirvió así en producción.
    //
    // Es la trampa que este repo ya tiene fichada: un NUL pasa el build sin un aviso, pasa el
    // typecheck, y **vuelve el fichero binario para `grep`** — por eso toda comprobación con
    // `grep` sobre `dist/` salía vacía, incluidas las que decían que todo estaba bien.
    //
    // Acotado por bisección, cuatro builds: el NUL aparece solo cuando este título **termina** en
    // «el trámite», porque el titular de esta misma sección ya acaba en «es el trámite.». Con
    // «Nosotros hacemos la gestión» → limpio. Con «Hacemos el trámite por ti» → limpio, porque no
    // termina ahí. Y quitando el «el trámite.» del titular, el título viejo también sale limpio:
    // son las DOS apariciones juntas las que colisionan.
    //
    // La fuente está bien —los bytes son `c3 a1`, idénticos al «trámite» que sí funciona—, así
    // que el defecto es del pipeline de Astro/Vite. **Antes de tocar este título, construir y
    // contar NULs con Node**, que es lo único que los ve:
    //   node -e 'const b=require("fs").readFileSync("dist/index.html");console.log([...b].filter(x=>x===0).length)'
    { num: "04", icon: "zap",         title: "Hacemos el trámite por ti", subtitle: "Tú no entras a la UPME", desc: "Gestionamos tu cuenta UPME y los formularios, y radicamos cuando tus documentos están completos y la UPME recibe solicitudes.", detail: "Sin que tengas que tocar ningún portal gubernamental." }, // taste-skill-ignore: clave interna del dato, no se pinta
    { num: "05", icon: "award",       title: "Recibe tu certificado",  subtitle: "Lo descargas desde tu panel", desc: "Te avisamos por WhatsApp y correo en cada etapa del proceso.", detail: "Seguimiento en tiempo real por WhatsApp y correo." }, // taste-skill-ignore: clave interna del dato, no se pinta
    // ⚠️ PASO 06, añadido el 9-sep-2026 a petición de Julian: el recorrido terminaba en el
    // certificado y no decía en ninguna parte que la devolución ante la DIAN también la
    // gestionamos nosotros. Tres cosas que no se pueden aflojar al retocarlo:
    //   · «Gestionamos», NUNCA «radicamos»: el correo lo reenvía siempre el cliente desde la
    //     dirección de su RUT, en todas las seccionales. Desde el 6-oct-2026 Bogotá radica igual
    //     que las demás con cita: no hay videoatención ni poder a CertiVeh (decisiones 110, 111 y
    //     146 de Julian). (Ante la UPME sí radicamos, y por eso el paso 04 sí puede decirlo.)
    //   · La cita va CONDICIONADA a la seccional: solo la exigen seis de treinta y cuatro.
    //   · Es un servicio APARTE y opcional. Sin decirlo, la lista se lee como que el precio del
    //     certificado lo incluye.
    { num: "06", icon: "receipt",     title: "Gestionamos tu devolución de IVA", subtitle: "Servicio aparte, ante la DIAN", desc: "Generamos tu expediente y pedimos tu cita si tu seccional la exige. Tú firmas y reenvías, desde el correo de tu RUT, el mensaje que te preparamos.", detail: "Seguimos tu trámite hasta que la DIAN consigna." }, // taste-skill-ignore: clave interna del dato, no se pinta
  ];
  const [active, setActive] = useState(0);
  useEffect(() => {
    const items = document.querySelectorAll("#como-funciona .flow-steps > li");
    if (!("IntersectionObserver" in window) || !items.length) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); }), { rootMargin: "-45% 0px -50% 0px" });
    items.forEach(li => io.observe(li));
    return () => io.disconnect();
  }, []);
  return (
    <section id="como-funciona" aria-label="Cómo funciona" className="h-sec h-wrap">
      <div className="h-grid"><div className="h-intro rv">
        <h2 className="h-h2 cv-sec-title">Así de simple es el trámite.</h2>
        <p className="cv-sec-intro">Del certificado UPME a tu devolución de IVA: desde tu teléfono y sin portales gubernamentales.</p>
      </div></div>
      <div className="flow">
        <ol className="flow-steps">
          {steps.map((s, i) => (
            <li key={s.num} data-i={i} className={i === active ? "on" : i < active ? "done" : ""} aria-current={i === active ? "step" : undefined} onClick={() => setActive(i)}>
              <h3>{s.title}</h3>
              <p className="subt">{s.subtitle}</p>
              <p className="desc">{s.desc}</p>
              <p className="det">{s.detail}</p>
              <div className="frag" aria-hidden="true"><PiezaDelPaso i={i} /></div>
            </li>
          ))}
        </ol>
        <div className="flow-panel" aria-hidden="true">
          <div className="flow-sticky">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} style={{ width: "100%", display: "grid", placeItems: "center" }}>
                <PiezaDelPaso i={active} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── CALCULADORA ───────────────────────────────────────────────────────────────
function Calculadora() {
  const enPausa = useEnPausa();
  const portalUrl = usePortalUrl();
  const tarifa = useTarifa();
  const instanteDeLaTasa = useInstanteDeLaTasa();
  const [valor, setValor] = useState(120);
  const [tipo, setTipo] = useState("electrico");
  const [perfil, setPerfil] = useState("natural");
  const [conIva, setConIva] = useState(false);
  const fmt = (n: number) => "$" + Math.round(n).toLocaleString("es-CO") + " COP";

  // Se calcula al pintar, no en un efecto: así el HTML del build ya trae el desglose completo con la tarifa del
  // build (la misma con la que hidrata la isla). En un efecto, el HTML salía sin el bloque de costos y con «-», y
  // al hidratar la calculadora crecía 248 px: movía todo lo de abajo y dejaba cortos los saltos a /#beneficios.
  const calc: any = (() => {
    const v = valor * 1_000_000;
    const iva = v * 0.05;
    const renta = v * 0.50;
    const total = iva + renta;

    // La tasa UPME (en UVT) y los honorarios de la tarifa: `cotizacionDeLaHome` (ajuste de precios, lote 4).
    const { costoUPME, honorariosBase, ivaServicio, honorariosIvaRefund, ivaIvaRefund, costoTotal } =
      cotizacionDeLaHome(v, conIva, tarifa, instanteDeLaTasa, enPausa !== false);

    return { iva, renta, total, costoUPME, honorariosBase, ivaServicio, honorariosIvaRefund, ivaIvaRefund, costoTotal, neto: total - costoTotal };
  })();

  const bars = [
    { label: "Devolución IVA",    value: calc.iva,   color: "var(--emerald-600)", pct: calc.iva   / calc.total },
    { label: "Deducción renta", value: calc.renta, color: "var(--teal-500)",    pct: calc.renta / calc.total },
  ];
  const opcion = (actual: string, set: (v: string) => void) => (o: { value: string; label: string }) => (
    <button key={o.value} type="button" aria-pressed={actual === o.value} onClick={() => set(o.value)}>{o.label}</button>
  );
  // 15-dic-2026 (Julian): con el certificado en pausa (y antes de montar: todo build es posterior al corte), la calculadora es la de
  // quien YA tiene su certificado: lo que le devuelve la DIAN (el 5 %) contra el costo de la gestión de la Devolución de IVA por
  // separado, con su IVA. Sin tasa UPME, sin certificado y sin la deducción en renta (que es del certificado, no de este servicio).
  // La misma forma y las mismas clases; cambian los textos y las filas.
  if (enPausa !== false) {
    const v = valor * 1_000_000;
    const devolucion = v * 0.05;
    const costo = cotizacionDelIvaSuelto(v, tarifa);
    return (
      <section id="calculadora" aria-label="Calculadora de la Devolución de IVA" className="calc">
        <h2>¿Cuánto te devuelve la DIAN?</h2>
        <p className="sub">Si ya tienes tu certificado UPME: mueve el slider y ve tu Devolución de IVA y lo que cuesta gestionarla.</p>
        <div className="val"><label className="lab" htmlFor="calc-valor">Valor del vehículo (sin IVA)</label><output htmlFor="calc-valor">${valor}M</output></div>
        <input id="calc-valor" type="range" min="40" max="600" step="5" value={valor} aria-valuetext={`${valor} millones de pesos`}
          onChange={e => setValor(Number(e.target.value))} style={{ ["--p" as string]: `${((valor - 40) / 560) * 100}%` }} />
        <div className="ends"><span>$40M</span><span>$600M</span></div>
        <div className="bars">
          <div>
            <div className="brow"><span>Devolución IVA · 5%</span><b>{fmt(devolucion)}</b></div>
            <div className="btrack"><i style={{ width: "100%" }} /></div>
          </div>
        </div>
        <div className="cost" aria-live="polite">
          <div className="h">Costo de la gestión</div>
          <div><span>Gestión devolución IVA</span><b>{fmt(costo.honorarios)}</b></div>
          <div><span>IVA (19% sobre la gestión)</span><b>{fmt(costo.iva)}</b></div>
          <div className="t"><span>Total</span><b>{fmt(costo.total)}</b></div>
        </div>
        <div className="res" aria-live="polite" data-ui>
          <div className="k">Devolución de IVA estimada</div>
          <div className="big">{fmt(devolucion)}</div>
          <div className="s">la DIAN te devuelve el IVA que pagaste, el 5% del valor del vehículo</div>
          <div className="row"><span className="k">Devolución estimada menos el costo de la gestión</span><b>{fmt(devolucion - costo.total)}</b></div>
          <p className="per">Por cada <b>$1</b> de costo, una devolución estimada de{" "}<em>${(Math.round(devolucion / costo.total * 10) / 10).toLocaleString("es-CO")}</em>.</p>
          <a className="cv-btn cv-btn-w" href={portalUrl} target="_blank" rel="noopener noreferrer">{textoAlPortal(enPausa)} <Arr /></a>
        </div>
      </section>
    );
  }
  return (
    <section id="calculadora" aria-label="Calculadora de beneficios" className="calc">
      <h2>¿Cuánto vale tu beneficio?</h2>
      <p className="sub">Mueve el slider y ve el desglose en tiempo real, con el costo del trámite incluido.</p>
      <p className="lab" id="calc-tipo">Tipo de vehículo</p>
      <div className="seg" role="group" aria-labelledby="calc-tipo">
        {[{ value: "electrico", label: "Eléctrico puro" },{ value: "hibrido", label: "Híbrido (no ligero)" }].map(opcion(tipo, setTipo))}
      </div>
      <p className="lab" id="calc-perfil">Perfil tributario</p>
      <div className="seg" role="group" aria-labelledby="calc-perfil">
        {[{ value: "natural", label: "Persona natural" },{ value: "empresa", label: "Independiente/Empresa" }].map(opcion(perfil, setPerfil))}
      </div>
      <div className="val"><label className="lab" htmlFor="calc-valor">Valor del vehículo (sin IVA)</label><output htmlFor="calc-valor">${valor}M</output></div>
      <input id="calc-valor" type="range" min="40" max="600" step="5" value={valor} aria-valuetext={`${valor} millones de pesos`}
        onChange={e => setValor(Number(e.target.value))} style={{ ["--p" as string]: `${((valor - 40) / 560) * 100}%` }} />
      <div className="ends"><span>$40M</span><span>$600M</span></div>
      <label className="sw"><input type="checkbox" checked={conIva} onChange={() => setConIva(!conIva)} /><i aria-hidden="true" />Gestión de la devolución de IVA</label>
      <div className="bars">
        {bars.map((b, i) => (
          <div key={b.label}>
            <div className="brow"><span>{b.label}</span><b>{b.value ? fmt(b.value) : "-"}</b></div>
            <div className={`btrack${i === 1 ? " b2" : ""}`}><i style={{ width: `${(b.pct || 0) * 100}%` }} /></div>
          </div>
        ))}
      </div>
      {perfil === "empresa" && <p className="emp">Depreciación acelerada a 3 años, reduce tu base gravable más rápido y paga menos impuestos hoy.</p>}
      {calc.costoUPME != null && (
        <div className="cost" aria-live="polite">
          <div className="h">Costo total</div>
          <div><span>Trámite ante UPME</span><b>{fmt(calc.costoUPME)}</b></div>
          <div><span>Servicio de tramitación</span><b>{fmt(calc.honorariosBase)}</b></div>
          <div><span>IVA (19% sobre tramitación)</span><b>{fmt(calc.ivaServicio)}</b></div>
          {conIva && (<>
            <div><span>Gestión devolución IVA</span><b>{fmt(calc.honorariosIvaRefund)}</b></div>
            <div><span>IVA (19% sobre la gestión)</span><b>{fmt(calc.ivaIvaRefund)}</b></div>
          </>)}
          <div className="t"><span>Total</span><b>{fmt(calc.costoTotal)}</b></div>
        </div>
      )}
      <div className="res" aria-live="polite" data-ui>
        <div className="k">Beneficio total estimado</div>
        <div className="big">{calc.total ? fmt(calc.total) : "-"}</div>
        <div className="s">en incentivos tributarios (incluye base gravable en renta)</div>
        {conIva && calc.iva && (<div className="row"><span className="k">IVA a recuperar ante la DIAN</span><b>{fmt(calc.iva)}</b></div>)}
        <div className="row"><span className="k">Beneficio estimado menos el costo total</span><b>{calc.neto ? fmt(calc.neto) : "-"}</b></div>
        {calc.costoTotal && calc.total && (
          <p className="per">Por cada <b>$1</b> de costo total, un beneficio estimado de{" "}<em>${(Math.round(calc.total / calc.costoTotal * 10) / 10).toLocaleString("es-CO")}</em> en beneficios.</p>
        )}
        <a className="cv-btn cv-btn-w" href={portalUrl} target="_blank" rel="noopener noreferrer">{textoAlPortal(enPausa)} <Arr /></a>
        <p className="note">Si la UPME rechaza, revisamos tu caso · Si el error es nuestro, corregimos sin costo</p>
      </div>
    </section>
  );
}

// ── CONFIANZA ─────────────────────────────────────────────────────────────────
function Confianza() {
  const enPausa = useEnPausa();
  const desde = preciosDesde(useTarifa());
  const puntos = [
    { icon: "zap",         title: "Agente automatizado",          desc: enPausa === false
      ? "Nuestra tecnología navega el portal UPME por ti, llena todos los formularios y radica la solicitud sin que tengas que hacer nada."
      // 15-dic-2026: en la pausa (y antes de montar), lo que hace cuando recibimos solicitudes del certificado.
      : "Cuando recibimos solicitudes del certificado, nuestra tecnología navega el portal UPME por ti, llena los formularios y radica la solicitud." },
    { icon: "smartphone",  title: "Actualización en tiempo real", desc: "Seguimiento completo por WhatsApp y email. Sabes exactamente en qué etapa está tu trámite, en todo momento." },
    { icon: "lock",        title: "Tus datos, protegidos",        desc: "Cifrados en tránsito y en reposo. Cumplimos la Ley 1581 de Habeas Data." },
    { icon: "calendar",    title: "Radicación sin esperas",      desc: "La UPME recibe solicitudes de forma continua, sin ciclos, del 1 de febrero al 15 de diciembre. Mientras recibimos solicitudes del certificado, lo radicamos en cuanto tus documentos están completos." },
    { icon: "shield",      title: "Sin portal gubernamental",     desc: enPausa === false
      ? "Tú nunca tienes que entrar a la UPME. Nosotros creamos la cuenta, gestionamos el proceso y resolvemos cualquier imprevisto."
      : "Tú nunca tienes que entrar a la UPME. Cuando recibimos solicitudes del certificado, creamos la cuenta, gestionamos el proceso y resolvemos cualquier imprevisto." },
    // ⚠️ El desglose de costos ajenos («aparte van el trámite ante la UPME y, si das poder, la
    // notaría») se retiró de AQUÍ el 9-sep-2026 por decisión de Julian. NO se ha quedado sin
    // decir: el costo del trámite UPME sigue en el paso 03 de «Así de simple» y en el `priceNote`
    // de la tarjeta de Servicio 1, y el de la notaría vive en `llms.txt` y en el conocimiento de
    // los agentes, que responden si el cliente pregunta. Antes de borrarlo de esos sitios, mirar
    // que quede en pie al menos uno.
    { icon: "checkCircle", title: "Solo pagas una vez",           desc: enPausa === false
      ? `Certificado UPME ${desde.pesos.certificado} + IVA. Devolución de IVA desde ${desde.pesos.ivaPaquete} + IVA. Sin suscripciones.`
      // 14-dic-2026: en la pausa (y antes de montar), el precio del IVA suelto con su condición: el paquete ya no se contrata.
      // 15-dic-2026: sin el precio del certificado, que hoy no se contrata.
      : `Devolución de IVA desde ${desde.pesos.ivaSuelto} + IVA si ya tienes tu certificado UPME. Sin suscripciones.` },
  ];
  return (
    <section id="confianza" aria-label="Por qué CertiVeh" className="h-sec h-wrap">
      <div className="h-grid"><div className="h-intro rv">
        <h2 className="h-h2 cv-sec-title">Hecho para que no tengas que preocuparte.</h2>
        <p className="cv-sec-intro">Automatización, acompañamiento, seguridad y seguimiento en tiempo real.</p>
      </div></div>
      <ul className="poster">
        {puntos.map(p => <li key={p.title} className="rv"><h3>{p.title}</h3><p>{p.desc}</p></li>)}
      </ul>
    </section>
  );
}

// ── TESTIMONIOS ──────────────────────────────────────────────────────────────
function Testimonios() {
  const testimonios = [
    { nombre: "Andrés M.", ciudad: "Medellín", vehiculo: "BYD Yuan Up · Eléctrico", texto: "CertiVeh se encargó de todo. Yo subí mis documentos desde el celular y no tuve que entrar al portal de la UPME en ningún momento. A las pocas semanas ya tenía mi certificado listo." },
    { nombre: "Carolina R.", ciudad: "Medellín", vehiculo: "Toyota Corolla Cross Hybrid · Híbrido", texto: "Intenté hacer el trámite por mi cuenta y me lo rechazaron. Con CertiVeh lo volvimos a radicar, corrigieron lo que estaba mal y por fin pude acceder a mis beneficios tributarios. Súper agradecida." },
    { nombre: "Felipe T.", ciudad: "Bogotá", vehiculo: "BYD Seagull · Eléctrico", texto: "Fue muy rápido. En menos de 5 minutos ya había subido todo y empezado mi trámite en el portal de CertiVeh. Me avisaron por WhatsApp en cada paso. Muy recomendado." },
  ];
  // La cita de quien primero intentó solo y fue rechazado va grande: es la que cuenta el servicio.
  const [a, b, c] = testimonios;
  const Cita = ({ t, cls }: { t: typeof testimonios[number]; cls: string }) => (
    <figure className={`${cls} rv`}>
      <blockquote>"{t.texto}"</blockquote>
      <figcaption><b>{t.nombre}</b><span>{t.ciudad} · {t.vehiculo}</span></figcaption>
    </figure>
  );
  return (
    <section id="testimonios" aria-label="Testimonios" className="h-sec h-wrap">
      <h2 className="h-h2 cv-sec-title rv">Lo que dicen nuestros usuarios</h2>
      <div className="vgrid">
        <Cita t={b} cls="vlead" />
        <div className="vside"><Cita t={a} cls="vq" /><Cita t={c} cls="vq" /></div>
      </div>
    </section>
  );
}

// ── PRENSA ──────────────────────────────────────────────────────────────────
// ── PRENSA ──────────────────────────────────────────────────────────────────
// Cada tarjeta lleva el TITULAR TEXTUAL que publicó el medio, entre comillas porque son sus
// palabras y no las nuestras. Verificados contra cada página el 22-oct-2026 (og:title o el
// título del video). No se parafrasean: un titular «mejorado» deja de ser una cita.
//
// `maxH`/`maxW` igualan el peso óptico de logos con proporciones muy distintas (Portafolio es
// 5,4:1 y Valora 1,6:1). Conservan los valores del carrusel anterior salvo Valora: apilado, a 28 px
// quedaba con la mitad de área que el resto, así que va a 36 px, el alto de la caja del logo.
type Medio = {
  name: string; logo: string; maxH: number; maxW: number;
  titular: string; formato: "Artículo" | "Video" | "Publicación";
  fecha: string; url: string; accion: string;
};
const MEDIOS: Medio[] = [
  // 19-nov-2026: la cobertura del plazo del 15 de diciembre. Los tres citan a CertiVeh y van primero
  // por ser lo más reciente. Titulares textuales, del og:title de cada artículo.
  // `maxH`/`maxW`: El Tiempo es 5,7:1 y va al ancho de Portafolio; La República es 0,8:1, el más
  // cuadrado de todos (Valora era 1,6:1), así que manda el alto de la caja, 36 px.
  { name: "El Tiempo", logo: "/prensa-eltiempo.png", maxH: 22, maxW: 118, formato: "Artículo", fecha: "Noviembre 2026", accion: "Leer artículo",
    titular: "Dueños de carros eléctricos e híbridos tienen hasta el 15 de diciembre para pedir el certificado que habilita la devolución del IVA",
    url: "https://www.eltiempo.com/economia/duenos-de-carros-electricos-e-hibridos-tienen-hasta-el-15-de-diciembre-para-pedir-el-certificado-que-habilita-la-devolucion-del-iva-3602327" },
  { name: "La República", logo: "/prensa-larepublica.png", maxH: 56, maxW: 66, formato: "Artículo", fecha: "Noviembre 2026", accion: "Leer artículo",
    titular: "Beneficios tributarios por la compra de vehículos híbridos y eléctricos vencerán en diciembre",
    url: "https://www.larepublica.co/empresas/beneficios-tributarios-por-la-compra-de-vehiculos-hibridos-y-electricos-venceran-en-diciembre-4527552" },
  { name: "Pulzo", logo: "/prensa-pulzo.png", maxH: 28, maxW: 110, formato: "Artículo", fecha: "Noviembre 2026", accion: "Leer artículo",
    titular: "Dueños de carros eléctricos tienen plazo límite en Colombia: fecha clave es en diciembre",
    url: "https://www.pulzo.com/economia/duenos-carros-electricos-tienen-plazo-limite-colombia-fecha-clave-PP5359319" },
  { name: "Negocios Ditu", logo: "/prensa-negociosditu.png", maxH: 30, maxW: 80, formato: "Video", fecha: "Septiembre 2026", accion: "Ver entrevista",
    titular: "¿Tienes un carro eléctrico o híbrido? Podrías estar perdiendo beneficios",
    url: "https://www.youtube.com/watch?v=MUugrTUv-Zg" },
  { name: "Revista Semana", logo: "/prensa-semana.png", maxH: 26, maxW: 130, formato: "Artículo", fecha: "Julio 2026", accion: "Leer artículo",
    titular: "Buenas noticias para conductores de carros eléctricos en Colombia: podrían recuperar millones de pesos con este beneficio",
    url: "https://www.semana.com/vehiculos/articulo/buenas-noticias-para-conductores-de-carros-electricos-en-colombia-podrian-recuperar-millones-de-pesos-con-este-beneficio/202619/" },
  // 19-nov-2026: se sustituye su artículo de julio por el del 18 de noviembre. Una tarjeta por medio
  // mantiene el muro limpio, y el de noviembre habla del plazo, que es accionable; lo de «recuperar
  // millones» ya lo dicen Semana, Infobae y Yahoo.
  { name: "Valora Analitik", logo: "/prensa-valora.png", maxH: 36, maxW: 95, formato: "Artículo", fecha: "Noviembre 2026", accion: "Leer artículo",
    titular: "Contribuyentes podrían recuperar millones de pesos con beneficio de la DIAN: se acerca fecha límite",
    url: "https://www.valoraanalitik.com/contribuyentes-podrian-recuperar-millones-de-pesos-con-beneficio-de-la-dian-se-acerca-fecha-limite/" },
  { name: "Portafolio", logo: "/prensa-portafolio.png", maxH: 26, maxW: 130, formato: "Artículo", fecha: "Julio 2026", accion: "Leer artículo",
    titular: "Una empresa colombiana lleva a WhatsApp el trámite para acceder a beneficios tributarios de vehículos eléctricos",
    url: "https://www.portafolio.co/negocios/vehiculo/una-empresa-colombiana-lleva-a-whatsapp-el-tramite-para-acceder-a-beneficios-tributarios-de-vehiculos-electricos-497545" },
  { name: "Infobae", logo: "/prensa-infobae.png", maxH: 24, maxW: 110, formato: "Artículo", fecha: "Julio 2026", accion: "Leer artículo",
    titular: "Dueños de carros eléctricos podrían recuperar millones por IVA: así funciona el beneficio",
    url: "https://www.infobae.com/colombia/2026/07/07/duenos-de-carros-electricos-podrian-recuperar-millones-por-iva-asi-funciona-el-beneficio/" },
  { name: "Revista C-Level", logo: "/prensa-clevel.png", maxH: 26, maxW: 105, formato: "Artículo", fecha: "Julio 2026", accion: "Leer artículo",
    titular: "Empresa colombiana tramitó más de $17.000 millones en beneficios tributarios para compradores de vehículos eléctricos",
    url: "https://revistaclevel.com/empresa-colombiana-tramito-mas-de-17000-millones-en-beneficios-tributarios-para-compradores-de" },
  { name: "Yahoo", logo: "/prensa-yahoo.png", maxH: 28, maxW: 105, formato: "Artículo", fecha: "Julio 2026", accion: "Leer artículo",
    titular: "Compradores de vehículos eléctricos aún no reclaman un beneficio que puede devolverles millones de pesos",
    url: "https://es-us.noticias.yahoo.com/compradores-veh%C3%ADculos-el%C3%A9ctricos-reclaman-beneficio-160000527.html" },
  // Publicación patrocinada en Instagram (11-jul-2026). Va la primera frase del texto del post y NO
  // el titular de su portada («Un auto de 120 millones costaría hasta 66 millones menos»), que
  // promete como dinero en caja lo que son beneficios tributarios: la regla del 55% del CLAUDE.md.
  { name: "Última Hora", logo: "/prensa-ultimahora.png", maxH: 22, maxW: 130, formato: "Publicación", fecha: "Julio 2026", accion: "Ver publicación",
    titular: "Un vehículo de 120 millones de pesos podría representar hasta 66 millones en beneficios tributarios",
    url: "https://www.instagram.com/p/DaqeIT9D-ai/" },
];
function Prensa() {
  return (
    <section id="prensa" aria-labelledby="prensa-titulo" className="h-sec h-wrap">
      <div className="board">
        <div className="tile head rv">
          <h2 id="prensa-titulo" className="cv-sec-title">CertiVeh en los medios</h2>
          <p className="cv-sec-intro">Entrevistas y artículos sobre CertiVeh y los beneficios tributarios de los carros eléctricos e híbridos en Colombia.</p>
        </div>
        {MEDIOS.map((m, i) => (
          <a key={m.name} className="tile rv" href={m.url} target="_blank" rel="noopener noreferrer"
            aria-label={`${m.name}: ${m.titular} (se abre en una pestaña nueva)`}
            style={i === MEDIOS.length - 1 ? { gridColumn: `span ${4 - ((2 + MEDIOS.length - 1) % 4)}` } : undefined}>
            <div className="mark"><img src={m.logo} alt={m.name} loading="lazy"
              style={{ "--cv-logo-h": `${m.maxH}px`, "--cv-logo-w": `${m.maxW}px` } as React.CSSProperties} /></div>
            <p className="quote">«{m.titular}»</p>
            <span className="meta"><span>{m.formato} · {m.fecha}</span><b>{m.accion}</b></span>
          </a>
        ))}
      </div>
    </section>
  );
}

// ── WIN WIN ──────────────────────────────────────────────────────────────────
// A la derecha, el módulo Win Win del portal (`WinWinModule.tsx`) con sus rótulos reales y cifras de ejemplo.
// Las cifras en pesos salen de la tarifa (Anexo A v2.0 de los Términos): quien llega con el código recibe el 15 %
// de los honorarios de su primer pago, y quien lo comparte gana el 10 % de los honorarios de lista antes de IVA,
// antes del descuento. El ejemplo va con el paquete (certificado + Devolución de IVA), el más vendido.
const PCT_DESCUENTO_DEL_REFERIDO = 15;
const PCT_COMISION_DEL_REFERIDOR = 10;
function WinWin() {
  const enPausa = useEnPausa();
  const portalUrl = usePortalUrl();
  const desde = preciosDesde(useTarifa());
  // 14-dic-2026: con el certificado en pausa (y antes de montar), el ejemplo va con la Devolución de IVA suelta.
  const conPaquete = enPausa === false;
  const paquete = conPaquete ? desde.certificado + desde.ivaPaquete : desde.ivaSuelto;
  const descuentoPaquete = Math.round(paquete * PCT_DESCUENTO_DEL_REFERIDO / 100);
  const comisionPaquete = Math.round(paquete * PCT_COMISION_DEL_REFERIDOR / 100);
  const comisionCertificado = Math.round(desde.certificado * PCT_COMISION_DEL_REFERIDOR / 100);
  const saldoDeEjemplo = conPaquete ? comisionPaquete + comisionCertificado : 2 * comisionPaquete; // dos referidos: un paquete y un certificado solo (en la pausa, dos Devoluciones de IVA)
  const steps = [
    { num: "01", icon: "award", title: "Paga tu primer trámite", desc: "Regístrate en portal.certiveh.co y paga tu primer trámite. En ese momento se desbloquea tu código personal." }, // taste-skill-ignore: clave interna del dato, no se pinta
    // 80 r2 (M-3 y BAJO-9/12 de pantalla): la comisión es UNA, por el primer trámite de cada amigo, sobre su tarifa antes de IVA y
    // sin la tasa de la UPME; las cifras del paquete llevan «al menos» (la Devolución de IVA sube con el valor del vehículo).
    { num: "02", icon: "share2", title: "Comparte tu código", desc: `Envíalo a quien tenga carro eléctrico o híbrido. Con tu código recibe en su primer pago el ${PCT_DESCUENTO_DEL_REFERIDO} % de descuento sobre lo que cobra CertiVeh por su trámite, antes de IVA: ${conPaquete ? "en el paquete de certificado UPME y Devolución de IVA (5% del valor del vehículo)" : "en la Devolución de IVA (5% del valor del vehículo)"} son al menos ${formatoDelPortal(descuentoPaquete)} menos.` }, // taste-skill-ignore: clave interna del dato, no se pinta
    { num: "03", icon: "dollarSign", title: `Gana el ${PCT_COMISION_DEL_REFERIDOR} % del primer trámite de cada amigo`, desc: `Cuando tu amigo pague su primer trámite, ganas el ${PCT_COMISION_DEL_REFERIDOR} % de su tarifa antes de IVA (sin la tasa de la UPME), y su descuento no le resta a tu comisión. ${conPaquete ? "Si toma el paquete" : "Si toma la Devolución de IVA"}, son al menos ${formatoDelPortal(comisionPaquete)} para ti. Acumúlalo o retíralo desde tu primera comisión.` }, // taste-skill-ignore: clave interna del dato, no se pinta
  ];
  return (
    <section id="winwin" aria-label="Programa de referidos CertiVeh Win Win" className="ww">
      <div className="h-wrap h-grid">
        <div className="ww-copy rv">
          <h2 className="h-h2 cv-sec-title">CertiVeh Win Win</h2>
          <p className="sub cv-sec-intro">Refiere amigos y gana dinero</p>
          <ol className="ww-steps">
            {steps.map(s => <li key={s.num}><h3>{s.title}</h3><p>{s.desc}</p></li>)}
          </ol>
          <p className="fine">Sin límite de referidos. Tu saldo no vence mientras el programa siga activo; si terminara, tendrías dos meses para retirarlo. Retíralo desde tu primera comisión. {laVigenciaEstaPendiente()
            // 80 r3 (BAJO-7): sin la fecha fijada (solo en un borrador local), lo dice, en vez de «desde el PENDIENTE DE FIJAR».
            ? <strong data-borrador-de-la-vigencia>Borrador: la fecha desde la que rigen estas condiciones está pendiente de fijar.</strong>
            : <>Condiciones vigentes desde el {VIGENTE_DESDE}.</>}</p>
          <a className="cv-btn cv-btn-w" href={portalUrl} target="_blank" rel="noopener noreferrer">{textoAlPortal(enPausa, "Ir al portal")} <Arr /></a>
        </div>
        <div className="ww-ui rv" aria-hidden="true">
          <div className="ww-mod" data-ui>
            <div className="ww-mod-h">
              <p className="ww-mod-k"><Gift size={16} />CertiVeh Win Win</p>
              <div className="ww-mod-code"><span>TUNOMBRE-123</span><i><Copy size={18} /></i><i><ExternalLink size={18} /></i></div>
              <p className="ww-mod-s">Tu amigo recibe el {PCT_DESCUENTO_DEL_REFERIDO} % de descuento y tú ganas el {PCT_COMISION_DEL_REFERIDOR} % de su primer trámite cuando pague.</p>
            </div>
            <div className="ww-mod-b">
              <div className="ww-mod-n"><div><b>2</b><span>Referidos</span></div><div><b>2</b><span>Pagados</span></div><div className="sal"><b>{formatoDelPortal(saldoDeEjemplo)}</b><span>Saldo disponible</span></div></div>
              <span className="ww-mod-btn"><Banknote size={16} /> Solicitar retiro ({formatoDelPortal(saldoDeEjemplo)})</span>
              <span className="ww-mod-ver"><span><Users size={14} /> Ver mis referidos</span><ChevronDown size={14} /></span>
              <div className="ww-mod-ret"><p className="ww-mod-ret-t">Mis retiros</p><p className="ww-mod-ret-s">No has solicitado retiros aún.</p></div>
              <p className="ej" style={{ fontSize: 13, color: "#64748b", marginTop: 10 }}>Datos de ejemplo</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── FAQ ──────────────────────────────────────────────────────────────────────
function FAQ() {
  const [open, setOpen] = useState<number | null>(null);
  const items = [
    { q: "¿Qué vehículos califican?",               a: "Vehículos eléctricos puros e híbridos nuevos. No aplica para vehículos usados ni para híbridos ligeros. El certificado va a nombre de quien compra el vehículo (con leasing, del locatario)." },
    { q: "¿Cuándo puedo radicar mi solicitud?",     a: "La UPME recibe solicitudes del 1 de febrero al 15 de diciembre de cada año (Resolución UPME 563 de 2026). En CertiVeh recibimos solicitudes del certificado hasta el lunes 14 de diciembre de 2026 a las 11:59 p. m.; desde el 15 las pausamos hasta saber qué pasa con la Ley de Rescate. Avisaremos aquí cuando volvamos a recibirlas. Las solicitudes de Devolución de IVA (5% del valor del vehículo) siguen abiertas." },
    { q: "¿Qué documentos necesito?",               a: "Certificado UPME: tu cédula de ciudadanía o de extranjería, tu RUT y la factura de compra. El RUT puedes subirlo después de pagar, pero sin él no radicamos. Si eres empresa, en vez de tu cédula y tu RUT: el documento del representante legal y el certificado de cámara de comercio (de máximo 30 días). La tarjeta de propiedad no hace falta: buscamos la placa en el RUNT con tu factura. Si aún no te facturan, la cotización del concesionario reemplaza la factura (con leasing, la cotización a nombre del banco y el contrato firmado). Devolución de IVA: se suman el certificado bancario de una cuenta a tu nombre y, si aún no los subiste, tu RUT y la factura; si eres empresa, también el certificado de cámara de comercio del mismo mes en que se radica. Todo en PDF, JPG o PNG desde tu teléfono." },
    // Lote 7 (sin facturar, al encender a todos): la frase del plan §4.16. Lo que depende del concesionario se dice como
    // instrucción («pide que salga sin IVA», también vale en leasing), nunca como promesa. Duplicada en el JSON-LD de index.astro y exotics.astro.
    { q: "¿Aún no te facturan el carro, o todavía no tienes placa?", a: "El certificado se pide con la cotización del concesionario o con la factura. En CertiVeh recibimos esas solicitudes hasta el lunes 14 de diciembre de 2026 a las 11:59 p. m.; desde el 15 las pausamos hasta saber qué pasa con la Ley de Rescate. Si aún no te facturan, entrégale el certificado al concesionario antes de que emita la factura y pide que salga sin IVA (Concepto DIAN 2242 de 2026); si lo hace, no necesitas la Devolución de IVA (5% del valor del vehículo). El certificado vale para ese carro, ese año y ese concesionario, y te recomendamos que la factura salga por el mismo valor: puede ser menor, nunca mayor. Si ya te facturaron y no tienes placa, sigue con la factura: la placa te la pedimos después, solo si contratas la Devolución de IVA." },
    { q: "¿Cuánto toma el proceso completo?",       a: "Desde que subes tus documentos hasta la radicación: menos de 10 minutos de tu parte. Desde la radicación hasta el certificado UPME: la UPME tiene hasta 30 días hábiles para resolver de fondo (Resolución 563 de 2026, numeral 6.3.1). Si hace un requerimiento, ese plazo se suspende hasta que se responde." },
    { q: "¿Qué pasa si la UPME rechaza mi solicitud?", a: "Si el rechazo se debe a un error de nuestra parte, gestionamos la corrección y volvemos a radicar sin costo adicional. Si se debe a información incorrecta proporcionada por el usuario, gestionamos la corrección contigo y la nueva solicitud se cobra según las condiciones vigentes; te informamos el valor antes de cualquier cobro. Si pediste el certificado con la cotización del concesionario y la UPME niega la solicitud, lo resolvemos contigo y la radicamos de nuevo sin cobrarte nada más." },
    { q: "¿Funciona para empresas e independientes?", a: "Sí. El servicio está disponible para personas naturales, independientes y empresas. Además, las empresas e independientes tienen un beneficio adicional: depreciación acelerada del vehículo a 3 años, lo que reduce la base gravable más rápido." },
    // ⚠️ La DIAN NEGÓ este beneficio a las personas naturales en el Concepto 012101 del 5-ago-2025
    // y se retractó un mes después en el 013853 del 5-sep-2025. Quien llega diciendo «esto es solo
    // para empresas» casi siempre viene citando el concepto derogado, así que la respuesta nombra
    // los dos: sin la fecha de la reconsideración, el cliente cree que le estamos discutiendo su
    // fuente. Ratificado después en los conceptos 14611/2025, 146/2026, 673/2026 y 3086/2026.
    { q: "¿La devolución del IVA solo aplica a empresas?", a: "No. También aplica a personas naturales que compran para uso personal. La DIAN lo había negado en el Concepto 012101 de agosto de 2025, pero reconsideró esa posición un mes después en el Concepto 013853 del 5 de septiembre de 2025, que es el que está vigente. El Concepto 673 de 2026 incluso previó el caso de quien no lleva contabilidad: puede reemplazar las certificaciones de contador por una declaración juramentada." },
    { q: "¿Cuánto tiempo tengo para reclamar mis beneficios?", a: "Para la devolución de IVA, tienes hasta 5 años desde la fecha de la factura de compra (artículo 2536 del Código Civil, Concepto DIAN 673 de 2026). Para la deducción en renta, tienes un periodo máximo de 15 años contados a partir del año gravable siguiente a la entrada en operación del vehículo (artículo 11, Ley 1715 de 2014). El certificado UPME puede obtenerse antes o después de la compra." },
    // ⚠️ Esta respuesta medía 780 caracteres, el triple que cualquier otra de la lista, y la
    // enumeración de las cinco seccionales se llevaba una línea entera para un dato que el cliente
    // no puede usar todavía (su vía se la decimos nosotros al leer su RUT). Acortada el
    // 9-sep-2026. Los cuatro hechos que NO se pueden perder al recortarla, y siguen todos:
    // la cita la pedimos NOSOTROS y va condicionada a la seccional · la juramentada y el
    // Formulario 010 los firma siempre el cliente, en línea · el reenvío desde el correo del RUT
    // es suyo, en todas las seccionales · la cita no es presencial: se atiende enviando ese
    // correo el día de la cita, a la hora exacta o dentro de los 30 minutos siguientes, mejor en los primeros 10 (la DIAN,
    // 29-oct-2026, y su Abecé: «no antes y tampoco después»; antes decía «antes de la hora»).
    // «Una cita por contribuyente» se retiró el 16-sep: no tiene fuente oficial.
    //
    // ⚠️ Del 29-sep al 6-oct-2026 esta respuesta contaba que en Bogotá se radicaba en una
    // videollamada y que allí existía un poder. Las dos cosas dejaron de ser verdad (decisiones
    // 110, 111 y 146 de Julian) y NO vuelven: Bogotá radica igual que las demás seccionales con
    // cita. Y esta respuesta está duplicada, letra por letra, en el JSON-LD `FAQPage` de
    // `src/pages/index.astro` y `src/pages/exotics.astro`: se cambian las tres a la vez.
    { q: "¿CertiVeh gestiona la devolución del IVA?", a: "Sí, de punta a punta. Preparamos tus documentos, generamos tu expediente y, si tu seccional exige cita, la pedimos nosotros a tu nombre. Tú firmas en línea la declaración juramentada y el Formulario 010, y reenvías el correo que te preparamos desde el correo de tu RUT: la DIAN exige que salga del contribuyente. Si hay cita, no es presencial: envías ese correo el día de tu cita, a la hora exacta o dentro de los 30 minutos siguientes (mejor en los primeros 10), ni antes ni después. Y seguimos tu trámite hasta que la DIAN consigna." },
    // ⚠️ «No es una auditoría» es cierto; «no proceden auditorías» NO lo es y no se puede publicar.
    // El procedimiento DIAN PR-COT-0128 contempla que una solicitud se seleccione para los programas
    // de fiscalización AD, DI o PD, el art. 857-1 del ET permite suspender el término hasta 90 días
    // ante indicios, y el 684 conserva las facultades generales. Lo defendible es lo que dice esta
    // respuesta: no se abre revisión de la declaración de renta ni del historial del contribuyente.
    { q: "¿Pedir la devolución me expone a una auditoría de la DIAN?", a: "No es una auditoría. Es un trámite reglado: la DIAN revisa los documentos de tu propia solicitud y, desde que la radica, tiene hasta 15 días hábiles para pedirte una corrección si falta algo y hasta 50 para devolverte el dinero. No se abre una revisión de tu declaración de renta ni de tu historial tributario. Lo que sí importa es presentarla bien: ese IVA no puede haberse tomado antes como mayor valor del costo, como deducción en renta ni como impuesto descontable." },
    // ⚠️ La regla de restitución del art. 1.2.1.18.76 aplica SOLO a los artículos 11 y 14 de la Ley
    // 1715 (deducción en renta y depreciación acelerada). NO al 12 (IVA) ni al 13 (arancel), y su
    // propio texto lo dice. Confundirlos es el mito que más trámites frena: el cliente cree que
    // vender el carro le obliga a devolver el IVA. Si se recorta esta respuesta, lo que no se puede
    // perder es la separación entre los dos beneficios.
    { q: "¿Tengo que quedarme con el vehículo para conservar mis beneficios?", a: "Para la devolución del IVA, no: ninguna norma la condiciona a que conserves el vehículo. Lo único que debes conservar es el certificado UPME y los soportes, por si la DIAN te los pide. La deducción en renta funciona distinto: si vendes antes de que termine el periodo de depreciación del vehículo, lo que ya dedujiste se reversa como recuperación de deducciones (Decreto 1625 de 2016, artículo 1.2.1.18.76)." },
    { q: "¿Puedo hacer el trámite a nombre de otra persona o empresa?", a: "Sí. Puedes registrar múltiples titulares en tu cuenta, tanto personas naturales como jurídicas. Por ejemplo, tu vehículo personal y el de tu empresa. Cada trámite se asocia a quien compra el vehículo, o al locatario si es con leasing." },
  ];
  return (
    <section id="faq" aria-label="Preguntas frecuentes" className="h-sec h-wrap">
      <div className="faq-grid">
        <h2 className="h-h2 cv-sec-title">Todo lo que necesitas saber</h2>
        <div className="qs">
          {items.map((item, i) => (
            <div key={item.q} className={`faq-item${open === i ? " open" : ""}`}>
              <button className="faq-btn" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-controls={`h-faq-${i}`}>
                <span>{item.q}</span><span className="pm" aria-hidden="true" />

              </button>
              {/* La respuesta está SIEMPRE en el HTML (lectores, buscadores, sin JavaScript); cerrada solo se oculta. */}
              <div className="faq-body" id={`h-faq-${i}`} hidden={open !== i}>
                {item.a}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── CTA FINAL ─────────────────────────────────────────────────────────────────
function CTAFinal() {
  const enPausa = useEnPausa();
  const portalUrl = usePortalUrl();
  return (
    <section id="cta-final" aria-label="Comenzar" className="close h-wrap">
      <div className="h-grid close-grid">
        <h2 className="cv-close-title rv">Tus beneficios tributarios te están esperando.</h2>
        <div className="close-r rv">
          <p className="cv-sec-intro">{enPausa === false ? "Certificado UPME y devolución de IVA." : "Devolución de IVA (5% del valor del vehículo) si ya tienes tu certificado UPME."} Miles de propietarios de vehículos eléctricos e híbridos en Colombia no han reclamado lo que les corresponde.</p>
          <a className="cv-btn cv-btn-a" href={portalUrl} target="_blank" rel="noopener noreferrer">{textoAlPortal(enPausa)} <Arr /></a>
          <ul>{["Solo pagas una vez · Sin suscripciones","100% en línea","Notificaciones por WhatsApp"].map(t => <li key={t} className="cv-sq">{t}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}

// ── URGENCY MODAL ─────────────────────────────────────────────────────────────
function UrgencyModal({ onClose }: { onClose: () => void }) {
  const enPausa = useEnPausa();
  const portalUrl = usePortalUrl();
  const corte = corteDeCaducidadIva();
  useEffect(() => {
    const alTeclear = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", alTeclear);
    return () => document.removeEventListener("keydown", alTeclear);
  }, [onClose]);
  return (
    <AnimatePresence>
      <motion.div className="urgency-modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        <motion.div className="urgency-modal" role="dialog" aria-modal="true" aria-labelledby="urgencia-titulo"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }} onClick={e => e.stopPropagation()}>
          <button className="urgency-modal-close" onClick={onClose} aria-label="Cerrar modal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
          <p className="urgency-k">Advertencia de plazo</p>
          <h2 id="urgencia-titulo">Antes de irte:</h2>
          <h3>Tu IVA puede prescribir.</h3>
          <p>El plazo para reclamar la devolución del IVA ante la DIAN caduca <strong>5 años después de la factura de tu vehículo</strong>. Si la tuya es anterior al {corte.dia} de {corte.mes} de {corte.anio}, es muy probable que el plazo ya se te haya vencido; y si es del resto de {corte.anio}, se te vence este año. Escríbenos con la fecha de tu factura y te decimos cuánto te queda.</p>
          <p className="fine">Además, la normativa tributaria puede cambiar. Empezar hoy te deja el trámite andando bajo las reglas vigentes.</p>
          <a className="cv-btn cv-btn-a" href={portalUrl} target="_blank" rel="noopener noreferrer">{textoAlPortal(enPausa)} <Arr /></a>
          <p className="fine" style={{ marginTop: 16, textAlign: "center" }}>Plazo legal: 5 años desde la factura · Art. 2536 Código Civil · Concepto DIAN 673/2026.</p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function CertiVehLandingComplete({ portalUrl = "https://portal.certiveh.co", tarifaDelBuild, instanteDelBuild }: { portalUrl?: string; tarifaDelBuild?: string; instanteDelBuild?: number } = {}) {
  // La tarifa del build al pintar y, tras hidratar, la vigente con el reloj del cliente (lote 4).
  const tarifa = useTarifaDeLaIsla(tarifaDelBuild);
  // La tasa UPME, igual: el instante del build al pintar y el reloj del cliente después; cambia sola en cada cambio de la tasa (el 1-ene-2027).
  const instanteDeLaTasa = useInstanteDeLaTasaDeLaIsla(instanteDelBuild);
  const [showUrgencyModal, setShowUrgencyModal] = useState(false);
  useEntradas();

  // Urgency modal logic - shows after 45 seconds, once per session
  useEffect(() => {
    const hasSeenModal = sessionStorage.getItem('urgencyModalSeen');
    if (hasSeenModal) return;

    const timer = setTimeout(() => {
      setShowUrgencyModal(true);
      document.body.style.overflow = 'hidden';
      sessionStorage.setItem('urgencyModalSeen', 'true');
    }, 45000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <PortalUrlContext.Provider value={portalUrl}>
    <TarifaDeLaIsla.Provider value={tarifa}>
    <InstanteDeLaTasaDeLaIsla.Provider value={instanteDeLaTasa}>
      {/* ⚠️ **Como HTML crudo, no como hijo de texto.** Con `<style>{CSS}</style>` React escapa el // taste-skill-ignore: signo de aviso dentro de un comentario
          texto en el HTML prerenderizado (`>` sale como `&gt;`, las comillas como `&#x27;`): los
          selectores con `>` y la fuente no valían hasta hidratar, y al hidratar el texto no
          coincidía (errores #425 y #423), así que React tiraba el HTML del servidor y repintaba la
          landing entera. */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Navbar />
      <main id="main-content">
        <Hero/>
        <Ticker/>
        <Aliados/>
        <VentanaUPME/>
        <Beneficios/>
        <Servicios/>
        <ComoFunciona/>
        <Confianza/>
        <PorQueNoSolo/>
        <Testimonios/>
        <Prensa/>
        <WinWin/>
        <FAQ/>
        <CTAFinal/>
      </main>
      <SiteFooter isHome />

      {/* WhatsApp floating button */}
      <a
        href="https://wa.me/573132689212?text=Hola%20quiero%20información%20sobre%20los%20beneficios%20tributarios%20para%20vehículos%20eléctricos"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
        className="whatsapp-fab"
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="white" aria-hidden="true">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>

      {/* Urgency Modal */}
      {showUrgencyModal && <UrgencyModal onClose={() => { setShowUrgencyModal(false); document.body.style.overflow = ''; }} />}

      {/* Structured Data moved to index.astro for SSR */}
    </InstanteDeLaTasaDeLaIsla.Provider>
    </TarifaDeLaIsla.Provider>
    </PortalUrlContext.Provider>
  );
}
