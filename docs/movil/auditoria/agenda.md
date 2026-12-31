# Auditoría · Agenda

La agenda en el teléfono, en la web por debajo de 1024 px y en la app, con cinco roles (dueño, administración, recepción,
barbero por comisión y barbero en renta) a 375 y 320 px. En el escritorio no cambia nada.
Comprobado también a 430 px y con la letra al 130 % a 320 px. En la app, la letra grande se simuló en el navegador.

Decisiones tomadas aquí, para no volver a discutirlas:

- **Un día y una persona a la vez.** En el teléfono la rejilla enseña una sola columna. Sin nadie elegido, la primera que
  trabaja. Todo el equipo junto se ve en «Lista del día», «Semana» y «Mes». La tableta conserva las columnas.
  **Cambió el 29 de diciembre de 2026:** abre en «Trabajando», con todos lado a lado; una cara deja a una sola persona. La
  semana de una persona va por horas y «Lista del día» se llama «Agenda» y sigue con los días siguientes.
- **Una fila de control: la fecha.** Debajo, la tira de personas. El barbero no la tiene; en ese sitio ve lo que gana hoy.
- **Deslizar pasa de día, no de persona.** Antes, en la app, pasaba de persona. La fecha cambia mucho más que la persona, y la
  tira ya está a la vista. Las flechas hacen lo mismo.
- **Un filtro puesto se ve.** Sale como chip sobre la agenda y se quita de un toque. Sin él, un día atenuado parece vacío.
- **Los filtros por momento van en el «⋯».** En la app eran una segunda fila fija: se usan alguna vez al día.
- **«Lista del día» se queda como cuarta vista** junto a día, semana y mes, aunque `AGENDA_SPLIT` no la nombre: es la única que
  enseña a todo el equipo en orden de hora.

## Web por debajo de 1024 px

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Cabecera | El día, a quién y agendar | Dos filas de controles de 32 px, tres para el barbero a 320 | `CompactHeader`: una fila de 44 px y la tira. Lo demás, al «⋯» por grupos | hecho |
| «⋯» | Se usa alguna vez al día | Faltaban la vista, los filtros, buscar, bloquear y los ajustes | `compactActions`, en Ver, Acciones y Ajustes, con el visto en la vista elegida | hecho |
| Día | Ver quién sigue y atenderlo | Dos columnas apretadas, nombres cortados y una franja muerta abajo | Una persona, de borde a borde y hasta abajo (`edgeToEdge`) | hecho |
| Cabecera de la columna | Quién es y cuándo queda libre | Las citas se leían por debajo al desplazar | Fondo opaco | hecho |
| Lista del día | Leer el día en orden | El nombre se cortaba entre iconos y dos insignias | Nombre entero, hora de inicio y el estado abajo | hecho |
| Semana | Saber qué día está lleno | Una tabla de barberos por días que obligaba a deslizar | Un renglón por día: citas, ocupación y total | hecho |
| Mes | Lo mismo, a un mes | Tres tarjetas de cifras y un segundo selector de barbero | Un renglón de cifras; la persona, en la tira | hecho |
| Filtros | Se llenan: hoja | Globo pegado a un botón | Hoja con «Listo» | hecho |
| Buscar citas | Escribir y abrir una | Globo que tapaba el teclado | Ventana a todo el alto, con el campo fijo arriba | hecho |
| Ajustes de la vista | Se cambian una vez | Globo de 320 px | Hoja | hecho |
| Crear cita, cobrar, ventas, buscar y «Crear bloqueo» | Se llenan: hoja completa | Subían como hoja, con ✕ en vez de «Cancelar» | `AgendaWindow as="form"`: «Cancelar» arriba y, si hay algo elegido, pregunta antes de perderlo | hecho |
| Ficha de la cita, panel del día, cobros, huecos, fila, lista de espera, ausencias y horario | Se miran: pantalla con «Atrás» | Eran hojas | `AgendaWindow as="page"` | hecho |
| Página de dentro (reagendar, recibo, revisar, editar un turno) | Un paso más | Dos cabeceras, cada una con su botón de volver | Su nombre sube a la barra y «Atrás» vuelve un nivel | hecho |
| Volver de una ventana a otra | Seguir donde ibas | Cancelar un cobro llevaba a la agenda y no a la cita | «Atrás» y «Cancelar» vuelven a la ventana de antes (`usePanelTrail`); al terminar, a la agenda | hecho |
| Cobrar, avance de la cita | Saber cuánto se cobra | El resumen de una línea decía «Cobrada» antes de cobrar | No sale en pantalla chica | hecho |
| Ventanas a 320 px y al 130 % | Leer y pulsar | Botones de abajo cortados, revisión de una ausencia apretada, nombres partidos en cobros | El botón pasa a dos líneas; la revisión baja de renglón; en cobros se toca la fila | hecho |
| Panel del día, pie | Abrir el día o agendar | Los dos botones pegados al borde | Margen de 16 | hecho |
| Huecos del día, controles | Elegir desde cuántos minutos | «Desde 30…» cortado | Uno debajo del otro, a lo ancho | hecho |
| Filas de cobros, lista de espera, ausencias y panel del día | Una fila, un toque | El estado competía con el nombre | El estado va en `badge` | hecho |
| Rejilla con la letra al 130 % | Leer la cita entera | La franja medía lo mismo y cortaba el servicio a media línea | La franja crece con la letra (`useRootFontScale`) | hecho |
| Semana a 320 px y al 130 % | Saber qué día está lleno | «38 citas» en dos líneas y el porcentaje cortado | La barra baja a su renglón y el texto ocupa el ancho | hecho |
| Mes a 320 px y al 130 % | Lo mismo, a un mes | Porcentajes pegados, el icono encima del número y «No trabaja» cortado | Quedan el día y el porcentaje; las citas, en el panel del día | hecho |
| Lista de cobros a 320 px | Cobrar a quien falta | «Sebasti án…» entre el valor y el botón | El valor pasa a la segunda línea | hecho |
| Huecos del día a 320 px | Agendar un hueco | El botón de abajo se salía y la hora se partía | Botón corto; se agenda tocando la fila | hecho |
| Ausencias y bloqueos a 320 px | Elegir qué se agrega | «VacacionesIncapacidad» pegados, título y fechas cortados | Chips en dos filas, título corto y fechas enteras | hecho |

