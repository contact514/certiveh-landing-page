# CertiVeh - Todos los Copies de la Landing Page
**Versión 1.1 · 8 de septiembre de 2026**

---


> ⚠️ **ESTE DOCUMENTO VA POR DETRÁS DEL CÓDIGO. Coteja CADA bloque con el `dist` antes de copiarlo.**
>
> Auditado el 8-sep-2026: al menos dieciséis bloques describen componentes que ya no se sirven así
> —el menú, el headline, el CTA del hero, las FlipWords, las Stat Pills, el Ticker, las Cards 1, 2,
> 4 y 6, el callout de ventanas, el subtítulo de Cómo Funciona, el paso 01, las barras del
> desglose, la FAQ entera, el CTA final y el footer—. **No es una lista cerrada**: la versión
> anterior de este aviso nombraba seis y por omisión daba por vigente todo lo demás, incluida una
> FAQ que prometía algo que los T&C contradicen.

## 📋 NAVEGACIÓN

### Menú Principal
- Beneficios
- Cómo funciona
- Calculadora
- **CTA:** Empezar ahora

---

## 🎯 HERO SECTION

### Headline Principal
**Tu vehículo eléctrico**  
**tiene derecho a** [texto rotativo]

### Textos Rotativos (FlipWords)
1. devolución de IVA
2. deducción en renta
3. exención de arancel en importación directa
4. un certificado UPME

### Subheadline
Tramitamos tu certificado UPME, el documento que desbloquea tus beneficios tributarios, y gestionamos tu devolución de IVA ante la DIAN. Tú subes tus documentos y nosotros preparamos tu solicitud.

> Puesto al día el 6-oct-2026 con el texto que se sirve. La última frase mide 74 caracteres, los
> mismos que la que sustituye, y el párrafo conserva sus renglones de 360 a 1440 px. Dice
> «firmas» a secas y no «firmas en línea»: con copropietario, el mandato se firma a mano y va a
> notaría.

### CTAs Hero
- **Primario:** Calcular mi beneficio
- **Secundario:** ¿Cómo funciona?

### Trust Strip (4 elementos)
- ✓ Sin cuenta en la UPME
- ✓ Notificaciones WhatsApp
- ✓ Solo pagas una vez
- ✓ 100% en línea

### Stat Pills (3 elementos)
1. **5%** - Devolución de IVA
2. **50%** - Deducción renta
3. **Exención** - Arancel en importación directa

---

## 📣 TICKER (Banda Animada)

### Mensajes Repetitivos
*[Se repiten en loop infinito]*
- Certificado UPME automático
- Sin trámites manuales
- 100% en línea
- Deduce hasta $75M de tu base gravable
- IA extrae tus datos
- Radicación automática ante la UPME
- Notificaciones WhatsApp
- Sin cuenta UPME

---

## 💰 SECCIÓN: BENEFICIOS

### Título
**Tres beneficios tributarios.**  
**Una sola gestión.**

### Subtítulo
El Estado colombiano creó estos incentivos para promover la movilidad eléctrica. La mayoría de propietarios nunca los reclama, por la complejidad del proceso.

### Card 1: Devolución de IVA
- **Tag:** IVA
- **Título:** Devolución de IVA
- **Porcentaje:** 5%
- **Descripción:** Con el certificado UPME puedes solicitar a la DIAN la devolución del 100% del IVA pagado en la compra (5% del valor).
- **Ejemplo:** $150M sin IVA → te devuelven $7.500.000

> ⚠️ Estandarizado a $150M el 9-sep-2026, para que las tarjetas de Beneficios usen el mismo
> vehículo de referencia. **Y «te devuelven» es decisión explícita de Julian**, reafirmada tras
> señalarle que el verbo estaba retirado: la DIAN estudia y decide, y por encima de 1.000 UVT paga
> en TIDIS. Se acepta porque es un chip aritmético, no una promesa de servicio. **No se propaga:**
> en descripciones, FAQ, portal y agentes el verbo sigue siendo «solicitar».

