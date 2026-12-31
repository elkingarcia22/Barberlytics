# Vaho en móvil · matriz de paridad

Generada con `npm run movil:matriz` desde `ai-tools/catalog.json` y `scripts/lib/movilClasificacion.mjs`.
No se edita a mano: se corrige la clasificación y se regenera. Plan en `docs/MOVIL_PLAN.md`.

Es la **primera pasada** (fase 1): una clase y una ola por pieza para medir el trabajo y ordenarlo.
Cada decisión vale para **dos alcances**: la app nativa (iOS y Android) y la web en pantalla chica
(tableta y teléfono). La plataforma es **una sola app para todos los roles**: cada rol ve lo que sus
permisos dejan, igual que en web.
La ficha de investigación de cada pieza (`docs/movil/piezas/<id>.md`, fase 4) puede cambiarla.

## Resumen

**260 piezas del catálogo** y **16 nuevas solo de móvil**.

| Clase | Piezas |
|---|---|
| Igual | 79 |
| Se transforma | 115 |
| Nativa del sistema | 16 |
| Solo web | 50 |
| Solo móvil (nueva) | 16 |

### Por ola

| Ola | Qué | Piezas | S | M | L |
|---|---|---|---|---|---|
| A | Esqueleto | 26 | 8 | 14 | 4 |
| B | Primitivos | 31 | 25 | 6 | 0 |
| C | Formularios | 33 | 20 | 13 | 0 |
| D | Listas | 18 | 6 | 9 | 3 |
| E | Fechas y agenda | 16 | 7 | 8 | 1 |
| F | Datos y gráficas | 22 | 13 | 8 | 1 |
| G | Paneles y bloques | 39 | 16 | 20 | 3 |
| H | IA y chat | 14 | 5 | 6 | 3 |
| I | Solo móvil | 15 | 4 | 9 | 2 |
| J | Atmósfera | 11 | 9 | 1 | 1 |
| núcleo | Lógica compartida (fase 2) | 1 | 1 | 0 | 0 |

S: horas · M: un par de días · L: una semana o más, con investigación larga.

### Sin pieza propia (34)

Van a la app, pero no hay que construirlas: otra hace su papel o nadie las usa todavía.

| Pieza | En la app |
|---|---|
| `admin-shell` | Usa `thema-mobile-tab-bar` |
| `app-header` | Usa `screen-header` |
| `page-shell` | Usa `module-shell` |
| `side-panel-shell` | Usa `screen-header` |
| `drawer-shell` | Usa `bottom-sheet` |
| `modal-shell` | Usa `bottom-sheet` |
| `dialog` | Usa `bottom-sheet` |
| `sheet` | Usa `bottom-sheet` |
| `confirm-action-popover` | Usa `alert-dialog` |
| `company-menu` | Usa `account-menu` |
| `tabs-nav` | Usa `segmented-control` |
| `sonner` | Usa `thema-toaster` |
| `empty-state-action-button` | Usa `button` |
| `selectable-card` | Usa `card-selection` |
| `status-badge-animated` | Usa `status-badge` |
| `input-group` | Usa `input` |
| `slider` | Ninguna pantalla lo usa; se construye cuando una pantalla la pida |
| `range-slider` | Ninguna pantalla lo usa; se construye cuando una pantalla la pida |
| `calendar` | Usa `date-picker` |
| `date-filter-bar` | Usa `date-range-picker` |
| `period-selector` | Usa `date-range-picker` |
| `month-picker` | Ninguna pantalla lo usa; se construye cuando una pantalla la pida |
| `quarter-selector` | Ninguna pantalla lo usa; se construye cuando una pantalla la pida |
| `donut-chart` | Usa `composition-donut` |
| `kpi-card` | Usa `metric-card` |
| `line-chart` | Usa `area-chart` |
| `drawer-action-rail` | Usa `keyboard-footer` |
| `rail-overflow-menu` | Usa `dropdown-menu` |
| `thema-carousel` | Usa `carousel` |
| `activity-dropdown` | Usa `accordion` |
| `ai-loader` | Usa `ai-analyzing-state` |
| `chat-panel` | Usa `chat-screen` |
| `feedback-launcher` | Usa `feedback-campaign` |
| `reveal` | Usa `enter` |

### Por alcance

Plataforma: la app de todos los roles. Reserva: la del cliente (hoy `src/booking-app`).

| Alcance | Piezas | Solo ese |
|---|---|---|
| plataforma | 220 | 116 |
| reserva | 109 | 5 |

Sin alcance que la pida todavía: `barber-glyph`.

