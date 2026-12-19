# Patrones de Calendario, Clientes y Fidelización

Revisión del 2026-12-18 de los tres módulos terminados, pieza por pieza, para decidir qué patrones
documenta Vaho. Cubre `src/features/calendar` (82 archivos, ~13.600 líneas), `src/features/customers2`
(103, ~15.200) y `src/features/loyalty` (23, ~3.000), más lo que Fidelización monta de
`features/marketing` (Campañas) y `customers2/satisfaction` (Satisfacción).

**Al empezar este informe Vaho documentaba cuatro patrones** (Botones, Modales y drawers, Estados, Formularios) y **un
bloque** (DataListBlock). Varias reglas que ya se aplican viven solo en el código o en notas
(cabecera de tablas, «las gráficas abren cajón», panel con páginas y un botón, Por atender). Lo que
sigue es lo que los tres módulos resuelven una y otra vez y el sistema todavía no cuenta.

Leyenda: ✅ igual en los tres · ⚠️ cada pantalla lo resuelve distinto · 🛠 hecho a mano en el módulo
· 📦 pieza del sistema que ya existe y no se usa.

---

## Resumen

| # | Patrón | Dónde | Estado | Qué hacer |
|---|---|---|---|---|
| 1 | Módulo con pestañas de página | Clientes, Fidelización | ⚠️ 🛠 | Pieza `ModuleShell` + página de patrón |
| 2 | Barra de herramientas operativa | Calendario | 🛠 📦 | Patrón; navegación de periodo con `PeriodNavigator` |
| 3 | Estado de la vista en la URL | 18 archivos | 🛠 ×4 copias | Hook `useUrlState` + regla de nombres |
| 4 | Filtros en tres niveles | los tres | ⚠️ 🛠 ×6 copias | `FilterPanel` + regla de cuándo cada nivel |
| 5 | Búsqueda | los tres | ⚠️ 🛠 📦 | `SearchField` sobre `InputGroup` |
| 6 | Pestañas y cambios de vista | los tres | ⚠️ (5 mecanismos) | Regla: qué control para qué |
| 7 | Fila de cifras y cifra que se abre | Clientes, Fidelización, Calendario | ⚠️ 🛠 | `MetricCard onOpen`, tonos fijos |
| 8 | Tablero bento | Clientes, Fidelización | ⚠️ (12, 6 y 4 columnas) | Regla de 12 columnas |
| 9 | Del dato al detalle (drill) | Clientes, Fidelización | ⚠️ 🛠 ×4 cajones | Patrón estrella: `DetailDrawer` |
| 10 | Tarjeta de sección / gráfica | Clientes, Fidelización | ⚠️ 3 tarjetas | Una sola: `ChartCard` + `InfoCard` |
| 11 | Por atender | Clientes, Fidelización | ✅ | Documentar tal cual |
| 12 | Molde Seguimiento | Clientes, Momentos | ✅ | Documentar como bloque |
| 13 | Panel del registro | los tres | ⚠️ | Regla `SidePanelShell` vs `DrawerShell`; `PanelCard tone` |
| 14 | Vistazo con anterior/siguiente | Clientes | 🛠 | Alinear con `RecordModal` |
| 15 | Listas agrupadas | los tres | ⚠️ 🛠 | `Eyebrow` y «ver N más» |
| 16 | Rejillas de agenda | Calendario | 🛠 📦 | Quitar duplicados |
| 17 | Filas de ajustes | Calendario, Clientes, Fidelización | 🛠 ×2 implementaciones | `SettingsRow` / `Field` horizontal |
| 18 | Acciones y confirmaciones | los tres | ⚠️ (3 formas de confirmar) 📦 | `confirm` en `RailActionSpec` |
| 19 | Estados vacíos, carga y error | los tres | ⚠️ 🛠 | Vacío filtrado, vacío en tarjeta, siluetas |
| 20 | Insignias de estado | los tres | ⚠️ 7+ mapas | `StatusBadge` con icono y tooltip |
| 21 | IA dentro de la operación | Calendario, Clientes | ⚠️ | Propuesta fantasma + borrador para aprobar |
| 22 | La gráfica que filtra | Fidelización | ✅ | `ChartLegend` |

---

## 1. Módulo con pestañas de página

**Qué es.** Migas en el hueco del shell, título y descripción (`PageHeader`), la tira
`ThemaTabs variant="page"` con una ruta por pestaña y las acciones del módulo.

- Clientes: `customers2/Customers2Header.tsx:34-62` (Seguimiento · Lista · Por barbero · Métricas).
  Seguimiento y Métricas se pasan los filtros comunes al cambiar de pestaña.
