# Auditoría · Espaciado y listas

Regla 2 de `docs/movil/REGLAS.md`: un solo margen (16) y una sola forma de lista, el bloque. En la web cuenta bajo 1024 px;
desde ahí hacia arriba no cambia nada.

> Cambió el 29 dic 2026: los registros van en una tarjeta cada uno y solo las opciones siguen en un bloque. Manda la regla 2.

Decisiones tomadas aquí, para no volver a discutirlas:

- **El margen es un token.** `px-page` es el margen de la pantalla y `px-card` el relleno de un bloque. En la app valen 16 fijos;
  en la web, 16 bajo 1024 px. Para un estilo que solo se puede escribir en JavaScript está `SCREEN_MARGIN`.
- **La pieza no trae margen.** Lo pone la pantalla. Las tiras que se deslizan empiezan en 16 y llegan al borde.
- **Quién cede en una fila.** El título ocupa hasta dos líneas y solo comparte la suya con la cifra. La insignia baja a la línea
  del detalle; si no cabe, una más. Lo único que se corta es el detalle.
- **Columnas, solo con tabla.** En lista no cambian nada: el botón no sale. El orden sí, dentro de «Filtros».
- `npm run check` avisa con `margen-suelto` cuando la app escribe un margen lateral con número.

## App

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `DataList` | Tocar abre, deslizar actúa, mantener pulsado selecciona | Filas pegadas a los dos lados | Bloque a 16 del borde sin perder el reciclado: la primera y la última fila lo redondean. Abajo queda libre el alto del botón redondo, solo si la pantalla lo tiene | hecho |
| `ListItem` | Una fila, un toque | El nombre se cortaba con cifra e insignia al lado | Título en dos líneas; la insignia baja; con letra grande se apila | hecho |
| `ListSection` | No se toca | Título alineado con el borde y no con el texto | Título y nota con `px-card` | hecho |
| `SwipeRow` | Deslizar | Las acciones salían por fuera de la esquina | Se recortan dentro del bloque | hecho |
| `GlobalSearch` | Escribir con las recientes a la vista | Resultados a sangre | Un bloque por tipo | hecho |
| `SelectionScreen` | Tocar elige y vuelve | Opciones a sangre | Opciones en un bloque | hecho |
| `FilterTiles`, `FilterChips` | Un toque por criterio | `px-4` suelto y una fila aparte para «Filtros» | `px-page`, y «Filtros» delante en la misma fila | hecho |
| `FilterSheet` | Tocar y ver el resultado vivo | Margen de 24 | 16 | hecho |
| `PanelBox`, `PanelCard` | Se tocan sus campos | Esquina de 12 junto a listas de 16 | La misma esquina y relleno que una lista | hecho |
| `Settings`, `FormSection`, `FormSheet`, `KeyboardFooter` | Interruptor y campos | Márgenes de 16, 20 y 24 | Todo en `page` y `card` | hecho |
| `DetailDrawerScreen`, `ProcessCenter`, `OfflineBanner` | Leer y volver | `px-4` y `px-5` sueltos | `px-page` | hecho |
| `ChatThread`, `ChatComposer`, `ChatWelcome`, `ChatHistory`, `ChatVoiceMode` | Escribir o hablar | Márgenes con número | `px-page` y `SCREEN_MARGIN` | hecho |
| `ChartShell`, `PreviewCard`, `AttentionStrip`, `ZoomableImage` | Tocar abre el detalle | `px-4` y `pl-5` sueltos | `px-card` o `mx-page` | hecho |
| `BarList` | Tocar una barra abre su detalle | Nada: el tinte sale 8 por fuera y el texto no se mueve | Se deja | no hacía falta |
| Clientes | Buscar, filtrar de un toque, abrir | Lista a sangre y tres filas de controles | Bloque, y una sola fila de controles | hecho |
| Ficha del cliente | Leer; llamar y agendar abajo | Nada propio: hereda las piezas | Todo empieza en 16 | hecho |
| Cuenta | Tocar un ajuste | Margen de 24 | 16 | hecho |
| Más | Tocar un módulo | Grupos con márgenes distintos | La pantalla nueva ya usa `ListSection`: 16 y la forma de bloque | hecho |
| Buscar | Escribir | Lista a sangre | Un bloque por tipo | hecho |
| `ModuleScreen` | El marco de la pantalla | Dos `px-4` (valen 16, pero no son el token) | «Cabecera y barra» los pasó a `px-page` | hecho |
| `ActionSheetPanel` | Elegir una acción | `mx-3`: 12 en vez de 16 | Título, filas y «Cancelar» a 16 | hecho |
| `ResourceDayGrid`, `ResourceStrip`, `WhenPicker`, `ShiftWeekCompact` | Tocar un hueco | `mx-4`, `-mx-4`, `px-4` y 8 sueltos | Anotado | hecho: ver `agenda.md` |
| `SelectableRow` | Tocar la fila entera | `px-4` dentro de la fila | «Campos y selección» lo pasó a `px-card` | hecho |
| Inicio, Mi pago | Tocar abre el detalle | Nada: ya nacen con `ListSection` | Revisado en el código | no hacía falta |
| Caja | Cobrar y leer | Las listas ya son bloques. La tira de estados usa `-mx-4` con número y la carga pinta filas sin bloque | Anotado | hecho: ver `pantallas-operacion.md` |
| Ficha de la cita, «Vienen juntos» | Tocar abre la otra cita | Filas sueltas dentro de una tarjeta, sin grupo | Anotado | hecho: ver `agenda.md` |