### Card 2: Deducción en Renta
- **Tag:** RENTA
- **Título:** Deducción en renta
- **Porcentaje:** 50%
- **Descripción:** Personas naturales y jurídicas pueden deducir hasta el 50% del valor del vehículo en su declaración de renta del año de la compra.
- **Ejemplo:** $150M → deduces $75.000.000

### Card 3 (histórica): Exención de arancel en importación directa

> ⚠️ **En la home servida el tercer titular es «Depreciación acelerada · 3 años», no el arancel.**
> Auditado el 8-sep-2026: la palabra «arancel» aparece **una sola vez** en toda la home, y está en
> el JSON-LD de `Organization`, no en la página visible. El arancel sigue siendo un beneficio real
> y se nombra con esta formulación exacta —«Exención de arancel en importación directa»—, pero **no
> es una de las tres tarjetas visibles**: el `<h2>` dice «Tres beneficios tributarios» y no hay una
> cuarta. Su única aparición es el JSON-LD de `Organization`, donde va tercero de tres. Quien copie
> de aquí sin mirar reintroduce el arancel como tarjeta y se deja fuera la depreciación.
- **Tag:** ARANCEL
- **Título:** Exención de arancel en importación directa
- **Porcentaje:** Exención
- **Descripción:** Exención de arancel en importación directa para vehículos eléctricos e híbridos bajo la Ley 1964. Aplica al momento de la importación.
- **Ejemplo:** Varía según modelo y origen

### Callout Informativo (Ventanas UPME)
**La ventana de radicación de la UPME va del 1 de febrero al 15 de diciembre.** Si no radicas antes del 15 de diciembre, la siguiente abre el 1 de febrero. (Resolución UPME 400 de 2026: se acabaron los dos ciclos cerrados.)

---


> ⚠️ **LO QUE ESTE DOCUMENTO NO DECÍA, Y HAY QUE DECIR EN CUALQUIER COPY NUEVO DE IVA.**
>
> Auditado el 8-sep-2026: `cita`, `poder`, `notaría` y `seccional` salían **cero veces** en todo el
> fichero. Quien escriba copy nuevo partiendo de aquí reproduce la asimetría que costó tres rondas
> cerrar en la web. Los cuatro hechos, tal cual hay que contarlos (puestos al día el 6-oct-2026;
> las seccionales con cita, el 20-nov-2026):
>
> · **La cita ante la DIAN la pedimos nosotros**, pero solo la exigen seis seccionales (Bogotá,
>   Medellín, Cali, Bucaramanga, Manizales y Grandes Contribuyentes; Manizales según el Abecé de la DIAN
>   modificado el 9-nov-2026, confirmado por el contador; en nuestro sistema, desde el 18-nov-2026),
>   así que va SIEMPRE condicionada: «si tu seccional la exige». Sin condicionar es falso para la mayoría.
>   *(«Una sola cita por contribuyente» se retiró el 16-sep-2026: no tiene fuente oficial.)*
> · **La cita NO es presencial ni es una videollamada.** Nadie va a ninguna oficina ni se conecta
>   a nada: se atiende mandando el correo ese día, a la hora exacta de la cita o dentro de los
>   30 minutos siguientes (recomendamos los primeros 10), ni antes ni después (la DIAN, 29-oct-2026). **Bogotá incluida**:
>   desde el 6-oct-2026 radica igual que las demás seccionales con cita.
> · **El correo de radicación lo reenvía SIEMPRE el cliente**, desde la dirección inscrita en su
>   RUT, porque la DIAN exige que la solicitud salga del contribuyente. En todas las seccionales.
>   Nunca escribir que radicamos nosotros ante la DIAN. *(Ante la UPME sí radicamos: eso es otra
>   cosa y sí se puede decir.)*
> · **El Formulario 010 y la declaración juramentada los firma SIEMPRE el cliente, en línea.** El
>   poder a CertiVeh («firmas tú o nos das un poder») **dejó de ofrecerse el 6-oct-2026** y no se
>   nombra en ningún copy. El único poder que se sigue pidiendo es el del **copropietario**,
>   cuando la factura tiene varios compradores, y ese sí se autentica en **notaría**: por eso
>   ningún copy puede decir «sin notaría».
>
> ⚠️ **Y EL COSTO DE ESA NOTARÍA NO SE ENUNCIA EN COPY** (Julian, 9-sep-2026). Lo paga él, es
> verdad, y por eso sigue escrito en `llms.txt` y en el conocimiento de Camila y del agente de
> WhatsApp: **es una respuesta, no un argumento**. Se dice cuando el cliente pregunta por costos o
> por la notaría, no de oficio en una viñeta de venta. La distinción es entre el PASO —que sí se
> nombra siempre, porque es una obligación suya y callarla sería la asimetría de siempre— y quién
> lo PAGA, que solo se cuenta a quien lo pregunta.
>
> ⚠️ **Nota del 6-oct-2026, PENDIENTE DE JULIAN.** Esa regla se escribió para el poder a CertiVeh,
> que ya no se ofrece. El paso de notaría sigue existiendo para el poder del copropietario, y hoy
> ningún copy de la home lo nombra (sí lo nombran `llms.txt` y el artículo paso a paso del blog).
> Si la regla «el PASO se nombra siempre» sigue viva para ese poder es una pregunta abierta para
> Julian: no está decidida, y no se añadió copy a la home por ello.


