# Hallazgos de la investigación por pieza

Lo que cada lote propone cambiar en la matriz y lo que queda por decidir. El detalle vive en `docs/movil/piezas/<id>.md`.

## lote02 (barra de acciones)
- `drawer-action-rail`: la matriz dice «se transforma»; en realidad se absorbe en `keyboard-footer`. Sin usos: retirarla también de la web.
- `rail-overflow-menu`: la matriz dice «nativa»; se absorbe en `Menu`, no pide trabajo propio.
- `confirm-action-popover`: se absorbe en alerta y hoja de acciones, de acuerdo. Sin usos: retirarla de la web.
- `ai-agent-drawer`: solo web, de acuerdo. Retirarla con línea en `RETIRED`.
- `action-fab`: confirmado. En la app solo es el botón de crear de Android (FAB extendido que se encoge al bajar), sin menú.
- Sin confirmar en página abierta: alto de 64 dp de la barra flotante de Material 3, 270 pt de la alerta de iOS, 280 dp del diálogo de Android, asa de 36 × 5 pt.
- Por decidir: crear arriba en iOS y abajo en Android; selección en barra fija abajo en la web pequeña; `gender` en el título de selección; retirar las tres piezas sin uso.

## lote04 (chat, IA y marca)
- `chip`: la matriz dice «igual», pero la nativa ya quitó `removable`, `tone` y `size`: es «se transforma». Quitar va en `Tag`, como los chips de entrada de Material.
- `chat-screen`: confirmado lo de la ola H; `chat-panel` se absorbe. La web pasa a pantalla completa bajo 768 px; debería ser bajo 1024.
- `barber-glyph`: confirmado en SVG, no Skia.
- Por revisar: el botón de quitar del chip web dice «Remove {label}» en inglés (pasar a `i18n`); versión de `expo-speech-recognition` para SDK 58.

## lote05 (atmósfera)
- `marquee`, web chica: `WEB_COMPACTA` dice «Igual», pero sin puntero no se puede pausar (WCAG 2.2.2). Con `(hover: none)` debe mostrar la lista fija.
- `foil` y `hair-canvas`: también se usan en `LoginPage.tsx`, no solo en la landing. La app pone la palabra en el primario y `Halo` con `Grain` quietos.
- `enter`: 300 ms en la app frente a 500 ms en la web (Material 250–350, Atlassian 150–400).
- `halo` y `grain`: se apagan también con el texto de alto contraste de Android.
- Por revisar: `FadeInUp` de Reanimated entra desde arriba; `Enter` puede necesitar un `Keyframe` propio. Rendimiento de 32 hebras SVG en Android de gama baja.

## lote03 (IA y chat)
- `ai-loader`: de «se transforma» a «se absorbe» en `ai-analyzing-state` (una forma de indicador por tipo de espera, como Material).
- `chat-panel`: «se absorbe» en `chat-screen`; en la web el corte debería ser 1023 px, no 768.
- Fallos de la web (sin arreglar):
  1. `AIButton` lleva `overflow-hidden` y recorta el `::after` de 44 px: `xs` y `sm` se tocan en 28 y 32 px.
  2. El botón de enviar de `ChatComposer` es un `<button>` de 36 px sin `data-slot="button"`: no gana los 44 px con dedo.
  3. `ChatQuestionCard` simple se anuncia como «Pulsa el número de la opción» en vez de nombrar la pregunta.
  4. El tooltip de `AiGeneratedBadge` no sale con teclado: el `span` no recibe foco.
  5. `AIInsightCard` tiene textos de tipo y confianza fuera de `i18n`.
- Decididas sin fuente: `AIButton` `xs`/`sm` a 36 pt, orbe del badge a 16 pt, anuncios de `ai-analyzing-state` cada 3 s.