## Ola A · Esqueleto

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| ConfirmActionPopover `confirm-action-popover` | action-rail | Se transforma | S | plataforma | Sin uso en el producto: se absorbe en la alerta nativa o la hoja de acciones, no se construye | Como en la app | `alert-dialog`, `action-sheet` |
| ModuleShell `module-shell` | blocks | Se transforma | L | plataforma | Pantalla de la pila con cabecera grande; las pestañas del módulo como control segmentado | Como en la app | `screen-header`, `thema-tabs` |
| AccountMenu `account-menu` | layout | Se transforma | M | plataforma | La foto en la cabecera abre la pantalla de cuenta (quién soy, sucursal, rol) | Como en la app |  |
| AdminShell `admin-shell` | layout | Se transforma | L | plataforma | Pestañas nativas + pila de pantallas; no hay menú lateral | Como en la app | `thema-mobile-tab-bar`, `screen-header` |
| AppHeader `app-header` | layout | Se transforma | M | plataforma | La cabecera nativa de la pila: título, atrás y acciones | Como en la app | `screen-header` |
| CompanyMenu `company-menu` | layout | Se transforma | S | plataforma | Sin uso en el producto: cambiar de sucursal vive en la pantalla de cuenta | Como en la app | `bottom-sheet` |
| PageShell `page-shell` | layout | Se transforma | M | plataforma, reserva | Scroll del sistema con área segura, teclado y deslizar para actualizar | Como en la app | `pull-to-refresh` |
| TabsNav `tabs-nav` | navigation | Se transforma | S | plataforma | Sin uso en el producto: se resuelve con el control segmentado | Como en la app | `segmented-control` |
| ThemaMobileTabBar `thema-mobile-tab-bar` | navigation | Nativa del sistema | M | plataforma, reserva | Las pestañas de abajo del sistema (Expo Router Native Tabs) | ThemaMobileTabBar (ya existe) en lugar del menú lateral |  |
| ThemaTabs `thema-tabs` | navigation | Se transforma | M | plataforma | Control segmentado nativo en iOS; pestañas superiores de Material en Android | Como en la app | `segmented-control` |
| ConfirmDialog `confirm-dialog` | overlays | Nativa del sistema | S | plataforma, reserva | Alerta del sistema con la voz de Vaho | Hoja inferior con los botones apilados | `alert-dialog` |
| DrawerShell `drawer-shell` | overlays | Se transforma | L | plataforma, reserva | Hoja con alturas o pantalla modal | Hoja inferior pegada al borde, con asa para arrastrar y cerrar; el foco va a la hoja, no al primer campo | `bottom-sheet` |
| ModalShell `modal-shell` | overlays | Se transforma | M | plataforma, reserva | Hoja; pantalla completa si es un formulario largo | Hoja inferior «fit» con asa; `full` se queda a pantalla completa | `bottom-sheet` |
| SidePanelShell `side-panel-shell` | overlays | Se transforma | M | plataforma | Pantalla en la pila: el panel de la cita es una pantalla | Cae a DrawerShell, que en pantalla chica es la hoja inferior |  |
| SegmentedControl `segmented-control` | selection | Nativa del sistema | S | plataforma, reserva | Control segmentado del sistema (Expo UI); como máximo cinco opciones | El SegmentedControl de hoy, a ancho completo |  |
| AlertDialog `alert-dialog` | ui | Nativa del sistema | S | plataforma, reserva | Alerta del sistema (UIAlertController / AlertDialog) | Hoja inferior con los botones apilados |  |
| Dialog `dialog` | ui | Se transforma | M | plataforma, reserva | Hoja inferior | Como en la app | `bottom-sheet` |
| DropdownMenu `dropdown-menu` | ui | Nativa del sistema | M | plataforma, reserva | Menú del sistema (UIMenu / DropdownMenu de Compose) | Hoja de acciones |  |
| Popover `popover` | ui | Se transforma | M | plataforma | Hoja pequeña o menú; en iPad, globo real | Como en la app | `bottom-sheet` |
| Sheet `sheet` | ui | Se transforma | S | plataforma, reserva | Es la hoja inferior con alturas | `side="bottom"` trae el asa que se arrastra para cerrar | `bottom-sheet` |
| Tabs `tabs` | ui | Se transforma | M | plataforma, reserva | Control segmentado o pestañas superiores | Como en la app | `thema-tabs` |
| PageHeader `page-header` | utility | Se transforma | M | plataforma | Cabecera grande nativa que se pliega al hacer scroll | Como en la app | `screen-header` |
| **bottom-sheet** (nueva) | — | Solo móvil (nueva) | L | plataforma, reserva | La hoja inferior con alturas (media, completa): sustituye a modales y drawers | Hoja inferior de la web (sobre `sheet`, con alturas y gesto para cerrar) |  |
| **action-sheet** (nueva) | — | Solo móvil (nueva) | S | plataforma, reserva | Elegir una acción entre varias desde abajo | Igual, hecha con la hoja inferior |  |
| **screen-header** (nueva) | — | Solo móvil (nueva) | M | plataforma, reserva | La cabecera de pantalla: título grande que se pliega en iOS, barra de Material en Android | Cabecera compacta de la web que se pliega con el scroll |  |
| **keyboard-footer** (nueva) | — | Solo móvil (nueva) | M | plataforma, reserva | El pie con el botón principal que sube con el teclado | Pie fijo que sube con el teclado (visualViewport) |  |

## Ola B · Primitivos

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| AIButton `ai-button` | ai | Igual | S | plataforma | Mismo botón de IA | Igual | `button` |
| Chip `chip` | ai | Igual | S | plataforma, reserva | Misma pastilla, con blanco táctil completo | Igual |  |
| ProgressRing `progress-ring` | data-display | Igual | S | plataforma, reserva | Mismo anillo, en SVG nativo | Igual |  |
| StatusBadge `status-badge` | data-display | Igual | S | plataforma, reserva | Mismo vocabulario de estado | Igual |  |
| StatusBadge (animado) `status-badge-animated` | data-display | Se transforma | S | plataforma | Se absorbe en `status-badge` con `live`: el cambio entra con un fundido y se anuncia | Como en la app | `status-badge` |
| EmptyState `empty-state` | feedback | Igual | S | plataforma, reserva | Mismo vacío | Igual |  |
| EmptyStateActionButton `empty-state-action-button` | feedback | Igual | S | plataforma, reserva | Mismo botón | Igual |  |
| ScreenSkeletons `screen-skeletons` | feedback | Igual | M | plataforma, reserva | Mismas siluetas, con las formas de las pantallas móviles | Igual |  |
| Spinner `spinner` | feedback | Nativa del sistema | S | plataforma, reserva | Indicador de actividad del sistema, en el tono de Vaho | El Spinner de hoy |  |
| ThemaToaster `thema-toaster` | feedback | Se transforma | M | plataforma, reserva | Aviso arriba, dentro del área segura, con háptico | Como en la app | `haptics` |
| GlassIcon `glass-icon` | icons | Igual | M | plataforma, reserva | Misma ilustración, en SVG nativo | Igual |  |
| ThemaIcon `thema-icon` | icons | Igual | S | plataforma, reserva | Mismo registro concepto → icono, con el paquete de Hugeicons para React Native | Igual |  |
| EmptyGalleryState `empty-gallery-state` | media | Igual | S | plataforma | Mismo vacío | Igual |  |
| Heading `heading` | typography | Igual | S | plataforma, reserva | Mismos niveles; crecen con la letra grande del sistema | Igual |  |
| Text `text` | typography | Igual | S | plataforma, reserva | Mismos ejes; crecen con la letra grande del sistema | Igual |  |
| Accordion `accordion` | ui | Igual | M | plataforma, reserva | Mismas secciones plegables | Igual |  |
| Alert `alert` | ui | Igual | S | plataforma, reserva | Mismo aviso en línea | Igual |  |
| Avatar `avatar` | ui | Igual | S | plataforma, reserva | Mismo avatar | Igual |  |
| Badge `badge` | ui | Igual | S | plataforma, reserva | Misma etiqueta | Igual |  |
| BarberlyticsLogo `barberlytics-logo` | ui | Igual | S | plataforma, reserva | Mismo logo en SVG nativo | Igual |  |
| Button `button` | ui | Igual | M | plataforma, reserva | Mismas variantes; blanco de 44 pt / 48 dp, estado pulsado y háptico ligero | Igual | `haptics` |
| Card `card` | ui | Igual | S | plataforma, reserva | Misma superficie | Igual |  |
| Collapsible `collapsible` | ui | Igual | S | plataforma, reserva | Mismo desplegable | Igual |  |
| Progress `progress` | ui | Igual | S | plataforma, reserva | Misma barra | Igual |  |
| Separator `separator` | ui | Igual | S | plataforma, reserva | Misma línea (hairline) | Igual |  |
| Skeleton `skeleton` | ui | Igual | S | plataforma, reserva | Mismo marcador con el barrido compartido | Igual |  |
| Toaster / toast() `sonner` | ui | Se transforma | M | plataforma, reserva | Aviso arriba con háptico | Como en la app | `thema-toaster` |
| IconTile `icon-tile` | utility | Igual | S | plataforma, reserva | Misma baldosa | Igual |  |
| SectionHeader `section-header` | utility | Igual | S | plataforma, reserva | Cabecera de sección de lista | Igual |  |
| Tag `tag` | utility | Igual | S | plataforma, reserva | Misma etiqueta | Igual |  |
| **haptics** (nueva) | — | Solo móvil (nueva) | S | plataforma, reserva | Tokens de háptico: éxito, aviso, error, selección, toque | `navigator.vibrate` en Android; en iPhone no hay háptico desde la web |  |