## ⚙️ SECCIÓN: CÓMO FUNCIONA

### Título
**Así de simple**  
**es el trámite.**

### Subtítulo
Del certificado UPME a tu devolución de IVA: desde tu teléfono y sin portales gubernamentales.

> ⚠️ Este subtítulo solo puede prometer **hasta donde lleguen los pasos**. Nombra la devolución de
> IVA porque existe el paso 06; si algún día se quita, vuelve a hablar solo del certificado. Y por
> lo mismo el paso 04 dejó de decir «Nosotros hacemos todo / Tú no haces nada más»: con el 06 en
> la lista las dos son falsas, así que se acotaron **las dos** al certificado. Y su subtítulo no
> puede ser «Sin portales gubernamentales», que es palabra por palabra lo que ya dice su `Detail`.

### Paso 01: Sube tus documentos
- **Subtitle:** Menos de 3 minutos
- **Descripción:** Tu cédula y la factura: con ella buscamos la placa en el RUNT. Si aún no te facturan, la cotización del concesionario. El RUT puedes subirlo después de pagar.
- **Detail:** Sin formularios manuales. Sin errores de digitación.

### Paso 02: Revisa y confirma
- **Subtitle:** 30 segundos
- **Descripción:** Verificas que los datos extraídos sean correctos. Puedes editar cualquier campo antes de continuar. Una vez confirmas, nos pones a trabajar.
- **Detail:** La IA extrae +90% de los datos correctamente en el primer intento.

### Paso 03: Solo pagas una vez
- **Subtitle:** Sin suscripciones
- **Descripción:** Pagas nuestra tarifa de servicio una sola vez. Sin suscripciones. Aparte va el costo del trámite ante la UPME. El pago confirma tu caso y activa el proceso.
- **Detail:** Procesado con Wompi · Tarjeta, PSE o Nequi.

### Paso 04: Hacemos el trámite por ti
- **Subtitle:** Tú no entras a la UPME

> ⚠️ **El título NO puede terminar en «el trámite».** Estuvo en «Nosotros hacemos el trámite» y el
> build inyectaba un **byte NUL dentro de la palabra** (`Nosotros hacemos el tr\0ámite`), que se
> sirvió así en producción. Colisiona con el `es el trámite.` del titular de esta misma sección:
> con las dos apariciones juntas aparece el NUL, y quitando cualquiera de las dos desaparece.
> Antes de tocar este título, construir y contar NULs con Node — `grep` no los ve.
- **Descripción:** Nuestro agente automatizado crea tu cuenta en la UPME, llena todos los formularios con tus datos y radica la solicitud de inmediato.
- **Detail:** Sin que tengas que tocar ningún portal gubernamental.