- Fidelización: `loyalty/LoyaltyHeader.tsx:27-49` (`LoyaltyShell`), con el cajón «Configurar» y el
  aviso de sin permiso (`EmptyState icon="lock"`).
- ⚠️ La página de una campaña (`marketing/CampaignPage.tsx:47-53`) rearma migas, permiso y vacío por
  su cuenta en vez de usar el marco.
- ⚠️ La ficha del cliente (`BookProfilePage.tsx:166-195`) mete el avatar dentro del `title` a mano:
  `PageHeader` no tiene hueco `leading`.

**Propuesta.** `ModuleShell` en `@/components/layout`: `breadcrumbs`, `title`, `description`,
`tabs` (con ruta), `actions`, `permission`. Más un `leading` en `PageHeader` para las fichas.
Página de patrón «Módulo y sus pestañas»: cuándo es una pestaña de página (una ruta, se comparte el
enlace) y cuándo una vista dentro de la pantalla.

## 2. Barra de herramientas operativa (Calendario)

**Qué es.** El calendario no tiene título visible: la barra hace de cabecera.
`CalendarToolbar.tsx:35-60` tiene ranuras `status / summary / search / beforeView / viewSettings /
actions` y en el celular se reacomoda (`sm:contents`).

- Navegación de periodo a mano (chevrones, botón de fecha con `Popover`+`Calendar`, «Hoy» solo
  si no es hoy): `CalendarToolbar.tsx:99-134`. Repetida con otra forma en `CollectionsDrawer.tsx:90-102`
  y `WorkHoursDrawer.tsx:146`. 📦 `PeriodNavigator` existe y nadie lo usa.
- Cambio Agenda/Día/Semana/Mes en un menú con atajos A/D/W/M (`CalendarToolbar.tsx:147-164`).
- Píldoras de estado activo («Mostrando ausencia ✕», «N por aprobar») a mano con `Button` y tinte
  (`CalendarPage.tsx:1029-1039`): deberían ser `Tag` con cierre.

**Propuesta.** Patrón «Pantalla operativa»: la barra con sus ranuras en ese orden. La navegación de
periodo pasa a `PeriodNavigator` (añadiéndole la fecha que abre calendario y «Hoy»), en la barra y en
los dos cajones.

## 3. Estado de la vista en la URL

**Qué es.** Todo lo que cambia lo que se ve va en la URL; el valor por defecto se omite.

- Calendario: `useCalendarState.ts:41-141` (`fecha`, `vista`, `equipo`, `cita`, `foco`, `servicio`,
  `tipo`, `color`, `ver`, `huecos`, `enlazadas`…).
- Clientes y Fidelización: `?pestana=`, `?vista=`, `?seccion=`, `?ver=`, `?caso=`, `?configurar=`,
  y filtros con nombres compartidos entre Métricas y Satisfacción (`desde`, `hasta`, `barbero`,
  `servicio`, `loyalty/summary/summaryFilters.ts:7`): un enlace lleva los filtros de una a otra.
- 🛠 El `setParam(key, value, {replace:true})` está copiado en `BookPage:159`, `FollowUpsPage:112`,
  `RetentionPage:57`, `BookProfilePage:110`, `CampaignsPage:51` y `SatisfactionPage:66`.

**Propuesta.** Hook `useUrlState` en `@/lib` y regla de nombres (español, cortos, los mismos en todo
el producto: `desde`, `hasta`, `barbero`, `sede`, `vista`, `ver` para abrir un registro, `caso`).

## 4. Filtros en tres niveles

Los tres módulos filtran de cuatro maneras distintas. Lo que debería haber son tres niveles:

1. **Filtro de columna** (un valor con su conteo): `FilterSortHeader single` + `CountedOption`
   (`BookPage.tsx:259-301`, `bookShared.tsx:119`). 🛠 `CountedOption` debería vivir en
   `FilterSortHeader`.
2. **Panel «Filtros (n)»** en popover: botón con contador, selects con «Cualquiera», interruptores
   con ayuda y «Limpiar».
   - 🛠 Copiado en seis sitios: `BookFiltersPanel.tsx:38-120`, `FollowUpQueueFilters.tsx:71-132`,
     `retention/BarberSection.tsx:251-300`, `retention/MetricsFiltersBar.tsx:66-105`,
     `satisfaction/SatisfactionFiltersPanel.tsx`, `v2/VisitFiltersPopover.tsx`.
   - Y otra vez en Calendario: `CalendarFilters.tsx:125-181` (contador hecho con un `span`,
     interruptores a mano, `FilterSelect` con punto de color).