## Ola C · Formularios

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| FormDrawer `form-drawer` | blocks | Se transforma | M | plataforma | Hoja o pantalla modal con el botón sobre el teclado | Como en la app | `bottom-sheet`, `keyboard-footer` |
| PickerField `picker-field` | blocks | Se transforma | M | plataforma, reserva | Fila que abre una pantalla de selección con búsqueda | Como en la app |  |
| RangeSlider `range-slider` | date | Se transforma | M | plataforma | Dos pulgares grandes con háptico en cada paso | Como en la app | `haptics` |
| ColorPicker `color-picker` | forms | Nativa del sistema | M | plataforma | Selector de color del sistema en iOS; propio en Android | El ColorPicker de hoy, en una hoja |  |
| Field `field` | forms | Igual | M | plataforma, reserva | Mismo envoltorio; el error se anuncia al lector de pantalla | Igual |  |
| FormSection `form-section` | forms | Se transforma | S | plataforma | Grupo de lista insertado, como en Ajustes | Como en la app |  |
| InputOtp `input-otp` | forms | Igual | M | plataforma, reserva | Autocompleta el código del SMS (oneTimeCode / SMS Retriever) | Igual |  |
| MultiSelect `multi-select` | forms | Se transforma | M | plataforma | Pantalla de selección con casillas y búsqueda | Como en la app |  |
| NumberField `number-field` | forms | Se transforma | S | plataforma | Teclado numérico; − y + grandes | Como en la app |  |
| PhoneInput `phone-input` | forms | Se transforma | M | plataforma, reserva | Teclado de teléfono, autocompletar y país en pantalla de selección | Como en la app |  |
| Rating `rating` | forms | Igual | S | plataforma, reserva | Mismas estrellas, más grandes, con háptico | Igual | `haptics` |
| SearchableSelect `searchable-select` | forms | Se transforma | M | plataforma, reserva | Pantalla de selección con búsqueda | Como en la app | `search-field` |
| SingleSelect `single-select` | forms | Se transforma | M | plataforma, reserva | Menú nativo si son pocas opciones; si no, pantalla de selección | Como en la app | `dropdown-menu` |
| Stepper `stepper` | navigation | Se transforma | S | plataforma, reserva | Progreso compacto arriba («Paso 2 de 4») | Como en la app |  |
| CardSelection `card-selection` | selection | Igual | S | plataforma, reserva | Mismas tarjetas, en una columna | Igual |  |
| CheckboxCardGroup `checkbox-card-group` | selection | Igual | S | plataforma, reserva | Mismas tarjetas, en una columna | Igual |  |
| OptionTile `option-tile` | selection | Igual | S | plataforma, reserva | Mismo tile | Igual |  |
| RadioCardGroup `radio-card-group` | selection | Igual | S | plataforma, reserva | Mismas tarjetas | Igual |  |
| SelectableCard `selectable-card` | selection | Igual | S | plataforma, reserva | Misma tarjeta | Igual |  |
| SelectableRow `selectable-row` | selection | Igual | S | plataforma, reserva | Misma fila | Igual |  |
| SelectMark `select-mark` | selection | Igual | S | plataforma, reserva | Misma marca | Igual |  |
| Checkbox `checkbox` | ui | Se transforma | S | plataforma, reserva | Casilla de 24 con blanco de 44, la misma marca (SelectMark) en iOS y Android | Como en la app |  |
| Input `input` | ui | Igual | M | plataforma, reserva | Mismo campo; tipo de teclado, autocompletar y «Siguiente» del teclado | Igual |  |
| InputGroup `input-group` | ui | Se transforma | S | plataforma | Se absorbe en `input`: `prefix`, `suffix`, `leading` y `trailing` | Como en la app | `input` |
| Label `label` | ui | Igual | S | plataforma, reserva | Misma etiqueta | Igual |  |
| RadioGroup `radio-group` | ui | Se transforma | S | plataforma, reserva | Lista con marca de elegido en iOS; radio de Material en Android | Como en la app |  |
| Select `select` | ui | Se transforma | M | plataforma, reserva | Menú del sistema o pantalla de selección | Como en la app | `single-select` |
| Slider `slider` | ui | Nativa del sistema | S | plataforma | Slider del sistema | El Slider de hoy con el pulgar más grande |  |
| Switch `switch` | ui | Nativa del sistema | S | plataforma, reserva | Interruptor del sistema | El Switch de hoy con blanco táctil de 44 |  |
| Textarea `textarea` | ui | Igual | S | plataforma, reserva | Mismo campo; crece con el texto | Igual |  |
| Toggle `toggle` | ui | Igual | S | plataforma | Mismo botón de dos estados | Igual |  |
| ToggleGroup `toggle-group` | ui | Se transforma | S | plataforma | Una opción: control segmentado. Varias: chips que pasan de línea, y los días en siete casillas | Como en la app | `segmented-control` |
| **selection-screen** (nueva) | — | Solo móvil (nueva) | M | plataforma, reserva | Pantalla para elegir entre muchas: se empuja en la pila, con buscador desde 11 y «Listo (N)» en la múltiple | Hoja grande con la misma lista, con buscador desde 11 opciones |  |

