# Cambios de Vaho

## 2026-12-31

- **Rompe** · Una sola cabecera — Se quita el rótulo que repetía el título. El nombre del panel queda pequeño, lo que va quedando manda en grande en la misma cabecera, y el cuerpo empieza por la primera pregunta. Qué hacer: Quita `eyebrow` y `aside` de `head`. Deja `lead` en pocas palabras. [TaskPanel]
- La marca puede hacer una sola cosa — Con `config.brandAction`, tocar la marca hace eso y no despliega el menú de ajustes. En la app abre Personalización, y la configuración va en el árbol. Una entrada raíz admite `onSelect` (abre algo encima en vez de navegar) y `trailing` (un detalle al final de la fila). [AppSidebar]
- Se cierra deslizando — En pantalla chica, el menú se cierra al empujarlo hacia la izquierda, además de tocar fuera. [AppSidebar]
- Leídas y no leídas — Las notificaciones se separan en dos pestañas, con cuántas hay en cada una. Abre en «No leídas», donde está «Marcar todo como leído». [AppHeader]
- La app ya no lo usa — Los ajustes pasaron al menú lateral y la marca abre Personalización (`config.brandAction`). El menú sigue en el sistema para quien prefiera colgar los ajustes de la marca. [WorkspaceMenu]
- Una cabecera más baja — El título de PanelCardHead baja de 30 a 24 px. El rótulo es opcional: va solo si no repite el título del panel. [PanelCard]

## 2026-12-30

- **Rompe** · En pantalla chica, una fila — Se van el «⋯» de la cabecera y el botón redondo: buscar, filtros, «⋮» y la principal van juntos, en iconos, al lado del título. La agenda conserva el botón redondo con `roundPrimary`. Qué hacer: Pon `hostsScreenActions` en la DataListBlock de la pantalla para que la fila salga con su buscador. Si la pantalla lo llena todo, usa `roundPrimary`. [DataListActionRail]
- **Rompe** · Solo en la agenda — En las demás pantallas la principal va en la fila de acciones, al lado del título. Qué hacer: DataListActionRail ya no lo pone solo: pídelo con `roundPrimary`. [ActionFab]
- Piezas nuevas (1): CompactActionsRow
- Tamaño de 13 px y grises más claros de leer — `size="ui"` es el de las descripciones. `secondary` y `muted` se acercan al color principal en todos los temas. [Text]
- Crea lo que no está — Con `onCreate` se elige entre los que ya hay o se crea el nuevo al escribirlo, sin salir del campo. [SearchableSelect]
- Solo la lista — Con `spectrum={false}` se elige entre las muestras y nada más: así se pone el color de un servicio. [ColorPicker]
- Desde una hoja, pregunta la misma hoja — Bajo 1024 px ya no sale una alerta encima de otra ventana. La pregunta sube en el pie de la hoja y lo demás se atenúa. [ConfirmDialog]
- Lo de adentro entra de lado — En pantalla chica, una hoja sube desde abajo. La pantalla de detalle, el segundo paso y las páginas de `compactBack` entran desde la derecha y vuelven por ahí. [DrawerShell]
- Pestañas fijas bajo el título — Con `tabs`, las pestañas quedan fuera del scroll: al bajar por el contenido siguen a la vista. [DrawerShell, SidePanelShell]
- La descripción sube a 13 px — Debajo del nombre se leía pequeño y apagado. El gris también se acerca al color principal. [ListItem]
- La etiqueta pesa igual que en Field — Junto a otros campos, la etiqueta de la fecha se ve del mismo grosor. [DatePicker]
- El calendario habla tu idioma — Los meses y los días salen en el idioma de la app; antes, siempre en inglés. [DateRangePicker]
- Un color propio — El `color` de una cita o de un tramo admite `#RRGGBB`, además del índice de la paleta. Así se pinta el color que se le puso a cada servicio. [ResourceDayGrid]
- Con categoría — `category` dice de qué trata la sugerencia, en un badge de la esquina. [AIInsightCard]
- En el teléfono, entra de lado — En una ventana de pantalla chica recorre todo el ancho desde la derecha. Al volver, regresa por la izquierda y a la misma altura. [PanelSubpage]
- La descripción se lee mejor — La línea bajo el título y la referencia de `Stat` pasan de 12 a 13 px. [InfoCard]
- La descripción se lee mejor — Pasa de 12 a 13 px, como el resto del texto secundario. [ActionTile]
- En el teléfono, las acciones en una fila — Debajo de las pestañas o, en una ficha, encima. Se fueron el «⋯» de la cabecera y el botón redondo. [ModuleShell]
- Todo al lado del título — En el teléfono, buscar, filtros, «⋮» y la acción principal van en iconos junto al título. El campo de buscar sale al tocar su icono. Las acciones de la pantalla llegan con `hostsScreenActions`. [DataListBlock]

## 2026-12-29

- Solo el icono — `iconOnly` quita el texto del botón cuando la fila no tiene sitio: el nombre pasa al tooltip y el número, a la esquina. [FilterPanel]
- Se abre en la misma tarjeta — La lista va como `children` y el campo es su cabecera. Antes eran dos tarjetas, cada una con su título. [PanelField]
- Un solo scroll y sin segunda cabecera — Dentro de un PanelField no repite título ni cierre. Se desplaza el panel y el pie queda a la vista. `note` dice lo que hay que saber antes de elegir. [InlineList]
- El foco solo al abrirse — Con la columna abierta, la página puede repintarse sin que el panel recupere el foco: un filtro abierto al lado ya no se cierra al marcar una opción. [SidePanelShell]
- Registros en tarjetas — `ListItemGroup records` da a cada fila su tarjeta en el teléfono: el nombre arriba, el estado al pie y, enfrente, `footer`. Los menús y selectores siguen en un bloque. [ListItem]
- Con el dedo — En pantalla chica, mantener el dedo abre las acciones en la hoja de abajo, la misma del «⋮». `holdToOpen` lo apaga si la pieza ya tiene su gesto de mantener. [RowContextMenu]
- Deja sitio a los botones — En size="touch" la fecha va en letra pequeña y las flechas son redondas: caben tres botones a su lado en un teléfono de 360 px. [PeriodStepper]
- Todo, también con el dedo — Dejar pulsada una tarjeta abre las acciones del clic derecho, con «Cambiar duración» para sacar las asas; las cobradas también las abren. En la app se mueven los bloqueos, se pasa de columna arrastrando de lado, se estira con `onEventResize`, la agenda corre sola en los bordes, `resourceActions` da acciones a cada persona y `offHours` deja agendar fuera de la jornada. [ResourceDayGrid]
- Todo el equipo en el teléfono — `minColumnWidth` angosta las columnas para ver a más de una persona y recorrerlas de lado. En la app, `sideBySide` hace lo mismo y `presets` suma «Trabajando» y «Todo el equipo» a la tira. [ResourceDayGrid]
- Llena la pantalla y cuenta lo filtrado — `fill` reparte el alto entre las semanas y `edgeToEdge` quita la caja. Solo salen las semanas que tocan el mes. Con `figure`, cada día dice cuántas citas cumplen un filtro en lugar del porcentaje. En una celda estrecha los datos van en una ficha separada de las líneas, más intensa cuanto más lleno está el día. [MonthOccupancyGrid]
- Menos alto en el teléfono — `phone="none"` quita las cifras de la lista cuando ya están en Métricas: Clientes, Campañas, Servicios, Productos y Equipo. En Transacciones, Gastos y Nómina van en una línea, con las tres primeras. [MetricSummary]
- Tarjetas en el teléfono — Por debajo de 1024 px cada registro es una tarjeta, no una fila de un bloque. El estado va al pie. [DataListBlock]
- Sin resultados, otra salida — `noMatch.action` recibe lo buscado: Clientes ofrece crear a la persona con ese celular. [DataListBlock]
- Una sola tarjeta — La lista se abre dentro del campo, sin otro título ni otro scroll. [PickerField]
- El pie sabe qué se busca — `footer` puede ser una función: recibe lo escrito, para crear a quien no apareció con eso ya puesto. [PickerField]

