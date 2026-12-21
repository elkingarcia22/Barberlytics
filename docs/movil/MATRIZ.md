# Vaho en móvil · matriz de paridad

Generada con `npm run movil:matriz` desde `ai-tools/catalog.json` y `scripts/lib/movilClasificacion.mjs`.
No se edita a mano: se corrige la clasificación y se regenera. Plan en `docs/MOVIL_PLAN.md`.

Es la **primera pasada** (fase 1): una clase y una ola por pieza para medir el trabajo y ordenarlo.
La ficha de investigación de cada pieza (`docs/movil/piezas/<id>.md`, fase 4) puede cambiarla.

## Resumen

**256 piezas del catálogo** y **15 nuevas solo de móvil**.

| Clase | Piezas |
|---|---|
| Igual | 85 |
| Se transforma | 112 |
| Nativa del sistema | 18 |
| Solo web | 41 |
| Solo móvil (nueva) | 15 |

### Por ola

| Ola | Qué | Piezas | S | M | L |
|---|---|---|---|---|---|
| A | Esqueleto | 25 | 5 | 15 | 5 |
| B | Primitivos | 33 | 27 | 6 | 0 |
| C | Formularios | 33 | 21 | 12 | 0 |
| D | Listas | 19 | 7 | 9 | 3 |
| E | Fechas y agenda | 17 | 5 | 9 | 3 |
| F | Datos y gráficas | 20 | 9 | 9 | 2 |
| G | Paneles y bloques | 39 | 11 | 23 | 5 |
| H | IA y chat | 16 | 4 | 8 | 4 |
| I | Solo móvil | 16 | 4 | 8 | 4 |
| J | Atmósfera | 11 | 8 | 2 | 1 |
| núcleo | Lógica compartida (fase 2) | 1 | 1 | 0 | 0 |

S: horas · M: un par de días · L: una semana o más, con investigación larga.

### Por app

Cuántas piezas pide cada app (una pieza puede servir a varias).

| App | Piezas | Solo esa app |
|---|---|---|
| barbero | 202 | 0 |
| dueño | 221 | 21 |
| cliente | 110 | 6 |

Sin app que la pida todavía: `barber-glyph`.

## Ola A · Esqueleto

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| ConfirmActionPopover `confirm-action-popover` | action-rail | Se transforma | S | barbero, dueño | Alerta nativa o hoja de acciones, no un globo anclado | `alert-dialog`, `action-sheet` |
| ModuleShell `module-shell` | blocks | Se transforma | L | barbero, dueño | Pantalla de la pila con cabecera grande; las pestañas del módulo como control segmentado | `screen-header`, `thema-tabs` |
| AccountMenu `account-menu` | layout | Se transforma | M | barbero, dueño | La foto en la cabecera abre la pantalla de cuenta (quién soy, sucursal, rol) |  |
| AdminShell `admin-shell` | layout | Se transforma | L | barbero, dueño | Pestañas nativas + pila de pantallas; no hay menú lateral | `thema-mobile-tab-bar`, `screen-header` |
| AppHeader `app-header` | layout | Se transforma | M | barbero, dueño | La cabecera nativa de la pila: título, atrás y acciones | `screen-header` |
| CompanyMenu `company-menu` | layout | Se transforma | M | dueño | Cambiar de barbería o sucursal: hoja con la lista desde la cabecera | `bottom-sheet` |
| PageShell `page-shell` | layout | Se transforma | M | barbero, dueño, cliente | Scroll del sistema con área segura, teclado y deslizar para actualizar | `pull-to-refresh` |
| TabsNav `tabs-nav` | navigation | Se transforma | S | barbero, dueño | Control segmentado o pestañas superiores | `segmented-control` |
| ThemaMobileTabBar `thema-mobile-tab-bar` | navigation | Nativa del sistema | M | barbero, dueño, cliente | Las pestañas de abajo del sistema (Expo Router Native Tabs) |  |
| ThemaTabs `thema-tabs` | navigation | Se transforma | M | barbero, dueño | Control segmentado nativo en iOS; pestañas superiores de Material en Android | `segmented-control` |
| ConfirmDialog `confirm-dialog` | overlays | Nativa del sistema | S | barbero, dueño, cliente | Alerta del sistema con la voz de Vaho | `alert-dialog` |
| DrawerShell `drawer-shell` | overlays | Se transforma | L | barbero, dueño, cliente | Hoja con alturas o pantalla modal | `bottom-sheet` |
| ModalShell `modal-shell` | overlays | Se transforma | M | barbero, dueño, cliente | Hoja; pantalla completa si es un formulario largo | `bottom-sheet` |
| SidePanelShell `side-panel-shell` | overlays | Se transforma | M | barbero, dueño | Pantalla en la pila: el panel de la cita es una pantalla |  |
| AlertDialog `alert-dialog` | ui | Nativa del sistema | S | barbero, dueño, cliente | Alerta del sistema (UIAlertController / AlertDialog) |  |
| Dialog `dialog` | ui | Se transforma | M | barbero, dueño, cliente | Hoja inferior | `bottom-sheet` |
| DropdownMenu `dropdown-menu` | ui | Nativa del sistema | M | barbero, dueño, cliente | Menú del sistema (UIMenu / DropdownMenu de Compose) |  |
| Popover `popover` | ui | Se transforma | M | barbero, dueño | Hoja pequeña o menú; en iPad, globo real | `bottom-sheet` |
| Sheet `sheet` | ui | Se transforma | L | barbero, dueño, cliente | Es la hoja inferior con alturas | `bottom-sheet` |
| Tabs `tabs` | ui | Se transforma | M | barbero, dueño, cliente | Control segmentado o pestañas superiores | `thema-tabs` |
| PageHeader `page-header` | utility | Se transforma | M | barbero, dueño | Cabecera grande nativa que se pliega al hacer scroll | `screen-header` |
| **bottom-sheet** (nueva) | — | Solo móvil (nueva) | L | barbero, dueño, cliente | La hoja inferior con alturas (media, completa): sustituye a modales y drawers |  |
| **action-sheet** (nueva) | — | Solo móvil (nueva) | S | barbero, dueño, cliente | Elegir una acción entre varias desde abajo |  |
| **screen-header** (nueva) | — | Solo móvil (nueva) | M | barbero, dueño, cliente | La cabecera de pantalla: título grande que se pliega en iOS, barra de Material en Android |  |
| **keyboard-footer** (nueva) | — | Solo móvil (nueva) | M | barbero, dueño, cliente | El pie con el botón principal que sube con el teclado |  |