## Ola D · Listas

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| RailSelectionChip `rail-selection-chip` | action-rail | Se transforma | S | plataforma | El título de la pantalla en modo selección («3 seleccionadas») con «Listo» | Como en la app | `screen-header` |
| DataListBlock `data-list-block` | blocks | Se transforma | L | plataforma | Lista con búsqueda nativa, filtros en hoja y filas deslizables; sin columnas | Como en la app | `list-item`, `swipe-row`, `filter-panel`, `search-field`, `pull-to-refresh` |
| FilterTiles `filter-tiles` | blocks | Se transforma | M | plataforma | Chips con su cifra en una fila con scroll horizontal | Como en la app | `chip` |
| ListItem `list-item` | data-display | Igual | M | plataforma, reserva | La pieza base de toda lista móvil; blanco táctil de la fila entera | Igual |  |
| RowActionsMenu `row-actions-menu` | data-display | Nativa del sistema | S | plataforma | Menú nativo del botón «⋯» de la fila | Hoja de acciones | `dropdown-menu` |
| RowContextMenu `row-context-menu` | data-display | Nativa del sistema | M | plataforma | Pulsación larga con vista previa: el menú contextual del sistema | Pulsación larga abre la hoja de acciones | `context-menu` |
| Sortable `sortable` | data-display | Se transforma | M | plataforma | Reordenar con pulsación larga y háptico al soltar | Como en la app | `haptics` |
| TableHeaderControls `table-header-controls` | data-display | Se transforma | S | plataforma | «Seleccionar» en la cabecera abre el modo selección de la lista | Como en la app | `screen-header` |
| TableShell `table-shell` | data-display | Se transforma | M | plataforma | Sección de lista con título y su estado vacío | Como en la app | `list-item` |
| FilterBar `filter-bar` | forms | Se transforma | M | plataforma | Búsqueda en la cabecera y chips debajo | Como en la app | `search-field`, `chip` |
| FilterPanel `filter-panel` | forms | Se transforma | L | plataforma | Hoja «Filtros» con contador y «Ver N resultados» | Como en la app | `bottom-sheet` |
| NavRow `nav-row` | layout | Igual | S | plataforma, reserva | Fila con flecha: la forma natural de navegar en el teléfono | Igual |  |
| GlobalSearch `global-search` | navigation | Se transforma | L | plataforma | Pantalla de búsqueda con la barra nativa | Como en la app | `search-field` |
| PaginationShell `pagination-shell` | navigation | Se transforma | S | plataforma | Carga al llegar al final de la lista | Como en la app |  |
| SearchField `search-field` | navigation | Nativa del sistema | M | plataforma, reserva | Barra de búsqueda del sistema | El SearchField de hoy a ancho completo, con «Cancelar» |  |
| ContextMenu `context-menu` | ui | Nativa del sistema | M | plataforma | Menú contextual del sistema con pulsación larga | Pulsación larga abre la hoja de acciones |  |
| **swipe-row** (nueva) | — | Solo móvil (nueva) | M | plataforma | Acciones al deslizar una fila, siempre con alternativa visible | Igual, con gestos de puntero |  |
| **pull-to-refresh** (nueva) | — | Solo móvil (nueva) | S | plataforma, reserva | Deslizar hacia abajo para actualizar; es una prop (onRefresh) de la lista y de page-shell, no una pieza aparte | El del navegador; en la web instalada (PWA), propio |  |

## Ola E · Fechas y agenda

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| DateFilterBar `date-filter-bar` | date | Se transforma | S | plataforma | Se absorbe en `date-range-picker` (sus atajos): sin uso en el producto | Como en la app | `date-range-picker` |
| DatePicker `date-picker` | date | Nativa del sistema | M | plataforma, reserva | Selector de fecha del sistema (Expo UI) | `<input type="date">`: el navegador abre el selector del teléfono |  |
| DateRangePicker `date-range-picker` | date | Se transforma | M | plataforma | Hoja con atajos y Desde/Hasta del sistema; en Android, el rango de Material | Como en la app | `date-picker` |
| MonthPicker `month-picker` | date | Se transforma | S | plataforma | Rueda nativa de mes y año; sin construir hasta que una pantalla la pida | Como en la app |  |
| PeriodNavigator `period-navigator` | date | Se transforma | S | plataforma | Es `period-stepper` con el segmentado del grano encima | Como en la app | `segmented-control` |
| PeriodSelector `period-selector` | date | Se transforma | S | plataforma | Se absorbe en los atajos de `date-range-picker` o en `select`: sin uso fuera de DateFilterBar | Como en la app | `date-range-picker` |
| PeriodStepper `period-stepper` | date | Se transforma | M | plataforma | Flechas y deslizar sobre el contenido; absorbe a `period-navigator` | Como en la app |  |
| QuarterSelector `quarter-selector` | date | Igual | S | plataforma | Mismos cuatro botones; sin construir hasta que una pantalla lo pida | Igual |  |
| TimePicker `time-picker` | date | Se transforma | M | plataforma, reserva | La lista de horas de Vaho en una hoja: el selector del sistema no tiene paso ni horas bloqueadas | El TimePicker de hoy con su lista en la hoja inferior (su ficha prohíbe `<input type="time">`) |  |
| DayStrip `day-strip` | scheduling | Igual | M | plataforma, reserva | Ya pensada para el dedo | Igual |  |
| MonthOccupancyGrid `month-occupancy-grid` | scheduling | Se transforma | M | plataforma | Mes compacto; tocar un día abre su detalle | Como en la app |  |
| ResourceDayGrid `resource-day-grid` | scheduling | Se transforma | L | plataforma | Todos lado a lado o un barbero a lo ancho, elegido en la tira de caras. Mantener abre las acciones; mantener y mover cambia la hora o la columna | Como en la app |  |
| ShiftWeekCompact `shift-week-compact` | scheduling | Se transforma | M | plataforma | Los días en tira arriba y una fila por persona con sus horas de ese día | Como en la app |  |
| TimeSlotGroups `time-slot-groups` | scheduling | Igual | S | plataforma, reserva | Mismas franjas | Igual |  |
| TimeSlotPicker `time-slot-picker` | scheduling | Igual | M | plataforma, reserva | Mismo selector de día y hora | Igual | `day-strip`, `time-slot-groups` |
| Calendar `calendar` | ui | Se transforma | S | plataforma, reserva | Se absorbe: el mes lo dibuja el sistema dentro de `date-picker` | Como en la app | `date-picker` |