## lote06 (atmósfera y bloques)
- `vapor`: esfuerzo de L a S. Primero el degradado quieto; el shader de Skia solo si la ola F ya trae Skia.
- `metric-row`: en la web, dos columnas también bajo 640 px, como en la app (hoy es una).
- `module-shell`: hasta cinco segmentos (tres con letra grande), no cuatro como decía la ola A.
- `action-footer`: en la hoja de acciones de iOS lo destructivo va arriba, como pide Apple.
- `rotating-seal` y `tilt`: solo web, confirmado (Apple cuenta giro y paralaje como disparadores de mareo).

## lote07 (bloques y gráficas)
- Sin cambios de clase. Precisiones de nota: `picker-field` con buscador solo con más de 10 opciones; `settings-drawer` con «Cancelar» en la cabecera y un solo botón al pie; `task-panel` sin pasos numerados; `chart-legend` con dos toques (destacar, abrir); `distribution-bar` tocable en la app con tramo mínimo de 4 pt; `chart-card` sin `filters` en la app.
- Fallo de la web: la fila de `bar-list` mide 24 px con dedo; necesita área invisible de 44 como `Button`.

## lote08 (gráficas)
- `heatmap-matrix`: de «solo web» a «se transforma» (ola F, M). En la app es una lista de filas de 56 pt con total y banda en palabra.
- `echart`: la nota está desfasada; la ola F decidió SVG propio con d3, `victory-native` como plan B.
- `kpi-card` y `donut-chart`: sin usos; retirarlas de la web o dejar `DonutChart` como alias de `CompositionDonut`.
- Fallos de la web: el icono de información de `MetricCard` mide 14 px sin área de 44; etiquetas en inglés en `SparklineChart` («Sparkline chart») y `KpiCard` («{title} trend»); ninguna gráfica usa `triggerOn: "click"` con dedo.

## lote09 (datos)
- `sortable`: corregir la nota; lo construido es «Editar orden» con asas y vibración, no pulsación larga.
- `row-context-menu`: «iOS: menú del sistema; Android: hoja».
- `kanban`: `WEB_COMPACTA` promete mover con el menú de la tarjeta, y la web no lo tiene.
- `row-actions-menu`: la app debe decir por qué una acción está apagada, como la web.
- `progress-ring`: faltan `accessibilityValue.text` («3 de 5 visitas») y animar el arco.
- `journey-loop`: en la web bajo `md` la lista pierde la marca del paso débil.
- `comments-panel`: entre 768 y 1024 px sigue ocupando 384 px.

## lote10 (datos y fechas)
- `status-badge-animated`: de «igual» a «se absorbe» en `status-badge` (prop `live` en la nativa). Sin usos: retirarla de la web, que trae `framer-motion` solo por un chip.
- `date-filter-bar`: se absorbe, de acuerdo. Sin usos: retirarla de la web.
- `tree`: solo web. En `WEB_COMPACTA` las filas de 32 px deben llegar a 44 de toque.
- `table-shell`: a `ListSection` nativa le faltan `loading` y `empty`.
- `date-utils`: el idioma por defecto es `en-US`; la app siempre pasa el de i18n. El selector de Android devuelve milisegundos UTC que hay que pasar al día local.

## lote11 (fechas y avisos)
- `time-picker`: de «nativa» a «se transforma». El selector de Expo no tiene `minuteInterval` ni horas apagadas; la app usa la lista de Vaho en hoja, con `step` y horas bloqueadas.
- `quarter-selector`: de «igual» a «se transforma»: segmentado T1–T4 con el año, en hoja.
- `month-picker`: corregir la nota; Expo no tiene rueda de mes. Rejilla de 3 × 4 en hoja, como la ola E.
- `dual-date-range-picker`: corregir `WEB_COMPACTA`; es hoja con atajos y Desde/Hasta, no pantalla completa.
- `period-selector`: se absorbe, esfuerzo cero.
- Fallos de la web: `AttentionAction` se toca en 32 px (botón sin `data-slot`); `pointer: coarse` no cubre `[role="slider"]` y el pulgar de `RangeSlider` mide 16 px; `PeriodStepper` con `picker` no anuncia el cambio (`aria-live`); `DualDateRangePicker` tiene «Borrar» y «Aplicar» sin `t()` y «Borrar» no llega a 44 px.