## 2026-12-28

- **Rompe** · Búsqueda y avisos junto al avatar en el celular — La búsqueda y las notificaciones salen de la hoja de la cuenta y quedan a un toque. Ayuda, procesos y comentarios pasan al menú, encima de «Enviar comentarios». Qué hacer: `accountRows` de la configuración ahora es `menuRows`, y `AccountSheetRow` es `ShellMenuRow`. [AppHeader]
- Piezas nuevas (1): RichTextEditor
- Se ve cuál está elegida — La pestaña de vista lleva el tinte de marca con su borde. Antes, dentro de un panel, su fondo desaparecía. [Tabs]
- Se ve cuál está elegido — El sólido lleva el tinte de marca con su borde. Antes, dentro de un panel, el fondo del elegido desaparecía y solo cambiaba el color de la letra. [SegmentedControl]
- También en la página — Con `variant="inline"` se escribe en un campo grande y los resultados salen debajo, sin ventana. La estrena el Inicio de la documentación. [GlobalSearch]
- La aplicación busca con motor propio — Encuentra también clientes, equipo, servicios y productos, solo los que tu rol puede ver. Entiende sinónimos y errores al escribir. Las pantallas van primero y la ayuda, al final. [GlobalSearch]
- Enter abre lo primero — Con un motor queda marcado siempre el primer resultado. Preguntar a Clipper va al final, salvo que lo escrito sea una pregunta. Una persona puede llevar su foto con `media`. [GlobalSearch]
- Se puede apagar — `disabled` calla el menú sin desmontar la fila: la agenda lo usa mientras se arrastra una cita. [RowContextMenu]
- Las salidas de cada etapa — Con exit, cuántos se salen en cada parada va dentro del dibujo y no en una lista aparte. [JourneyLoop]
- El mes empuja, no tapa — `picker.panel` deja que la pantalla pinte el calendario debajo de la fila. En la agenda del teléfono, tocar la fecha despliega el mes y baja la agenda, en la web y en la app. [PeriodStepper]
- La cabecera se toca — `onResourceClick` abre lo que representa una columna sin menú: en la semana de una persona, ese día. [ResourceDayGrid]
- Recibe lo que viene de fuera — Con `useScheduleCarry` se lleva a alguien de una lista hasta un hueco (`onEventDropIn`, `dropInRef`); y la zona de fuera se marca con `data-schedule-over` mientras se le lleva una tarjeta encima. [ResourceDayGrid]
- De a 15 minutos y con el dedo — Las tarjetas se mueven y se estiran de a 15 minutos (`dragMinutes`), también desde arriba y con el dedo. Los bloqueos se arrastran igual, `onEventDropOut` avisa si se sueltan fuera y hay marcas para quien no eligió barbero, la actitud y el bloqueo. [ResourceDayGrid]
- Días en alerta — `alert` pone el porcentaje en rojo con su icono cuando el día pide atención; lo decide quien trae los datos. [MonthOccupancyGrid]
- El icono de información lleva el puntero de ayuda — Con el ratón, el puntero dice que ahí hay una explicación y no una acción. [MetricCard]
- Un control junto al rótulo de un grupo — Un grupo del árbol admite `action`, por ejemplo un filtro de lo que cuelga debajo, y una fila hija admite `badge`. Con `badgeIcon` la marca es un icono que sale al pasar por la fila, con su texto al pasar por él. [AppSidebar]
- Sucursal y rol a la vista en el celular — En pantalla chica, el avatar lleva al lado la sucursal y el rol activos, como en el escritorio. Al tocarlo se abre la cuenta, donde cada uno se cambia en su propia fila. [AppHeader]
- Una segunda salida — `secondary` pone debajo del principal otra forma de terminar lo mismo: agendar y pasar a cobrar. [TaskPanel]

## 2026-12-24