## Ola F · Datos y gráficas

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| DashboardParts `dashboard-parts` | blocks | Se transforma | S | plataforma | Un tema a la vez, con sus pestañas encima; las cifras quedan fuera | Como en la app | `dashboard-section`, `thema-tabs` |
| DashboardSection `dashboard-section` | blocks | Se transforma | M | plataforma | Una columna; cada gráfica a ancho completo | Como en la app | `chart-card` |
| DetailDrawer `detail-drawer` | blocks | Se transforma | M | plataforma | Pantalla con «Atrás»: la cifra arriba y sus listas debajo | Como en la app |  |
| MetricRow `metric-row` | blocks | Se transforma | S | plataforma | Rejilla de dos; una por fila si la tarjeta lleva gráfica al lado (sin carrusel: esconde cifras) | Como en la app | `metric-card` |
| MetricSummary `metric-summary` | blocks | Se transforma | S | plataforma | Una línea que se toca y abre las tarjetas en una hoja | Como en la app | `metric-row`, `bottom-sheet` |
| AreaChart `area-chart` | charts | Se transforma | M | plataforma | `CartesianChart` en SVG (kind area); tocar y arrastrar muestra el valor en una línea fija | Como en la app | `chart-card` |
| BarChart `bar-chart` | charts | Se transforma | M | plataforma | `CartesianChart` en SVG (kind bar); tocar una barra la destaca | Como en la app | `chart-card` |
| BarList `bar-list` | charts | Igual | S | plataforma | Mismo ranking | Igual |  |
| ChartCard `chart-card` | charts | Se transforma | L | plataforma | Tarjeta a ancho completo; «Ver detalle» abre su pantalla | Como en la app | `detail-drawer`, `chart-shell` |
| ChartLegend `chart-legend` | charts | Se transforma | S | plataforma | Tocar destaca la parte (no pasar el cursor) | Como en la app |  |
| ChartShell `chart-shell` | charts | Igual | M | plataforma | Mismos cuatro estados | Igual |  |
| CompositionDonut `composition-donut` | charts | Igual | M | plataforma | Mismo anillo, en SVG; la leyenda debajo | Igual |  |
| DistributionBar `distribution-bar` | charts | Igual | S | plataforma | Misma barra | Igual |  |
| DonutChart `donut-chart` | charts | Se transforma | S | plataforma | Se absorbe en `composition-donut`: sin uso en el producto | Como en la app | `composition-donut` |
| HeatmapChart `heatmap-chart` | charts | Se transforma | M | plataforma | Celdas grandes con scroll; tocar una celda dice su valor | Como en la app |  |
| KpiCard `kpi-card` | charts | Se transforma | S | plataforma | Se absorbe en `metric-card`: sin uso en el producto | Como en la app | `metric-card` |
| LineChart `line-chart` | charts | Se transforma | S | plataforma | `CartesianChart` con kind line; sin construir aparte | Como en la app | `chart-card` |
| MetricCard `metric-card` | charts | Igual | S | plataforma | Misma tarjeta | Igual |  |
| SegmentDonut `segment-donut` | charts | Igual | S | plataforma | Mismo anillo, en SVG nativo | Igual |  |
| SparklineChart `sparkline-chart` | charts | Igual | S | plataforma | Misma línea, en SVG nativo | Igual |  |
| WaffleChart `waffle-chart` | charts | Igual | S | plataforma | Misma cuadrícula | Igual |  |
| JourneyLoop `journey-loop` | data-display | Se transforma | M | plataforma | El recorrido en vertical | Como en la app |  |

