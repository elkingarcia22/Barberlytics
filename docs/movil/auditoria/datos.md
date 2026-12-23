# Auditoría · Datos y contenido

Cada ficha se miró a 375 y 320 px en las dos caras: la de la web con pantalla chica y la de la app. «Web» es siempre la web
en el teléfono. Cada fila dice en qué cara estaba el problema.

Decisiones tomadas aquí, para no volver a discutirlas:

- **Lo que se corta es el dibujo, no el nombre.** Si un nombre no cabe junto a su barra, va encima. Un archivo se corta por el
  medio, para que se vea la extensión. Un error se lee entero.
- **Lo que se abre lleva flecha.** No hay puntero que lo descubra. Sin flecha, solo se lee.
- **Un globo se abre con un toque** (`useTapTooltip`). Dentro de una fila que se toca, manda la fila.
- **Nada de instrucciones de ratón o teclado** con el dedo: ni «arrastra», ni números de atajo, ni marcas que salen al pasar.
- **Una pieza que no va enseña la que la reemplaza**, viva, en su ficha (`src/docs/mobile/appStandIns.ts`).

Donde se ve en la doc: `#/guides/tableros` y `#/guides/formularios`, sección «En móvil», y la ficha de cada pieza.

## Datos

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `JourneyLoop` | Se usa igual: cada tramo se toca | Nada | Nada | no hacía falta |
| `Kanban` | No va: en la app, una lista con filtros por estado | La doc no enseñaba qué la reemplaza. En la web, columnas con deslizamiento lateral | Ficha con su sustituta viva; en la app no se construye | hecho |
| `ListItem` | Se usa igual (la lleva «listas») | Nada nuevo a 375 y 320 | Nada | no hacía falta |
| `ProgressRing` | Se usa igual: solo se lee | Nada | Nada | no hacía falta |
| `RowActionsMenu` | Se transforma: menú del sistema en la app | Nada | Nada | no hacía falta |
| `RowContextMenu` | Se transforma: mantener pulsado | Nada | Nada | no hacía falta |
| `Sortable` | Se transforma: arrastrar desde el asa | Nada | Nada | no hacía falta |
| `StatusBadge` | Se usa igual | El globo de `hint` no abría con el dedo | Un toque lo abre; dentro de una fila manda la fila | hecho |
| StatusBadge animado | La reemplaza StatusBadge | Nada | Nada | no hacía falta |
| `TableConfig` | No va: no hay columnas que configurar | La doc no enseñaba qué la reemplaza | Ficha con la lista como sustituta | hecho |
| `TableHeaderControls` | Se transforma: buscar arriba, filtros en hoja | En la app mide 32, pero su zona de toque llega a 44 | Nada | no hacía falta |
| `TableShell` | Se transforma: la tabla es lista | Nada | Nada | no hacía falta |
| `TicketCard` | Se usa igual | Nada | Nada | no hacía falta |
| `Timeline` | Se usa igual | A dos lados, las fechas se salían del margen a 375 y 320 | Bajo 1024 px va siempre a un lado; la fecha baja si no cabe | hecho |
| `Tree` | No va: un nivel por pantalla | La doc no enseñaba qué la reemplaza | Ficha con ListItem como sustituta | hecho |

