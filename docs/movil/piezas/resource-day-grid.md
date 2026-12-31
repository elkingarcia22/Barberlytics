# ResourceDayGrid en móvil

## Pieza web actual

`src/components/scheduling/ResourceDayGrid.tsx`. El día de la barbería: una columna por barbero (11 rem
por defecto, 96 px como mínimo), la de horas de 72 px fija a la izquierda y franjas de 56 px (40 o 72 con
la densidad). Cada hueco es un botón para agendar; las tarjetas se arrastran, se estiran y tienen menú de
clic derecho. Las columnas se ensanchan desde la cabecera. Sin versión nativa.

## Cómo lo resuelven otros

### Apple HIG · Gestures
<https://developer.apple.com/design/human-interface-guidelines/gestures>
- No uses un gesto conocido para algo propio y avisa cuando un gesto no está disponible. Mantener y
  arrastrar es un gesto del sistema.

### Apple HIG · Context menus
<https://developer.apple.com/design/human-interface-guidelines/context-menus>
- Se abre manteniendo pulsado. Pocas acciones, las destructivas al final, y todas también en la
  interfaz principal.

### Apple HIG · Layout
<https://developer.apple.com/design/human-interface-guidelines/layout>
- Ancho compacto en iPhone y regular en iPad: hay que diseñar para los dos.

### Material 3 · Card (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- La tarjeta tiene estado «arrastrada» con más elevación (`state_dragged`). El ejemplo la activa con
  pulsación larga.

### Fresha · Ayuda del calendario
<https://www.fresha.com/help-center/knowledge-base/calendar/290-customize-your-calendar-view-1>
- Su ayuda no dice cómo se ven los profesionales en el teléfono. Queda sin verificar.

## Decisión para Vaho

La matriz y la ola E aciertan: se transforma, en dos entregas (lectura y arrastre).

- **Medidas.** App: un barbero por página en iPhone y de dos a cuatro en iPad. Horas en una columna de
  56 pt, franjas de 56 y tarjetas con blanco de 44 aunque duren 15 minutos.
- **Al tocar.** Deslizar de lado pasa de barbero; arriba, una tira de caras. Mantener abre el menú
  contextual; mantener y mover arrastra, con háptico en cada franja.
- **Estados.** Los de la web (sin jornada, ahora, pasado, enlazadas, propuesta, tarde, filtrada). La app
  suma sin conexión, que deja la rejilla de solo lectura.
- **Disposición.** Pantalla propia: tira de caras, columna de horas y la del barbero a lo ancho.
- **Lector.** Se recorre cita a cita por hora, no celda a celda. Cada hueco libre es «Libre de 4:00 a
  4:30 con Emilio, agendar».
- **Solo en la app.** Páginas por barbero, la tira de caras, el menú contextual y los hápticos.
- **Solo en la web.** Ensanchar columnas, el clic derecho, las flechas de scroll y la densidad a mano.

## Diferencias con la matriz

Ninguna. Confirmo partirla en dos entregas de esfuerzo M.

## Fallos que vi en la web

- Con el dedo no se puede mover una cita: `useScheduleDrag` descarta `pointerType === "touch"`. En una
  tableta, la única vía es «Reagendar».
- El menú de clic derecho (`eventActions`) no tiene equivalente táctil en la web.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Las dos entregas van juntas: lectura y arrastre.
- Un solo gesto: mantener y soltar abre las acciones, y mantener y mover arrastra. El menú del sistema en iOS no deja las dos cosas, así que sale la hoja de acciones.
- Arrastrar cambia la hora, de 15 en 15 minutos. Lado a lado también cambia de columna (29 dic 2026). «Mover», en las acciones, tiene lo mismo para el lector y para quien mira a una sola persona.
- Al llegar a un borde con una tarjeta, la agenda corre sola (`useDragScroll`). Solo después de mover el dedo: al mantener una cita pegada al borde no se va.
- Cambiar la duración pide sacar los tiradores desde las acciones: siempre a la vista, se tocarían al desplazar. El tirador recibe el dedo en 32 pt y dibuja 5.
- Los bloqueos se mueven y se estiran como en la web. En una serie se pregunta si es solo ese día o también los siguientes.
- Los huecos fuera de la jornada se tocan (`offHours`) pero no se leen: con el lector se usa «Otra hora» al crear la cita.
- La columna de horas mide 60 pt: a 56, «12 p. m.» tocaba el borde.
- La línea de «ahora» va detrás de las citas para no tachar su hora. El punto se ve siempre.
- El siguiente paso de una cita («Cobrar») va en las acciones y no dentro de la tarjeta: un botón dentro de otro no se alcanza con el lector.
- Abre en «ahora» o al empezar la jornada. Con `openAt` abre a otra hora: la de la ausencia o el bloqueo que se pidió ver.
- No se desplaza sola al arrastrar hasta el borde. Para una hora que no se ve, se reagenda.

## El equipo lado a lado (29 dic 2026)

También manda sobre lo de arriba: el dueño pidió «Trabajando», «Todo el equipo» y la semana por horas como en la web.

- `presets` pone «Trabajando» y «Todo el equipo» delante de las caras. Con uno elegido van todas las columnas, de 136 pt como mínimo: se ve a dos personas y el borde de la tercera.
- Lado a lado, deslizar recorre las columnas y ya no pasa de día: el día se cambia con las flechas de la fecha.
- Tocar una cabecera o una cara deja solo a esa persona, a lo ancho.
- `sideBySide` hace lo mismo sin tira. Con `resource.date` es la semana de una persona: un día por columna, y abre en hoy.
- Arrastrar sigue cambiando solo la hora, también en la semana.

## Dudas abiertas

- La columna de horas a 56 pt es una propuesta mía; la ola E solo dice que se estrecha en iPhone SE.
- Cómo lo hacen Fresha, Booksy o Square en el teléfono sigue sin verificar.
- ¿Mover a otro barbero solo desde el menú? Lo propone la ola E para no chocar con deslizar de lado.
