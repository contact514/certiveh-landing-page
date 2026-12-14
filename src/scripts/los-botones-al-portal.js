/*
 * Los botones al portal de las páginas estáticas (directorio de vehículos, ficha de cada vehículo, nosotros), con los tres
 * estados de la pausa del certificado UPME (14-dic-2026), como `textoAlPortal` de la home:
 *   · en el HTML (y sin JavaScript): «Ir al portal», verdadero siempre;
 *   · antes del corte: el texto de `data-abierta`;
 *   · desde el corte (`desde`) y hasta la reapertura (`hasta`, Infinity = hasta nuevo aviso): el de `data-en-pausa`.
 * Lo incrusta BaseLayout (`?raw`) al final del <body>. Se vuelve a mirar en la frontera, como mucho cada hora, y al volver a la pestaña.
 *
 *   losBotonesAlPortal(window, desdeMs, hastaMs)
 */
function losBotonesAlPortal(w, desde, hasta) {
  var d = w.document;
  var t = 0;
  function aplicar() {
    var ahora = w.Date.now();
    var enPausa = ahora >= desde && ahora < hasta;
    var botones = d.querySelectorAll('[data-al-portal]');
    for (var i = 0; i < botones.length; i++) {
      var texto = botones[i].querySelector('[data-al-portal-texto]');
      if (!texto) continue;
      var nuevo = enPausa ? botones[i].getAttribute('data-en-pausa') : botones[i].getAttribute('data-abierta');
      if (nuevo && texto.textContent !== nuevo) texto.textContent = nuevo;
    }
    w.clearTimeout(t);
    var falta = ahora < desde ? desde - ahora : (ahora < hasta ? hasta - ahora : 0);
    if (falta > 0) t = w.setTimeout(aplicar, Math.min(falta + 1, 3600000));
  }
  aplicar();
  w.addEventListener('pageshow', aplicar);
  d.addEventListener('visibilitychange', function () { if (d.visibilityState === 'visible') aplicar(); });
}