3. **Barra de alcance** (periodo, sede, barbero, comparar) sobre un tablero, con chips de lo
   aplicado: `retention/RetentionPage.tsx:283-341`, `loyalty/summary/SummaryFilterBar.tsx:29-97`
   («de cuántas respuestas salen las cifras» + Limpiar). 🛠 Ninguna usa `FilterBar` (beta) ni
   `DateFilterBar` 📦.

⚠️ Para la misma necesidad, Fidelización › Métricas usa barra arriba y Satisfacción usa filtros en
la cabecera de la tabla. ⚠️ Los selects de los paneles miden `min-h-9` y los de la ficha `h-10`.

**Propuesta.** `FilterPanel` + `FilterPanelSelect` + `FilterPanelSwitch` + `AppliedFilter` en
`@/components/filters`, y `FilterBar` como la barra de alcance (subirla de beta). Página de patrón
«Filtrar»: columna para un dato de la tabla, panel para combinar, barra para el alcance de un
tablero; los chips de lo aplicado siempre visibles y «Limpiar» siempre al final.

## 5. Búsqueda

- En una lista: `DataListBlock searchBy` ✅ (`BookPage.tsx:443`, `FollowUpQueue.tsx:189`,
  `CampaignsPage.tsx:129`).
- Dentro de un cajón o una subvista ⚠️ 🛠: `SearchBox` h-8 con lupa (`v2/MetricsDetailDrawer.tsx:85`),
  `Input` sin lupa (`v2/VisitListDrawer.tsx:83`, `v2/JourneyBarbers.tsx:70`, `v2/VisitServices.tsx:54`),
  lupa a mano h-10 (`v2/ProfileVisits.tsx:128`), y otro `SearchBox` en Calendario
  (`createAppointment/SearchBox.tsx:4-9`) con otro icono.
- Búsqueda que se expande con resultados (Calendario): `CalendarSearch.tsx:80-180`, con teclado y
  carga; su vacío es un `div` en vez de `EmptyState`.
- 📦 `InputGroup` existe y no lo usa nadie.

**Propuesta.** `SearchField` (`size` sm/md, lupa, borrar, atajo opcional) sobre `InputGroup`; la
búsqueda que se expande como variante (`expandable`) con su lista de resultados.

## 6. Pestañas y cambios de vista

Hay cinco mecanismos para lo mismo:

| Necesidad | Hoy | Debería |
|---|---|---|
| Cambiar de pantalla del módulo | `ThemaTabs page` ✅ | igual |
| Cambiar de vista dentro de un panel | `ThemaTabs` (Cobros, Cliente) y `TabsList` del primitivo directo (`dayPanel/DayPanel.tsx:127-145`) | `ThemaTabs view` |
| Vistas de una tabla con conteo | `DataListBlock views` ✅ | igual |
| Lente de una gráfica | `SegmentedControl` (`CohortSection.tsx:162`) y `ToggleGroup` (`FollowUpMomentDetail.tsx`) | `SegmentedControl sm` en el hueco `filters` de `ChartCard` |
| Secciones de Métricas | `OptionTile` en un radiogroup (`retention/MetricsMenu.tsx:39-56`) | `ThemaTabs view` o un índice (`Scrollspy`) |

- 🛠 `DetailTabs` (`loyalty/summary/OpinionDetails.tsx:67-94`): pestañas con conteo que esconden
  las vacías y no pintan tira si queda una. Ya lo usa marketing. **Promover** como opción de
  `ThemaTabs` (`hideEmpty`, conteo).
- ⚠️ Pestañas dentro de pestañas en la ficha (`v2/ProfileVisits.tsx:169`, `v2/ProfileTabbedCard.tsx`).
  Regla: dentro de una pestaña de página, a lo sumo un segmentado; nunca otra tira.

## 7. Fila de cifras y la cifra que se abre

- ✅ Tres `MetricCard` arriba (`grid lg:grid-cols-3`, dos sin permiso de dinero): `BookPage.tsx:373-395`,
  `FollowUpOverview.tsx:72-107`, `retention/BarberOverview.tsx:53`. Cuatro en Fidelización
  (`LoyaltySummary.tsx:~240`), con sparkline.
- 🛠 La cifra que se abre, implementada dos veces: `OpenTile` (`v2/profileActions.tsx:49`,
  `div role=button`) y `Tile` (`retention/BookPulse.tsx:124`).
- 🛠 Calendario usa su propio `Stat` en el panel del día (`dayPanel/DayPanel.tsx:155-180`) y
  `KpiCard` en el Mes (`CalendarMonthView.tsx:90-97`).