- **Rompe** · El nombre es obligatorio — TypeScript pide `aria-label`, `aria-labelledby` o, si la cifra ya está al lado, `aria-hidden`. Qué hacer: Agrega `aria-label` con lo que mide la barra, o `aria-hidden` si el número ya está escrito junto a ella. [Progress]
- **Rompe** · El nombre es obligatorio — TypeScript pide `aria-label`, `aria-labelledby` o `thumbLabels`: sin nombre, el tirador se anunciaba solo con su número. Qué hacer: Agrega `aria-label` al control, o `thumbLabels` con un nombre por tirador en un rango. [Slider]
- **Rompe** · El puntero de siempre — En un espacio libre sale la mano del sistema: las tijeras se retiran. Qué hacer: `intent` y la clase `cursor-book` ya no existen: quítalos. [ResourceDayGrid]
- Las capas, con nombre — Usa `z-dialog` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta. [Dialog, Sheet]
- Las capas, con nombre — Usa `z-popover` en vez de un `z-50` corregido con `!important` desde la hoja global. Si le pasas tu propio `z-*` por `className`, ahora se respeta. [DropdownMenu, Popover, Tooltip]
- Se recorre con el teclado — Si se desborda y no tiene nada enfocable dentro, entra en el orden de Tab. [PageShell, ScrollArea, Table]
- Se traduce con la app — Los textos que trae de fábrica salen de `useT`: en inglés ya no aparecen en español. Si pasas los tuyos, ganan igual que antes. [AIInsightCard, AILoader, ConfirmDialog, FilterBar, FilterPanel, InputOtp, Kanban, MetricCard, MultiSelect, Resizable, SaveIndicator, SearchableSelect, SingleSelect, Sortable, StatusBadge, StatusBadge (animado), Tabla configurable]
- Nombre propio — Admite `id` y `aria-label`; sin ellos se anuncia con su `placeholder`. [SearchableSelect]
- En una columna, la tarjeta se acuesta — Icono, texto y badge van en una fila: en el teléfono caben más opciones y la descripción se lee entera. [CardSelection]
- Una parada por tarjeta — La tarjeta entera es la casilla: antes el Tab pasaba dos veces por cada opción. [CheckboxCardGroup]
- Una dirección larga se lee entera — El campo que no se abre baja de línea en vez de cortar el texto. [PanelField]
- Sin su botón — Con `hideTrigger` la abre un botón propio de la pantalla, con `openGlobalSearch()`. [GlobalSearch]
- Se puede decir que no sirvió — Con un motor que recibe avisos, bajo la respuesta sale «No me sirvió». Lo que no tuvo respuesta también le llega. [GlobalSearch]
- La ventana también está en inglés — Pestañas, avisos y botones salen en el idioma de la app. Antes solo cambiaba el campo. [GlobalSearch]
- La respuesta trae su código — Con `engine`, una respuesta puede llevar `code`: se ve debajo del texto y «Copiar código» lo copia sin cerrar la búsqueda. [GlobalSearch]
- Se nota que hay más pestañas — Cuando la tira no cabe, se desvanece por el lado en que sigue. [ThemaTabs]
- Los nombres ya no se montan — En una caja angosta, cada pestaña conserva el ancho de su nombre y la tira se desliza. Antes pasaba solo en pantalla chica. [ThemaTabs]
- Un solo panel en toda la app — Al abrirse cierra el que hubiera: otro panel, el chat o Clipper. Un `DrawerShell` abierto encima lo tapa y lo devuelve al cerrarse, con lo escrito. [SidePanelShell]
- Se lee la fecha elegida — El botón se anuncia con la etiqueta y el valor; antes solo con la etiqueta. [DatePicker, DateRangePicker]
- Cada fecha es su botón — El lector oye la fecha elegida junto a su etiqueta y qué panel está abierto. [DualDateRangePicker]
- La etiqueta nombra el campo — El botón se anuncia con su etiqueta o, si no hay, con su `placeholder`. [MonthPicker, QuarterSelector]
- Etiqueta de fuera — `aria-labelledby` lo enlaza con una etiqueta que no pinta él. [PeriodSelector]
- Separados con el dedo — En `toolbar`, las flechas, la fecha y «Hoy» se separan en pantallas táctiles: cada uno responde en 44 px sin tapar al vecino. [PeriodStepper]
- Un solo estado para el lector — Cada día dice si está elegido con `aria-checked`; antes repetía `aria-pressed`, que una opción no admite. [DayStrip]
- A media fila, el texto cabe — En el teléfono, el rótulo y la nota de una tarjeta a media fila ocupan hasta tres líneas en vez de cortarse. [MetricCard]
- Cifras legibles en claro — El texto de cada banda baja de tono hasta 4,5:1 sobre su fondo. [HeatmapMatrix]
- Bloqueada, dice por qué — Al tocarla sale un aviso con el motivo, como en la app. Antes estaba en un `title` que el dedo no abre. [ActionFab]
- El agente se llama Clipper — El conmutador y el rail dicen «Clipper» en vez de «Agente IA», igual que el botón y el panel. [AppSidebar, SidebarIconRail]
- Se nota cuál está elegido — El conmutador entre trabajo y Clipper va en una sola línea, con el elegido en color de marca, el mismo para los dos. [AppSidebar, SidebarIconRail]
- Un solo degradado, en el contenedor — Dentro de un panel lateral o de un cajón ya no pinta caja ni tinte: el color lo lleva el contenedor entero, según `tone`. [PanelCard]
- Acciones fuera de la casilla — La casilla cubre la tarjeta y las acciones van encima: ya no hay botones dentro de otro control. [PreviewCard]
- Luz, no mancha, en claro — En claro el halo usa el primario encendido (`--color-brand-glow-hsl`); con el primario tal cual, oscuro, se leía como una sombra. En oscuro no cambia. [Halo]
- Humo más vivo en claro — En claro, el humo sube la luz del color de marca y deja huecos entre los jirones; antes salía beige. En oscuro no cambia. [Vapor]
- Cabeceras con menos botones — La principal, una secundaria y Clipper; lo demás, en «⋮». Vale para `PageActions` y `ScreenActions`. [ModuleShell]

## 2026-12-23