## lote12 (avisos, opinión y formularios)
- `empty-state-action-button`: no es pieza propia en la app; es `Button variant="outline" fullWidth` dentro de `EmptyState`.
- `screen-skeletons`: en la web bajo 640 px `SkeletonFilterRow` apila barras; debe ser una fila de chips con scroll, como la app.
- `spinner`: tono por defecto `default` en las dos (hoy la app usa `primary`).
- `thema-toaster`: sin ✕ en la app (se cierra deslizando); con acción dura 6 s en las dos.
- `guided-tour`: las fuentes chocan para la web pequeña; se sigue `WEB_COMPACTA` (no sale bajo 1024 px), aún sin hacer en el código.
- `feedback-dialog`: Expo 58 solo documenta `captureRef`; se usa sobre la vista raíz.
- `color-picker`: bajar prioridad; el tema «Personalizado» se guarda por navegador y el teléfono no tiene dónde guardarlo.
- `field`: la web debe anunciar el error al aparecer y usar la etiqueta en peso medio, como la app.

## lote16 (medios, navegación y búsqueda)
- `media-preview`: partirla. La vista previa en línea queda «igual»; el visor a pantalla completa con zoom es pieza nueva (esfuerzo L).
- `scrollspy`: corregir `WEB_COMPACTA`: «Se oculta: los títulos del artículo son encabezados para el lector».
- `gallery` e `image-grid`: la web baja a una columna bajo 640 px; debe ir a tres, como la app.
- `breadcrumbs`: bajo 640 px la web solo deja el título, sin «Atrás»: no se puede subir un nivel.
- `pagination-shell`: al pie de `DataList` nativa le falta «son todos».
- Fallos de la web:
  - Lector en inglés: `aria-label="Breadcrumb"`; en `ui/pagination.tsx` «pagination», «Go to previous page», «Go to next page», «More pages».
  - Toque bajo 44 px: puntos del carrusel (6 px), ✕ de `SearchField` (24), enlaces de Scrollspy (~32), migas entre 640 y 1024 (~16 de alto), pasos tocables de Stepper.
  - La marca de selección de `ImageGrid` y `PreviewCard` solo sale con `group-hover`: con dedo nunca se ve. Metadatos de `PreviewCard` a 10 px.
  - Stepper: «Hecho» y «error» solo en icono `aria-hidden`; no se adapta a 375 px; falta `aria-current="page"` en la miga actual.
  - GlobalSearch bajo 1024 px: diálogo flotante en vez de pantalla completa, pie de atajos de teclado visible, `role="tab"` sin `tablist`, recuento sin anunciar.
  - SearchField sin `enterkeyhint="search"` ni «Cancelar».
  - ThemaCarousel oculta las flechas bajo 768 px, no bajo 1024.

## lote17 (navegación y capas)
- `tabs-nav`: de «se transforma» a «web»; la app usa `thema-tabs`. Sin usos y duplica `ThemaTabs`: retirarla.
- `confirm-dialog`: corregir `WEB_COMPACTA`: «El diálogo centrado de hoy, con los botones apilados» (iOS y Material lo centran).
- `thema-product-header`: `WEB_COMPACTA` = «Se sustituye por la cabecera compacta de pantalla».
- `thema-tabs`: falta en el código lo de la ola A; bajo 1024 px debe ser franja con scroll, y con `isGrid` seis pestañas se aprietan.
- Fallos de la web:
  - Inglés: `ThemaMobileTabBar` con `aria-label="Mobile navigation"`; «Close» (`sr-only`) en `ui/sheet` y `ui/dialog`.
  - `ThemaMobileTabBar`: `aria-label={item.label}` tapa el globo, y `AdminShell` nunca le pasa `badge`.
  - Toque bajo 44 px: botones de TabsNav sin `data-slot`; ✕ de búsqueda de TemplateCatalogDrawer (20 px); cabecera de DrawerSection con `role="button"` fuera de la regla `::after`.
  - A 375 px: TabsNav con `px-8` fijo y sin scroll; ThemaProductHeader sin versión estrecha ni `truncate`; tarjeta destacada de TemplateCatalogDrawer con escena de 188 px y dos botones en fila.
  - `ConfirmDialog` dice «Confirmar» por defecto; Apple pide el verbo de lo que pasa. Etiquetas de 10–12 px.