- ⚠️ Tonos: Fidelización › Métricas `brand/negative`, Campañas `positive/warning`.

**Propuesta.** `MetricCard onOpen` (botón real, foco, flecha), un `size="sm"` para paneles que
reemplace a `Stat`, y la regla de tono: el tono dice si el número es bueno o malo, no qué es.

## 8. Tablero bento

- Fidelización y la página de campaña: 12 columnas, filas que suman 12 (8+4, 7+5)
  (`LoyaltySummary.tsx:~180-215`, `CampaignPage.tsx:173-191`).
- ⚠️ Clientes: `NumbersMosaic` de 12, Clientela de 6 (`retention/ClientelaSection.tsx:101`),
  `BookPulse` de 4 con `row-span-3`.
- Ficha: 2/1 (`grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`, `v2/ProfilePerson.tsx`).

**Propuesta.** Patrón «Tablero»: siempre 12 columnas en `lg`, combinaciones permitidas (12 · 8+4 ·
7+5 · 6+6 · 4+4+4), una forma de gráfica distinta por vecina, en el celular todo a una columna.
Opcional: `DashboardGrid` + `DashboardTile span`.

## 9. Del dato al detalle (drill) — el patrón estrella

**Qué es.** Tocar una cifra o una gráfica abre un cajón con el detalle; desde el cajón se va a
la pantalla donde vive (memoria «Las gráficas abren cajón»).

Hoy hay cuatro cajones que hacen esto, cada uno a su manera:

- Clientes › Métricas: tipo `Drill {title, groups[{label, ids}], followUp, listQuery}`
  (`retention/retentionFormat.ts:8-18`) → `RetentionPanels` (`DrawerShell lg` + `DrawerSection` +
  `ListItem`, pie «Ver en lista» / «Ir a seguimiento», `retention/RetentionPanels.tsx:35-140`).
  ⚠️ Usa `footer` para personas y `actions` para barbero en el mismo cajón.
- Ficha › Métricas: `v2/MetricsDetailDrawer.tsx`.
- Fidelización › Métricas: unión de 13 tipos `LoyaltyDetail` (`summary/LoyaltyDetailDrawer.tsx:31-195`),
  navega dentro con `PanelSubpage`, nunca abre cajón sobre cajón.
- Campaña: `marketing/CampaignChartDrawer.tsx`.

La anatomía que comparten (a mano, ~8 veces): **cabeza del detalle** = `PanelCard` + `PanelCardHead`
con rótulo, cifra grande, tendencia en `aside` y un `dl` de 3-4 cifras o `DistributionBar`
(`OpinionDetails.tsx:100-150`, `BroughtDetails.tsx:28`, `CampaignsDetail.tsx:39`,
`MomentDetail.tsx:44`) → `DetailTabs` → listas de personas → pie con un botón a donde vive.

El disparo: `useChartClick` + `onChartReady` (`ClientelaSection.tsx:259`, `NumbersMosaic.tsx:63`,
`ProfileMetrics.tsx:71`, `BroughtChart`, `ClientMap`).

**Propuesta.** Bloque `DetailDrawer` en `@/components/blocks`: `hero` (cifra, tendencia, desglose),
`tabs` con conteo, `groups` de personas con `ListItem`, `footer` con un solo destino, y subpáginas.
Página de patrón «Del dato al detalle» con las cuatro reglas: siempre cajón, nunca cajón sobre
cajón, un solo botón al pie, la lista lleva los filtros a la pantalla de destino.

## 10. Tarjeta de sección y de gráfica

Tres tarjetas para lo mismo:

- `ChartCard` (sistema).
- `RetentionCard` 🛠 (`retention/retentionShared.tsx:16-33`): acento vertical de 3 px, título, ayuda
  y «Ver detalle →». La usan ~15 tarjetas de Fidelización y Campañas.
- `InfoCard` + `InfoCardSkeleton` + `Stat`, prestadas de `@/features/team/teamShared` y usadas en
  toda la ficha; `InfoCardSkeleton` está además duplicada en `customers2/loadingSilhouettes.tsx`.

Y dos títulos de sección iguales: `DashboardSection` (`LoyaltySummary.tsx:~228`) y `RetentionSection`
(`retention/retentionShared.tsx:6`), ambos `SectionHeader` + acciones.

**Propuesta.** `ChartCard` para gráficas (con `onOpen` y la acción «Ver detalle»), `InfoCard` al
sistema para bloques de datos, `SectionHeader actions` para los títulos. `RetentionCard`,
`DashboardSection` y `RetentionSection` desaparecen.