## Ola B · Primitivos

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| AIButton `ai-button` | ai | Igual | S | barbero, dueño | Mismo botón de IA | `button` |
| Chip `chip` | ai | Igual | S | barbero, dueño, cliente | Misma pastilla, con blanco táctil completo |  |
| ProgressRing `progress-ring` | data-display | Igual | S | barbero, dueño, cliente | Mismo anillo, en SVG nativo |  |
| StatusBadge `status-badge` | data-display | Igual | S | barbero, dueño, cliente | Mismo vocabulario de estado |  |
| StatusBadge (animado) `status-badge-animated` | data-display | Igual | S | barbero, dueño | La transición con Reanimated |  |
| EmptyState `empty-state` | feedback | Igual | S | barbero, dueño, cliente | Mismo vacío |  |
| EmptyStateActionButton `empty-state-action-button` | feedback | Igual | S | barbero, dueño, cliente | Mismo botón |  |
| ScreenSkeletons `screen-skeletons` | feedback | Igual | M | barbero, dueño, cliente | Mismas siluetas, con las formas de las pantallas móviles |  |
| Spinner `spinner` | feedback | Nativa del sistema | S | barbero, dueño, cliente | Indicador de actividad del sistema, en el tono de Vaho |  |
| ThemaToaster `thema-toaster` | feedback | Se transforma | M | barbero, dueño, cliente | Aviso arriba, dentro del área segura, con háptico | `haptics` |
| GlassIcon `glass-icon` | icons | Igual | M | barbero, dueño, cliente | Misma ilustración, en SVG nativo |  |
| ThemaIcon `thema-icon` | icons | Igual | S | barbero, dueño, cliente | Mismo registro concepto → icono, con el paquete de Hugeicons para React Native |  |
| EmptyGalleryState `empty-gallery-state` | media | Igual | S | barbero, dueño | Mismo vacío |  |
| Heading `heading` | typography | Igual | S | barbero, dueño, cliente | Mismos niveles; crecen con la letra grande del sistema |  |
| Text `text` | typography | Igual | S | barbero, dueño, cliente | Mismos ejes; crecen con la letra grande del sistema |  |
| Accordion `accordion` | ui | Igual | M | barbero, dueño, cliente | Mismas secciones plegables |  |
| Alert `alert` | ui | Igual | S | barbero, dueño, cliente | Mismo aviso en línea |  |
| Avatar `avatar` | ui | Igual | S | barbero, dueño, cliente | Mismo avatar |  |
| Badge `badge` | ui | Igual | S | barbero, dueño, cliente | Misma etiqueta |  |
| BarberlyticsLogo `barberlytics-logo` | ui | Igual | S | barbero, dueño, cliente | Mismo logo en SVG nativo |  |
| Button `button` | ui | Igual | M | barbero, dueño, cliente | Mismas variantes; blanco de 44 pt / 48 dp, estado pulsado y háptico ligero | `haptics` |
| ButtonGroup `button-group` | ui | Igual | S | barbero, dueño | Mismo grupo |  |
| Card `card` | ui | Igual | S | barbero, dueño, cliente | Misma superficie |  |
| Collapsible `collapsible` | ui | Igual | S | barbero, dueño, cliente | Mismo desplegable |  |
| FluidHighlight `fluid-highlight` | ui | Se transforma | S | barbero, dueño | El indicador que se desliza, con Reanimated |  |
| Progress `progress` | ui | Igual | S | barbero, dueño, cliente | Misma barra |  |
| Separator `separator` | ui | Igual | S | barbero, dueño, cliente | Misma línea (hairline) |  |
| Skeleton `skeleton` | ui | Igual | S | barbero, dueño, cliente | Mismo marcador con el barrido compartido |  |
| Toaster / toast() `sonner` | ui | Se transforma | M | barbero, dueño, cliente | Aviso arriba con háptico | `thema-toaster` |
| IconTile `icon-tile` | utility | Igual | S | barbero, dueño, cliente | Misma baldosa |  |
| SectionHeader `section-header` | utility | Igual | S | barbero, dueño, cliente | Cabecera de sección de lista |  |
| Tag `tag` | utility | Igual | S | barbero, dueño, cliente | Misma etiqueta |  |
| **haptics** (nueva) | — | Solo móvil (nueva) | S | barbero, dueño, cliente | Tokens de háptico: éxito, aviso, error, selección, toque |  |