## App

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| Agenda, cabecera | El día, a quién y agendar | Fecha, fila de filtros y caras: tres pisos antes de la primera cita | La fecha es el `control`; los filtros, una hoja en el «⋯» | hecho |
| «⋯» | Se usa alguna vez al día | Una lista sin grupos | Ver (filtros, actualizar) y Acciones (bloquear) | hecho |
| `ResourceDayGrid` | Ver y atender | Márgenes con número; deslizar cambiaba de persona | `px-page`, `SCREEN_MARGIN` y `onDayStep` | hecho |
| `ResourceStrip` | Un toque por persona | La primera cara no caía en el margen de 16 | El margen se calcula desde `SCREEN_MARGIN` | hecho |
| `ShiftWeekCompact` | Tocar un turno | `px-4` en la silueta | `px-card` | hecho |
| `WhenPicker` | Elegir día y hora | `-mx-4` | `-mx-page` | hecho |
| Ficha, «Vienen juntos» | Tocar abre la otra cita | Filas sueltas dentro de una tarjeta | Un solo bloque (`ListSection`) | hecho |
| Ficha de la cita | Se mira: pantalla | Nada: ya es pantalla con «Atrás» | Se deja | no hacía falta |
| Crear, editar, cobrar y bloquear | Se llenan: hoja completa | Cobrar se cerraba sin avisar aunque hubiera algo escrito | Pregunta antes de descartar, como las demás | hecho |
| Bloquear, hora de fin | Elegir hasta cuándo | La primera opción era la misma hora de inicio y daba error | Empieza 15 minutos después, con prueba | hecho |
| Ficha a 320 px, pie | Hacer lo que toca | «Cobrar US$ 72,25» aplastaba «Sentar» | El valor solo va cuando cobrar es el botón principal | hecho |
| `ResourceDayGrid` con la letra al 130 % | Ver y atender | Las horas y el nombre acababan en «…» | La columna de horas crece con la letra y el horario baja de línea | hecho |
| `DayStrip` en crear cita | Elegir el día | El primer día quedaba pegado al borde | `inset`: cae en el margen de 16 | hecho |
| «Hora de fin» (`agenda.spec.ts`) | Elegir una hora | La prueba buscaba «1:30 p. m.» sin exigir el texto exacto y tocaba «11:30 p. m.»: después no quedaban horas | La pantalla está bien. `movil-campos` ya lo corrigió en la prueba, en `main` | hecho |
| Semana, mes, buscar una cita y ajustes | Se usan alguna vez al día | No existen en la app | Nada | hecho (24 dic): ya existen en la app (`docs/movil/README.md`, fila 6) |
| Ausencias, lista de espera y panel del día | Aprobar o avisar | No existen en la app | Nada | hecho (24 dic): ya existen en la app |