## 11. Por atender ✅

`AttentionCenter`: temas por prioridad con icono, tono, conteo y acción; cajón de casos con
`leading`, `onView` y su acción. Igual en `BookPage.tsx:398-429`, `FollowUpOverview.tsx:127`,
`retention/BarberOverview.tsx:95`. No filtra la lista (memoria «Por atender»). Falta solo su página
de patrón: dónde va (bajo las cifras, sobre la lista) y cuándo un tema merece entrar.

## 12. Molde Seguimiento ✅

Tres cifras → Por atender → tabla con vistas «Por hacer» / «Resultados» → panel del caso
(`?caso=`). Clientes (`FollowUpsPage.tsx`) y Fidelización › Momentos lo reutilizan
(`MomentCases.tsx:26-32`, `scope="moments"`). Es el segundo bloque que merece `@/components/blocks`
(`FollowUpBlock`) o, como mínimo, una página de patrón con su anatomía.

- La descripción de la tabla como línea de resumen («N llamadas · M por agendar · $…»,
  `FollowUpQueue.tsx:167`, `FollowUpResults.tsx:212`): documentarla en la cabecera de tablas.

## 13. Panel del registro

- Calendario: `SidePanelShell size="lg"` en todos los paneles (empuja la agenda).
- Clientes y Fidelización: `DrawerShell lg` (se superpone).
- Regla que falta escrita en «Modales y drawers»: `SidePanelShell` cuando hay que seguir viendo la
  pantalla de atrás (agenda), `DrawerShell` cuando el detalle se lee solo.

Anatomía común (ya en «Panel: lenguaje común»): `PanelCard` → `PanelQuestion` + `PanelField` /
`InlineList` → `PanelFooter` con un solo botón principal y `MoreActionsMenu`. Los desvíos:

- 🛠 Tarjeta del momento con tono por estado (`appointmentPanel/PanelBody.tsx:139-148`) y copia
  literal de `PanelCard` en `CreateCardsBody.tsx:48-59` → `PanelCard tone`.
- 🛠 `IconAction` (botón de icono con tooltip) en la cabecera del panel (`StageParts.tsx:84-110`).
- 🛠 `QuickTiles` / `TileRow`, atajos en mosaico (`StageParts.tsx:118-215`) → `ActionTile` en fila.
- ⚠️ `WaitlistDrawer.tsx:96-150` sigue con el molde viejo (`DrawerSection` + `Field`).
- ✅ «Configurar» de Fidelización abre cada momento con `PanelSubpage`.

## 14. Vistazo con anterior/siguiente

`BookProfilePeek.tsx:44-93` + `PeekLensCard.tsx`: `DrawerShell lg`, avatar en `leading`, flechas
dentro de la lista filtrada (`StepButton` 🛠), contenido según el momento del cliente (`peekLens.ts`),
`FactRow` en `<dl>` 🛠 y rejilla de cifras, y al pie «Abrir ficha completa». Se abre con `?ver=`.

`RecordModal` del sistema ya trae anterior/siguiente pero es modal. **Propuesta.** Patrón «Vistazo»:
cajón, flechas en la lista filtrada, un botón a la ficha; `DrawerShell` gana `onPrev/onNext`.

## 15. Listas agrupadas

- `ListItemGroup` + `ListItem` en todo: agenda por franja (`CalendarAgendaView.tsx:79-96`), huecos,
  cobros, turnos, personas de un drill, respuestas.
- 🛠 El título de grupo en mayúsculas pequeñas, a mano en 9 sitios (`CalendarAgendaView.tsx:79`,
  `CreateCardsBody.tsx:50`, `createTime.tsx:126`, `PanelParts.tsx:72`, `HistoryTimeline.tsx:149`,
  `DayPanel.tsx:250`, `TimeOffReview.tsx:126`…) → `Eyebrow` en `@/components/typography`.
- ⚠️ Otros grupos usan `PanelQuestion title="Grupo · total"` (Huecos, Horario).
- 🛠 «Ver N más» en su sitio (`OpinionDetails.tsx:203-216`, `Rows`) y `ListBlock` (h3 + grupo,
  `:41-50`) → `ListItemGroup` con `limit` y `title`.

## 16. Rejillas de agenda

Las del sistema (`ResourceDayGrid`, `MonthOccupancyGrid`, `DayStrip`, `TimeSlotGroups`,
`TimeSlotPicker`) se usan bien. Lo que sobra:

- 🛠📦 `WeekGrid` de `WorkHoursDrawer.tsx:339-396` duplica `ShiftWeekGrid`, que solo usa
  `features/team/WorkHoursPage.tsx`.