## Ola C · Formularios

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| FormDrawer `form-drawer` | blocks | Se transforma | M | barbero, dueño | Hoja o pantalla modal con el botón sobre el teclado | `bottom-sheet`, `keyboard-footer` |
| PickerField `picker-field` | blocks | Se transforma | M | barbero, dueño, cliente | Fila que abre una pantalla de selección con búsqueda |  |
| RangeSlider `range-slider` | date | Se transforma | M | dueño | Dos pulgares grandes con háptico en cada paso | `haptics` |
| ColorPicker `color-picker` | forms | Nativa del sistema | M | dueño | Selector de color del sistema en iOS; propio en Android |  |
| Field `field` | forms | Igual | M | barbero, dueño, cliente | Mismo envoltorio; el error se anuncia al lector de pantalla |  |
| FormSection `form-section` | forms | Se transforma | S | barbero, dueño | Grupo de lista insertado, como en Ajustes |  |
| InputOtp `input-otp` | forms | Igual | M | barbero, dueño, cliente | Autocompleta el código del SMS (oneTimeCode / SMS Retriever) |  |
| MultiSelect `multi-select` | forms | Se transforma | M | barbero, dueño | Pantalla de selección con casillas y búsqueda |  |
| NumberField `number-field` | forms | Se transforma | S | barbero, dueño | Teclado numérico; − y + grandes |  |
| PhoneInput `phone-input` | forms | Se transforma | M | barbero, dueño, cliente | Teclado de teléfono, autocompletar y país en pantalla de selección |  |
| Rating `rating` | forms | Igual | S | cliente | Mismas estrellas, más grandes, con háptico | `haptics` |
| SearchableSelect `searchable-select` | forms | Se transforma | M | barbero, dueño, cliente | Pantalla de selección con búsqueda | `search-field` |
| SingleSelect `single-select` | forms | Se transforma | M | barbero, dueño, cliente | Menú nativo si son pocas opciones; si no, pantalla de selección | `dropdown-menu` |
| Stepper `stepper` | navigation | Se transforma | S | cliente | Progreso compacto arriba («Paso 2 de 4») |  |
| CardSelection `card-selection` | selection | Igual | S | barbero, dueño, cliente | Mismas tarjetas, en una columna |  |
| CheckboxCardGroup `checkbox-card-group` | selection | Igual | S | barbero, dueño, cliente | Mismas tarjetas, en una columna |  |
| OptionTile `option-tile` | selection | Igual | S | barbero, dueño, cliente | Mismo tile |  |
| RadioCardGroup `radio-card-group` | selection | Igual | S | barbero, dueño, cliente | Mismas tarjetas |  |
| SegmentedControl `segmented-control` | selection | Nativa del sistema | S | barbero, dueño, cliente | Control segmentado del sistema |  |
| SelectableCard `selectable-card` | selection | Igual | S | barbero, dueño, cliente | Misma tarjeta |  |
| SelectableRow `selectable-row` | selection | Igual | S | barbero, dueño, cliente | Misma fila |  |
| SelectMark `select-mark` | selection | Igual | S | barbero, dueño, cliente | Misma marca |  |
| Checkbox `checkbox` | ui | Se transforma | S | barbero, dueño, cliente | Casilla de 24 con blanco de 44; en Android, la de Material |  |
| Input `input` | ui | Igual | M | barbero, dueño, cliente | Mismo campo; tipo de teclado, autocompletar y «Siguiente» del teclado |  |
| InputGroup `input-group` | ui | Igual | S | barbero, dueño | Mismo campo con complementos |  |
| Label `label` | ui | Igual | S | barbero, dueño, cliente | Misma etiqueta |  |
| RadioGroup `radio-group` | ui | Se transforma | S | barbero, dueño, cliente | Lista con marca de elegido en iOS; radio de Material en Android |  |
| Select `select` | ui | Se transforma | M | barbero, dueño, cliente | Menú del sistema o pantalla de selección | `single-select` |
| Slider `slider` | ui | Nativa del sistema | S | barbero, dueño | Slider del sistema |  |
| Switch `switch` | ui | Nativa del sistema | S | barbero, dueño, cliente | Interruptor del sistema |  |
| Textarea `textarea` | ui | Igual | S | barbero, dueño, cliente | Mismo campo; crece con el texto |  |
| Toggle `toggle` | ui | Igual | S | barbero, dueño | Mismo botón de dos estados |  |
| ToggleGroup `toggle-group` | ui | Se transforma | S | barbero, dueño | Control segmentado | `segmented-control` |