### Paso 05: Recibe tu certificado
- **Subtitle:** Lo descargas desde tu panel
- **Descripción:** Te notificamos por WhatsApp y email en cada etapa del proceso. Cuando el certificado está listo, lo descargas directamente desde tu panel.
- **Detail:** Seguimiento en tiempo real. Nunca te dejamos sin información.

### Paso 06: Gestionamos tu devolución de IVA
- **Subtitle:** Servicio aparte, ante la DIAN
- **Descripción:** Si contratas la devolución, generamos y revisamos tu expediente completo, definimos tu vía de radicación y pedimos tu cita si tu seccional la exige. Tú firmas tus documentos y reenvías el mensaje que te preparamos, desde el correo de tu RUT.
- **Detail:** Seguimos tu trámite hasta que la DIAN consigna.

> ⚠️ **«Gestionamos», nunca «radicamos».** Ante la DIAN no radicamos: el correo lo reenvía siempre
> el cliente desde la dirección de su RUT, en todas las seccionales. Ante la UPME sí radicamos, y por eso
> el paso 04 sí puede decirlo. La cita va **condicionada** («si tu seccional la exige»), y el paso
> dice que es un servicio **aparte**: sin eso, la lista se lee como que el certificado lo incluye.

---

## 🧮 SECCIÓN: CALCULADORA

### Título
**¿Cuánto vale tu beneficio?**

### Subtítulo
Mueve el slider y ve el desglose en tiempo real, con el costo del trámite incluido.

### Controles

#### Tipo de vehículo
- Eléctrico puro
- Híbrido

#### Valor del vehículo
- Rango: $40M - $600M
- Labels: "Valor del vehículo (sin IVA)"


#### Barras de Desglose
- Devolución IVA
- Deducción renta
- Exención de arancel en importación directa

#### Honorarios
**Honorarios CertiVeh (tarifa fija)**  
*Estimación referencial. Valor real depende del régimen tributario.

### Panel de Resultados

#### Label Principal
**BENEFICIO TOTAL ESTIMADO**

#### Label Secundario
en incentivos tributarios (incluye base gravable en renta)

#### Beneficio Neto
**BENEFICIO ESTIMADO MENOS EL COSTO TOTAL**

#### ROI Copy
Por cada **$1** de costo total, un beneficio estimado de **$[X]**.

#### CTA
**Empezar ahora**

#### Microcopy
Si la UPME rechaza, revisamos tu caso · Si el error es nuestro, corregimos sin costo

---

## 🛡️ SECCIÓN: CONFIANZA

### Título
**Hecho para que no**  
**tengas que preocuparte.**

### Card 1: Agente automatizado
Nuestra tecnología navega el portal UPME por ti, llena todos los formularios y radica la solicitud sin que tengas que hacer nada.

### Card 2: Actualización en tiempo real
Seguimiento completo por WhatsApp y email. Sabes exactamente en qué etapa está tu trámite, en todo momento.

### Card 3: Tus datos, protegidos
Cifrados en tránsito y en reposo. Cumplimos la Ley 1581 de Habeas Data.

### Card 4: Radicación inmediata
La ventana de la UPME es continua, del 1 de febrero al 15 de diciembre: tu solicitud se radica de inmediato. Si te registras con la ventana cerrada, entra en cuanto reabra y te avisamos.

### Card 5: Sin portal gubernamental
Tú nunca tienes que entrar a la UPME. Nosotros creamos la cuenta, gestionamos el proceso y resolvemos cualquier imprevisto.

### Card 6: Solo pagas una vez
Certificado UPME {tramitación de la tarifa vigente} + IVA. Devolución de IVA desde {IVA en paquete de la tarifa vigente} + IVA. Sin suscripciones.

*(Las cifras salen de la tarifa vigente, `src/lib/tipos-de-activo.ts`; no se escriben. Con la de agosto de 2026: $599.990 y $499.990. Desde el ajuste de octubre: $494.000 y $606.000.)*

