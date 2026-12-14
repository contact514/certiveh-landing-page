/*
 * La franja de la pausa de las solicitudes del certificado UPME (desde el 15-dic-2026 a las 00:00 de Colombia, hasta nuevo aviso):
 * la enciende el reloj del navegador (no el del build).
 *
 * NO es un módulo: FranjaDeLaPausaUpme.astro lo incrusta tal cual (`?raw`) en un <script is:inline> justo detrás de la franja,
 * para que decida antes de pintar la primera vez (sin parpadeo ni salto). El test lo evalúa con los mismos bytes. Es el
 * mecanismo de la franja de CIERRE20 (`la-franja-del-codigo-cierre20.js`), con otro id, otro texto y SIN cuenta regresiva.
 *
 *   laFranjaDeLaPausaUpme(window, desdeMs, hastaMs)        // hastaMs = Infinity: hasta nuevo aviso
 *
 * - Se ve si desde <= ahora < hasta. Fuera, `hidden` (como viene en el HTML).
 * - Si la página sigue abierta, se enciende sola a la hora de empezar (temporizador, como mucho cada hora, y se vuelve a
 *   mirar al volver a la pestaña o al salir de la caché de atrás y adelante, que congelan los temporizadores).
 * - Mientras se ve, publica en <html> `--cv-aviso-y` (lo que asoma de la franja por arriba); con las otras dos franjas, la que
 *   se ve manda y la oculta no la pisa. Las tres nunca se ven a la vez: las otras dos terminan en el instante en que esta empieza.
 * - En el anfitrión de un aliado (exotics.*) y en la documentación de la API (/api-docs) no se enciende.
 * - Como los demás botones al portal, conserva las UTM con que llegó la visita; si no trae, lleva las suyas.
 */
function laFranjaDeLaPausaUpme(w, desde, hasta) {
  var d = w.document;
  var el = d.getElementById('cv-pu');
  if (!el) return;
  if (/^exotics\./.test(w.location.hostname || '')) return;
  if (/^\/api-docs(\/|$)/.test(w.location.pathname || '')) return;
  var raiz = d.documentElement;

  var enlace = el.querySelector('a[href]');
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

  function publicar() {
    pendiente = false;
    var y = el.hidden ? 0 : Math.max(0, alto - (w.scrollY || w.pageYOffset || 0));
    // Las franjas (la del cierre de la UPME, la de CIERRE20 y esta) comparten --cv-aviso-y y nunca se ven a la vez: la que se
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

  function aplicar() {
    var ahora = w.Date.now();
    var ve = ahora >= desde && ahora < hasta;
    if (el.hidden === ve) el.hidden = !ve;
    medir();
    w.clearTimeout(temporizador);
    var falta = ahora < desde ? desde - ahora : (ahora < hasta ? hasta - ahora : 0);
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