- **Rompe** · El humo se dispersa, sin recuadro — `fade="edges"` es el valor por defecto: el humo se deshace en jirones antes del borde y se mezcla con lo que haya detrás. Qué hacer: Si lo usas de fondo a pantalla completa, añade `fade="none"`. En lo demás, quita el borde, el fondo y el `overflow-hidden` del contenedor. [Vapor]
- Piezas nuevas (2): DashboardParts, MetricSummary
- 44 px de toque también en un disparador — Un Button dentro de PopoverTrigger, DropdownMenuTrigger o TooltipTrigger perdía la zona de toque. Ya no: no hace falta ponerle tap-target. [Button]
- El velo ya no se come el siguiente toque — Al cerrar, el velo tarda un poco más que el panel en irse. Mientras se va, lo que tocas llega a la pantalla. [Dialog, Sheet]
- Texto con más contraste — positive, negative y warning usan el color de texto de su estado, legible en claro y en oscuro. [Text]
- El interruptor, a la derecha en el teléfono — Al apilarse la fila, el interruptor se queda junto a su nombre. Los demás controles bajan. [Settings]
- Se ve que se elige — La marca vacía se ve siempre con el dedo o bajo 1024 px. Antes solo salía al pasar el puntero. [SelectableCard]
- Se ve que se elige — La casilla sin marcar se ve siempre con el dedo o bajo 1024 px. Antes solo salía al pasar el puntero. [CheckboxCardGroup]
- Una respuesta sola también se enseña — Con `engine`, si lo único que hay es la respuesta directa, sale en su tarjeta y cuenta como resultado. Antes decía «Nada». [GlobalSearch]
- En pantalla chica, «Paso 2 de 4» y una barra — Los círculos en fila se cortaban. En vertical sigue igual. [Stepper]
- En pantalla chica la tira se desliza — Con contadores, los nombres se montaban unos sobre otros. [ThemaTabs]
- El «atrás» del teléfono la cierra — En la web, cierra la ventana de encima, una por vez, y pregunta si hay algo escrito. El historial no cambia. [DrawerShell, ModalShell]
- `size="full"` ocupa la pantalla del teléfono — Salía corrida media pantalla y casi en blanco. También arregla `RecordModal` y el mapa ampliado. [ModalShell]
- El globo se abre con un toque — Con hint, tocar la insignia lo enseña. Dentro de una fila manda la fila. [StatusBadge]
- Se toca en 44 px — Con el dedo, el «⋮» responde en 44 px. El dibujo sigue en 28 y la fila conserva su toque. [RowActionsMenu]
- A un solo lado en el teléfono — align="alternate" pasa a la izquierda bajo 1024 px: las fechas se salían de la pantalla. [Timeline]
- Llega a la app — En el teléfono las ramas se abren como acordeones anidados. [Tree]
- Se llena al entrar — El arco crece hasta su valor, en la web y en la app. Quieto con «reducir movimiento». [ProgressRing]
- Se ven escritas — La ficha enseña cómo quedan las fechas en pantalla, no la llamada en código. [Utilidades de fecha]
- Tamaño para el dedo — size="touch": 44 px y el periodo al centro, para la fila de control de una pantalla en el teléfono. [PeriodStepper]
- De borde a borde en el teléfono — edgeToEdge quita la caja, estrecha la columna de horas y deja el alto del botón redondo. En la app, deslizar pasa de día (onDayStep) y la persona se elige en la tira. Con la letra del sistema más grande, la franja crece con ella. [ResourceDayGrid]
- Cabe a 320 px — En una celda estrecha quedan el día y cuánto está lleno. Las citas van en el panel del día y en el nombre del botón. [MonthOccupancyGrid]
- «Toca para elegir» en el teléfono — Bajo 1024 px no se arrastra: idleText no sale y manda tapText. [UploadZone]
- La extensión siempre se ve — Un nombre largo se corta por el medio: el final distingue un archivo de otro. Bajo el nombre va la extensión, no la familia. [FilePreview]
- El error se lee entero — El motivo ocupa las líneas que necesite en vez de cortarse. [UploadProgress]
- Más sitio en el teléfono — Relleno de tarjeta y sin icono decorativo en pantalla chica. El error se lee entero. [ImportCsvPanel]
- Título entero en el teléfono — El título ya no se corta y las acciones bajan de línea si no caben. [ChartCard]
- Barras acostadas en el teléfono — Con nombres largos, las columnas se acuestan bajo 1024 px: cada nombre se lee entero. [BarChart]
- Leyenda abajo en el teléfono — Los rótulos alrededor no cabían: bajo 1024 px pasan a la leyenda, con su porcentaje. [DonutChart]
- Se lee al tocarla en la app — Dentro de una MetricCard que no se abre, tocar la línea escribe el dato de ese punto. Suelta, con onPointChange. [SparklineChart]
- La ayuda se abre con un toque — El rótulo ocupa hasta dos líneas y el «?» responde al dedo, también en una tarjeta que se abre. En la app, la tarjeta que se abre lleva una flecha. [MetricCard]
- Carga y rótulos en el teléfono — Al cargar se ve la silueta de un mapa. Los nombres largos de columna se inclinan en pantalla chica. [HeatmapChart]
- Se lee con el dedo — Tocar una celda abre su globo. En el teléfono, los nombres saltan de línea y las celdas miden 44. [HeatmapMatrix]
- Muchas partes en el teléfono — Bajo 1024 px, con más de cuatro partes la leyenda va debajo y en una columna: los nombres se leen enteros. Del quinto color en adelante ya no se repite el primero. [CompositionDonut]
- Nombres enteros en el teléfono — Bajo 1024 px el nombre va encima de su barra, sin cortarse. En la app, la fila que se abre lleva una flecha. [BarList]
- La barra se toca en la app — Tocar un tramo destaca su fila en la leyenda. La barra crece al entrar. [DistributionBar]
- Zona de toque de 44 — Con el dedo, el chip entero responde en 44 px. Los tonos tienen más contraste. [Chip]
- El globo se abre con un toque — Con el dedo, tocar el orbe dice «Generado por Clipper». [AiGeneratedBadge]
- Sin atajos donde no hay teclado — Los números 1, 2, 3 de cada opción no salen con el dedo. [ChatQuestionCard]
- La misma onda en la app — En el teléfono la voz se mueve igual que en la web. Antes salía un orbe. [ChatVoiceMode]
- El icono se lee — Va oscuro sobre el dorado, como en la app. Antes salía blanco y se perdía. [ActionFab]
- Cabe en el teléfono — El margen es el de la pantalla y el campo de búsqueda solo sale en escritorio. [Header]
- Saltar al contenido — Lo primero del Tab lleva a la pantalla sin recorrer el menú, y todo control del marco enseña su foco. [AdminShell]
- Un solo menú para el teclado — El rail o el panel que no se ve queda inerte, igual que una sección plegada. Plegar con el teclado lleva el foco al botón de desplegar. [AppSidebar]
- El error se lee entero — Lo que falló ocupa las líneas que necesite. [ProcessCenter]
- Se apila en pantalla chica — Con menos de 480 px de ancho, los paneles en fila van uno encima del otro. `stackUnder` cambia la medida. [Resizable]
- Tres por fila en el teléfono — Las miniaturas van de a tres, los nombres ocupan dos líneas y la marca de elegir se ve sin puntero. [ImageGrid]
- Título entero en una tarjeta estrecha — El dato baja de línea antes que cortar el título. La marca de elegir se ve sin puntero. [PreviewCard]
- Texto con más contraste — Los tonos usan el color de texto de su estado, legible en claro y en oscuro. [Tag]
- La descripción, a lo ancho — Bajo 1024 px va debajo del título y del botón, no en una columna estrecha. [SectionHeader]
- Llega `phoneDescription` — En el teléfono, la descripción puede ser otra o no salir. [PageHeader]
- Descripción entera en el teléfono — Bajo 1024 px la descripción salta de línea en vez de cortarse. [PageHeader]
- La pantalla, distinta en el teléfono — Llegan `PageActions`, `phoneDescription` y `back`. Por debajo de 1024 px hay un botón redondo, un «⋯» y «Atrás». La línea bajo el título solo sale si dice algo. El escritorio no cambia. [ModuleShell]
- De dos en dos en el teléfono — Bajo 1024 px van dos por fila; si son impares, la primera a lo ancho. En media fila no salen el icono ni la gráfica del lado. [MetricRow]
- Su forma en el teléfono — compactAs la abre como hoja completa (una venta) o como pantalla (los huecos del día). Con la letra grande, el botón de abajo pasa a dos líneas. [TaskPanel]

## 2026-12-22