> El desglose de costos ajenos (el trámite ante la UPME y, con poder, la notaría) se retiró de esta
> tarjeta el 9-sep-2026. **No desapareció del producto:** el del trámite UPME sigue en el paso 03 y
> en el precio de la tarjeta de Servicio 1, y el de la notaría se contesta cuando el cliente
> pregunta (`llms.txt`, conocimiento de Camila y del agente de WhatsApp). Antes de quitarlo de esos
> sitios, comprobar que queda en pie al menos uno.

---

## ❓ SECCIÓN: FAQ

### Título
**Todo lo que necesitas saber**

### Pregunta 1
**¿Qué vehículos califican?**  
Vehículos eléctricos e híbridos NUEVOS. **No aplica a híbridos ligeros.** El certificado va a nombre de quien compra el vehículo (con leasing, del locatario).

### Pregunta 2
**¿Cuándo puedo radicar mi solicitud?**  
La UPME recibe solicitudes en ventana continua, del 1 de febrero al 15 de diciembre. Tu solicitud se radica de inmediato; si te registras con la ventana cerrada, entra en cuanto reabra el 1 de febrero y te avisamos.

### Pregunta 3
**¿Qué documentos necesito?**  
Para el certificado UPME, si eres persona natural: tu cédula de ciudadanía o de extranjería, tu RUT y la factura de compra. El RUT puedes subirlo después de pagar, pero sin él no radicamos. Si eres persona jurídica: el documento del representante legal, el certificado de cámara de comercio (de máximo 30 días) y la factura de compra; el RUT de la empresa no se pide para el certificado. La placa la buscamos en el RUNT con tu factura: la tarjeta de propiedad no hace falta, y puedes subirla si no logramos comprobar tu vehículo. Si aún no te facturan el carro, la cotización del concesionario reemplaza la factura (con leasing, la cotización a nombre del banco y el contrato de leasing firmado). Para la devolución de IVA se suman tu RUT, si todavía no lo has subido, y el certificado bancario de la cuenta a tu nombre donde quieres recibir el dinero; si eres empresa, también el certificado de cámara de comercio del mismo mes en que se radica. Todo se sube en PDF, JPG o PNG desde tu teléfono.

### Pregunta 3b (lote 7 sin facturar, al encender a todos)
**¿Aún no te facturan el carro, o todavía no tienes placa?**  
Pide tu certificado igual: con la cotización del concesionario o con la factura. Si aún no te facturan, entrégale el certificado al concesionario antes de que emita la factura y pide que salga sin IVA (Concepto DIAN 2242 de 2026); si lo hace, no necesitas la Devolución de IVA (5% del valor del vehículo). El certificado vale para ese carro, ese año y ese concesionario, y te recomendamos que la factura salga por el mismo valor: puede ser menor, nunca mayor. Si ya te facturaron y no tienes placa, sigue con la factura: la placa te la pedimos después, solo si contratas la Devolución de IVA.

### Pregunta 4
**¿Cuánto toma el proceso completo?**  
Desde que subes tus documentos hasta la radicación: menos de 10 minutos de tu parte. Desde la radicación hasta el certificado UPME: la UPME tiene hasta 30 días hábiles para resolver de fondo (Resolución 563 de 2026, numeral 6.3.1). Si hace un requerimiento, ese plazo se suspende hasta que se responde.

### Pregunta 5
**¿Qué pasa si la UPME rechaza mi solicitud?**  
Si el rechazo se debe a un error de nuestra parte, gestionamos la corrección y volvemos a radicar sin costo adicional. Si se debe a información incorrecta proporcionada por el usuario, gestionamos la corrección contigo y la nueva solicitud se cobra según las condiciones vigentes; te informamos el valor antes de cualquier cobro. Si pediste el certificado con la cotización del concesionario y la UPME niega la solicitud, lo resolvemos contigo y la radicamos de nuevo sin cobrarte nada más. 

