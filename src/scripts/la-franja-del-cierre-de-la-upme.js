/*
 * La franja del cierre de la UPME: la enciende y la apaga el reloj del navegador (no el del build).
 *
 * NO es un módulo: FranjaDelCierreDeLaUpme.astro lo incrusta tal cual (`?raw`) en un <script is:inline> justo detrás de
 * la franja, para que decida antes de pintar la primera vez (sin parpadeo ni salto). El test lo evalúa con los mismos bytes.
 * Es el mecanismo de la franja de la Black Week (25 al 30-nov-2026), con otro id, otro texto y otra cuenta.
 *
 *   laFranjaDelCierreDeLaUpme(window, desdeMs, hastaMs, apartadaDesdeMs, apartadaHastaMs)
 *
 * - Se ve si desde <= ahora < hasta. Fuera, `hidden` (como viene en el HTML). `hasta` es el corte que se
 *   le pide al cliente (el corte: el 15-dic a las 00:00 de Colombia, el lunes 14 a las 11:59 p. m.): ese instante se apaga sola.
 * - Se APARTA (oculta) si apartadaDesde <= ahora < apartadaHasta: la ventana del código CIERRE20 (11-dic 11:30 a. m. al
 *   14-dic 11:59:59 p. m. de Colombia), en la que se ve la franja de CIERRE20 en su sitio. Las dos nunca se ven a la vez,
 *   y en las fronteras no queda un instante sin ninguna. Sin los dos últimos argumentos (o sin la franja de CIERRE20 en
 *   la página, como en /exotics) no se aparta.
 * - Si la página sigue abierta, se enciende a la hora de empezar y se apaga sola a la de terminar (temporizador, y se
 *   vuelve a mirar al volver a la pestaña o al salir de la caché de atrás y adelante, que congelan los temporizadores).
 * - Mientras se ve, publica en <html> `--cv-aviso-y`: lo que asoma de la franja por arriba (su alto menos lo bajado,
 *   nunca menos de 0). La barra fija (`Navbar`) se pone ahí debajo, y al bajar sube con la franja hasta el borde.
 * - En el anfitrión de un aliado (exotics.*) y en la documentación de la API (/api-docs) no se enciende.
 * - Como los demás botones al portal, conserva las UTM con que llegó la visita; si no trae, lleva las suyas.
 * - La cuenta (el <span> visible dentro del <time>, vacío en el HTML) la escribe `cuentaDelCierre`, por la FECHA de
 *   Colombia (UTC-5 fijo, sin horario de verano):
 *     · hasta el antepenúltimo día: «Quedan N días» (los días de Colombia que faltan hasta el último, el lunes 14; cuadra con
 *       los días del reloj de la ventana, que cuenta hasta las 00:00 del 15);
 *     · el penúltimo: «Mañana es el último día»;
 *     · el último (el lunes 14, hasta las 11:59 p. m.): «Hoy es el último día».
 *   Se vuelve a mirar al cambiar el día en Colombia (temporizador al siguiente medianoche, 1 ms después). Sin aria-live:
 *   el lector de pantalla lee el texto fijo del <time>.
 */
var DIA_MS = 86400000;
var COLOMBIA_MS = 5 * 3600000;

/** El día (número de días desde 1970) que es en Colombia en el instante `t`. */
function diaDeColombia(t) {
  return Math.floor((t - COLOMBIA_MS) / DIA_MS);
}

function cuentaDelCierre(ahora, hasta) {
  var antes = diaDeColombia(hasta - 1) - diaDeColombia(ahora);
  if (antes >= 2) return 'Quedan ' + antes + ' días';
  if (antes === 1) return 'Mañana es el último día';
  return 'Hoy es el último día';
}