- **Rompe** · Una sola acción, sin abanico — El botón hace la acción principal. Las demás pasan al «⋯» de la cabecera y la selección tiene su barra. Qué hacer: Marca con `primary` la acción principal de cada pantalla: sin ella no hay botón. [ActionFab]
- **Rompe** · Otra cabecera en pantalla chica — Por debajo de 1024 px queda en «Atrás», título, avatar y «⋯». Lo que salió está en la hoja del avatar. Qué hacer: `onToggleSidebar` y `onOpenNews` ya no existen en AppHeader: quítalas. [AppHeader]
- El buscador ocupa la pantalla en el teléfono — Con el teclado abierto, una ventana flotante no cabía. [Command]
- Llega `compactAs` — Bajo 1024 px un diálogo hecho a mano puede ser hoja o pantalla entera. [Dialog]
- Bajo 1024 px es la hoja de acciones — Filas de 48 px y «Cancelar», como en la app. [DropdownMenu]
- Bajo 1024 px se abre como hoja — Con título, cierre y todo el ancho. `anchored` lo deja como globo. [Popover]
- Nunca una hoja sobre otra — Bajo 1024 px el segundo paso reemplaza al primero y trae «Volver». La cabecera entera se arrastra para cerrar. [Sheet]
- Verde también en la app — Encendido usa el verde de éxito en la web y en el teléfono. Antes la app usaba el color principal del tema. [Switch]
- El punto separa los miles — «25.000» se lee como veinticinco mil. Antes se guardaba 25. La coma sigue siendo el decimal. [NumberField]
- Cabe en un teléfono de 320 — En la app las casillas se encogen un poco para que entren las seis. [InputOtp]
- Pegar un número con prefijo — «+57 300 123 4567» entra completo y, si trae otro prefijo, cambia el país. Antes el prefijo ocupaba el lugar de los últimos dígitos. [PhoneInput]
- Se suma a la hoja de la lista — Dentro de `DataListBlock` y por debajo de 1024 px no abre su propia hoja: sus criterios salen en la de «Filtros». [FilterPanel]
- Los textos con cifra no se cortan — En la app, con cifras o con cuatro opciones, cada segmento toma el ancho que pide su texto. [SegmentedControl]
- Admite un motor propio y llena la pantalla en el teléfono — Con `engine`, la búsqueda responde preguntas, enseña la frase donde aparece lo buscado y corrige lo mal escrito. Por debajo de 1024 px ocupa la pantalla entera y se cierra con «Cancelar». [GlobalSearch]
- Clipper, al centro — Cada rol lleva a Clipper en la pestaña del medio, con un punto si hay una respuesta sin leer. La etiqueta sube a 11 px. [ThemaMobileTabBar]
- Los dos botones, en una línea — En pantalla chica miden lo mismo y van lado a lado. Solo se apilan si el texto no cabe. [ConfirmDialog]
- En pantalla chica: hoja, formulario o pantalla — `compactAs` elige hoja al alto de su contenido, formulario completo o pantalla con «Volver». El pie es una línea con un solo principal y sube con el teclado. [DrawerShell]
- En pantalla chica, una hoja con pie de una línea — Cabecera fija, cuerpo con su scroll y un solo principal. «Cancelar» sube a la cabecera con `compactCancelLabel`. [ModalShell]
- Las mismas opciones que DrawerShell en pantalla chica — Acepta `compactAs`, `compactCancelLabel`, `confirmDiscard` y `compactBack`. [SidePanelShell]
- En pantalla chica, temas y casos son pantallas — «Volver» sube un nivel; antes había una flecha y una X. [AttentionCenter]
- En pantalla chica, una hoja con un solo botón — El pie va en una línea y sube con el teclado. [FeedbackDialog]
- Un bloque en pantalla chica — Por debajo de 1024 px, `ListItemGroup` junta sus filas en un bloque con líneas. Llega `badge`: el estado va con la cifra en escritorio y baja a la línea del detalle en el teléfono. Con `plain`, el grupo deja las filas sin borde en escritorio. [ListItem]
- Sin marco en pantalla chica — Por debajo de 1024 px, `surface="header"` deja título, controles y el bloque de filas, sin una tarjeta alrededor. [TableShell]
- Año a mano y fecha opcional — pickYear elige mes y año de una lista, clearable quita la fecha y Field ya lo puede envolver. Abre en el mes de la fecha guardada. [DatePicker]
- Cabe en una tarjeta — Baja a una segunda línea cuando le falta sitio, también dentro de una tarjeta estrecha en una pantalla grande. [PeriodNavigator]
- En pantalla chica, un botón y una hoja — La principal es el botón redondo de abajo y las demás van al «⋯» de la cabecera, por grupos. `group` y `value` dicen dónde sale cada una. [DataListActionRail]
- Clipper en el menú de abajo — En pantalla chica, Clipper es la pestaña del centro y ya no hay botones suyos sueltos. `config.mobileTabs` admite `onSelect` y `dot`. [AdminShell]
- Sin salirse del margen — Lleva 16 de relleno en todos los anchos y ya no sobresale 4 px en el teléfono. [PanelCard]
- La misma forma que una lista — Por debajo de 1024 px lleva 16 de relleno y la esquina de los bloques de lista. [PanelBox]
- Llega al borde — Por debajo de 1024 px la fila empieza en el margen y se desliza hasta el borde. [FilterTiles]
- Una lista, una forma — Por debajo de 1024 px las filas van en un bloque con líneas y la cabecera cabe en una: buscador y «Filtros» con su cifra. Vistas, orden y «Seleccionar» pasan a la hoja. `filterCount` cuenta los filtros que no usan `FilterPanel`. [DataListBlock]
- En pantalla chica, una pantalla con «Volver» — Un detalle deja de ser una hoja. [DetailDrawer]
- En pantalla chica, «Cancelar» arriba y un botón abajo — Ocupa la hoja completa y pregunta antes de perder lo escrito. [FormDrawer]
- En pantalla chica, «Cancelar» arriba y un solo «Guardar» — Los ajustes ocupan la hoja completa y las páginas de dentro traen «Volver». [SettingsDrawer]
- En pantalla chica, una sola línea — El principal se lleva el ancho; lo demás va en el «⋮». [ActionFooter]

## 2026-12-21

- Web y móvil en la misma ficha — Con la vista Móvil, cada sección conserva su diseño y el botón toma las medidas de la app; los botones de copiar dan la versión de la web o la de la app. [Button]
- Hoja de abajo en pantalla chica — Por debajo de 1024 px los filtros salen en una hoja desde abajo, con «Listo» al pie, como en la app. `FilterPanelAction` cierra la que esté abierta. [FilterPanel]
- En la app por debajo de 1024 px — El marco la pinta abajo con las pestañas del rol (`mobileTabsFor`), las mismas que la app de iOS y Android. «Más» abre el menú entero. Se activa con `config.mobileTabs`. [ThemaMobileTabBar]
- Hoja de abajo en pantalla chica — Por debajo de 1024 px el cajón sube desde abajo, pegado al borde, con un asa que se arrastra para cerrar. Al abrir no levanta el teclado: el foco va a la hoja. Con `onOpenAutoFocus` se sigue eligiendo. [DrawerShell]
- Hoja de abajo en pantalla chica — Por debajo de 1024 px el modal deja de estar centrado: sube desde abajo, a todo el ancho y con asa. `size="full"` se queda igual. [ModalShell]
- Arriba al centro en pantalla chica — Por debajo de 1024 px los avisos salen arriba al centro y se descartan hacia arriba, como en la app. Con `position` se sigue fijando a mano. [ThemaToaster]
- Hoja de abajo en pantalla chica — Por debajo de 1024 px, el «⋮» abre una hoja de acciones con filas de 48 px, como en la app. Lo bloqueado dice por qué debajo. [RowActionsMenu]
- Rótulos con la voz — Los rótulos por defecto ahora hablan con la voz: «Pensando…», «Revisando los datos…» y «No pudimos terminar la respuesta». [AILoader]
- Buscador con «Cancelar» — Por debajo de 1024 px el buscador es más alto, trae «Buscar» en el teclado y «Cancelar» mientras tiene el foco. [DataListBlock]
- «Seleccionar» en pantalla chica — Por debajo de 1024 px las casillas no están siempre a la vista: «Seleccionar» las muestra y «Listo» suelta lo marcado, como en la app. [DataListBlock]
- Sin páginas en pantalla chica — Por debajo de 1024 px se carga al llegar al final, sin paginación: como en la app. [DataListBlock]
- Lista en pantalla chica — Por debajo de 1024 px, toda lista con `renderListItem` se lee como lista, sin `fit`: la misma decisión que la app de iOS y Android. [DataListBlock]