## Ola D · Listas

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| RailSelectionChip `rail-selection-chip` | action-rail | Se transforma | S | barbero, dueño | El título de la pantalla en modo selección («3 seleccionadas») con «Listo» | `screen-header` |
| DataListBlock `data-list-block` | blocks | Se transforma | L | barbero, dueño | Lista con búsqueda nativa, filtros en hoja y filas deslizables; sin columnas | `list-item`, `swipe-row`, `filter-panel`, `search-field`, `pull-to-refresh` |
| FilterTiles `filter-tiles` | blocks | Se transforma | M | barbero, dueño | Chips con su cifra en una fila con scroll horizontal | `chip` |
| ListItem `list-item` | data-display | Igual | M | barbero, dueño, cliente | La pieza base de toda lista móvil; blanco táctil de la fila entera |  |
| RowActionsMenu `row-actions-menu` | data-display | Nativa del sistema | S | barbero, dueño | Menú nativo del botón «⋯» de la fila | `dropdown-menu` |
| RowContextMenu `row-context-menu` | data-display | Nativa del sistema | M | barbero, dueño | Pulsación larga con vista previa: el menú contextual del sistema | `context-menu` |
| Sortable `sortable` | data-display | Se transforma | M | dueño | Reordenar con pulsación larga y háptico al soltar | `haptics` |
| TableHeaderControls `table-header-controls` | data-display | Se transforma | S | barbero, dueño | «Seleccionar» en la cabecera abre el modo selección de la lista | `screen-header` |
| TableShell `table-shell` | data-display | Se transforma | M | barbero, dueño | Sección de lista con título y su estado vacío | `list-item` |
| FilterBar `filter-bar` | forms | Se transforma | M | barbero, dueño | Búsqueda en la cabecera y chips debajo | `search-field`, `chip` |
| FilterPanel `filter-panel` | forms | Se transforma | L | barbero, dueño | Hoja «Filtros» con contador y «Ver N resultados» | `bottom-sheet` |
| NavRow `nav-row` | layout | Igual | S | barbero, dueño, cliente | Fila con flecha: la forma natural de navegar en el teléfono |  |
| GlobalSearch `global-search` | navigation | Se transforma | L | barbero, dueño | Pantalla de búsqueda con la barra nativa | `search-field` |
| PaginationShell `pagination-shell` | navigation | Se transforma | S | barbero, dueño | Carga al llegar al final de la lista |  |
| SearchField `search-field` | navigation | Nativa del sistema | M | barbero, dueño, cliente | Barra de búsqueda del sistema |  |
| ContextMenu `context-menu` | ui | Nativa del sistema | M | barbero, dueño | Menú contextual del sistema con pulsación larga |  |
| Pagination `pagination` | ui | Se transforma | S | barbero, dueño | Carga al final de la lista | `pagination-shell` |
| **swipe-row** (nueva) | — | Solo móvil (nueva) | M | barbero, dueño | Acciones al deslizar una fila, siempre con alternativa visible |  |
| **pull-to-refresh** (nueva) | — | Solo móvil (nueva) | S | barbero, dueño, cliente | Deslizar hacia abajo para actualizar |  |

## Ola E · Fechas y agenda

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| DateFilterBar `date-filter-bar` | date | Se transforma | M | dueño | Chip con el periodo que abre una hoja con los modos |  |
| DatePicker `date-picker` | date | Nativa del sistema | M | barbero, dueño, cliente | Selector de fecha del sistema (Expo UI) |  |
| DateRangePicker `date-range-picker` | date | Se transforma | L | dueño | Calendario a pantalla completa con inicio y fin | `calendar` |
| EventCalendar `event-calendar` | date | Se transforma | L | barbero, dueño | Agenda en lista por día y mes compacto arriba |  |
| MonthPicker `month-picker` | date | Se transforma | S | dueño | Rueda nativa de mes y año |  |
| PeriodNavigator `period-navigator` | date | Se transforma | M | barbero, dueño | Deslizar entre periodos y control segmentado del grano | `segmented-control` |
| PeriodSelector `period-selector` | date | Se transforma | S | barbero, dueño | Menú nativo con los periodos | `dropdown-menu` |
| PeriodStepper `period-stepper` | date | Igual | S | barbero, dueño | Mismas flechas, más deslizar |  |
| QuarterSelector `quarter-selector` | date | Igual | S | dueño | Mismos cuatro botones |  |
| TimePicker `time-picker` | date | Nativa del sistema | M | barbero, dueño, cliente | Selector de hora del sistema |  |
| DayStrip `day-strip` | scheduling | Igual | M | barbero, dueño, cliente | Ya pensada para el dedo |  |
| MonthOccupancyGrid `month-occupancy-grid` | scheduling | Se transforma | M | barbero, dueño | Mes compacto; tocar un día abre su detalle |  |
| ResourceDayGrid `resource-day-grid` | scheduling | Se transforma | L | barbero, dueño | Un barbero por página y deslizar entre barberos; el equipo, en vista resumida |  |
| ShiftWeekCompact `shift-week-compact` | scheduling | Se transforma | M | barbero, dueño | Una persona por fila con la semana en scroll horizontal |  |
| TimeSlotGroups `time-slot-groups` | scheduling | Igual | S | barbero, dueño, cliente | Mismas franjas |  |
| TimeSlotPicker `time-slot-picker` | scheduling | Igual | M | barbero, dueño, cliente | Mismo selector de día y hora | `day-strip`, `time-slot-groups` |
| Calendar `calendar` | ui | Se transforma | M | barbero, dueño, cliente | Mes con días grandes, en una hoja |  |