## Ola G · Paneles y bloques

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| CompactActionsRow `compact-actions-row` | action-rail | Se transforma | S | plataforma | La misma fila de iconos; el campo de buscar lo pone la lista | Como en la app | `action-sheet` |
| ActionFab `action-fab` | action-rail | Se transforma | S | plataforma | Botón redondo abajo a la derecha con la acción principal, igual en iOS, Android y web chica | Como en la app | `action-rail-shell` |
| ActionRailShell `action-rail-shell` | action-rail | Se transforma | M | plataforma | Sin barra flotante: las acciones de pantalla van en la cabecera; al seleccionar filas, una barra de selección abajo | Como en la app | `bottom-sheet`, `rail-button` |
| DataListActionRail `data-list-action-rail` | action-rail | Se transforma | M | plataforma | La barra de abajo de una lista; al seleccionar, sus acciones sustituyen a las de la pantalla | Como en la app | `action-rail-shell`, `list-item` |
| DrawerActionRail `drawer-action-rail` | action-rail | Se transforma | S | plataforma | Se absorbe en `keyboard-footer` | Como en la app | `keyboard-footer` |
| RailButton `rail-button` | action-rail | Se transforma | S | plataforma | Botón de la barra con blanco de 44 pt / 48 dp; sin háptico | Como en la app | `button` |
| RailOverflowMenu `rail-overflow-menu` | action-rail | Nativa del sistema | S | plataforma | Se absorbe en `Menu` (el «⋯» de la cabecera) | Hoja de acciones en vez del menú anclado | `dropdown-menu` |
| SaveIndicator `save-indicator` | ai | Igual | S | plataforma | Mismo indicador; su estado «sin conexión» se enlaza con el aviso de sin conexión | Igual | `offline-banner` |
| ActionFooter `action-footer` | blocks | Se transforma | M | plataforma | Pie fijo con la salida recomendada; las demás en hoja de acciones | Como en la app | `action-sheet`, `keyboard-footer` |
| SettingsDrawer `settings-drawer` | blocks | Se transforma | L | plataforma | Pantallas de ajustes: lista agrupada como la de Ajustes del teléfono | Como en la app | `settings` |
| TaskPanel `task-panel` | blocks | Se transforma | L | plataforma | Pantalla modal de pasos con un solo botón final | Como en la app | `keyboard-footer` |
| TicketCard `ticket-card` | data-display | Igual | M | reserva | Misma entrada; puede ir a la billetera del teléfono más adelante | Igual |  |
| Timeline `timeline` | data-display | Igual | M | plataforma, reserva | Misma línea de tiempo | Igual |  |
| Tree `tree` | data-display | Se transforma | M | plataforma | Acordeones anidados: cada rama se abre en su sitio y su casilla marca todo lo de dentro | Sangría menor; cada nivel se abre en su sitio | `collapsible` |
| AttentionCenter `attention-center` | feedback | Se transforma | L | plataforma | Lista de temas; cada tema abre sus casos en una pantalla | Como en la app |  |
| AttentionStrip `attention-strip` | feedback | Igual | M | plataforma | Misma franja, con scroll horizontal si no cabe | Igual |  |
| Settings `settings` | forms | Se transforma | M | plataforma | Lista agrupada con controles nativos (interruptor, menú) | Como en la app | `switch` |
| CoverHero `cover-hero` | layout | Se transforma | M | reserva | Foto que se estira al tirar hacia abajo | Como en la app |  |
| InfoCard `info-card` | layout | Igual | S | plataforma, reserva | Mismo bloque | Igual |  |
| PanelBox `panel-box` | layout | Igual | S | plataforma | Misma caja | Igual |  |
| PanelCard `panel-card` | layout | Igual | M | plataforma | Misma tarjeta teñida | Igual |  |
| PanelQuestion `panel-question` | layout | Igual | S | plataforma | Misma pregunta | Igual |  |
| PanelSubpage `panel-subpage` | layout | Se transforma | M | plataforma | Entra en la pila con el «Atrás» del sistema y el gesto de volver | Como en la app |  |
| Gallery `gallery` | media | Se transforma | M | plataforma, reserva | Rejilla de tres con visor a pantalla completa | Como en la app | `media-preview` |
| ImageGrid `image-grid` | media | Se transforma | M | plataforma, reserva | Rejilla de tres columnas, sin bento | Como en la app |  |
| MediaPreview `media-preview` | media | Se transforma | M | plataforma, reserva | Visor con pellizco para acercar y deslizar para cerrar | Como en la app |  |
| PreviewCard `preview-card` | media | Igual | S | plataforma | Misma tarjeta | Igual |  |
| ThemaCarousel `thema-carousel` | media | Se transforma | S | reserva | Se absorbe en `carousel` | Como en la app | `carousel` |
| DrawerSection `drawer-section` | overlays | Igual | S | plataforma | Misma tarjeta | Igual |  |
| RecordModal `record-modal` | overlays | Se transforma | M | plataforma | Pantalla de detalle en la pila | Como en la app |  |
| TemplateCatalogDrawer `template-catalog-drawer` | overlays | Se transforma | M | plataforma | Pantalla de galería de plantillas | Como en la app |  |
| InlineList `inline-list` | selection | Se transforma | M | plataforma | Pantalla de selección en la pila | Como en la app |  |
| PanelField `panel-field` | selection | Se transforma | M | plataforma | Fila que abre su pantalla de selección | Como en la app | `inline-list` |
| TemplateTile `template-tile` | selection | Igual | S | plataforma | Misma ficha | Igual |  |
| ActivityDropdown `activity-dropdown` | ui | Se transforma | S | plataforma | No se construye: su papel lo hace `accordion` con filas | Como en la app | `accordion` |
| Carousel `carousel` | ui | Se transforma | M | reserva | Paginador horizontal del sistema con puntos | Como en la app |  |
| AttachmentList `attachment-list` | upload | Igual | M | plataforma | Misma colección | Igual |  |
| FilePreview `file-preview` | upload | Igual | S | plataforma | Misma ficha; al tocar, la vista previa del sistema | Igual |  |
| ActionTile `action-tile` | utility | Igual | S | plataforma, reserva | Misma tarjeta pulsable | Igual |  |

## Ola H · IA y chat

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| AiAnalyzingState `ai-analyzing-state` | ai | Igual | S | plataforma, reserva | La misma espera de IA, con Reanimated | Igual |  |
| AiGeneratedBadge `ai-generated-badge` | ai | Se transforma | S | plataforma | Sin tooltip: al tocar la chispa se explica en una hoja pequeña | Como en la app |  |
| AIInsightCard `ai-insight-card` | ai | Igual | M | plataforma | Misma tarjeta, a ancho completo | Igual |  |
| AILoader `ai-loader` | ai | Se transforma | S | plataforma | Se absorbe en `ai-analyzing-state` | Como en la app | `ai-analyzing-state` |
| AIPanel `ai-panel` | ai | Igual | M | plataforma | Mismo contenedor, a ancho completo | Igual |  |
| AiSparkGlyph `ai-spark-glyph` | ai | Igual | S | plataforma, reserva | Misma marca, animada con Reanimated | Igual |  |
| ChatActionCard `chat-action-card` | ai | Igual | M | plataforma | Misma tarjeta de cambio propuesto | Igual |  |
| ChatComposer `chat-composer` | ai | Se transforma | L | plataforma, reserva | Teclado y dictado del sistema; Intro baja de línea y se envía con el botón | Como en la app | `keyboard-footer` |
| ChatPanel `chat-panel` | ai | Se transforma | S | plataforma | Se absorbe en `chat-screen`: no hay panel lateral | Como en la app | `chat-screen` |
| ChatQuestionCard `chat-question-card` | ai | Igual | M | plataforma, reserva | Se contesta tocando; sin atajos de número | Igual |  |
| ChatScreen `chat-screen` | ai | Se transforma | L | plataforma, reserva | La pantalla del chat con el teclado y el área segura resueltos | Como en la app | `chat-thread`, `chat-composer` |
| ChatThread `chat-thread` | ai | Igual | M | plataforma, reserva | Mismo hilo; copiar y editar con pulsación larga | Igual | `row-context-menu` |
| ChatVoiceMode `chat-voice-mode` | ai | Se transforma | L | plataforma, reserva | Micrófono, sesión de audio y voz del sistema; pantalla completa | Como en la app |  |
| ClipperOrb `clipper-orb` | ai | Igual | M | plataforma, reserva | El orbe en Skia/Reanimated | Igual |  |