- 🛠 Semana de equipo como `Table` del primitivo con días-botón, `DayWeightBadge` y `Progress`
  (`CalendarWeekView.tsx:73-150`) → candidato a `WeekOccupancyGrid` en scheduling.
- 🛠 Siluetas `AgendaGridSkeleton`, `WeekTableSkeleton`, `MonthSkeleton`, `TimeSlotsSkeleton`
  (`CalendarSkeletons.tsx`) → junto a sus rejillas, como `loading` de cada una.
- 🛠 `DayWeightBadge` (4 variantes, `DayWeightBadge.tsx`) → insignia con tooltip de motivo.

## 17. Filas de ajustes

Dos implementaciones independientes de la misma fila «etiqueta y ayuda a la izquierda, control a la
derecha»:

- Calendario: `SettingsGroup` / `SettingsRow` / `SwitchSettingsRow` + `ColorLegend`
  (`CalendarViewOptions.tsx:195-268`).
- Clientes y Fidelización: `FieldRow` / `SwitchFieldRow` / `Group` (`FollowUpRuleFields.tsx:34-58, 214`),
  usados en `SurveySettingsForm.tsx` y `MomentSettings.tsx`.
- Más las filas de interruptor del panel de filtros del calendario (`CalendarFilters.tsx:133-181`).
- ⚠️ Errores de campo a mano (`<p class="text-xs text-destructive">`) y apagar un bloque con
  `fieldset disabled` (`SurveySettingsForm.tsx:78, 122`).

**Propuesta.** `Field orientation="horizontal"` + `SettingsGroup` en `@/components/forms`; sumarlo
a la página de Formularios como «formulario de ajustes».

## 18. Acciones y confirmaciones

- ✅ Barra flotante declarada con `RailActionSpec` (`scope`, `primary`, `tone`, `overflow`,
  `countInLabel`, `sharedBy` para la selección) y las mismas specs en el menú de fila:
  `BookPage.tsx:341-365`, `FollowUpQueue.tsx:140-153`, `calendarRailActions.tsx:15-80`,
  `CampaignPage.tsx:111-138`. Cabecera o barra según `useActionsPlacement`.
- ✅ Menú contextual `RowContextMenu` en la rejilla y la agenda.
- La acción de fila «siguiente paso» como `Button size="xs" variant="outline"`
  (`CalendarAgendaView.tsx:147`, `CollectionsDrawer.tsx:140`, `GapsDrawer.tsx:152`): documentar.
- 🛠 `FieldAction` (botón xs con flecha o «+», `v2/profileActions.tsx:15`) → `Button` + regla.
- ⚠️ Confirmar de tres formas: `ConfirmDialog` (la mayoría), popover local `StatusConfirmContent`
  (`StatusConfirm.tsx:11-48`) y, 📦 sin usar, `ConfirmActionPopover`.
- ⚠️ «Pausados (n)» como `Button` + `aria-pressed` (`FollowUpQueue.tsx:199`) en vez de `Toggle`.

**Propuesta.** `RailActionSpec.confirm` (`{ title, body, confirmLabel }`) que pinte
`ConfirmActionPopover` desde la barra; regla en «Botones»: popover para lo que se deshace en un
toque, `ConfirmDialog` para lo que no tiene vuelta.

## 19. Estados

- **Vacío filtrado** 🛠 copiado tres veces (`BookPage.tsx:451-460`, `FollowUpQueue.tsx:208-217`,
  `FollowUpResults.tsx:164-173`): un `div` con texto y «Limpiar filtros» → `EmptyState variant="filtered"`.
- **Vacío dentro de una tarjeta** 🛠 ~10 veces como `<p className="text-sm text-text-muted">`
  (`MomentsLift:44`, `StarsByMonth:48`, `RecoveryGauge:37`, `ClientMap:71`…); existe `EmptyLine`
  (`v2/profileActions.tsx:36`) y no se usa ahí → `EmptyState size="inline"`.
- **Carga**: siluetas locales que deberían ser del sistema: `AttentionCenterSkeleton`,
  `FilterRowSkeleton`, `TabbedDrawerSkeleton`, `BarListSkeleton` (`customers2/loadingSilhouettes.tsx`)
  más las del calendario. ⚠️ Calendario mezcla `QueryBoundary skeleton=`, `LoadingRegion` y
  `SkeletonFor`.
- **Error**: ⚠️ casi todo confía en el error por defecto de `QueryBoundary`; las mutaciones repiten
  `toast.error(describeError(...))` en 6 archivos del calendario → un `useMutationToast`.

## 20. Insignias de estado