## Gráficas

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `AreaChart` | Se transforma: el dedo recorre y la cifra sale arriba | Web: miles con coma y globo fuera de pantalla | Cifras en el idioma activo y globo que no se sale | hecho |
| `BarChart` | Se transforma | Web: rótulos largos montados | Con nombres largos las barras se acuestan bajo 1024 px | hecho |
| `BarList` | Se usa igual: tocar la fila abre su detalle | Web: nombres cortados. App: nada decía que la fila se abre | Nombre entero sobre la barra; flecha en la app | hecho |
| `ChartCard` | Se transforma: una por fila | Web: título cortado y acciones encima | Título entero y acciones en otra línea | hecho |
| `ChartLegend` | Se transforma: se toca y marca su parte | Nada | Nada | no hacía falta |
| `ChartShell` | Se usa igual | App: un mapa de calor cargaba con silueta de barras | Silueta de rejilla | hecho |
| `CompositionDonut` | Se usa igual | Nada | Nada | no hacía falta |
| `DistributionBar` | Se usa igual | Web: «58%» sin espacio | « %», como el resto | hecho |
| `DonutChart` | La reemplaza CompositionDonut | Web: rótulos alrededor cortados | Leyenda abajo con su porcentaje | hecho |
| `EChart` | No va: la app dibuja la suya | Web: miles con coma | Cifras en el idioma activo | hecho |
| `HeatmapChart` | Se transforma: tocar una celda la dice arriba | Web: nombres de columna montados. Doc: decía «verde es poco, rojo es mucho» y la escala es de un color | Nombres inclinados, silueta de carga y pie corregido | hecho |
| `HeatmapExplorer` | No va: exploración de escritorio | La doc no enseñaba qué la reemplaza | Ficha con HeatmapChart como sustituta | hecho |
| `HeatmapMatrix` | No va: la reemplaza HeatmapChart | Web: el globo no abría con el dedo, nombres cortados, celdas bajas | Toque abre el globo, nombres en varias líneas, celdas de 44 | hecho |
| `KpiCard` | La reemplaza MetricCard | Nada | Nada | no hacía falta |
| `LineChart` | La reemplaza AreaChart | Miles con coma | Cifras en el idioma activo | hecho |
| `MetricCard` | Se usa igual: tocarla abre su detalle | Rótulo cortado; el «?» de la web no abría con el dedo; en la app nada decía que se abre | Rótulo en dos líneas, toque en el «?», flecha en la app | hecho |
| `SegmentDonut` | Se usa igual | Nada | Nada | no hacía falta |
| `SparklineChart` | Se usa igual: solo se lee | Nada | Nada | no hacía falta |
| `WaffleChart` | Se usa igual | Nada | Nada | no hacía falta |

## Bloques

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `ActionFooter` | Se transforma: botones a lo ancho (la lleva «hojas») | Nada | Nada | no hacía falta |
| `DashboardSection` | Se transforma: una columna | Nada | Nada | no hacía falta |
| `DataListBlock` | Se transforma: lista que carga al bajar, sin paginador | El ejemplo de la web dejaba el nombre en una letra a 320: barra, cifra e insignia a su lado | En pantalla chica el ejemplo deja la cifra y quita la barra | hecho |
| `DetailDrawer` | Se transforma: pantalla u hoja (la lleva «hojas») | Nada | Nada | no hacía falta |
| `FilterTiles` | Se transforma: tira que se desliza | Nada: que se salga del borde es la señal de que sigue | Nada | no hacía falta |
| `FormDrawer` | Se transforma: hoja o pantalla (la lleva «hojas») | Nada | Nada | no hacía falta |
| `MetricRow` | Se transforma: dos por fila | Web: una cifra por fila, 400 px antes de la lista. App: igual si llevaban anillo | Dos por fila; si son impares, la primera a lo ancho. En media fila no van icono ni gráfica al lado | hecho |
| `ModuleShell` | Se transforma: cabecera de la pantalla | Web: descripción cortada | Salta de línea (viene de PageHeader) | hecho |
| `PickerField` | Se transforma: abre una pantalla para elegir | Con varios elegidos la línea se corta; al lado dice cuántos son | Nada | no hacía falta |
| `SettingsDrawer` | Se transforma: pantalla de ajustes (la lleva «hojas») | Nada | Nada | no hacía falta |
| `TaskPanel` | Se transforma | Nada | Nada | no hacía falta |