function laFranjaDelCierreDeLaUpme(w, desde, hasta, apartadaDesde, apartadaHasta) {
  apartadaDesde = apartadaDesde || 0;
  apartadaHasta = apartadaHasta || 0;
  var d = w.document;
  var el = d.getElementById('cv-cu');
  if (!el) return;
  if (/^exotics\./.test(w.location.hostname || '')) return;
  if (/^\/api-docs(\/|$)/.test(w.location.pathname || '')) return;
  var raiz = d.documentElement;

  var enlace = el.querySelector('a[href]');
  var cuenta = el.querySelector('.cv-cu-cuenta');
  try {
    var q = new w.URLSearchParams(w.location.search || '');
    var traidas = new w.URLSearchParams();
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
      var v = q.get(k);
      if (v) traidas.set(k, v);
    });
    if (enlace && traidas.toString()) enlace.href = enlace.href.split('?')[0] + '?' + traidas.toString();
  } catch (e) { /* sin URLSearchParams queda el enlace del HTML */ }

  var alto = 0;
  var puesto = null;
  var temporizador = 0;
  var pendiente = false;
  var tic = 0;

  function publicar() {
    pendiente = false;
    var y = el.hidden ? 0 : Math.max(0, alto - (w.scrollY || w.pageYOffset || 0));
    // Dos franjas (la del cierre de la UPME y la de CIERRE20) comparten --cv-aviso-y y nunca se ven a la vez: la que se
    // ve se queda con la variable (y la reescribe al tomarla) y la oculta no la pisa con su 0 si es de la otra, sea cual
    // sea el orden en que disparen sus temporizadores en el mismo instante.
    if (!el.hidden && w.cvAvisoDe !== el.id) { w.cvAvisoDe = el.id; puesto = null; }
    if (el.hidden && w.cvAvisoDe && w.cvAvisoDe !== el.id) return;
    if (y === puesto) return;
    puesto = y;
    raiz.style.setProperty('--cv-aviso-y', y + 'px');
  }
  function medir() {
    alto = el.hidden ? 0 : el.offsetHeight;
    publicar();
  }
  function alBajar() {
    if (pendiente) return;
    pendiente = true;
    (w.requestAnimationFrame || function (f) { return w.setTimeout(f, 16); })(publicar);
  }

  function contar() {
    w.clearTimeout(tic);
    if (!cuenta) return;
    if (el.hidden) {
      if (cuenta.textContent) cuenta.textContent = '';
      return;
    }
    var ahora = w.Date.now();
    if (hasta - ahora <= 0) { aplicar(); return; }
    var texto = cuentaDelCierre(ahora, hasta);
    if (cuenta.textContent !== texto) cuenta.textContent = texto;
    // El texto cambia con el día de Colombia: se vuelve a mirar 1 ms después de la próxima medianoche de allí.
    var manana = (diaDeColombia(ahora) + 1) * DIA_MS + COLOMBIA_MS;
    tic = w.setTimeout(contar, manana - ahora + 1);
  }

  function aplicar() {
    var ahora = w.Date.now();
    var apartada = ahora >= apartadaDesde && ahora < apartadaHasta;
    var ve = ahora >= desde && ahora < hasta && !apartada;
    if (el.hidden === ve) el.hidden = !ve;
    contar();
    medir();
    w.clearTimeout(temporizador);
    // La próxima frontera que viene (empezar, apartarse, volver o terminar).
    var falta = 0;
    [desde, apartadaDesde, apartadaHasta, hasta].forEach(function (t) {
      if (t > ahora && (falta === 0 || t - ahora < falta)) falta = t - ahora;
    });
    if (ahora >= hasta) falta = 0;
    // Un temporizador de más de ~24,8 días desborda y dispara al instante: como mucho, se vuelve a mirar cada hora.
    if (falta > 0) temporizador = w.setTimeout(aplicar, Math.min(falta, 3600000));
  }

  aplicar();
  w.addEventListener('scroll', alBajar, { passive: true });
  w.addEventListener('resize', medir);
  w.addEventListener('pageshow', aplicar);
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible') aplicar(); });
  // El alto cambia al llegar Albert Sans o al girar el celular.
  if (w.ResizeObserver) new w.ResizeObserver(medir).observe(el);
}