- Calendario: `StatusBadge` para la cita y otra tabla para la confirmación (`calendarShared.tsx:22-34`,
  `ConfirmationBadge.tsx:12`).
- Clientes: siete insignias locales con icono y tooltip (`HintBadge`, `StageBadge`, `ConditionBadge`,
  `RelationshipBadge`, `StateMarks`, `RestrictionBadges`, `TruncatedBadge`, `bookShared.tsx:45-135`)
  y siete mapas valor → variante (`TASK_VARIANT`, `REASON_VARIANT`, `STATUS_VARIANT`,
  `OUTCOME_VARIANT`, `TREND_VARIANT`, `NPS_GROUP_VARIANT`, `RECOVERY_VARIANT`). `StatusBadge` no se
  usa en Clientes.
- ⚠️ En la Lista las insignias llevan icono y tooltip; en la cola y en Resultados no.

**Propuesta.** `StatusBadge` acepta un vocabulario propio (`{ valor: { label, tone, icon, hint } }`)
y cada módulo declara el suyo en un archivo; página de patrón «Estados con nombre».

## 21. IA dentro de la operación

- **Propuesta fantasma** (Calendario): la IA propone y la propuesta se pinta en la rejilla
  translúcida con borde discontinuo; tocarla la acepta; lo que se movería se apaga (`fadedIds`).
  Huecos sugeridos, reacomodo, vista previa de alta y de ausencia (`CalendarPage.tsx:668-840`,
  `ScheduleEventCard.tsx:41-47`). Con su franja Aplicar / Descartar (`ReflowBanner.tsx` sobre
  `AttentionStrip`). **Es el patrón de IA más propio del producto: documentarlo.**
- **Borrador para aprobar** ⚠️: en Seguimiento el botón es `Button outline` + `Sparkles` y la marca
  un `<p>` a mano (`FollowUpReviewDrawer.tsx:107-140`); en Satisfacción usa `AiGeneratedBadge`
  (`SatisfactionDrawer.tsx:277`). → `AIButton` + `AILoader` + `AiGeneratedBadge` siempre.
- ⚠️ Los mismos avisos del día como `AIInsightCard` en el asistente y como lista con puntos en el
  panel del día (`DayPanel.tsx:241-262`).
- ⚠️ `Chip` se importa de `@/components/ai-interaction` para usos sin IA (`FollowUpReplyDialog.tsx:8`).

## 22. La gráfica que filtra

- Tocar un sentimiento filtra el tablero y tocarlo otra vez lo quita (`aria-pressed`,
  `summary/SatisfactionHealth.tsx:121-166`).
- ✅ La leyenda que filtra o abre el detalle (punto, etiqueta, conteo) es `ChartLegend`.
- 🛠 Gráficas armadas en HTML: mapa de calor estrellas × mes con `<table>` (`StarsByMonth.tsx:50-103`,
  duplica `HeatmapMatrix`) y la comparación de puntos «con mensaje / sin mensaje»
  (`MomentsLift.tsx:64-142`, sin equivalente: candidata a `DotCompareChart`).

---

## Piezas del sistema que existen y estos módulos no usan

| Pieza | Para qué sirve aquí |
|---|---|
| `PeriodNavigator` | La navegación de periodo del calendario y sus cajones |
| `FilterBar` (beta), `DateFilterBar` | Las barras de alcance de Métricas (Clientes y Fidelización) |
| `ConfirmActionPopover` | Las confirmaciones rápidas de la barra y del panel de la cita |
| `ShiftWeekGrid` | La semana del horario en `WorkHoursDrawer` |
| `InputGroup` | Todos los buscadores hechos a mano |
| `StatusBadge` (en Clientes) | Los siete mapas de variantes |
| `Toggle` | «Pausados (n)» |
| `HeatmapMatrix` | Estrellas × mes |

## Préstamos entre módulos que deberían ser del sistema

`InfoCard`, `InfoCardSkeleton` y `Stat` (de `features/team`), `CustomerAvatar` y
`CustomerGroupsBar` (vistas guardadas, de `features/customers`), `useMoney` (de
`features/calendar/calendarFormat`, 23 usos fuera del calendario), y `capitalize`, redefinida en
cuatro archivos del calendario.

## Fallos encontrados por el camino

1. **Cancelar una campaña no pide confirmación**: acción `tone:"danger"` que llama directo a
   `cancel.mutate` (`marketing/CampaignPage.tsx:111-121`). `RailActionSpec` no tiene `confirm`.
2. **Fidelización › Métricas no tiene estado de error**: `if (!data) return <SummarySkeleton/>`
   (`loyalty/summary/LoyaltySummary.tsx`) deja la silueta para siempre si la consulta falla.
