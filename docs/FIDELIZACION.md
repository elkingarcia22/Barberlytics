# Fidelización: qué trajo cada visita y qué dejó cada momento

Decidido el 2026-12-10. Seguimiento es para **rescatar** (los que se están yendo). Fidelización es para lo que
hacemos **por gusto** y qué efecto tuvo: las campañas y los momentos (cumpleaños, gracias por la primera,
aniversario, hito de visitas, se le vence).

**Desde el 2026-12-14 Fidelización es su propio ítem del menú** (`/fidelizacion`, `src/features/loyalty/`), después
de Clientes y solo para el dueño y el administrador, y **lleva también la satisfacción**: lo que opinan de su visita
y lo que hacemos por ellos responden lo mismo, si el cliente quiere volver. Clientes se queda con a quién atender hoy
(Lista, Seguimiento, Por barbero, Métricas), y sus reglas del seguimiento solo con **según su ritmo** (van tarde, sin
segunda visita, se están yendo, para recuperar) y **falla seguido**: no salen de un gusto sino de la agenda.

| Pestaña | Ruta | Qué tiene |
|---|---|---|
| Satisfacción | `/fidelizacion/satisfaccion` | Una tabla con cada respuesta y la recuperación de las malas. Todo se filtra dentro de ella: buscador, la vista en un desplegable (`viewsVariant="select"`), periodo (`?desde=`/`?hasta=`, por el día en que contestó) y el panel «Filtros» (barbero, servicios, lo que menciona, canal, reseña en Google); estrellas, comentario y seguimiento se filtran en su columna, y cada columna ordena (`?orden=`/`?dir=`; sin orden, de las peores a las mejores: menos estrellas primero y, entre iguales, la que menos recomienda). Sin aviso de datos de ejemplo encima. Las cifras, los temas y los barberos están en el Resumen, que trae aquí sus filtros (`?tema=`, `?barbero=`, `?vista=` y su periodo). |
| Momentos | `/fidelizacion/momentos` | El molde de Seguimiento con los casos de los momentos: tres cifras, «Por atender en los momentos» y la tabla; cada cliente abre su panel. Sin tarjetas ni gráficas por momento: eso está en el Resumen («Qué momento funciona»). |
| Campañas | `/fidelizacion/campanas` | Tres cifras (reservaron, cobrado, retorno) y la tabla de campañas. Cada una abre su **página** `/fidelizacion/campanas/:id` (no un cajón; `?campana=` viejo redirige) con dos pestañas: **Datos y métricas**, su tablero (tres cifras y gráficas de formas distintas: embudo, reservas por día con acumulado, anillo de qué pasó con cada uno, barras por etapa, cuadrícula de lo de más, rapidez de respuesta y medio anillo del cupón; cada una abre un cajón con sus personas y «Ver en Seguimiento») y el mensaje; y **Seguimiento** (`?vista=seguimiento&resultado=`), la tabla de personas por resultado. Repetir y cancelar en la barra. «Lo que funcionó» de todas juntas está en Métricas. |
| Métricas | `/fidelizacion/metricas` | El tablero del módulo (ver abajo). Hasta el 2026-12-16 se llamaba «Resumen» e iba primera; ahora va al final y `/fidelizacion` abre Satisfacción. |

### Métricas es un tablero

`src/features/loyalty/summary/`, con el lenguaje de Métricas de la ficha: secciones con título liviano, mosaico de
12 columnas con piezas de distinto peso, y **cada gráfica abre su detalle en un cajón, nunca otra pantalla**; desde el cajón sí se va a donde vive.

- **Filtros** (la barra de Métricas de la ficha, arriba): periodo, barbero y servicios, en la URL (`?desde=`,
  `?hasta=`, `?barbero=`, `?servicio=` repetido). Acotan todo el tablero: la encuesta en el navegador y lo que trajimos
  en el servidor (`GET /customers-v2/touches/summary?from&to&barber&service`), donde el barbero y los servicios
  dejan su clientela y, de lo traído, solo sus visitas. Con periodo, el pulso se compara con el periodo de igual largo
  justo antes y las gráficas muestran sus meses; el barbero viaja a Satisfacción al tocar algo.
- **El pulso**: calificación promedio, NPS, visitas que trajimos y por atender. Las tres primeras con su curva de los
  meses con datos y su comparación (90 días frente a los 90 de antes; lo traído, los últimos tres meses frente a los
  tres de antes). La de por atender abre las malas por estado.