## 2026-12-18

- Piezas nuevas (17): ActionFooter, BarberPiece, BarberScene, ConditionBuilder, DashboardSection, DetailDrawer, FilterTiles, FormDrawer, LogoGrowth, LogoMotion, MetricRow, ModuleShell, PanelBox, PickerField, SettingsDrawer, TaskPanel, TimePicker
- Pasa de Clientes al sistema — El panel de filtros de la lista de clientes pasa al sistema para usarse en cualquier lista. [FilterPanel]
- Una sola fila de ajustes — Reúne las filas que Configuración, Fidelización y el calendario tenían por separado. [Settings]
- Cabe en un teléfono — Si los segmentos no caben, se desplazan por dentro en vez de salirse de la pantalla. [SegmentedControl]
- `onClear` — Para el buscador de la agenda, que se despliega y se cierra con la misma cruz. [SearchField]
- Cabe en un teléfono — Con `fitContent`, si las pestañas no caben la tira se desplaza por dentro en vez de empujar la página. [ThemaTabs]
- Pasan de los módulos al sistema — Las siluetas repetidas de Clientes y Fidelización pasan al sistema. [ScreenSkeletons]
- Cabe en un teléfono — En pantallas angostas el periodo baja a una segunda línea; antes empujaba la página de lado. [PeriodNavigator]
- Una sola pieza — Reemplaza las flechas que el calendario y tres cajones tenían por su cuenta. [PeriodStepper]
- El puntero avisa — Tijeras en el espacio libre, mano abierta solo en lo que se mueve, prohibido donde no cabe; una propuesta que abre cita lleva las tijeras con `intent`. [ResourceDayGrid]
- Cabe en un teléfono — Por debajo de 480 px de ancho la celda aprovecha todo su espacio y centra las cifras: «No trabaja» ya no se sale del borde. [MonthOccupancyGrid]
- Pasa del calendario al sistema — La semana que pintaba el cajón de horarios pasa al sistema. [ShiftWeekCompact]
- Pasa de Fidelización al sistema — Las leyendas de cinco gráficas pasan a ser una sola pieza. [ChartLegend]
- Stat crece — Icono, referencia y color cuando la cifra es una noticia. [InfoCard]
- Pasa de Clientes al sistema — La tarjeta de la ficha del cliente y la de Retención pasan a ser una. [InfoCard]
- Poste de vidrio — Tubo de vidrio, remates de metal y resplandor. Los colores salen del tema; ya no hay marfil ni tinta fijos. Pasa de 24 a 44 px de ancho. [BarberPole]
- Corona y latido — Una corona de marcas gira al revés, la flecha late en el centro y el texto por defecto es el nombre de la marca. La vuelta pasa de 36 a 28 s. [RotatingSeal]
- Llega `meta` — Los datos sueltos del título, para Horarios y Niveles. Todos los módulos del producto quedan sobre este marco. [ModuleShell]
- Sin resultados con salida — `noMatch` dice que los filtros no dejan nada y los quita de un toque. [DataListBlock]
- Llega `tone="danger"` — Devolver dinero, reabrir una nómina y rechazar una ausencia usan el mismo bloque, con el botón en rojo. [FormDrawer]
- Fichas completadas (10): ChartLegend, DetailDrawer, FilterPanel, InfoCard, PanelBox, PeriodStepper, ScreenSkeletons, SearchField, Settings, ShiftWeekCompact

## 2026-12-17

- **Rompe** · `lucide-react` sale del proyecto — Todos los iconos se dibujan con Hugeicons. Qué hacer: Pide el icono al registro con `<ThemaIcon name="…" />`. Si no tiene el concepto, el mismo nombre de lucide está en `@/icons/glyphs`. [ThemaIcon]
- Fichas completadas (225): Accordion, AccountMenu, ActionFab, ActionRailShell, ActionTile, ActivityDropdown, AdminShell, AgentView, AiAgentDrawer, AiAnalyzingState, AIButton, AiGeneratedBadge, AIInsightCard, AILoader, AIPanel, AiSparkGlyph, Alert, AlertDialog, AppHeader, AppSidebar, AreaChart, AttachmentList, AttentionCenter, AttentionStrip, Avatar, Badge, BarberGlyph, BarberlyticsLogo, BarberPole, BarChart, BarList, BorderBeam, Breadcrumbs, ButtonGroup, Calendar, Card, CardSelection, Carousel, ChartCard, ChartShell, ChatActionCard, ChatComposer, ChatPanel, ChatQuestionCard, ChatScreen, ChatThread, ChatVoiceMode, Checkbox, CheckboxCardGroup, Chip, ClipperOrb, Collapsible, ColorPicker, CommentLayer, CommentsPanel, CommentsToggle, CompanyMenu, CompositionDonut, ConfirmActionPopover, ConfirmDialog, ContextMenu, CoverHero, CutLine, DataListActionRail, DataListBlock, DateFilterBar, DatePicker, DateRangePicker, DayStrip, DistributionBar, DonutChart, DrawerActionRail, DrawerSection, DrawerShell, DualDateRangePicker, EChart, EmptyGalleryState, EmptyState, EmptyStateActionButton, Enter, EventCalendar, FeedbackCampaign, FeedbackDialog, FeedbackLauncher, Field, FilePreview, FileUpload, FilterBar, FluidHighlight, Foil, FormSection, Gallery, GlassIcon, GlobalSearch, Grain, GuidedTour, HairBurst, HairCanvas, Halo, Header, Heading, HeatmapChart, HeatmapExplorer, HeatmapMatrix, HoverCard, IconTile, ImageCropper, ImageGrid, ImportCsvPanel, InlineList, Input, InputGroup, InputOtp, JourneyLoop, Kanban, Kbd, KpiCard, Label, LineChart, ListItem, MagicCard, Marquee, MediaPreview, MetricCard, ModalShell, MonthOccupancyGrid, MonthPicker, MovingBorderBeam, MultiSelect, NavRow, NumberField, OptionTile, PageHeader, PageShell, Pagination, PaginationShell, PanelCard, PanelField, PanelQuestion, PanelSubpage, PeriodNavigator, PeriodSelector, PhoneInput, PoleRing, PreviewCard, ProcessCenter, Progress, ProgressRing, QuarterSelector, RadioCardGroup, RadioGroup, RailButton, RailDragHandle, RailOverflowMenu, RailSelectionChip, RailSettingsMenu, RangeSlider, Rating, RecordModal, Resizable, ResourceDayGrid, Reveal, RotatingSeal, RowActionsMenu, RowContextMenu, SaveIndicator, ScrollArea, Scrollspy, SearchableSelect, SectionHeader, SegmentDonut, SegmentedControl, Select, SelectableCard, SelectableRow, SelectMark, Separator, SidebarIconRail, SidePanelShell, SingleSelect, Skeleton, Slider, Sortable, SparklineChart, Spinner, StatusBadge, StatusBadge (animado), Stepper, Switch, Tabla configurable, Table, TableHeaderControls, TableShell, Tabs, TabsNav, Tag, TemplateCatalogDrawer, TemplateTile, Text, Textarea, ThemaCarousel, ThemaIcon, ThemaLogo, ThemaMobileTabBar, ThemaProductHeader, ThemaTabs, ThemaToaster, TicketCard, Tilt, Timeline, TimeSlotGroups, TimeSlotPicker, Toaster / toast(), Toggle, ToggleGroup, Tooltip, Tree, TruncationTooltip, UploadProgress, UploadZone, Utilidades de fecha, Vapor, Vignette, WaffleChart, WorkspaceMenu