- App: a `confirm.ts` le faltan las dos excepciones de la ola A (`confirmationText` y tres salidas con una destructiva).

## lote13 (formularios y selección)
- `settings`: quitar `variant` y `layout` en la app; en el teléfono hay un solo molde.
- `single-select`: sumar `meta` a las opciones de la app (hoy una cifra va en `detail` y manda incluso tres opciones a pantalla).
- `multi-select`: portar `onCreate` y subir arriba lo elegido, como Polaris.
- `searchable-select`: faltan `keywords` y la búsqueda en servidor en la app.
- `phone-input`: la web deja `autoComplete` encendido; la ola C lo apagó en la plataforma.
- `input-otp`: la web también a un solo `input` con celdas pintadas (web.dev); el lector oye un campo, no seis.
- `filter-panel`: en la web chica, «Ver N» con `resultCount` en vez de «Listo».
- Fallos de la web: ✕ de chips en FilterBar y MultiSelect a 16 px; botones de NumberField `inline` a 32 (24 en `sm`); estrellas de Rating a 20 (mitades a 10); filas `card` de SettingsRow a 40. Búsquedas a 14 px que hacen zoom en iOS (SingleSelect, MultiSelect, SearchableSelect, NumberField). Los selects siguen en popover bajo 1024 px. El ✕ del chip de MultiSelect es un `div role="button"` sin nombre dentro de otro botón. `CardTitle` de FormSection no es encabezado. InputOtp se lee como seis campos y no tiene error. «Filtros 2» sin «puestos». «Remover filtro» (el glosario dice «Quitar»), «...» en vez de «…», «Limpiar» en la web frente a «Borrar» en la app.

## lote14 (marco y menús)
- `company-menu`: a «solo web», sin ola; sin uso, la cuenta hace su trabajo.
- `agent-view` y `header`: retirarlas de la web (maqueta sin uso; la sustituye `ChatScreen`).
- `app-sidebar`: «Más» abre este mismo cajón; debe abrir una lista en hoja, como la app.
- `admin-shell` / `app-header`: en pantalla chica «Menú» y «Más» abren lo mismo; quitar «Menú».
- `account-menu`: dos entradas en la app, la foto de la cabecera y «Más».
- `glass-icon`: el `EmptyState` nativo debería usar GlassIcon.
- Fallos de la web: toques bajo 44 (chip de AccountMenu 40, iconos de AppHeader 32, botones de AgentView 40, filas del menú lateral ~36). `ThemaIcon` sin `label` se lee «<name> icon». Textos fuera de `useT` en AgentView, CompanyMenu y AppHeader. El cajón del menú lateral no cierra con Escape, no atrapa el foco ni lleva `aria-modal`. Placeholder de AgentView «¿Cuéntame como te puedo ayudar?». Popover de avisos de 340 px a 375.