### Pregunta 6
**¿Funciona para personas jurídicas?**  
Sí. El servicio está disponible para personas naturales, independientes y empresas. Además, las empresas e independientes tienen un beneficio adicional: depreciación acelerada del vehículo a 3 años, lo que reduce la base gravable más rápido.

---

## 🚀 SECCIÓN: CTA FINAL

### Título
**Tu certificado UPME**  
**te está esperando.**

### Descripción
Miles de propietarios de vehículos eléctricos en Colombia no han reclamado sus beneficios. La ventana UPME cierra el 15 de diciembre.

### CTA Principal
**Empezar ahora**

### Trust Elements (3 items)
- ✓ Solo pagas una vez · Sin suscripciones
- ✓ 100% en línea
- ✓ Notificaciones por WhatsApp

---

## 📄 FOOTER

### Descripción de la empresa
Automatización del trámite UPME para certificados de beneficio tributario en Colombia.

### Columna: Plataforma
- Beneficios
- Cómo funciona
- Calculadora

### Columna: Legal
- Términos
- Privacidad
- Ley 1964

### Copyright
© 2026 CertiVeh · Certificados de Beneficio Tributario · Colombia

### Contacto
contacto@certiveh.co

---

## 📱 MENÚ MÓVIL (RESPONSIVE)

### Items del menú
- Beneficios
- Cómo funciona
- Calculadora
- **Botón CTA:** Empezar ahora

---

## 🔗 URLs Y ENLACES

### Link Principal (Portal)
https://portal.certiveh.co

### Anchors Internos
- #beneficios
- #como-funciona
- #calculadora

---

## 📊 DATOS Y NÚMEROS CLAVE

### Porcentajes de Beneficios
- **IVA:** 5%
- **Renta:** 50%
- **Arancel:** exención en importación directa

### Ejemplos de Cálculo
- Vehículo $120M → Devolución de IVA a solicitar: $6.000.000
- Vehículo $150M → Deducción renta: $75.000.000

### Honorarios CertiVeh
- Los precios salen de la tarifa vigente (`src/lib/tipos-de-activo.ts`), con la frase de cada regla de `textoDeLaRegla`. No se escriben a mano en ningún texto.
- Desde el ajuste de octubre de 2026: certificado UPME $494.000 + IVA (tarifa fija). Gestión del IVA: $606.000 contratada junto al certificado y $796.000 por separado, + IVA, para vehículos de hasta $200M (valor sin IVA); por encima, la regla por tramos de la tarifa. En gas natural, $880.000 + IVA hasta $150M y por tramos encima.
- Hasta el ajuste (tarifa de agosto de 2026): $599.990, $499.990 y $599.990, con el 0,25% y el 0,3% por encima de $200M.

### Tiempos del Proceso
- Subir documentos: Menos de 3 minutos
- Revisar y confirmar: 30 segundos
- Radicación: Menos de 10 minutos de tu parte
- Certificado UPME: hasta 30 días hábiles por ley (Res. 563 de 2026, num. 6.3.1); el término se suspende si la UPME hace un requerimiento

### Precisión de la IA
+90% de los datos extraídos correctamente en el primer intento

### Ventana de radicación UPME
Continua, del 1 de febrero al 15 de diciembre

---

## 🎨 TONO Y VOZ DE MARCA

### Características del Copy
- **Directo y claro:** Sin jerga técnica innecesaria
- **Empático:** Reconoce la fricción burocrática
- **Confiable:** Menciona leyes, cifrado, protección de datos
- **Orientado a beneficios:** Siempre destaca el valor para el usuario
- **Números concretos:** Ejemplos específicos en pesos colombianos
- **Urgencia sutil:** Menciona ventanas limitadas sin ser agresivo
- **Transparente:** Explica honorarios y garantías claramente

### Palabras Clave Recurrentes
- Automático / Automatización
- Sin trámites manuales
- Certificado UPME
- Beneficios tributarios
- 100% en línea
- Pago único
- Pago único
- Ventana de radicación