## 2026-12-16

- Estados que pasan AA — El texto de los tonos de estado se lee con 4,5:1 en cualquier tema y modo. [Alert, Badge]
- Skeleton en toda la plataforma — Kit con la silueta de cada pieza y el barrido de luz compartido. [Skeleton]
- Spinner solo para acciones — La carga de contenido pasa a skeleton en toda la plataforma. [Spinner]
- Carga con skeleton — loading pinta filas de skeleton con la cabecera quieta. [TableShell]
- Skeleton con su silueta — loadingShape elige barras, línea o dona mientras carga. [ChartCard]
- Skeleton con su silueta — Mientras carga, el skeleton dibuja una línea en vez de barras. [LineChart]
- Estado de carga — loading conserva título e icono y pone skeleton en el número. [MetricCard]
- Skeleton al cargar — Las notificaciones muestran su silueta mientras llegan. [AppHeader]
- Skeleton al cargar — `loading` muestra la silueta de las filas. [DataListBlock]

## 2026-12-15

- Piezas nuevas (2): Vapor, WaffleChart
- Medio anillo — half para avances en el Resumen de Fidelización. [SegmentDonut]
- Vapor y vidrio — El halo de fondo y el vidrio llegan a todas las pantallas desde el marco. [AdminShell]
- Vistas en desplegable — `viewsVariant="select"` para cuando las vistas no caben en una línea. [DataListBlock]

## 2026-12-09

- Al ancho de su texto — El menú y sus submenús miden lo que su texto pide. [AccountMenu]
- Al ancho de su texto — El menú y el submenú miden lo que su texto pide. [CompanyMenu]

## 2026-12-08

- Atajos dentro del selector — presets, preset y onPresetChange: el periodo rápido y el personalizado en un solo filtro. [DateRangePicker]

## 2026-12-02

- Piezas nuevas (1): JourneyLoop

## 2026-11-27

- Piezas nuevas (2): HeatmapExplorer, SegmentDonut
- Tamaño sm — Para la cabecera única de las tablas, a 32 px junto al buscador. [DateRangePicker]
- Total y resaltado — totalColumn, filas resaltadas y bandas atenuadas para HeatmapExplorer. [HeatmapMatrix]

## 2026-11-25

- Piezas nuevas (2): InlineList, PanelField
- La altura de un campo — Los selectores de fecha miden lo mismo que un Input y encajan en las filas de filtros. [DatePicker]
- Anillo más fino — Gráficas más finas en todo el sistema. [DonutChart]
- Anillo continuo — Tramos pegados y leyenda en dos líneas. [CompositionDonut]
- Barra más fina — Gráficas más finas en todo el sistema. [BarList]
- Barra más fina — Leyenda en dos líneas, para tarjetas estrechas. [DistributionBar]
- Pasa al sistema — La tarjeta del panel de la cita se vuelve la familia panel, con PanelCardHead. [PanelCard]
- Pasa al sistema — El título de sección del panel de la cita, como pieza propia. [PanelQuestion]
- Pasa al sistema — La fila que abre otra página del panel, con NavRowLink como enlace. [NavRow]
- Pasa al sistema — Los formularios del panel de la cita (reagendar, enviar recibo) dejan de ser popovers y son páginas del panel. [PanelSubpage]

## 2026-11-24

- Piezas nuevas (1): AttentionCenter

## 2026-10-22

- Semana de un barbero — resource.date: cada columna un día; se arrastra y estira igual. [ResourceDayGrid]

## 2026-10-21

- Dónde se dejó — Cada hilo cuenta su módulo, sección y elemento. [CommentsPanel]
- En toda la plataforma — Se comenta desde la cabecera y cada comentario guarda dónde se dejó. [CommentLayer]
- Botones planos — Las pastillas siguen el estilo plano de los botones, con estados de color. [TimeSlotGroups]

## 2026-10-20

- La última columna se estira — Cuando todas las columnas tienen ancho fijo, la última ocupa lo que sobra. [ResourceDayGrid]

## 2026-10-19

- Marcas por día — marker para «día pesado» o «día suave» según el historial. [MonthOccupancyGrid]
- Sin cifras al azar — Fuera los números inventados y las etiquetas de IA sobre reglas fijas. [AIInsightCard]

## 2026-10-18

- Piezas nuevas (1): ChatActionCard
- Propuestas en el hilo — Las respuestas traen cambios para aplicar y deshacer. [ChatThread]

## 2026-10-17

- La portada de Clipper — La conversación nueva arranca en la portada de la reserva. [ChatScreen]
- La voz de Clipper — appearance="page" sobre la rejilla de puntos, como la reserva. [ChatVoiceMode]

## 2026-10-16

- Piezas nuevas (3): CommentLayer, CommentsPanel, CommentsToggle

## 2026-10-15

- Piezas nuevas (4): ActionTile, SelectableRow, SelectMark, TicketCard
- Pasa al sistema — La tira de días de la reserva se vuelve pieza genérica de agenda. [DayStrip]
- Pasa al sistema — Las horas por franja de la reserva se vuelven pieza genérica. [TimeSlotGroups]
- Pasa al sistema — La portada de la reserva en línea se vuelve pieza genérica con CoverTitle. [CoverHero]

## 2026-10-13

- El orbe ya no se daña — El orbe del botón usa franjas de CSS a tamaño chico y el borde gira. [AIButton]
- Franjas de CSS a tamaño chico — Hasta 28 px el orbe usa franjas de CSS y ya no se ve roto en botones. [ClipperOrb]
- Tijeras con sonido — Las tijeras cruzan cortando la línea del header y el pelo sale de cada corte. [HairBurst]