## lote15 (marco y paneles)
- `process-center`: bajo 640 px el botón no existe (`max-sm:hidden`) y entre 640 y 1024 abre popover; la ola I pide hoja.
- `resizable`: `WEB_COMPACTA` = «La pantalla pasa a lista y detalle; el grupo no se monta bajo 1024 px».
- `sidebar-icon-rail`: hoy la web chica abre el menú completo en cajón de 240 px; `ThemaMobileTabBar` solo existe en la doc.
- `workspace-menu`: en la web chica sigue el desplegable con submenús; no cabe a 375 (240 + 280).
- `panel-card`: esfuerzo de M a S (fondo plano al 10 %).
- `nav-row`: a la nativa le falta `icon`; `NavRowLink` es el `action` de `SectionHeader` en la app.
- Fallos de la web: toques bajo 44 (ProcessCenter 32, NavRowLink ~20, asa de Resizable 8, rail 28). `aria-label="Workspace"` y textos de EmptyGalleryState sin `t()` e impersonales. Título de PanelQuestion sin encabezado; PanelSubpage no anuncia el título; el tono de PanelCard solo es color; el `aria-live` de ProcessCenter habla en cada cambio. `PageShell` con `transition-all` y 24 px de relleno fijo.

## lote18 (agenda y selección por tarjetas)
- `shift-week-compact`: nota nueva: `DayStrip` arriba y una fila de 56 pt por persona para ese día (la opción de la ola E).
- `truncation-tooltip`: `WEB_COMPACTA` («El texto se envuelve») es falso hoy; bajo 1024 px sigue `truncate` y el tooltip no responde al dedo.
- `day-strip`: sumar `isDayDisabled` en web y app.
- `time-slot-picker`: la web debe usar `DayStrip` y `TimeSlotGroups` por dentro.
- `month-occupancy-grid`: la web chica abre la franja del día al tocar, como la app.
- `checkbox-card-group`: alias de `CardSelection` con `mode="multiple"`.
- Fallos de la web: pastillas de `TimeSlotGroups` 36 px y cuadros de `ShiftWeekCompact` 32 (sin el blanco de 44); chips de `TimeSlotPicker` de ~26 con 6 px de aire. `useScheduleDrag` descarta `touch`: en tableta no se mueve una cita con el dedo, y el menú de clic derecho de `ResourceDayGrid` no tiene par táctil. `TimeSlotGroups` marca la hora elegida con `disabled` y `aria-pressed`. `CheckboxCardGroup` con dos controles por tarjeta. `CardSelection` sin `radiogroup`. `MonthOccupancyGrid` con `role="grid"` sin flechas y «Lleno» solo en color. Texto que solo se lee con puntero (títulos con `truncate`, cierres en `title`). `badge` a 10 px. `InlineList` con scroll dentro del scroll de la hoja.

## lote19 (selección y piezas solo de móvil)
- `radio-card-group`: de «igual» a «se transforma»; en la app ya es `CardSelection` en una columna.
- `selectable-card`: de «igual» a «se transforma»; en la app es `SelectableRow`. Sin usos: no construirla.
- `pull-to-refresh` (`WEB_COMPACTA`): el gesto del navegador no ocurre (el marco hace scroll por dentro y `refetchOnWindowFocus` está apagado). Nota: «No hay gesto; la web chica renueva al volver a la pestaña».
- `action-sheet` y `keyboard-footer` (`WEB_COMPACTA`): describen cosas que no existen; no hay `compact="action-sheet"` ni `visualViewport`, y `PanelFooter` no sube con el teclado.
- `bottom-sheet` (`WEB_COMPACTA`): una sola altura en la web.
- `selectable-row`: tamaños `default`/`sm` en las dos.
- Fallos de la web: `segmented-control` de 32 y 26 px de alto, con el `::after` de 44 probablemente recortado por `overflow-x-auto`, un tabulador por segmento y icono más texto mezclados. `selectable-card` `single` con la marca vacía solo en hover y `role="radio"` sin `radiogroup`. `template-tile` con la flecha solo en hover y `meta` oculto bajo 640. `panel-field` bloqueado es un `div` sin rol. El teclado del teléfono probablemente tapa «Guardar» en las hojas de formulario.
- Fallos de la app: `accessibilityLabel` no llega al segmentado nativo; en `action-sheet` las opciones apagadas desaparecen, Android no tiene «Cancelar» y no hay ancla en iPad; a `sheet.ts` le falta `dirty`; `pull-to-refresh` no avisa con `toastError` si falla y no renueva al volver al frente.