---

## ✅ MICROCOPY Y DETALLES

### Labels de Formulario
- Tipo de vehículo
- Valor del vehículo (sin IVA)

### Mensajes de Garantía
- Si la UPME rechaza, revisamos tu caso · Si el error es nuestro, corregimos sin costo
- Sin suscripciones
- Aparte va el costo del trámite ante la UPME *(el de la notaría del poder del copropietario no se enuncia en copy: se responde si preguntan)*

### Status y Procesos
- Procesado con Wompi · Tarjeta, PSE o Nequi
- Todo se sube en PDF, JPG o PNG desde tu teléfono
- Seguimiento en tiempo real

### Formatos de Moneda
$[número] COP (formato colombiano con puntos de miles)

---

**Fin del documento de copies**  
*Última actualización: 8 de septiembre de 2026*

---

## 🧾 SERVICIO 2 (tarjeta) — reescrito el 9-sep-2026

**Descripción:** Preparamos tus documentos, pedimos la cita por ti si tu seccional la exige y seguimos tu trámite hasta que la DIAN resuelve tu devolución.

**Las cinco viñetas, en orden de trámite:**
1. Generamos tu expediente completo
2. Pedimos nosotros tu cita, si tu seccional la exige
3. Correo de radicación ya redactado y listo, tú lo reenvías
4. Firmas en línea, sin papeleo
5. Te avisamos si la DIAN pide algo más
6. Seguimos tu trámite hasta que la DIAN consigna

> ⚠️ **Las viñetas 3 y 4 se pusieron al día el 6-oct-2026** (57 y 42 caracteres, frente a 57 y 39 de
> las que sustituyen: parten línea igual de 320 a 1920 px). El poder a CertiVeh ya no se ofrece: el Formulario 010 y la
> declaración juramentada los firma el cliente, en línea. La viñeta 5 y su nota de abajo NO se
> revisaron en esa ronda: la página sirve «Respuesta a requerimientos DIAN».
>
> 🔁 **8-oct-2026 (Julian):** la viñeta 4 pasa a «Firmas en línea, sin papeleo» porque «el 010 y la
> declaración» no se entiende. Qué se firma lo explica la FAQ de la devolución.

> ⚠️ **La quinta NO dice «respondemos a los requerimientos de la DIAN».** Julian la pidió así y la
> forma literal no se puede publicar: **los T&C asignan esa atención al usuario** (punto abierto
> para la abogada, §4 de `decisiones-abiertas-para-julian.md`). Lo que sí hacemos y sí se promete
> es vigilar el trámite y avisarle. En la tarjeta del CERTIFICADO sí ponemos «Respuesta a
> requerimientos UPME», porque ahí sí los atendemos: la asimetría refleja el contrato.

> ⚠️ **Criterio de esta ronda (Julian): menos carga de lectura, foco en la propuesta de valor, y
> que el cliente sienta que lo acompañamos y que lo difícil lo hacemos nosotros** — agendar la
> cita, generar el expediente, redactar el correo.
>
> Tres cosas que NO se pueden aflojar al recortar:
>
> · **«tú lo reenvías» de la viñeta 3.** Antes vivía en la nota «¿Cómo se radica?», que se retiró.
>   Si se cae ese trozo, el reenvío desaparece de la tarjeta y vuelve el fallo del 3-sep: gente que
>   no reenviaba y cuyo expediente no se radicaba sin enterarse.
> · **La cita va CONDICIONADA** («si tu seccional la exige»): solo la exigen 6 de 34.
> · **El cierre es «hasta que la DIAN resuelve», no «hasta que el dinero entra a tu cuenta».** La
>   DIAN estudia y decide, y por encima de 1.000 UVT paga en TIDIS: prometer el giro es falso.
>   Y tampoco vale «te acompañamos hasta que…», que infra-vende — los T&C llaman al servicio
>   **gestión** y obligan al seguimiento del trámite. Lo vigila `el-servicio-se-llama-gestion`.