## Ola F · Datos y gráficas

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| DashboardSection `dashboard-section` | blocks | Se transforma | M | dueño | Una columna; cada gráfica a ancho completo | `chart-card` |
| DetailDrawer `detail-drawer` | blocks | Se transforma | M | barbero, dueño | Hoja con alturas: a media altura la cifra, completa el detalle | `bottom-sheet` |
| MetricRow `metric-row` | blocks | Se transforma | S | barbero, dueño | Rejilla de dos o carrusel horizontal | `metric-card` |
| AreaChart `area-chart` | charts | Se transforma | M | dueño | Victory Native; tocar y arrastrar muestra el valor (no hay hover) | `chart-card` |
| BarChart `bar-chart` | charts | Se transforma | M | barbero, dueño | Victory Native; tocar una barra la destaca | `chart-card` |
| BarList `bar-list` | charts | Igual | S | barbero, dueño | Mismo ranking |  |
| ChartCard `chart-card` | charts | Se transforma | M | barbero, dueño | Tarjeta a ancho completo; tocarla abre su detalle en hoja | `detail-drawer`, `chart-shell` |
| ChartLegend `chart-legend` | charts | Se transforma | S | barbero, dueño | Tocar destaca la parte (no pasar el cursor) |  |
| ChartShell `chart-shell` | charts | Igual | M | barbero, dueño | Mismos cuatro estados |  |
| CompositionDonut `composition-donut` | charts | Igual | M | dueño | Mismo anillo, en SVG nativo |  |
| DistributionBar `distribution-bar` | charts | Igual | S | barbero, dueño | Misma barra |  |
| DonutChart `donut-chart` | charts | Se transforma | M | dueño | Victory Native | `chart-card` |
| HeatmapChart `heatmap-chart` | charts | Se transforma | L | dueño | Celdas grandes con scroll; tocar una celda dice su valor |  |
| KpiCard `kpi-card` | charts | Igual | S | barbero, dueño | Misma tarjeta |  |
| LineChart `line-chart` | charts | Se transforma | M | barbero, dueño | Victory Native; tocar y arrastrar recorre la serie | `chart-card` |
| MetricCard `metric-card` | charts | Igual | S | barbero, dueño | Misma tarjeta |  |
| SegmentDonut `segment-donut` | charts | Igual | S | barbero, dueño | Mismo anillo, en SVG nativo |  |
| SparklineChart `sparkline-chart` | charts | Igual | S | barbero, dueño | Misma línea, en SVG nativo |  |
| WaffleChart `waffle-chart` | charts | Igual | S | dueño | Misma cuadrícula |  |
| JourneyLoop `journey-loop` | data-display | Se transforma | L | dueño | El recorrido en vertical |  |