- **Qué opinan** (seis meses, lo que guarda la encuesta): mes a mes con barras de respuestas y la línea del promedio
  (tocar un mes abre sus respuestas, las malas primero); el anillo del NPS (cada parte abre ese grupo en su pestaña del cajón);
  lo que más mencionan (cada tema abre lo que molesta y lo que gusta); cuántas de cada estrella (su detalle va por barbero, y cada barbero abre sus respuestas). Si son
  datos de ejemplo, lo dice.
- **Qué los trae de vuelta** (el último año, `GET /customers-v2/touches/summary` con `monthly`): barras apiladas por
  mes de seguimiento, momentos y campañas (tocar un mes abre su reparto); de dónde salieron (cada parte abre
  quiénes vinieron); qué momento funciona (cada uno con mensaje frente a los apartados; su cajón, una pestaña por
  momento con qué acción rindió más y el camino a sus casos); en qué etapa responde más; qué pasó con las malas (sin contactar, contactadas, resueltas); y quién
  responde o no a las promociones. Los clientes de cada detalle salen de `people` del resumen y llevan a su ficha.

Los colores son los de Métricas: **un solo matiz, el dorado del tema, y el rojo solo para lo que está mal**
(detractores, estrellas desde la «mala» de la encuesta, lo que molesta, las malas sin contactar, por atender). Nada
de verde, ámbar ni gris; Satisfacción sigue la misma regla. Momentos y campañas van en los pasos de la escala dorada
(`summaryKinds.ts`). «Qué los trae de vuelta» no cuenta el seguimiento: es de Clientes (recuperar) y el servidor
no lo manda al resumen; si lo último antes de volver fue un seguimiento, esa visita no es de Fidelización. Las cifras del modelo viven en `summaryModel.ts`, con sus pruebas en `summary.test.tsx`.

**Configurar** (la acción de todas las pestañas, `?configurar=encuesta|momentos`) abre un cajón con dos pestañas:

- **Encuesta** (`GET/PUT /customers-v2/satisfaction/settings`): si sale, por dónde (WhatsApp o correo; sin ese dato,
  por el otro), cuándo después de cobrar, un recordatorio, cada cuánto como máximo a la misma persona, si se pregunta
  el NPS y el comentario, el mensaje con `{nombre}`, `{barbero}`, `{barberia}` y `{enlace}` (obligatorio) y su vista
  previa, qué cuenta como mala (2 o 3 estrellas o menos, y 0 a 6 de NPS si se pregunta), en cuántas horas atenderla
  (pasadas, la respuesta sale «Vencida»), a quién avisar y la invitación a Google con el enlace de la ficha. La
  encuesta y la invitación van a todos: no hay opción de mandarlas solo a los contentos.
- **Momentos**: los cinco momentos con lo que dice su regla; tocar uno abre su regla completa como página del cajón
  (la misma de antes). Debajo, **su propio horario y su firma** (`rules.moments`: quién firma, días y horas): aparte
  de los del seguimiento, que no los tocan (General de Seguimiento ya no cambia los momentos). Reglas guardadas antes
  copian los del seguimiento. Todo viaja en `PUT /customers-v2/follow-ups/rules`, pero cada módulo edita lo suyo.

Los enlaces viejos (`/clientes/fidelizacion`, `?seccion=momentos|todo`, `/clientes/campanas`, `/clientes/satisfaccion`)
llevan a su pestaña nueva.

**Fidelización y Seguimiento no se mezclan** (2026-12-15). La cola y los resultados se piden por parte
(`?scope=recovery|moments|all` en `GET /customers-v2/follow-ups` y `/follow-ups/results`; sin él, `recovery`).
Clientes › Seguimiento pide solo lo de recuperar (ritmo y falla seguido): ni en Por hacer, ni en Resultados, ni en sus
cifras salen los momentos. Fidelización › Momentos tiene su tabla «Casos de los momentos» (`MomentCases`, la misma
`FollowUpWorkspace` de Seguimiento con `scope="moments"`), con Resultados y Por hacer, y encima las mismas tres cifras
y «Por atender» que Seguimiento, calculadas sobre esos casos (así la pantalla cuadra con su tabla). Desde el
2026-12-15 no lleva tarjetas por momento: cada momento frente a los apartados es la tarjeta «Qué momento funciona» del
Resumen, cuyo cajón tiene una pestaña por momento y lleva a sus casos (`?vista=resultados&rmotivo=`). Su barra lleva
«Configurar», no las reglas del seguimiento. Campañas pide
`all` para saber el último contacto de cualquier tipo. Un cliente tiene un solo caso a la vez: si toca recuperarlo,
eso gana al momento.