## Web bajo 1024 px

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `ListItemGroup`, `ListItem` | Tocar la fila | Una tarjeta por fila | Un bloque con líneas; llega `badge` | hecho |
| `DataListBlock` | Buscar y «Filtros»; lo demás, en la hoja | Hasta cuatro filas de controles antes del primer dato | Una línea: buscador y «Filtros» con su cifra. Vistas, orden, acciones y «Seleccionar», en la hoja | hecho |
| `TableShell` | No se toca | Tarjeta que rodeaba a las tarjetas | Sin marco propio; carga con la silueta del bloque | hecho |
| `FilterPanel` | Tocar y ver el resultado | Abría una hoja distinta de la de la lista | Dentro de una lista, sus criterios salen en la misma hoja | hecho |
| `FilterTiles` | Deslizar y tocar | La tira se cortaba antes del borde | Empieza en 16 y llega al borde | hecho |
| `PanelCard`, `PanelBox`, `InlineList` | Se tocan sus campos | Sobresalía 4 px; 12 de relleno | 16, dentro del margen | hecho |
| Productos, Inventario, Gastos, Servicios, Seguimiento, Satisfacción, Equipo, Campañas, Inicio, Reservas del cliente | Tocar abre el registro | La insignia apretaba el nombre | La insignia pasa a `badge` | hecho |
| Configuración (sucursales, cupones, cierres, impuestos, datáfonos, pasarelas) | Tocar «Crear» o editar una fila | A 375 px el nombre desaparecía y los botones se salían del borde | Un bloque; la cifra y el estado bajan con el detalle | hecho |
| Productos e invitados del cliente, recursos, equipo de un servicio | Leer y editar | Filas sueltas con esquinas rectas | `ListItemGroup plain`: bloque en pantalla chica, igual en escritorio | hecho |
| Mi cartera, avisos y visitas del cliente, servicios de un barbero | Tocar abre el detalle | El estado iba como botón o como cifra y apretaba el nombre | Pasa a `badge` | hecho |
| Cajones del calendario (lista de espera, ausencias, cobros, panel del día) | Tocar abre la cita | El estado va en `meta` y aprieta el nombre | Toman el bloque; falta pasar el estado a `badge` | hecho: ver `agenda.md` |
| Transacciones | Tocar abre la cuenta | La insignia sigue en `actions` y hay varios filtros a la vista | Toma el bloque; falta pasar la insignia a `badge` | hecho: ver `pantallas-operacion.md` |
| Cajón de categorías | Arrastrar y editar | Son filas sueltas a propósito: cada una se mueve | Se deja | no hacía falta |
| `AdminShell` | El marco | Entre 640 y 1024 px el margen es 24 | Anotado | pendiente: el marco lo aprueba ingeniería |

## Sin teléfono no se pudo probar

- Que deslizar una fila dentro del bloque se sienta bien y no se trabe con el gesto de volver.
- El reciclado con cientos de filas en un Android de gama media.
- Letra del sistema por encima del 130 %.