## Ola G · Paneles y bloques

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| ActionFab `action-fab` | action-rail | Se transforma | M | barbero, dueño | Android: botón flotante de Material. iOS: la acción va en la barra de abajo | `action-rail-shell` |
| ActionRailShell `action-rail-shell` | action-rail | Se transforma | L | barbero, dueño | Barra sobre las pestañas (en iOS 26, el accesorio inferior). Conserva sus tres estados | `bottom-sheet`, `rail-button` |
| DataListActionRail `data-list-action-rail` | action-rail | Se transforma | M | barbero, dueño | La barra de abajo de una lista; al seleccionar, sus acciones sustituyen a las de la pantalla | `action-rail-shell`, `list-item` |
| DrawerActionRail `drawer-action-rail` | action-rail | Se transforma | M | barbero, dueño | Pie fijo de una pantalla de pasos, que sube con el teclado | `keyboard-footer` |
| RailButton `rail-button` | action-rail | Se transforma | S | barbero, dueño | Botón de la barra con blanco de 44 pt / 48 dp y háptico ligero | `button` |
| RailOverflowMenu `rail-overflow-menu` | action-rail | Nativa del sistema | S | barbero, dueño | Menú nativo detrás de «⋯» | `dropdown-menu` |
| SaveIndicator `save-indicator` | ai | Igual | S | barbero, dueño | Mismo indicador; su estado «sin conexión» se enlaza con el aviso de sin conexión | `offline-banner` |
| ActionFooter `action-footer` | blocks | Se transforma | M | barbero, dueño | Pie fijo con la salida recomendada; las demás en hoja de acciones | `action-sheet`, `keyboard-footer` |
| SettingsDrawer `settings-drawer` | blocks | Se transforma | L | dueño | Pantallas de ajustes: lista agrupada como la de Ajustes del teléfono | `settings` |
| TaskPanel `task-panel` | blocks | Se transforma | L | barbero, dueño | Pantalla modal de pasos con un solo botón final | `keyboard-footer` |
| Kanban `kanban` | data-display | Se transforma | L | dueño | Una columna por pantalla, deslizar entre columnas; mover con menú, no arrastrando |  |
| TicketCard `ticket-card` | data-display | Igual | M | cliente | Misma entrada; puede ir a la billetera del teléfono más adelante |  |
| Timeline `timeline` | data-display | Igual | M | barbero, dueño, cliente | Misma línea de tiempo |  |
| Tree `tree` | data-display | Se transforma | M | dueño | Un nivel por pantalla, entrando con la pila |  |
| AttentionCenter `attention-center` | feedback | Se transforma | L | barbero, dueño | Lista de temas; cada tema abre sus casos en una pantalla |  |
| AttentionStrip `attention-strip` | feedback | Igual | M | barbero, dueño | Misma franja, con scroll horizontal si no cabe |  |
| Settings `settings` | forms | Se transforma | M | barbero, dueño | Lista agrupada con controles nativos (interruptor, menú) | `switch` |
| CoverHero `cover-hero` | layout | Se transforma | M | cliente | Foto que se estira al tirar hacia abajo |  |
| InfoCard `info-card` | layout | Igual | S | barbero, dueño, cliente | Mismo bloque |  |
| PanelBox `panel-box` | layout | Igual | S | barbero, dueño | Misma caja |  |
| PanelCard `panel-card` | layout | Igual | M | barbero, dueño | Misma tarjeta teñida |  |
| PanelQuestion `panel-question` | layout | Igual | S | barbero, dueño | Misma pregunta |  |
| PanelSubpage `panel-subpage` | layout | Se transforma | M | barbero, dueño | Entra en la pila con el «Atrás» del sistema y el gesto de volver |  |
| Gallery `gallery` | media | Se transforma | M | barbero, dueño, cliente | Rejilla de tres con visor a pantalla completa | `media-preview` |
| ImageGrid `image-grid` | media | Se transforma | M | barbero, dueño, cliente | Rejilla de tres columnas, sin bento |  |
| MediaPreview `media-preview` | media | Se transforma | M | barbero, dueño, cliente | Visor con pellizco para acercar y deslizar para cerrar |  |
| PreviewCard `preview-card` | media | Igual | S | barbero, dueño | Misma tarjeta |  |
| ThemaCarousel `thema-carousel` | media | Se transforma | M | cliente | Paginador horizontal del sistema con puntos |  |
| DrawerSection `drawer-section` | overlays | Igual | S | barbero, dueño | Misma tarjeta |  |
| RecordModal `record-modal` | overlays | Se transforma | M | barbero, dueño | Pantalla de detalle en la pila |  |
| TemplateCatalogDrawer `template-catalog-drawer` | overlays | Se transforma | M | dueño | Pantalla de galería de plantillas |  |
| InlineList `inline-list` | selection | Se transforma | M | barbero, dueño | Pantalla de selección en la pila |  |
| PanelField `panel-field` | selection | Se transforma | M | barbero, dueño | Fila que abre su pantalla de selección | `inline-list` |
| TemplateTile `template-tile` | selection | Igual | S | dueño | Misma ficha |  |
| ActivityDropdown `activity-dropdown` | ui | Igual | M | barbero, dueño | Misma tarjeta desplegable |  |
| Carousel `carousel` | ui | Se transforma | M | cliente | Paginador horizontal del sistema | `thema-carousel` |
| AttachmentList `attachment-list` | upload | Igual | M | barbero, dueño | Misma colección |  |
| FilePreview `file-preview` | upload | Igual | S | barbero, dueño | Misma ficha; al tocar, la vista previa del sistema |  |
| ActionTile `action-tile` | utility | Igual | S | barbero, dueño, cliente | Misma tarjeta pulsable |  |