## Un toque y lo que trajo

Un *toque* es cualquier contacto que salió hacia un cliente: un seguimiento por su ritmo, un momento o una campaña
(`GET /customers-v2/:id/touches`). La regla (`src/features/customers2/touches.ts`, `broughtByOf`):

- Una visita que se **reservó** dentro de los 14 días de un toque la trajo ese toque (sin cita: cuenta la hora de llegada).
- Si hubo varios, gana el último antes de reservar. Cada toque trae a lo sumo una visita, la primera.
- Las canceladas no cuentan.

En la ficha, cada visita traída lleva su insignia («Por campaña», «Por su cumpleaños», «Por seguimiento») y su
detalle dice qué la trajo y con qué (cupón o acción). El historial filtra «Solo las que trajimos».

Las campañas de demostración sacan sus reservas de la misma agenda de cada cliente (`visitLedger`), así la pestaña
Campañas y la ficha cuentan lo mismo.

## Cada momento con su meta

«Volvió en 14 días» es la vara del rescate, no la de un momento. Cada momento se mide con la suya
(`MOMENT_GOALS`), desde el día del mensaje:

| Momento | Meta | Plazo |
|---|---|---|
| Cumpleaños | Que venga (y use el regalo) | 30 días |
| Se le vence | Que lo use antes de que se venza | 30 días |
| Gracias por la primera | Que haga su segunda visita | 60 días |
| Aniversario | Que siga viniendo | 90 días |
| Hito de visitas | Que siga viniendo | 90 días |
| Incumplido (del seguimiento, no se muestra en Fidelización) | Que venga y no vuelva a faltar | 90 días |

Se compara con los **apartados** del mismo momento (a quienes no se les escribió). Con menos de 8 apartados ya
medidos no se compara. Con 5 puntos o más de diferencia «Ayuda»; entre −5 y 5, «Vendrían igual».
`GET /customers-v2/follow-ups/moments` lo devuelve por momento, con cada acción probada, y acepta los filtros del
Resumen (`from`/`to` por el día del mensaje, `barber`, `service`). En el Resumen es «Qué momento funciona»: un renglón
por momento con el punto lleno (con mensaje) y el hueco (apartados) sobre la misma escala; la distancia es lo que hace
el mensaje, en rojo si rinde menos, y el hueco apagado si aún hay pocos apartados.

En la demo, los momentos del último año se colocan en su fecha de verdad sobre la agenda de cada cliente y se
apartan algunos para medir (más entre los que no venían).

## Dónde se ve

- **Fidelización** (el módulo, ver arriba): Campañas, Momentos y Resumen, que lleva lo que era «Todo junto»
  (`GET /customers-v2/touches/summary`): cuántas visitas trajo en el último año el seguimiento, los momentos y las
  campañas; qué etapa responde más; cuántos responden a promociones, con enlace a la lista filtrada.
- **Ficha › Visitas**: la insignia y «La trajo» en el detalle.
- **Ficha › Métricas › Lo que le mandamos y lo que hizo**: tres tarjetas (campañas, momentos, seguimiento) con cuántas
  lo trajeron de las que le llegaron en el último año, y si responde a promociones junto al título. Tocar una abre el
  cajón con cada toque y lo que hizo («Vino el…», «Aún en plazo», «No vino»), filtrado por esa clase; si lo trajo,
  tocarlo abre esa visita encima.
- **Ficha › Resumen › «Para atenderlo»** (2026-12-16): «Cómo vive sus visitas», su ponderado, hacia dónde va y la
  última calificación; en rojo si tiene una mala sin atender o va empeorando. Sale de
  `GET /customers-v2/:id/satisfaction` (solo sus respuestas; el barbero, solo las suyas).
- **Ficha › Métricas › Cómo vive sus visitas**: su satisfacción con tres cifras (la última, cuántas, por atender), la
  línea de sus calificaciones (cada punto abre esa respuesta) y lo que menciona (cada tema abre lo que dijo). Todo abre
  el mismo cajón de Satisfacción (`fromProfile`: sin el botón a la ficha), donde una mala se atiende.
- **Ficha › «Lo que toca ahora»**: si la acción es un momento (cumpleaños), su botón lleva a Fidelización › Momentos
  con ese motivo; lo de recuperar, a Clientes › Seguimiento (`followUpLinkOf`).