3. La silueta de Métricas no dibuja la tercera sección (Campañas): la pantalla salta al cargar.
4. «Configurar» vuelve atrás con un botón hecho a mano en vez de `PanelSubpage`.
5. El vacío del buscador del calendario y del asistente no son `EmptyState`.

---

## Plan propuesto

**Fase 1 — arreglos y piezas pequeñas (sin cambiar pantallas).** Hecha el 2026-12-18.
Los fallos 1-3; `Eyebrow`; `SearchField` sobre `InputGroup`; `EmptyState variant="filtered"` y
`size="inline"`; `MetricCard onOpen`; `PanelCard tone`; `RailActionSpec.confirm`; `useUrlState`.

**Fase 2 — piezas que unifican.** Hecha el 2026-12-18. Tres cambios frente al plan: las filas de ajustes son `SettingsBlock`/`SettingsRow`/`SettingsSwitch` y no un `Field` horizontal; el calendario usa `PeriodStepper`, la parte de `PeriodNavigator` sin el selector de grano; y el cajón de horario usa `ShiftWeekCompact`, porque `ShiftWeekGrid` no cabe en su ancho.
`FilterPanel` (y migrar las 7 copias); `FilterBar` fuera de beta como barra de alcance;
`Field orientation="horizontal"` + `SettingsGroup`; `StatusBadge` con vocabulario propio;
`InfoCard` al sistema y fuera `RetentionCard`; `ThemaTabs` con conteo y `hideEmpty`; las siluetas
locales al sistema; `PeriodNavigator` en el calendario; `ShiftWeekGrid` en el horario.

**Fase 3 — páginas de patrón en la doc (Patrones).** Hecha el 2026-12-18. Dos cambios frente al plan: Seguimiento
quedó como página de patrón hecha con `AttentionCenter`, `DataListBlock` y `DrawerShell`, sin bloque propio; y
`DetailDrawer` solo se usa hoy en el cajón de campañas (sus pestañas, en todo Fidelización): el resto de
cajones de detalle pasa a la pieza en la fase 4.
1. Módulo y sus pestañas (1, 6). 2. Filtrar y buscar (4, 5). 3. Tableros y cifras (7, 8, 10, 22).
4. Del dato al detalle (9) + bloque `DetailDrawer`. 5. Por atender y Seguimiento (11, 12) + bloque.
6. Panel del registro y vistazo (13, 14), sumado a «Modales y drawers». 7. IA en la operación (21).
8. Estados con nombre (20), sumado a «Estados». Y en «Formularios», los ajustes (17).

**Fase 4 — migrar las pantallas** a las piezas nuevas, módulo por módulo, empezando por Clientes
(es el que más copias tiene).

- **Clientes: hecho (2026-12-18).** Los cajones de detalle de Métricas, la ficha y Retención son
  `DetailDrawer` (pestañas con conteo, la visita como página del mismo cajón, un solo botón al pie y lo
  demás en «⋮»); las tarjetas de sección son `InfoCard`, los cuadros de icono `IconTile`, «lo que toca
  ahora» es una sola pieza (`ActionHeadline`) y el borrador de IA usa `AIButton`.
- **Fidelización, con Campañas: hecho (2026-12-18).** Los 13 detalles de Métricas y el cajón de
  Satisfacción son `DetailDrawer` con `DetailHero` (que ahora admite una cifra en rojo, y el cajón un pie
  propio para el caso que se resuelve ahí: atender una queja); «Configurar» abre cada momento con
  `PanelSubpage`; elegir a quiénes en una campaña usa `SearchField` y `FilterPanel`; y las cinco leyendas
  hechas a mano son `ChartLegend`, pieza nueva.
- **Calendario: hecho (2026-12-18).** Las cajas a mano de sus paneles (contacto, visitas, recibo, cobro,
  descuento, cupón, anticipo, mensajes) son `PanelBox`, pieza nueva con su cabecera `PanelBoxHead`; las tres
  cifras locales son `Stat`, que ahora admite icono, comparación y tono; las píldoras del día y de los avisos
  son `Badge`; las cifras del Mes, `MetricCard`; el buscador de la agenda, `SearchField` con `onClear`; el
  estado de una ausencia, una sola insignia; y los avisos de error, `toastError`. Se quedan como estaban, a
  propósito: la tabla de ocupación de la Semana (un solo uso, no justifica `WeekOccupancyGrid`), los atajos
  de la cita y los botones de ausencias de la barra.

Con esto la fase 4 y el plan quedan cerrados.