## Ola H · IA y chat

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| AiAgentDrawer `ai-agent-drawer` | ai | Se transforma | L | barbero, dueño | Hoja grande o pantalla completa; no hay columna al lado | `bottom-sheet`, `chat-thread` |
| AiAnalyzingState `ai-analyzing-state` | ai | Igual | S | barbero, dueño, cliente | La misma espera de IA, con Reanimated |  |
| AiGeneratedBadge `ai-generated-badge` | ai | Se transforma | S | barbero, dueño | Sin tooltip: al tocar la chispa se explica en una hoja pequeña |  |
| AIInsightCard `ai-insight-card` | ai | Igual | M | barbero, dueño | Misma tarjeta, a ancho completo |  |
| AILoader `ai-loader` | ai | Igual | S | barbero, dueño | Mismas tres formas |  |
| AIPanel `ai-panel` | ai | Igual | M | barbero, dueño | Mismo contenedor, a ancho completo |  |
| AiSparkGlyph `ai-spark-glyph` | ai | Igual | S | barbero, dueño, cliente | Misma marca, animada con Reanimated |  |
| ChatActionCard `chat-action-card` | ai | Igual | M | barbero, dueño | Misma tarjeta de cambio propuesto |  |
| ChatComposer `chat-composer` | ai | Se transforma | L | barbero, dueño, cliente | Teclado y dictado del sistema; Intro baja de línea y se envía con el botón | `keyboard-footer` |
| ChatPanel `chat-panel` | ai | Se transforma | M | barbero, dueño | No hay panel lateral: es la pantalla del chat | `chat-screen` |
| ChatQuestionCard `chat-question-card` | ai | Igual | M | barbero, dueño, cliente | Se contesta tocando; sin atajos de número |  |
| ChatScreen `chat-screen` | ai | Se transforma | L | barbero, dueño, cliente | La pantalla del chat con el teclado y el área segura resueltos | `chat-thread`, `chat-composer` |
| ChatThread `chat-thread` | ai | Igual | M | barbero, dueño, cliente | Mismo hilo; copiar y editar con pulsación larga | `row-context-menu` |
| ChatVoiceMode `chat-voice-mode` | ai | Se transforma | L | barbero, dueño, cliente | Micrófono, sesión de audio y voz del sistema; pantalla completa |  |
| ClipperOrb `clipper-orb` | ai | Igual | M | barbero, dueño, cliente | El orbe en Skia/Reanimated |  |
| AgentView `agent-view` | layout | Se transforma | M | barbero, dueño | La portada del agente como pantalla | `chat-screen` |

## Ola I · Solo móvil

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| FeedbackCampaign `feedback-campaign` | feedback-loop | Se transforma | L | barbero, dueño | Pedir opinión dentro de la app, en el momento, sin recorridos largos |  |
| FeedbackDialog `feedback-dialog` | feedback-loop | Se transforma | M | barbero, dueño | Hoja con la captura de pantalla del sistema | `bottom-sheet` |
| FeedbackLauncher `feedback-launcher` | feedback-loop | Se transforma | S | barbero, dueño | Agitar el teléfono o una fila en «Más»: no hay botón flotante fijo |  |
| GuidedTour `guided-tour` | feedback-loop | Se transforma | L | barbero, dueño, cliente | Bienvenida de pocas pantallas y avisos puntuales; nada de coachmarks encadenados |  |
| ProcessCenter `process-center` | layout | Se transforma | M | dueño | Avisos del sistema; lo largo (importaciones) como Live Activity | `live-activity` |
| FileUpload `file-upload` | upload | Nativa del sistema | M | barbero, dueño, cliente | Selector de fotos y documentos del sistema |  |
| ImageCropper `image-cropper` | upload | Nativa del sistema | M | barbero, dueño, cliente | Recorte del selector de fotos del sistema |  |
| UploadProgress `upload-progress` | upload | Igual | S | barbero, dueño | Misma barra |  |
| **offline-banner** (nueva) | — | Solo móvil (nueva) | M | barbero, dueño, cliente | Aviso de sin conexión y cola de lo que espera enviarse |  |
| **notification-prompt** (nueva) | — | Solo móvil (nueva) | M | barbero, dueño, cliente | Pedir permiso de avisos explicando para qué, antes del diálogo del sistema |  |
| **biometric-gate** (nueva) | — | Solo móvil (nueva) | M | barbero, dueño | Entrar con Face ID o huella |  |
| **quick-actions** (nueva) | — | Solo móvil (nueva) | S | barbero, dueño | Atajos del icono de la app: «Nueva cita», «Cobrar» |  |
| **share-sheet** (nueva) | — | Solo móvil (nueva) | S | barbero, dueño, cliente | Compartir con la hoja del sistema (recibo, enlace de reserva) |  |
| **camera-capture** (nueva) | — | Solo móvil (nueva) | M | barbero, dueño | Foto del corte para la ficha del cliente |  |
| **home-widget** (nueva) | — | Solo móvil (nueva) | L | barbero, cliente | Widget de inicio: la próxima cita. Swift (WidgetKit) y Kotlin (Glance) como módulos |  |
| **live-activity** (nueva) | — | Solo móvil (nueva) | L | barbero, cliente | La cita en curso en la pantalla bloqueada. Swift (ActivityKit) como módulo |  |