## Estructura

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `AccountMenu` | Se transforma: pantalla de cuenta | Web a 320: una sucursal larga se corta en el botón; el menú la dice entera | Nada | no hacía falta |
| `AdminShell` | Se transforma: pestañas abajo | Nada (la lleva «cabecera») | Nada | no hacía falta |
| `AgentView` | No va: la reemplaza ChatScreen | La doc no enseñaba qué la reemplaza | Ficha con ChatScreen como sustituta | hecho |
| `AppHeader` | La reemplaza la cabecera de la pantalla | Nada (la lleva «cabecera») | Nada | no hacía falta |
| `AppSidebar` | No va: pestañas abajo | Nada: la doc ya enseña las pestañas | Nada | no hacía falta |
| `CompanyMenu` | La reemplaza AccountMenu | Nada | Nada | no hacía falta |
| `CoverHero` | Se transforma | Nada | Nada | no hacía falta |
| `Header` | No va: la reemplaza la cabecera de la pantalla | Web: el margen y el campo de búsqueda no cabían a 375 | Margen de pantalla y búsqueda solo en escritorio; sustituta en su ficha | hecho |
| `InfoCard` | Se usa igual | Nada | Nada | no hacía falta |
| `NavRow` | Se usa igual: tocar abre | App a 320: el detalle se corta; el título, no | Nada: es la regla de quién cede en una fila | no hacía falta |
| `PageShell` | La reemplaza ModuleShell | Nada | Nada | no hacía falta |
| `PanelBox` | Se usa igual | Nada | Nada | no hacía falta |
| `PanelCard` | Se usa igual | Nada | Nada | no hacía falta |
| `PanelQuestion` | Se transforma: opciones a lo ancho | Nada | Nada | no hacía falta |
| `PanelSubpage` | Se transforma: entra de lado | Nada | Nada | no hacía falta |
| `ProcessCenter` | Se transforma: pantalla | Web: el error se cortaba | El error se lee entero | hecho |
| `Resizable` | No va: una pantalla detrás de otra | La doc no enseñaba qué la reemplaza | Ficha con ListItem como sustituta | hecho |
| `SidebarIconRail` | No va: pestañas abajo | Nada: la doc ya lo enseña | Nada | no hacía falta |
| `WorkspaceMenu` | No va: la cuenta tiene su pantalla | Nada: la doc ya lo enseña | Nada | no hacía falta |

## Fotos

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `EmptyGalleryState` | Se usa igual | Nada | Nada | no hacía falta |
| `Gallery` | Se usa igual: tocar abre el visor | Nada | Nada | no hacía falta |
| `ImageGrid` | Se usa igual | Web: títulos en dos letras, una miniatura por pantalla y la marca de elegir solo al pasar el puntero | Tres por fila, nombres en dos líneas y marca siempre visible con el dedo | hecho |
| `MediaPreview` | Se transforma: visor a pantalla completa | Nada | Nada | no hacía falta |
| `PreviewCard` | Se usa igual | Web: título cortado por el precio y marca invisible con el dedo | El dato baja de línea; marca visible | hecho |
| `ThemaCarousel` | La reemplaza Carousel | Nada | Nada | no hacía falta |

## Archivos

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `AttachmentList` | Se usa igual | Web: el nombre perdía la extensión | Se corta por el medio, como ya hacía la app | hecho |
| `FilePreview` | Se usa igual | Web: el nombre perdía la extensión | Se corta por el medio | hecho |
| `FileUpload` | Se transforma: cámara, fotos o archivos | Nada en pantalla. No se abrió la cámara de un teléfono real | Nada | no hacía falta |
| `ImageCropper` | Se transforma: recorte del sistema | Nada en pantalla. No se abrió en un teléfono real | Nada | no hacía falta |
| `ImportCsvPanel` | No va: importar se hace en el computador | Web: error cortado y poco sitio. Doc sin sustituta | Error entero, relleno de tarjeta; la ficha dice por qué no va | hecho |
| `UploadProgress` | Se usa igual | Web: el motivo del error se cortaba | Se lee entero | hecho |
| `UploadZone` | No va: la reemplaza FileUpload | Web: pedía «arrastra» en el teléfono si la pantalla pasaba su texto | Bajo 1024 px dice «Toca para elegir…»; `tapText` lo cambia | hecho |