## Ola I · Solo móvil

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| FeedbackCampaign `feedback-campaign` | feedback-loop | Se transforma | M | plataforma | Pedir opinión dentro de la app, en el momento, sin recorridos largos | Como en la app |  |
| FeedbackDialog `feedback-dialog` | feedback-loop | Se transforma | M | plataforma | Hoja con la captura de pantalla del sistema | Como en la app | `bottom-sheet` |
| FeedbackLauncher `feedback-launcher` | feedback-loop | Se transforma | S | plataforma | Se absorbe en una fila «Contar algo» de «Más» y en la campaña; no hay botón flotante | Como en la app | `feedback-campaign` |
| ProcessCenter `process-center` | layout | Se transforma | M | plataforma | Avisos del sistema cuando termina algo largo (importaciones) | Como en la app | `notification-prompt` |
| FileUpload `file-upload` | upload | Nativa del sistema | M | plataforma, reserva | Selector de fotos y documentos del sistema | `<input type="file">` con `accept` y `capture`: abre la cámara o las fotos |  |
| ImageCropper `image-cropper` | upload | Igual | M | plataforma, reserva | El mismo recorte, con el dedo: arrastrar, pellizcar y girar de 90 en 90. Para una foto suelta sirve el del sistema | El ImageCropper de hoy, a pantalla completa |  |
| UploadProgress `upload-progress` | upload | Igual | S | plataforma | Misma barra | Igual |  |
| **offline-banner** (nueva) | — | Solo móvil (nueva) | M | plataforma, reserva | Aviso de sin conexión y cola de lo que espera enviarse | Igual (eventos online/offline) |  |
| **notification-prompt** (nueva) | — | Solo móvil (nueva) | M | plataforma, reserva | Pedir permiso de avisos explicando para qué, antes del diálogo del sistema | Notificaciones web (en iPhone solo con la web instalada) |  |
| **biometric-gate** (nueva) | — | Solo móvil (nueva) | M | plataforma | Entrar con Face ID o huella | Llaves de acceso (passkeys) con WebAuthn |  |
| **quick-actions** (nueva) | — | Solo móvil (nueva) | S | plataforma | Atajos del icono de la app: «Nueva cita», «Cobrar» | Atajos del manifiesto de la web instalada |  |
| **share-sheet** (nueva) | — | Solo móvil (nueva) | S | plataforma, reserva | Compartir con la hoja del sistema (recibo, enlace de reserva) | Web Share API: abre la hoja del sistema |  |
| **camera-capture** (nueva) | — | Solo móvil (nueva) | M | plataforma | Foto del corte para la ficha del cliente | `<input type="file" capture>` |  |
| **home-widget** (nueva) | — | Solo móvil (nueva) | L | plataforma | Widget de inicio: la próxima cita. Swift (WidgetKit) y Kotlin (Glance) como módulos | No existe en la web |  |
| **live-activity** (nueva) | — | Solo móvil (nueva) | L | plataforma, reserva | La cita en curso en la pantalla bloqueada. Swift (ActivityKit) como módulo | No existe en la web |  |

## Ola J · Atmósfera

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| BarberGlyph `barber-glyph` | atmosphere | Se transforma | S | — | Grafismo de fondo en SVG, solo en vacíos y portadas | Como en la app |  |
| Enter `enter` | atmosphere | Se transforma | S | plataforma, reserva | Animación de entrada de Reanimated | Como en la app |  |
| Grain `grain` | atmosphere | Se transforma | S | plataforma, reserva | Grano como imagen en mosaico (PNG de 128 px), muy suave; sin Skia | Como en la app |  |
| HairBurst `hair-burst` | atmosphere | Se transforma | M | reserva | Celebración con háptico de éxito | Como en la app | `haptics` |
| Halo `halo` | atmosphere | Se transforma | S | plataforma, reserva | Halo quieto en SVG detrás de la cabecera | Como en la app |  |
| LogoMotion `logo-motion` | atmosphere | Se transforma | S | plataforma, reserva | El logo animado del inicio de sesión; el arranque no se anima | Como en la app |  |
| Reveal `reveal` | atmosphere | Se transforma | S | plataforma, reserva | Se absorbe en `enter`: en el teléfono no se revela al hacer scroll (falla con listas recicladas) | Como en la app | `enter` |
| Vapor `vapor` | atmosphere | Se transforma | L | plataforma, reserva | Shader en Skia, solo en portadas; se apaga con reducir movimiento | Como en la app |  |
| Vignette `vignette` | atmosphere | Se transforma | S | plataforma, reserva | Viñeta en SVG | Como en la app |  |
| BorderBeam `border-beam` | ui | Se transforma | S | plataforma | Haz en SVG + Reanimated, con medida | Como en la app |  |
| MovingBorderBeam `moving-border-beam` | ui | Se transforma | S | plataforma | Haz de IA en SVG + Reanimated | Como en la app |  |

## Ola núcleo · Lógica compartida (fase 2)

| Pieza | Familia | Clase | Esf. | Alcance | En la app | En web, pantalla chica | Depende de |
|---|---|---|---|---|---|---|---|
| Utilidades de fecha `date-utils` | date | Igual | S | plataforma, reserva | Funciones puras: se comparten tal cual | Igual |  |

## Solo web (50)

No tienen versión en la app nativa. Si la app la necesita, se reclasifica. En la web en pantalla chica se resuelven así:

| Pieza | Familia | Por qué no va a la app | En web, pantalla chica |
|---|---|---|---|
| RailDragHandle `rail-drag-handle` | action-rail | En el teléfono la barra no se recoloca: su sitio es abajo | Se oculta: la barra va abajo |
| RailSettingsMenu `rail-settings-menu` | action-rail | La barra móvil no tiene ajustes de eje ni de ocultarse | Se oculta |
| AiAgentDrawer `ai-agent-drawer` | ai | Sin uso y con textos de otro producto: no se porta; candidata a retirarse | Hoja de abajo, como todo cajón |
| BarberPiece `barber-piece` | atmosphere | Objetos animados de la landing y la doc | Igual: es de la landing y la doc |
| BarberPole `barber-pole` | atmosphere | El poste se queda en la landing | Igual: es de la landing |
| BarberScene `barber-scene` | atmosphere | Escenas de la doc | Igual: es de la doc |
| CutLine `cut-line` | atmosphere | Separador de landing | Igual |
| Foil `foil` | atmosphere | Lámina de titular de landing | Igual |
| HairCanvas `hair-canvas` | atmosphere | Portada de landing | Igual, con menos hebras |
| LogoGrowth `logo-growth` | atmosphere | Animación grande de marca | Igual |
| Marquee `marquee` | atmosphere | Ticker de landing | Igual |
| PoleRing `pole-ring` | atmosphere | La rueda se queda en la landing | Igual |
| RotatingSeal `rotating-seal` | atmosphere | El sello se queda en la landing | Igual |
| Tilt `tilt` | atmosphere | Sigue al puntero: no hay puntero | Se apaga: no hay puntero |
| EChart `echart` | charts | ECharts no corre nativo: sus usos pasan a Victory Native/Skia | Igual; tocar muestra el valor |
| HeatmapExplorer `heatmap-explorer` | charts | Exploración de escritorio | Una columna y scroll horizontal |
| HeatmapMatrix `heatmap-matrix` | charts | Tabla jerárquica ancha | Scroll horizontal con la primera columna fija |
| CommentLayer `comment-layer` | comments | Comentar sobre la pantalla es de la revisión en web | Igual (revisión interna) |
| CommentsPanel `comments-panel` | comments | Revisión interna en web | Pantalla completa (revisión interna) |
| CommentsToggle `comments-toggle` | comments | Revisión interna en web | Igual (revisión interna) |
| Kanban `kanban` | data-display | Solo web hasta que una pantalla lo pida; la forma está en ola-g.md | Columnas con scroll lateral; mover con el menú de la tarjeta |
| Tabla configurable `table-config` | data-display | En móvil no hay columnas que configurar | Se oculta: la lista no tiene columnas |
| DualDateRangePicker `dual-date-range-picker` | date | Dos campos con calendario doble: de escritorio | Pasa a DateRangePicker a pantalla completa |
| EventCalendar `event-calendar` | date | Sin uso: la agenda del producto es `resource-day-grid` y la vista Agenda | No se usa en el producto; en pantalla chica, la vista Agenda del calendario |
| GuidedTour `guided-tour` | feedback-loop | Sin uso directo; Apple pide no encadenar avisos de bienvenida | No se muestra por debajo de 1024 px: la campaña se pide con una hoja, sin recorrido |
| ConditionBuilder `condition-builder` | forms | Armar filtros con condiciones es trabajo de escritorio | Una condición por fila, en una hoja |
| RichTextEditor `rich-text-editor` | forms | Redactar una política con títulos y listas es trabajo de escritorio; en la app se escribe texto corriente | El mismo editor; la barra es una fila que se desliza, con botones de 44 px |
| AgentView `agent-view` | layout | La app no lo muestra; candidata a retirarse también en la web | Pantalla completa por debajo de 1024 px |
| AppSidebar `app-sidebar` | layout | Lo sustituyen las pestañas de abajo | Lo sustituyen ThemaMobileTabBar y «Más» |
| Header `header` | layout | Lo cubre la cabecera nativa | La cabecera compacta de pantalla |
| Resizable `resizable` | layout | Paneles redimensionables: de escritorio | Paneles apilados |
| SidebarIconRail `sidebar-icon-rail` | layout | Lo sustituyen las pestañas de abajo | Se oculta |
| WorkspaceMenu `workspace-menu` | layout | La cuenta vive en la pantalla de cuenta | Va en la pantalla de cuenta |
| Breadcrumbs `breadcrumbs` | navigation | En el teléfono: el «Atrás» del sistema y el título | Solo «Atrás» y el título |
| Scrollspy `scrollspy` | navigation | Índice lateral de escritorio | Pestañas con scroll horizontal arriba |
| ThemaProductHeader `thema-product-header` | navigation | Cabecera de producto dentro de la plataforma web | Compacta: logo y título |
| TruncationTooltip `truncation-tooltip` | overlays | En el teléfono el texto se envuelve o se abre el detalle | El texto se envuelve |
| ButtonGroup `button-group` | ui | En el teléfono no se juntan botones: para elegir, `segmented-control`; para actuar, uno a la vista y el resto en el menú | El mismo grupo; con el dedo cada botón se toca en 44 px |
| Command `command` | ui | La paleta ⌘K: en el teléfono la búsqueda es una pantalla (global-search) | La pantalla de búsqueda (GlobalSearch) |
| FluidHighlight `fluid-highlight` | ui | Sin hover en el teléfono, y los controles del sistema ya deslizan su indicador | Igual que en escritorio; con el dedo no hay hover que seguir |
| HoverCard `hover-card` | ui | No hay hover | Se abre al tocar, como hoja |
| Kbd `kbd` | ui | No hay atajos de teclado | Se oculta |
| MagicCard `magic-card` | ui | Su efecto es al pasar el cursor | Sin el barrido; estado pulsado |
| Pagination `pagination` | ui | No se usa en el producto; en el teléfono la lista carga al llegar al final (data-list-block) | Igual; las listas del producto cargan con su propio pie |
| ScrollArea `scroll-area` | ui | El scroll es el del sistema | El scroll del navegador |
| Table `table` | ui | En el teléfono las tablas son listas | Pasa a lista (DataListBlock con `fit` ya lo hace) |
| ThemaLogo `thema-logo` | ui | Isotipo antiguo (legacy) | Igual (legacy) |
| Tooltip `tooltip` | ui | No hay hover: la ayuda se escribe en la pantalla | No aparece al tocar: la ayuda va escrita |
| ImportCsvPanel `import-csv-panel` | upload | Importar CSV es trabajo de escritorio | Igual, a pantalla completa |
| UploadZone `upload-zone` | upload | No hay arrastrar y soltar: file-upload | El botón de FileUpload; sin arrastrar |