## Ola J · Atmósfera

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| BarberGlyph `barber-glyph` | atmosphere | Se transforma | S | — | Grafismo de fondo en Skia, solo en vacíos y portadas |  |
| Enter `enter` | atmosphere | Se transforma | S | barbero, dueño, cliente | Animación de entrada de Reanimated |  |
| Grain `grain` | atmosphere | Se transforma | S | barbero, dueño, cliente | Grano en Skia, muy suave |  |
| HairBurst `hair-burst` | atmosphere | Se transforma | M | barbero, dueño, cliente | Celebración con háptico de éxito | `haptics` |
| Halo `halo` | atmosphere | Se transforma | S | barbero, dueño, cliente | Halo en Skia detrás de la cabecera |  |
| LogoMotion `logo-motion` | atmosphere | Se transforma | M | barbero, dueño, cliente | La pantalla de arranque animada |  |
| Reveal `reveal` | atmosphere | Se transforma | S | barbero, dueño, cliente | Entrada al aparecer en pantalla, con Reanimated |  |
| Vapor `vapor` | atmosphere | Se transforma | L | barbero, dueño, cliente | Shader en Skia, solo en portadas; se apaga con reducir movimiento |  |
| Vignette `vignette` | atmosphere | Se transforma | S | barbero, dueño, cliente | Viñeta en Skia |  |
| BorderBeam `border-beam` | ui | Se transforma | S | barbero, dueño | Haz en Skia, con medida |  |
| MovingBorderBeam `moving-border-beam` | ui | Se transforma | S | barbero, dueño | Haz de IA en Skia |  |

## Ola núcleo · Lógica compartida (fase 2)

| Pieza | Familia | Clase | Esf. | Apps | En móvil | Depende de |
|---|---|---|---|---|---|---|
| Utilidades de fecha `date-utils` | date | Igual | S | barbero, dueño, cliente | Funciones puras: se comparten tal cual |  |

## Solo web (41)

No tienen versión móvil. Si una app la necesita, se reclasifica.

| Pieza | Familia | Por qué |
|---|---|---|
| RailDragHandle `rail-drag-handle` | action-rail | En el teléfono la barra no se recoloca: su sitio es abajo |
| RailSettingsMenu `rail-settings-menu` | action-rail | La barra móvil no tiene ajustes de eje ni de ocultarse |
| BarberPiece `barber-piece` | atmosphere | Objetos animados de la landing y la doc |
| BarberPole `barber-pole` | atmosphere | El poste se queda en la landing |
| BarberScene `barber-scene` | atmosphere | Escenas de la doc |
| CutLine `cut-line` | atmosphere | Separador de landing |
| Foil `foil` | atmosphere | Lámina de titular de landing |
| HairCanvas `hair-canvas` | atmosphere | Portada de landing |
| LogoGrowth `logo-growth` | atmosphere | Animación grande de marca |
| Marquee `marquee` | atmosphere | Ticker de landing |
| PoleRing `pole-ring` | atmosphere | La rueda se queda en la landing |
| RotatingSeal `rotating-seal` | atmosphere | El sello se queda en la landing |
| Tilt `tilt` | atmosphere | Sigue al puntero: no hay puntero |
| EChart `echart` | charts | ECharts no corre nativo: sus usos pasan a Victory Native/Skia |
| HeatmapExplorer `heatmap-explorer` | charts | Exploración de escritorio |
| HeatmapMatrix `heatmap-matrix` | charts | Tabla jerárquica ancha |
| CommentLayer `comment-layer` | comments | Comentar sobre la pantalla es de la revisión en web |
| CommentsPanel `comments-panel` | comments | Revisión interna en web |
| CommentsToggle `comments-toggle` | comments | Revisión interna en web |
| Tabla configurable `table-config` | data-display | En móvil no hay columnas que configurar |
| DualDateRangePicker `dual-date-range-picker` | date | Dos campos con calendario doble: de escritorio |
| ConditionBuilder `condition-builder` | forms | Armar filtros con condiciones es trabajo de escritorio |
| AppSidebar `app-sidebar` | layout | Lo sustituyen las pestañas de abajo |
| Header `header` | layout | Lo cubre la cabecera nativa |
| Resizable `resizable` | layout | Paneles redimensionables: de escritorio |
| SidebarIconRail `sidebar-icon-rail` | layout | Lo sustituyen las pestañas de abajo |
| WorkspaceMenu `workspace-menu` | layout | La cuenta vive en la pantalla de cuenta |
| Breadcrumbs `breadcrumbs` | navigation | En el teléfono: el «Atrás» del sistema y el título |
| Scrollspy `scrollspy` | navigation | Índice lateral de escritorio |
| ThemaProductHeader `thema-product-header` | navigation | Cabecera de producto dentro de la plataforma web |
| TruncationTooltip `truncation-tooltip` | overlays | En el teléfono el texto se envuelve o se abre el detalle |
| Command `command` | ui | La paleta ⌘K: en el teléfono la búsqueda es una pantalla (global-search) |
| HoverCard `hover-card` | ui | No hay hover |
| Kbd `kbd` | ui | No hay atajos de teclado |
| MagicCard `magic-card` | ui | Su efecto es al pasar el cursor |
| ScrollArea `scroll-area` | ui | El scroll es el del sistema |
| Table `table` | ui | En el teléfono las tablas son listas |
| ThemaLogo `thema-logo` | ui | Isotipo antiguo (legacy) |
| Tooltip `tooltip` | ui | No hay hover: la ayuda se escribe en la pantalla |
| ImportCsvPanel `import-csv-panel` | upload | Importar CSV es trabajo de escritorio |
| UploadZone `upload-zone` | upload | No hay arrastrar y soltar: file-upload |