## 2026-10-09

- Piezas nuevas (2): ClipperOrb, HairBurst
- Más contraste en claro — Las pestañas inactivas se leen mejor sobre fondos claros. [Tabs]
- Toasters con id — Los avisos de la reserva salen dentro de su marco con un toaster propio. [ThemaToaster]
- Solo el orbe — Pasa a ser el orbe de Clipper sin pastilla ni texto, con tooltip. [AiGeneratedBadge]
- Es el orbe pensando — Deja de ser una chispa propia: es ClipperOrb en estado thinking. [AiSparkGlyph]
- La marca es el orbe — La cabecera lleva la marca de Clipper. [AIPanel]
- El orbe de Clipper en la cabecera — La cabecera pasa al orbe único de IA. [AiAgentDrawer]
- Clipper — El orbe único de IA y la voz conversacional llegan al agente. [AgentView]
- sparkles es el orbe — La IA se dibuja con el orbe de Clipper en todo el sistema. [ThemaIcon]

## 2026-10-08

- Piezas nuevas (1): ProgressRing
- Galería en el perfil del barbero — El carrusel cuenta sus fotos y se recorre con el teclado. [Carousel]
- Día sin horas — emptyDay propone otros barberos y la lista de espera. [TimeSlotPicker]
- Fotos en la nota — attachKind="photos" para la reserva: galería o cámara. [ChatComposer]
- Cantidad por opción — quantity con − cantidad + para los productos de la reserva. [ChatQuestionCard]

## 2026-10-07

- Se abre dentro del dispositivo — En la reserva, la pregunta vive dentro del marco del celular o la tablet. [AlertDialog]
- Para la reserva online — day/onDayChange, isDayDisabled, hideUnavailable, loading y size lg. [TimeSlotPicker]

## 2026-10-05

- Piezas nuevas (1): RowContextMenu

## 2026-10-03

- **Rompe** · Se retira `FeedbackPanel` — Un solo diálogo para pedir opinión. Qué hacer: Usa `FeedbackDialog`. [FeedbackDialog]
- Piezas nuevas (2): FeedbackDialog, ProcessCenter
- Rediseño del calendario — Ajustes para la agenda con IA de la barbería. [EventCalendar]
- Estado vacío del sistema — Sin recurso usa el EmptyState con su icono de vidrio. [MediaPreview]
- Sobre el EmptyState del sistema — Hereda el icono de vidrio y los textos del estado vacío general. [EmptyGalleryState]

## 2026-09-30

- Piezas nuevas (7): BarList, CompositionDonut, DistributionBar, FeedbackCampaign, FeedbackLauncher, GuidedTour, PeriodNavigator

## 2026-09-29

- Piezas nuevas (10): ChatComposer, ChatPanel, ChatQuestionCard, ChatScreen, ChatThread, ChatVoiceMode, ImageCropper, MonthOccupancyGrid, ResourceDayGrid, TimeSlotPicker
- La marca abre los ajustes — Con `config.settings`, la marca es el disparador de WorkspaceMenu. [AppSidebar]
- La marca abre los ajustes — El engranaje de la cabecera y el selector de tema pasan al menú de la marca. [WorkspaceMenu]

## 2026-09-23

- Piezas nuevas (15): BarberGlyph, BarberlyticsLogo, BarberPole, CutLine, Enter, Foil, Grain, HairCanvas, Halo, Marquee, PoleRing, Reveal, RotatingSeal, Tilt, Vignette

## 2026-09-22

- **Rompe** · Se retira `AppShell` — La aplicación y la documentación comparten marco. Qué hacer: Monta `AdminShell`. [AdminShell]
- Piezas nuevas (28): AccountMenu, ActionFab, ActivityDropdown, AttentionStrip, ButtonGroup, Collapsible, ContextMenu, DataListActionRail, DataListBlock, EventCalendar, GlassIcon, Heading, HeatmapMatrix, IconTile, Kanban, Kbd, ListItem, MetricCard, Resizable, RowActionsMenu, Sortable, Spinner, TemplateTile, Text, Timeline, Toggle, ToggleGroup, Tree
- Ajustes de la tarjeta — Cabecera, contenido y pie con el mismo margen del sistema. [Card]
- Textos en español — Anterior y Siguiente con text, y el salto con su etiqueta oculta. [Pagination]
- Hijos y pie — Acepta children en vez de option y un footer bajo el lienzo. [ChartShell]
- Media móvil — rolling suaviza las series diarias con días cerrados. [SparklineChart]
- Anchos del sistema — narrow, normal y wide se suman a los anchos de compatibilidad; el aire entre secciones sale del token. [PageShell]

## 2026-09-20

- **Rompe** · Se retiran `SidebarRail`, `PlaygroundSidebar` y `ThemaSubNav` — Repetían lo que ya resuelven el marco y las pestañas. Qué hacer: La navegación lateral la pone `AdminShell`; la secundaria, `ThemaTabs` o `TabsNav`. [AdminShell, TabsNav, ThemaTabs]
- Piezas nuevas (103): Accordion, ActionRailShell, AdminShell, AgentView, AiAgentDrawer, AiAnalyzingState, AIButton, AIInsightCard, AILoader, AIPanel, Alert, AlertDialog, AppHeader, AreaChart, AttachmentList, Avatar, Badge, BarChart, BorderBeam, Calendar, Card, CardSelection, Carousel, ChartCard, ChartShell, Checkbox, CheckboxCardGroup, Chip, ConfirmActionPopover, DateFilterBar, DatePicker, DateRangePicker, DonutChart, DrawerActionRail, DualDateRangePicker, EChart, EmptyGalleryState, EmptyState, EmptyStateActionButton, FilePreview, FileUpload, FluidHighlight, Gallery, Header, HeatmapChart, HoverCard, ImageGrid, ImportCsvPanel, Input, InputGroup, KpiCard, Label, LineChart, MagicCard, MediaPreview, MonthPicker, MovingBorderBeam, OptionTile, PageHeader, PageShell, Pagination, PeriodSelector, PreviewCard, Progress, QuarterSelector, RadioCardGroup, RadioGroup, RailButton, RailDragHandle, RailOverflowMenu, RailSelectionChip, RailSettingsMenu, RangeSlider, SaveIndicator, ScrollArea, SectionHeader, SegmentedControl, Select, SelectableCard, Separator, SidebarIconRail, Skeleton, Slider, SparklineChart, StatusBadge, StatusBadge (animado), Switch, Tabla configurable, Table, TableHeaderControls, TableShell, Tabs, Tag, Textarea, ThemaCarousel, ThemaIcon, ThemaLogo, ThemaToaster, Toaster / toast(), Tooltip, UploadProgress, UploadZone, Utilidades de fecha
- Rail fijo y panel deslizante — Plegar deja de encoger el panel: lo aparta y descubre el rail. [AppSidebar]
- Cambiar es un submenú — El cambio de empresa sale al lado en vez de sustituir el menú. [CompanyMenu]