- **Clientes › Seguimiento y Momentos: la queja primero** (2026-12-16): quien tiene una mala sin resolver (abierta o
  contactada, la más reciente) lleva `complaint` en su caso. Con ella el caso se **llama**, nunca se escribe: no sale
  en la tanda de mensajes (el lote lo salta con `reason: "call"`) ni en el mensaje automático, aunque sea un
  cumpleaños. En la cola dice «Su queja: 2 ★ sin resolver» en rojo y hay filtro «Con queja sin resolver»
  (`?queja=yes`); el panel del caso abre con «Primero, su queja» (lo que dijo, con quién, en qué va y qué decirle) y
  recomienda «Llamarlo por su queja». Dueño y administrador la atienden con «Atender la queja», que abre esa
  calificación en Satisfacción (`?respuesta=<id>`). Al darla por resuelta el caso vuelve a su canal de siempre.
- **Lista › Filtros › «Cómo vive sus visitas» y «Momento abierto»** (2026-12-16): la experiencia sale de Satisfacción
  con una sola palabra por cliente, por prioridad: queja sin resolver, va empeorando, buena (4 ★ ponderadas o más),
  regular o nunca calificó (`?experiencia=`). El momento abierto es el caso de Momentos (`?momento=cualquiera` o el
  motivo), solo para dueño y administrador. Los dos se guardan en un grupo y sirven de público de campaña.
- **Satisfacción › Filtros › «Etapa del cliente» y «Cómo va su ritmo»** (2026-12-16): el cliente hoy según Clientes
  (`?etapa=`, `?ritmo=`), para ver las malas de los VIP o de los que se están yendo; el cajón lo dice tras su primera
  línea («… · VIP · Se está yendo»).
- **Vistazo desde la Lista** (2026-12-16): la tarjeta de arriba suma «Cómo vive sus visitas» (en rojo con una mala sin
  atender, que va empeorando o una queja contactada que sigue abierta) y, para dueño y administrador, «Momento abierto»
  con enlace a Momentos. Con una queja sin resolver, «Lo que toca ahora» —en el vistazo y en la ficha— pasa a «Llámalo
  por su queja» con lo que dijo, qué decirle y «Atender la queja»; los huecos para agendar se quitan y queda «Agendar de
  todos modos» si no tiene cita (`complaintOf` en `satisfaction/useSatisfactionLine.ts`, la misma regla del servidor).
- **Ficha › Fidelidad** (2026-12-16): «Sus calificaciones» (las respuestas de la encuesta, con en qué va cada mala;
  cada una abre el cajón de Satisfacción) reemplaza a «Sus reseñas», y «Momentos y campañas» lista lo que le dio
  Fidelización en el último año con lo que hizo después (la misma regla de Métricas; el seguimiento no entra) y, arriba,
  su momento abierto.
- **Campañas: a quién no le llega por Clientes** (2026-12-16): al mandar o ver la vista previa, quien tiene una queja
  sin resolver queda fuera siempre («Con una queja sin resolver»), y quien tiene un caso de recuperar abierto en
  Seguimiento (en «Por hacer» o esperando respuesta) queda fuera por defecto («En seguimiento para que vuelvan»). En
  «Envío», el interruptor «Incluir a quienes están en seguimiento» los suma (`includeFollowUp`); la queja, nunca. En
  «Quiénes» también se filtra por «Cómo vive sus visitas», y los grupos de la Lista sirven de público («Desde un grupo»).
- **Lista › Filtros › Promociones** (`?promos=responde|ignora`; también en grupos y campañas): responde quien vino por
  alguna campaña o momento del último año; no responde quien recibió dos o más y ninguna lo trajo.

Las felicitaciones de cumpleaños y las gracias que manda Automatizaciones también dejan su toque (momento, sin
apartados) en cuanto salen.

## Pendiente

- «Lo que funcionó» de Campañas aún no suma los momentos.
- Las automatizaciones no apartan a nadie: su efecto solo se compara a través de las reglas.


Su último bloque, **Las campañas**, junta todas las que ya salieron (no sigue los filtros de arriba): «Qué campaña
funcionó» (de la que más reservas trajo por mensaje a la que menos; cada una abre su pestaña en el cajón y, al pie, su
página), «A quién le funcionó» (por etapa; tocar una barra abre su pestaña) y «Lo que funcionó» (cupón y ritmo).