## Clipper

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `AiAgentDrawer` | No va: la reemplaza ChatScreen. Sin uso en el producto | La doc no enseñaba qué la reemplaza | Ficha con sustituta | hecho |
| `AiAnalyzingState` | Se usa igual | Nada | Nada | no hacía falta |
| `AiButton` | Se usa igual | Nada | Nada | no hacía falta |
| `AiGeneratedBadge` | Se transforma: el orbe solo | Web: el globo no abría con el dedo | Un toque lo abre | hecho |
| `AiInsightCard` | Se usa igual | Nada | Nada | no hacía falta |
| `AiLoader` | La reemplaza AiAnalyzingState | Nada | Nada | no hacía falta |
| `AiPanel` | Se usa igual | Nada | Nada | no hacía falta |
| `AiSparkGlyph` | Se usa igual: no se toca | Nada | Nada | no hacía falta |
| `ChatActionCard` | Se usa igual: aplicar o descartar | Nada | Nada | no hacía falta |
| `ChatComposer` | Se transforma: pegado al teclado | Nada | Nada | no hacía falta |
| `ChatPanel` | La reemplaza ChatScreen | Nada | Nada | no hacía falta |
| `ChatQuestionCard` | Se usa igual: tocar responde | Web: números de atajo sin teclado | No salen con el dedo | hecho |
| `ChatScreen` | Se usa igual | Nada | Nada | no hacía falta |
| `ChatThread` | Se usa igual | Nada | Nada | no hacía falta |
| `ChatVoiceMode` | Se usa igual: pantalla propia | Nada | Nada | no hacía falta |
| `Chip` | Se usa igual | Web: 32 de alto sin zona de toque y tonos con poco contraste | Toque de 44 y texto legible | hecho |
| `ClipperOrb` | Se usa igual: no se toca | Nada: el halo se sale a propósito | Nada | no hacía falta |
| `SaveIndicator` | Se usa igual | Nada | Nada | no hacía falta |

## Atmósfera

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `BarberGlyph` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `Enter` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `Grain` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `HairBurst` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `Halo` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `LogoMotion` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `Vapor` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `Vignette` | Se usa igual: adorno, no se toca | Nada | Nada | no hacía falta |
| `BarberPiece` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `BarberPole` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `BarberScene` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `CutLine` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `Foil` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `HairCanvas` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `LogoGrowth` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `Marquee` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `PoleRing` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `RotatingSeal` | No va: solo para la página de presentación | Nada: su ficha ya lo dice | Nada | no hacía falta |
| `Reveal` | La reemplaza Enter | Nada | Nada | no hacía falta |
| `Tilt` | No va: sigue al cursor | Nada: la doc ya lo dice | Nada | no hacía falta |

## Utilidad y texto

| pieza | respuesta de la regla 1 | qué estaba mal | qué se hizo | estado |
|---|---|---|---|---|
| `ActionTile` | Se usa igual | Nada | Nada | no hacía falta |
| `IconTile` | Se usa igual: no se toca | Nada | Nada | no hacía falta |
| `PageHeader` | Se transforma: título en la cabecera | Web: descripción cortada | Salta de línea bajo 1024 px | hecho |
| `SectionHeader` | Se usa igual | Web: con botón, la descripción quedaba en una columna de 110 px | La descripción va debajo, a lo ancho | hecho |
| `Tag` | Se usa igual | Tonos con poco contraste | Color de texto de su estado | hecho |
| `Heading` | Se usa igual | Nada: solo se corta si se pide `truncate` | Nada | no hacía falta |
| `Text` | Se usa igual | Web y app: verde, naranja y rojo de estado no se leían bien como texto | Color de texto de su estado | hecho |

## Visto en zonas de otros chats

| pieza | qué pasa | de quién es |
|---|---|---|
| `SelectableCard`, `CheckboxCardGroup` | Web: la marca de elegir solo salía al pasar el puntero. Corregido: con el dedo o bajo 1024 px se ve siempre, y la insignia ya no queda debajo | Hecho aquí, por encargo |
| Configuración › Marca | La zona del logo pasa su texto de escritorio. En el teléfono ya dice «Toca para elegir un archivo»; con `tapText` podría decir «Toca para elegir el logo» | Pantallas de operación |