## lote25 (utilidades)
- `section-header`: la nota «igual» debe decir que `actions` (varias) pasa a `action` (una) en la app.
- Fallos de la web: la ✕ de `Tag` mide 12 px sin `data-slot` ni rol, sin anillo de foco, y el foco se pierde al quitar; dice «Eliminar {label}» (la app dice «Quitar», que es lo correcto). `PageHeader` corta la descripción a una línea bajo 1024 px y el tooltip no abre con el dedo (la ola A pidió dos líneas). `SectionHeader` no baja las acciones a 375 px y su `h3` fijo rompe el orden de encabezados en los cajones.
- Fallos de la app: `IconTile` guarda el fallo de la foto en un booleano que no se reinicia al cambiar `src` (en una lista reciclada la fila se queda sin foto); iconos de 16 y 24 frente a 18 y 28 en la web.

## lote20 (piezas solo de móvil y base)
- `swipe-row` (`WEB_COMPACTA`): falso; la web no desliza. Nota: «No existe: el «⋮» de la fila abre la hoja de acciones».
- `alert-dialog` (`WEB_COMPACTA`): «El diálogo centrado de hoy, con los botones apilados», como `confirm-dialog`.
- `activity-dropdown`: depende de `collapsible`, no de `accordion`.
- `avatar`: a la nativa le faltan `decorative` y el grupo solapado (`AvatarGroup` se usa en `createTime.tsx`, `AgendaLanes.tsx` y `LevelsPage.tsx`); `AvatarBadge` no se porta.
- `badge`: el radio no coincide (6 px en la web, píldora en la app). `alert`: los tonos se llaman distinto (`success`/`destructive` frente a `positive`/`negative`).
- **Arreglado (2026-12-22):** `RowActionsMenu.tsx` llamaba a `useT()` después de dos `return`; al pasar una fila de una acción a dos, React rompía por el orden de los hooks.
- Fallos de la web: disparador de Accordion ~40 px; `SelectItem` 36; Badge con `h-5` fijo que corta el texto al agrandar la letra. `Alert` siempre con `role="alert"` (anuncia como nuevo lo que ya estaba) y la acción no baja bajo 640 px. `AvatarImage` no exige `alt`. En pantalla chica el título de `PageHeader` desaparece al bajar y nadie lo recoge.
- Fallos de la app: `SelectionScreen` solo enfoca la búsqueda con `searchable` y no tiene carga, error ni sin conexión; `SwipeRow` no cierra la fila abierta anterior; `Avatar` usa `Image` de RN, no `expo-image`; en la vista web de Expo `confirm()` cae en `window.confirm` («Aceptar»).

## lote24 (toggles, tooltip y subida de archivos)
- `toggle-group`: sumar `chip` a sus dependencias; en la app `multiple` se pinta con `Chip` y en la web chica como segmentado (desajuste).
- `attachment-list`: esfuerzo de M a S.
- `import-csv-panel`: en la web chica la vista previa debe ser tarjetas por fila; hoy la tabla se sale a 375 px.
- `upload-zone`: bajo 1024 px decir «Toca para elegir», sin hablar de arrastrar.
- `tooltip`: revisar sus 29 usos; lo que no repita el nombre del icono debe ir escrito, porque Radix no abre el tooltip al tocar.
- Fallos de la web: el `::after` de 44 no cubre `toggle-group-item` (ítems de 28 px en `FollowUpMomentDetail`); equis de `FilePreview` (16 y 28), `FileUpload` (20) y `UploadZone` (12) sin `data-slot`. Textos en inglés: `FileUpload` («Choose file», «Add more», «Invalid file selection»), `UploadZone` («Drag and drop files here or click to browse», «Drop files here...»), `UploadProgress` («Upload progress», «An error occurred»), tipo crudo en `FilePreview`; `ImportCsvPanel` no pasa `idleText` y sus textos van fuera de `useT` con Mayúsculas En Cada Palabra. `FileUpload` con `label` sin ligar al botón; `UploadProgress` sin `aria-live`; `ActionTile` junta título y pista en el nombre.

## lote22 (campos, capas y efectos)
- `input-group`: de «igual» a «se transforma», con dependencia de `input`; en la app sus complementos son props de `Input`.
- `hover-card` (`WEB_COMPACTA`): Radix no responde al toque; pasar las fuentes del chat a `Popover` en toda la web.
- `kbd` (`WEB_COMPACTA`): en la Ayuda la tecla explica un atajo y debe quedar visible.
- `fluid-highlight` (`WEB_COMPACTA`): la ola B pidió apagarla con `(hover: none)` y no está.
- `magic-card`: la reserva la usa en el teléfono; falta lo de `WEB_COMPACTA` (sin barrido, con estado pulsado).
- `progress`: a la nativa le falta `color`. `input`: a la nativa le faltan prefijo y sufijo de texto.
- **Arreglado (2026-12-22):** `progress.tsx` no le pasaba `value` a Radix; la barra no tenía `aria-valuenow` y el lector no oía el porcentaje.
- Fallos de la web: `pagination.tsx` en inglés y con `role="navigation"` sobrante; `moving-border-beam` no respeta «reducir movimiento» y su `svg` no es `aria-hidden`; el disparador de `hover-card` en `ChatAgentMessage` es un `span` sin foco; el `:hover` de `magic-card` se queda pegado en Safari de iPhone y no pone `aria-checked`/`aria-pressed`; `popover` sin versión de pantalla chica y `PopoverTitle` sin encabezado; `input-group` mide 32 con un `Input` de 40 dentro y grupos sin nombre; «Enter para enviar» sale en tabletas; el atenuado de `label` depende de `peer`; «solo lectura» se ve editable; `fluid-highlight` anima `width` y `height`.

## lote21 (piezas base, primera parte)
- `border-beam`: alcance de `p` a `r` (solo el chat de la reserva).
- `button-group`: de «igual» a «web»; sin usos, y en la app lo cubren el segmentado, el «⋯» de `Menu` y botones sueltos.
- `collapsible`: de «igual» a «se transforma»; la nativa recibe `title` y `summary`.
- `command` (`WEB_COMPACTA`): «En la búsqueda, GlobalSearch; en los selectores, su lista con buscador».
- `dropdown-menu` y `context-menu` (`WEB_COMPACTA`): describen la meta (hoja de acciones); hoy la web sigue con el globo anclado.
- `dialog`: sumar la dependencia de `modal-shell` (`full`).
- `checkbox`: la fila nativa con `label` mide 44 también en Android, donde el mínimo es 48 dp.
- Fallos de la web: `border-beam` no respeta «reducir movimiento» ni es `aria-hidden`; la ✕ de `dialog` dice «Close» y no cae a hoja bajo 1024 px; `CommandDialog` con título y descripción ocultos en inglés; carrusel con «Previous slide», «Next slide», «carousel» y «slide» en inglés, y flechas 48 px fuera que a 375 se salen; `CardTitle` es un `div`; en `button-group` vertical el `::after` pisa al vecino y el grupo no tiene nombre; nada avisa de que hay menú contextual.

## lote23 (piezas base, segunda parte)
- `skeleton`: la nativa late por bloque; mantener el latido con un valor compartido por pantalla (el barrido cuesta en listas largas).
- `separator`: la nativa pinta 1 pt (la ola B pedía `hairlineWidth`) y siempre pone `role="separator"`.
- `radio-group`: sin `markPosition`; el círculo delante en las dos. La lista con marca a la derecha es `selectable-row`.
- `table` (`WEB_COMPACTA`): solo vale donde se usa el bloque; unas nueve pantallas (Nómina, Equipo, Métricas, Facturación…) arman `Table` a mano y hacen scroll lateral en el teléfono.
- `textarea`: que crezca con su texto en la web chica (`field-sizing: content`).
- `thema-logo` y `scroll-area`: sin uso en el producto; retirarlas de la web.
- Fallos de la web: «Close» en `ui/sheet.tsx`; `ThemaToaster` sin `containerAriaLabel` ni `closeButtonAriaLabel` («Notifications», «Close toast») y ✕ de 28 px; el pulgar del `slider` a 16 px de toque.

## Arreglado el 2026-12-22 (puntos 1 a 3)

- **Toque a 44 px con dedo.** La regla de `globals.css` suma `[role="slider"]` y la clase `.tap-target` (para ✕, iconos de información y botones sueltos). Lo que va pegado a su vecino (estrellas, horas, segmentos, filas del menú, puntos del carrusel) crece de verdad con la variante nueva `pointer-coarse:`. Con ratón no cambia nada. Las acciones que solo salían al pasar el ratón (borrar un chat, acciones de los mensajes) se ven siempre con dedo.
- **Lector en español.** Paginación, cierres de hoja y diálogo, buscador (`CommandDialog`), carrusel, avisos (Sonner), migas («Dónde estás»), barra inferior («Navegación principal»), chip y etiqueta («Quitar {nombre}»), filtros («Quitar filtro»), subida de archivos, gráficas de tendencia y el conmutador del menú pasan por `t()`. `ThemaIcon` sin `label` ya no dice «<nombre> icon»: se calla.
- **Zoom en el iPhone y el iPad.** Los campos miden 16 px por debajo de 1024 px y también con dedo a cualquier ancho. Los buscadores de los selectores ya estaban cubiertos por debajo de 1024; faltaba el iPad.
- Quedan por decidir: la ✕ que se solapa unos píxeles con su vecina en los chips de archivo que pasan de línea y en el filtro de columna; la leyenda de `CompositionDonut`, que calcula su alto con filas fijas.

## Arreglado en la app el 2026-12-22

- **`SwipeRow`, deslizar del todo.** No hacía nada: al soltar, la fila volvía a su tope y olvidaba que se había pasado el umbral. Además tomaba el sentido al revés (la librería da `RIGHT` cuando asoman las acciones del inicio), así que confirmar habría cobrado. Ahora se decide al soltar.
- **`SwipeRow`, una fila abierta a la vez.** Abrir otra cierra la anterior.
- **`Avatar` e `IconTile`.** Guardan qué foto falló, no que «falló»: una fila reciclada ya no pierde la foto siguiente.
- **`DataList`.** Si falla la actualización al deslizar hacia abajo, sale un aviso y la lista se queda como estaba.
- **Hoja de acciones en Android.** Termina en «Cancelar». Compila; falta verla en un teléfono.
- Queda para el teléfono: el nombre del control segmentado para el lector en iOS y Android.
- **`NumberField`, en la web y en la app.** «25.000» se guardaba como 25, y «1.250.000» dejaba el campo vacío. Ahora el punto seguido de tres cifras separa miles (`src/lib/number/parseNumber.ts`, compartido).
- **`Sortable`.** Arrastrar rápido intercambiaba la primera y la última en vez de correr las del medio. Ahora corre las que quedan entre las dos (`sortable/positions.ts`).
- **`PhoneInput`, en la web y en la app.** Pegar «57 300 123 4567» guardaba el prefijo dentro del número y perdía los dos últimos dígitos; en la web pasaba también con «+57». En la app, un número que llegaba después de abrir la ficha se veía con el país por defecto.
- **`InputOtp`.** Pegar «246 810» lo recortaba a cinco dígitos, y una tecla de más enviaba el código otra vez.
- **`Rating`.** El toque se medía desde la estrella tocada, no desde la fila; y tras borrar la nota no se podía marcar la misma. Falta confirmarlo en un teléfono.
- **`Select` en iOS.** Una opción apagada se veía igual que las demás. Falta verla en un iPhone.
