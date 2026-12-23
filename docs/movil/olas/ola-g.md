# Ola G · Paneles, acciones y contenido — investigación

> **22 dic 2026:** en cabeceras, Clipper y acción principal manda `docs/movil/REGLAS.md` (reglas 3 y 4), no esta ola.

21 dic 2026. Cubre las 39 piezas de la ola G de `docs/movil/MATRIZ.md`: la barra de acciones, los pies
de los paneles, los paneles de tarea y de ajustes, la familia del panel de la cita, los avisos de
«Por atender», las tarjetas de contenido y los medios. Al final va la revisión, pieza por pieza, de los
menús y popovers de la web que la ola A dejó anclados. Cada decisión vale para los dos alcances: la
app nativa (Expo SDK 58) y la web por debajo de 1024 px.

**Fuentes.** Apple HIG y Material 3 (enlaces en cada pieza). Los componentes de Expo UI se comprobaron
en `apps/mobile/node_modules/@expo/ui` (~58.2.0): en Compose hay `FloatingActionButton` (normal,
pequeño, grande y extendido), `HorizontalFloatingToolbar`, `HorizontalPager`, `Carousel` y
`ModalBottomSheet`; en SwiftUI, `Form`, `Section`, `Toggle`, `DisclosureGroup`, `ShareLink` y
`ContentUnavailableView`. `NativeTabs.BottomAccessory` existe en expo-router ~58.1.1. El «uso real» sale
de buscar `<Pieza` en `src/features` y `src/app` (sin pruebas); entre paréntesis, los usos dentro de
otras piezas de `src/components`, `src/booking-app` y `src/help`.

**Lo que ya existe en la app** (`apps/mobile/src/vaho`) y esta ola reutiliza: `ModuleScreen` (cabecera
con una acción y el «⋯»), `Menu`, `useActionSheet`, `confirm`, `sheetScreenOptions`, `KeyboardFooter`
(ya sobre `KeyboardStickyView` de react-native-keyboard-controller, no sobre Reanimated como dice
DECISIONES), `Card`, `SectionHeader`, `IconTile`, `Accordion`, `Collapsible`, `EmptyState`,
`Skeleton`, `toast` y `haptic()`.

**Referentes de terceros.** Sigo sin teléfono. No afirmo nada de Fresha, Booksy, Square ni Vagaro. Cito
solo apps de Apple cuyo comportamiento describe la HIG.

---

## Decisiones de la ola

1. **En la app no hay barra flotante.** Las acciones de la pantalla van a la cabecera (`ModuleScreen`:
   una acción visible y el resto en «⋯»), como se decidió en la ola A. Al marcar filas, aparece una
   **barra inferior de selección** que sustituye a las pestañas. Es el patrón de Fotos y Mail en iOS y
   la «barra flotante» de Material 3.
2. **El reparto de acciones no se reescribe.** `railScreenTiers` y `railSelectionTiers`
   (`src/components/action-rail/railActions.ts`) no tocan el DOM. Pasan al núcleo compartido y deciden
   lo mismo en web y en la app: qué es la principal, qué se ve y qué va al «⋯».
3. **Android pone la acción de crear en un botón flotante.** Si la acción principal de la pantalla es
   de crear («Nueva cita», «Nuevo cliente»), en Android sale como FAB extendido de Material, no en la
   barra de arriba. En iOS se queda en la cabecera. La pantalla no cambia: lo decide `ModuleScreen`.
4. **Toda «página dentro del panel» es un `push` de la pila.** `PanelSubpage`, `InlineList` y la
   página de una regla de `SettingsDrawer` entran con el «Atrás» del sistema y el gesto de volver.
   Sigue la decisión de `side-panel-shell` (ola A). En la web chica se quedan dentro de la hoja.
5. **Los paneles con pila propia son modales a pantalla completa.** `SettingsDrawer` y `TaskPanel`
   tienen páginas internas. La `formSheet` de Android no admite pila dentro, así que se abren con
   `presentation: "modal"` y un `Stack` propio. Cancelar a la izquierda; Guardar en el pie.
6. **Un solo botón principal, abajo y encima del teclado.** `ActionFooter`, `TaskPanel` y
   `SettingsDrawer` llevan su acción en `KeyboardFooter`. Lo demás va en «⋯» (`Menu`). Es la regla
   web del panel (un único botón principal).
7. **Las tarjetas del panel son «iguales».** `PanelBox`, `PanelCard`, `PanelQuestion`, `DrawerSection`
   e `InfoCard` suman 230 usos. Se hacen una vez sobre `Card` y los tokens, sin forma propia de
   móvil. Es lo que más rinde de la ola.
8. **Lo que no se usa no se construye.** Trece piezas tienen cero usos en el producto (Kanban, Tree,
   medios, RecordModal, ActivityDropdown, adjuntos, SaveIndicator, DrawerActionRail). Su ficha móvil
   queda escrita aquí y se construyen cuando una pantalla las pida, como se hizo en la ola C.
9. **Menús de la web en pantalla chica: pieza por pieza, no por regla.** Las acciones pasan a hoja de
   acciones; las listas con buscador o con controles pasan a hoja; lo que escribe mientras la lista
   está abierta se queda anclado. Detalle en «Menús y popovers de la web, pieza por pieza».

---

## Barra de acciones

### action-rail-shell · ActionRailShell

- **Uso real hoy:** ninguno directo; lo monta `DataListActionRail` (1). Lo ven 19 pantallas a través
  de `ScreenActions`.
- **Tarea en el teléfono:** recepción marca tres citas y las confirma de una vez. El dueño marca
  clientes y les manda una campaña.
- **Qué dicen:** Apple: la barra de pestañas es para navegar, no para acciones; en un estado modal la
  barra ofrece los controles del contexto y, al salir, vuelven los de siempre. Pocas acciones, con
  icono claro o texto. El accesorio de la barra de pestañas es para algo como el minirreproductor de
  Música.
  [HIG · Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) ·
  [HIG · Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars). Material 3:
  la barra flotante horizontal agrupa acciones del contenido y puede llevar un FAB al lado.
  [M3 · Toolbars](https://m3.material.io/components/toolbars/overview)
- **Referentes:** Fotos y Mail: al seleccionar, la barra de abajo cambia a Compartir, Mover, Eliminar
  (comportamiento del sistema; sin captura propia). Sector: sin verificar.
- **Clase:** se transforma. **Ajusto la nota y el esfuerzo:** de L a M. No es «barra sobre las
  pestañas» ni el accesorio inferior de iOS 26: `BottomAccessory` es para algo de toda la app (como el
  minirreproductor de Música), no para la selección de una lista. En la app es la barra de selección.
  Arrastre, orientación, ocultarse y «Editar acciones» no se portan (ya son «solo web»).
- **API móvil:**

```ts
interface SelectionToolbarProps {
  count: number;                 // «3 seleccionadas» va en el título de la cabecera (rail-selection-chip, ola D)
  actions: RailActionSpec[];     // las mismas specs; se reparten con railSelectionTiers
  onClearSelection: () => void;  // «Listo» en la cabecera
  maxVisible?: number;           // por defecto 3 en iPhone, 4 en Android; el resto al «⋯»
}
```

- **Estados:** sin selección (no se ve), una acción bloqueada (atenuada; el motivo `blockedReason` va
  en un aviso al tocarla), acción en curso (spinner en el botón, el resto quieto), letra grande (solo
  iconos con etiqueta al lector; el «⋯» crece), iPad (la barra arriba con las pestañas), oscuro.
- **Accesibilidad:** cada botón dice su verbo y el número («Confirmar 3 citas»). Al entrar en
  selección, el lector anuncia «Modo selección, 3 seleccionadas». 44 pt / 48 dp.
- **Tacto:** entra y sale con la animación del sistema. Sin háptico al aparecer; el resultado vibra
  desde el aviso (`success` / `error`), como se decidió en la ola B.
- **iOS vs Android:** iOS: `Stack.Toolbar placement="bottom"` y la barra de pestañas oculta mientras
  dura la selección. Android: `HorizontalFloatingToolbar` de `@expo/ui/jetpack-compose`, sobre la
  barra de navegación.
- **Web en pantalla chica:** hoy la barra pasa a `ActionFab`, que despliega todo hacia arriba. Se
  mantiene para las acciones de la pantalla. Propongo que la selección pase a una barra fija abajo,
  como en la app (ver pregunta).
- **Preguntas abiertas:** ¿en la web chica la selección va en barra fija abajo (como la app) o se
  queda en el botón flotante? Recomiendo la barra: tres toques menos para la acción más común.
  ¿Ocultar las pestañas nativas mientras se selecciona funciona sin volver a montar? Lo prueba el
  punto 0 del orden de construcción.

### data-list-action-rail · DataListActionRail

- **Uso real hoy:** 4 directos (Calendario, reglas de Seguimiento, Fidelización, Equipo) y 19 a través
  de `ScreenActions`. Es la pieza que más pantallas tocan de la familia.
- **Tarea en el teléfono:** ver qué se puede hacer en la pantalla y, al marcar filas, qué se puede
  hacer con ellas.
- **Qué dicen:** como `action-rail-shell`; además Apple: una sola acción destacada en la barra
  superior. [HIG · Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- **Referentes:** Mail: «Editar» arriba, y al seleccionar la barra de abajo cambia (sin captura propia).
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `actions`, `selectedCount`, `onClearSelection`, `gender`, `inlineLimit`,
  `locked`. Se van `isBlocked` (la hoja ya tapa) y `layoutKey` («Editar acciones» es solo web). Sin
  selección reparte en `ModuleScreen` (`primaryAction` + `menu`); con selección, en
  `SelectionToolbar`. El agente de IA (`useRailAgentAction`) va al «⋯» o a la cabecera (ola H).
- **Estados:** los de `action-rail-shell` y `module-shell`.
- **Accesibilidad:** el «⋯» se llama «Más acciones» (`moreLabel`).
- **Tacto:** —
- **iOS vs Android:** en Android, si la principal es de crear, va al FAB (decisión 3).
- **Web en pantalla chica:** ya pasa a `ActionFab` (`useCompactViewport`). Sin cambio salvo la
  pregunta de la selección.
- **Preguntas abiertas:** ninguna aparte.

### action-fab · ActionFab

- **Uso real hoy:** ninguno directo (1: lo monta `DataListActionRail` por debajo de 1024 px).
- **Tarea en el teléfono:** crear algo nuevo con el pulgar.
- **Qué dicen:** Material 3: el FAB es la acción principal de la pantalla; el extendido lleva texto; el
  «menú del FAB» abre de dos a seis acciones relacionadas y sustituye al antiguo despliegue.
  [M3 · FAB](https://m3.material.io/components/floating-action-button/overview) ·
  [M3 · Extended FAB](https://m3.material.io/components/extended-fab/overview) ·
  [M3 · FAB menu](https://m3.material.io/components/fab-menu/overview). Apple no tiene FAB: la acción
  va en la barra. [HIG · Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- **Referentes:** Gmail en Android (botón «Redactar»). Sector: sin verificar.
- **Clase:** se transforma. **Ajusto:** en la app es solo el botón de crear en Android, con
  `ExtendedFloatingActionButton` de Expo UI; no despliega acciones. Esfuerzo de M a S. En la web chica
  sigue siendo el botón que despliega todo (ya hecho).
- **API móvil:** no es una pieza que use la pantalla. `ModuleScreen` lo pinta en Android cuando
  `primaryAction.kind === "create"`.

```ts
interface HeaderAction { /* el de la ola A */ kind?: "create" | "default" }
```

- **Estados:** se encoge a icono al bajar en la lista (Material lo hace), se esconde con el teclado y
  con la selección.
- **Accesibilidad:** el nombre es el texto del botón; 56 dp.
- **Tacto:** sin háptico propio.
- **iOS vs Android:** solo Android.
- **Web en pantalla chica:** `ActionFab` de hoy: la ✕ lo cierra y el velo tapa lo de atrás. Propuesta
  menor: que su apertura siga el «menú del FAB» de Material (las acciones como píldoras con texto, no
  solo iconos). Revisar a 375 px.
- **Preguntas abiertas:** ¿el FAB de crear en Android te parece bien, aunque iOS lo tenga arriba? Es
  lo que cada plataforma espera, pero el mismo botón cambia de sitio entre teléfonos.

### rail-button · RailButton (y RailPrimaryAction)

- **Uso real hoy:** ninguno directo (4 dentro de `DataListActionRail` y `SidebarIconRail`).
- **Tarea en el teléfono:** tocar una acción de la barra.
- **Qué dicen:** Apple: iconos del sistema en la barra, o texto si el icono no es claro.
  [HIG · Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars)
- **Referentes:** —
- **Clase:** se transforma. Confirmada; esfuerzo S. Es el botón de `SelectionToolbar`.
- **API móvil:** `icon`, `label` (nombre accesible), `tone`, `disabled`, `blockedReason`, `onPress`.
  Se van el tooltip y el destello de color al cambiar de contexto.
- **Estados:** deshabilitado con motivo, en curso.
- **Accesibilidad:** sin tooltip, la etiqueta va al lector y, con letra grande, se ve debajo del icono.
- **Tacto:** la nota decía «háptico ligero». **Corrijo:** sin háptico, como el botón de la ola B; vibra
  el resultado.
- **iOS vs Android:** ítem de `Stack.Toolbar` / botón de `HorizontalFloatingToolbar`.
- **Web en pantalla chica:** no se pinta (lo sustituye `ActionFab`).
- **Preguntas abiertas:** ninguna.

### rail-overflow-menu · RailOverflowMenu

- **Uso real hoy:** ninguno directo (2 dentro de `DataListActionRail`).
- **Tarea en el teléfono:** las acciones que no cupieron.
- **Qué dicen:** ver `dropdown-menu` (ola A).
- **Clase:** nativa. **Corrijo:** **se absorbe** en `Menu` (ya hecho en la ola A). Esfuerzo de S a
  cero. Lo único propio, el motivo de bloqueo, pasa a `MenuItem.disabled` + aviso al tocar.
- **API móvil:** ninguna propia.
- **Web en pantalla chica:** no se pinta: `ActionFab` ya lo lista todo.
- **Preguntas abiertas:** ninguna.

### drawer-action-rail · DrawerActionRail

- **Uso real hoy:** ninguno. Tampoco `DrawerRailButton`.
- **Tarea en el teléfono:** la de `keyboard-footer`.
- **Clase:** se transforma. **Corrijo:** **se absorbe** en `KeyboardFooter`. Cero usos; si un panel de
  pasos lo pide, su barra es el pie con el botón principal y el «⋯».
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se retira también de la web? Sumaría una línea a `RETIRED`.

### save-indicator · SaveIndicator

- **Uso real hoy:** ninguno.
- **Tarea en el teléfono:** saber si lo que se escribió ya está guardado, sobre todo sin conexión.
- **Qué dicen:** Apple: decir el estado sin interrumpir; no pedir guardar si se guarda solo.
  [HIG · Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)
- **Referentes:** Notas guarda sin botón. Sector: sin verificar.
- **Clase:** igual. Confirmada; se construye con la primera pantalla con autoguardado.
- **API móvil:** la misma (`status`, `timestamp`). En la app va en la cabecera, junto al título.
- **Estados:** guardando, guardado, error (con «Reintentar»), sin conexión (enlaza con
  `offline-banner`, ola I).
- **Accesibilidad:** anuncia «Guardado» una vez, sin repetir cada cambio.
- **Tacto:** `error` solo si falla; nada al guardar bien.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** igual.
- **Preguntas abiertas:** ninguna.

---

## Pies y paneles de tarea

### action-footer · ActionFooter (y ActionMenu)

- **Uso real hoy:** 3 archivos (caso de Seguimiento, nómina de un barbero, cuenta de Transacciones);
  `ActionMenu` suelto, 1 (`PanelParts`).
- **Tarea en el teléfono:** cerrar un caso: «Agendar», «Llamar luego» o «Descartar».
- **Qué dicen:** Apple: una acción principal clara; las elecciones ligadas a una acción ya empezada,
  en hoja de acciones; la destructiva con estilo destructivo.
  [HIG · Action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets).
  Material: la hoja inferior como alternativa a menús en el móvil.
  [M3 · Bottom sheets](https://m3.material.io/components/bottom-sheets/overview)
- **Referentes:** Mail al descartar un borrador (HIG).
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `actions`, `busy`, `moreLabel`, `FooterAction.tone`, `options`,
  `menuOnly`, `disabled`. `maxVisible` baja a 2 por defecto en el teléfono (principal + una). `layout`
  se va: en el teléfono siempre es a todo el ancho. `ActionMenu` es `Menu`.
- **Estados:** en curso (la principal con spinner, el resto quieto), letra grande (los dos botones se
  apilan), teclado abierto (sube con `KeyboardFooter`).
- **Accesibilidad:** el orden es principal, secundaria, «⋯». La destructiva dice su verbo.
- **Tacto:** el resultado vibra (`success` / `error`).
- **iOS vs Android:** el «⋯» es el menú del sistema en iOS y la hoja de acciones en Android.
- **Web en pantalla chica:** pie fijo de la hoja con la principal a todo el ancho y «⋯» como hoja de
  acciones.
- **Preguntas abiertas:** ninguna.

### settings-drawer · SettingsDrawer (y SettingsIndex)

- **Uso real hoy:** 2 archivos (reglas de Seguimiento, ajustes de Fidelización); `SettingsIndex`, 4.
- **Tarea en el teléfono:** el dueño cambia una regla («avisar a los 45 días») y guarda.
- **Qué dicen:** Apple: ajustes como lista agrupada; los cambios de un borrador se confirman con
  «Guardar» y se descartan con «Cancelar», que pregunta si hay cambios.
  [HIG · Settings](https://developer.apple.com/design/human-interface-guidelines/settings) ·
  [HIG · Modality](https://developer.apple.com/design/human-interface-guidelines/modality). Material:
  diálogo a pantalla completa para tareas largas en el teléfono.
  [M3 · Dialogs](https://m3.material.io/components/dialogs/overview)
- **Referentes:** Ajustes del teléfono (lista agrupada que entra un nivel por toque).
- **Clase:** se transforma. Confirmada (L).
- **API móvil:** ruta modal con pila propia.

```ts
interface SettingsModalProps {
  title: string;
  description?: string;
  tabs?: TabItem[];        // ThemaTabs bajo la cabecera (≤5 segmentado)
  tab?: string;
  onTabChange?: (id: string) => void;
  dirty: boolean;          // «Cancelar» pregunta «¿Descartar cambios?» y deslizar no cierra
  valid?: boolean;
  pending?: boolean;
  onSave: () => void;      // botón del pie, en KeyboardFooter
  onDiscard: () => void;
  labels: SettingsDrawerLabels;
  loading?: boolean;
  error?: string;
  children: React.ReactNode;
}
// `page` desaparece: cada regla es una ruta hija (`router.push("./regla/[id]")`).
// `size` desaparece.
```

- **Estados:** carga (skeleton), error al guardar (aviso + `error`), sin cambios (Guardar
  deshabilitado y «Todo guardado»), cambios sin guardar, letra grande, teclado.
- **Accesibilidad:** el estado del borrador se anuncia al cambiar («Falta guardar»).
- **Tacto:** guardar bien: `success`. Con cambios, el gesto de cerrar se bloquea y sale la hoja de
  acciones «Descartar cambios».
- **iOS vs Android:** iOS `presentation: "modal"` (hoja grande con la pila dentro). Android: modal a
  pantalla completa.
- **Web en pantalla chica:** la hoja inferior a altura completa; las páginas de regla siguen dentro.
- **Preguntas abiertas:** ¿en el teléfono los ajustes se guardan solos, como en Ajustes del sistema, o
  se mantiene el borrador con un solo Guardar? Recomiendo mantener el borrador: igual que la web.

### task-panel · TaskPanel (y TaskCard)

- **Uso real hoy:** 4 archivos (huecos sugeridos, venta rápida, venta sin cita, fila sin cita);
  `TaskCard` suelto, 4 (cobros, horario, crear cita, ausencias).
- **Tarea en el teléfono:** recepción cobra una venta sin cita de pie, con un barbero esperando.
- **Qué dicen:** Apple: una tarea cerrada en un modal, con una salida clara.
  [HIG · Modality](https://developer.apple.com/design/human-interface-guidelines/modality)
- **Referentes:** sin verificar (capturar el cobro rápido de Square).
- **Clase:** se transforma. Confirmada (L).
- **API móvil:** se mantienen `head`, `tone`, `summary`, `action` (un único botón, en
  `KeyboardFooter`), `loading`, `title`. `subpage` pasa a ruta hija. `size` se va. `TaskCard` es igual
  y se usa dentro de cualquier pantalla.
- **Estados:** carga, acción en curso, error, teclado abierto (el resumen se pliega a una línea para
  que el campo quede a la vista), iPhone SE.
- **Accesibilidad:** el botón dice lo que va a pasar («Cobrar $45.000»), no «Continuar».
- **Tacto:** cobrar bien: `success`.
- **iOS vs Android:** como `settings-drawer`.
- **Web en pantalla chica:** ya cae a la hoja inferior (sobre `SidePanelShell`).
- **Preguntas abiertas:** ¿modal (tapa la agenda) o pantalla empujada como el panel de la cita?
  Recomiendo modal: es una tarea con principio y fin, no un detalle.

---

## La familia del panel

### panel-box · panel-card · panel-question · drawer-section · info-card

Cinco cajas que se leen igual en el teléfono. Una sola sección.

- **Uso real hoy:** `InfoCard` 113 usos en 57 archivos; `PanelQuestion` 54 en 23; `PanelBox` 31 en
  20; `DrawerSection` 21 en 12; `PanelCard` 9 en 8 (`PanelCardHead` 4).
- **Tarea en el teléfono:** leer la ficha de un cliente o la cita de un vistazo, de arriba abajo.
- **Qué dicen:** Material: tarjetas para agrupar contenido de un mismo tema, sin anidarlas.
  [M3 · Cards](https://m3.material.io/components/cards/overview). Apple: listas agrupadas con
  encabezado de sección.
  [HIG · Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables)
- **Referentes:** Contactos y Salud (bloques agrupados con título). Sector: sin verificar.
- **Clase:** igual. Confirmada para las cinco.
- **API móvil:** las mismas props. Cambian dos cosas: `as` («section», «form», «label») pasa a
  `accessibilityRole`; `className` se queda para NativeWind. `PanelCard` pinta su degradado con
  `expo-linear-gradient` o un fondo plano al 10 % (ver pregunta).
- **Estados:** carga (`InfoCard` ya trae su caja de carga → `Skeleton`), vacío, letra grande (el
  `aside` de `PanelQuestion` y `PanelCardHead` baja bajo el título), oscuro.
- **Accesibilidad:** el título de `PanelQuestion` y `DrawerSection` es encabezado; el orden de
  lectura es título, ayuda, contenido.
- **Tacto:** no se tocan; lo que tienen dentro, sí.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** igual; el relleno baja de 16 a 12 px por debajo de 1024 px.
- **Preguntas abiertas:** ¿instalamos `expo-linear-gradient` para el tinte de `PanelCard`, o basta un
  fondo plano? Recomiendo el plano: se lee igual y no suma un paquete. Regla de siempre: «nada de caja
  dentro de caja».

### panel-subpage · PanelSubpage

- **Uso real hoy:** 12 usos en 3 archivos (panel de la cita, horario de trabajo, ausencias).
- **Tarea en el teléfono:** reagendar una cita o mandar el recibo sin perder la cita.
- **Qué dicen:** Apple: navegación jerárquica con «Atrás» y deslizar desde el borde.
  [HIG · Navigation](https://developer.apple.com/design/human-interface-guidelines/navigation-and-search)
- **Referentes:** Ajustes del teléfono.
- **Clase:** se transforma. Confirmada.
- **API móvil:** `title` → cabecera; `onBack` desaparece (lo hace la pila); `aside` → acción de la
  cabecera; `children` → la pantalla. Cada uso pasa a una ruta hija.
- **Estados:** con formulario (pie con `KeyboardFooter`), con cambios sin guardar (volver pregunta).
- **Accesibilidad:** «Atrás» estándar; el título se anuncia al entrar.
- **Tacto:** deslizar desde el borde (iOS) y gesto atrás (Android).
- **iOS vs Android:** igual.
- **Web en pantalla chica:** igual que hoy: entra de lado dentro de la hoja.
- **Preguntas abiertas:** ninguna.

### inline-list · InlineList  ·  panel-field · PanelField

- **Uso real hoy:** `PanelField` 48 usos en 17 archivos; `InlineList` 13 en 9. Casi todo del panel de
  la cita y de los cobros.
- **Tarea en el teléfono:** elegir el barbero, el servicio o el cliente de una cita.
- **Qué dicen:** Apple: una lista larga para elegir se abre en otra vista, con la marca en lo elegido.
  [HIG · Pickers](https://developer.apple.com/design/human-interface-guidelines/pickers). Material:
  listas con imagen al inicio. [M3 · Lists](https://m3.material.io/components/lists/overview)
- **Referentes:** Ajustes › Wi-Fi (fila que entra a su lista). Sector: sin verificar.
- **Clase:** las dos se transforman. Confirmadas. Sigue la regla de selects de la ola C: con foto o con
  más de 7 opciones, pantalla de selección.
- **API móvil:** `PanelField` es una fila (`eyebrow`, `value`, `detail`, `imageUrl`, `icon`, `round`,
  `locked`, `lockedHint`, `action`) que al tocarla hace `push` a su lista. `open` y `onOpen` pasan a
  `href` u `onPress`. `InlineList` es la pantalla: `title` → cabecera, `onClose` → la pila, `footer` →
  `KeyboardFooter`, `description` bajo el título.

```ts
interface PanelFieldProps {
  eyebrow: string; value: string; placeholder?: string; detail?: string;
  imageUrl?: string | null; icon?: IconName; round?: boolean;
  locked?: boolean; lockedHint?: string;  // al tocar, aviso con el motivo
  onPress?: () => void;                    // normalmente router.push a la lista
  action?: React.ReactNode;
}
```

- **Estados:** vacío (placeholder), bloqueado (candado y motivo), lista con buscador (cabecera con
  búsqueda), lista larga (FlashList, ola D), carga.
- **Accesibilidad:** la fila se lee «Barbero: Andrés, botón»; en la lista, «seleccionado».
- **Tacto:** elegir: `selection` y vuelve solo a la pantalla anterior.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** se quedan como hoy: la lista se abre en su sitio, dentro de la hoja.
- **Preguntas abiertas:** al elegir, ¿vuelve solo o se queda para elegir varios? Recomiendo volver
  solo, salvo en las de selección múltiple.

---

## Avisos de «Por atender»

### attention-center · AttentionCenter

- **Uso real hoy:** 10 archivos (Clientes, Seguimiento, Retención, Métricas, Inventario…).
- **Tarea en el teléfono:** el dueño, al abrir la app, ve qué toca hoy y entra al caso más urgente.
- **Qué dicen:** Apple: avisos que no interrumpen; lo importante arriba.
  [HIG · Feedback](https://developer.apple.com/design/human-interface-guidelines/feedback). Material:
  listas con jerarquía y una acción por fila.
  [M3 · Lists](https://m3.material.io/components/lists/overview)
- **Referentes:** sin verificar.
- **Clase:** se transforma. Confirmada (L).
- **API móvil:** se mantienen `label`, `topics`, `visible`, `calmTitle`, `calmDetail`, `title`,
  `icon`, `tone`. Cerrado es una tarjeta con el resumen («3 temas, 12 casos») y el más urgente; al
  tocar hace `push` a la lista de temas. Cada tema abre sus casos en otra pantalla. `detail` de un
  caso es una tercera pantalla. `defaultOpen` se va.
- **Estados:** calma (sin casos: `calmTitle`), carga, un solo tema (entra directo a sus casos), letra
  grande, sin conexión.
- **Accesibilidad:** la tarjeta se lee «Por atender: 3 temas, 12 casos. Lo más urgente: …». El tono
  se dice con palabra, no solo con color.
- **Tacto:** la acción de un caso vibra con su resultado.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** el acordeón de hoy; el panel de casos ya es `DrawerShell`, que cae a la
  hoja inferior.
- **Preguntas abiertas:** ¿los casos se pueden resolver deslizando la fila (ola D, `swipe-row`)?

### attention-strip · AttentionStrip

- **Uso real hoy:** 2 archivos (reacomodo del calendario, Inicio).
- **Tarea en el teléfono:** ver de un vistazo cuánto reclama atención y tocar el motivo.
- **Qué dicen:** Material: chips de filtro o de sugerencia en una fila desplazable.
  [M3 · Chips](https://m3.material.io/components/chips/overview)
- **Clase:** igual. Confirmada.
- **API móvil:** la misma. Los `AttentionAction` van en un `ScrollView` horizontal si no caben.
- **Estados:** letra grande (el texto baja a dos líneas; los botones siguen en su fila).
- **Accesibilidad:** cada botón dice motivo y número.
- **Tacto:** —
- **Web en pantalla chica:** igual, con scroll horizontal.
- **Preguntas abiertas:** ninguna.

---

## Ajustes, tiempo y entradas

### settings · Settings (SettingsBlock, SettingsRow, SettingsSwitch)

- **Uso real hoy:** `SettingsRow` 39 usos en 8 archivos (opciones de la agenda, reglas de Seguimiento,
  ajustes). `SettingsBlock` y `SettingsSwitch` dentro de ellos.
- **Tarea en el teléfono:** activar un aviso, cambiar un plazo.
- **Qué dicen:** Apple: lista agrupada, interruptor a la derecha, ayuda bajo el grupo.
  [HIG · Settings](https://developer.apple.com/design/human-interface-guidelines/settings) ·
  [HIG · Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles). Material:
  listas con control al final. [M3 · Lists](https://m3.material.io/components/lists/overview)
- **Referentes:** Ajustes del teléfono.
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `title`, `hint`, `action`, `footer`, `variant`, `label`, `icon`,
  `layout`, `checked`, `onCheckedChange`, `disabled`. `htmlFor` y `labelId` se van: la fila entera es
  el control. Sobre `View` de React Native, no sobre `Form` de SwiftUI, para no mezclar dos mundos en
  una pantalla.
- **Estados:** deshabilitado (con motivo), letra grande (`layout` pasa a apilado solo), oscuro.
- **Accesibilidad:** la fila con interruptor se lee como interruptor («Avisar al barbero,
  activado»); tocar toda la fila lo cambia.
- **Tacto:** `selection` al cambiar el interruptor (ola C).
- **iOS vs Android:** iOS con grupos redondeados y sangría; Android en lista plana con divisores.
- **Web en pantalla chica:** igual; la fila pasa a apilada por debajo de 640 px.
- **Preguntas abiertas:** ninguna.

### timeline · Timeline

- **Uso real hoy:** 3 archivos (historial de la cita, caso de Seguimiento, conducta del cliente).
- **Clase:** igual. Confirmada. Misma línea y puntos; letra grande sube el punto con la primera línea.
- **Accesibilidad:** lista con «hora, título». **Web en pantalla chica:** igual.
- **Preguntas abiertas:** ninguna.

### ticket-card · TicketCard

- **Uso real hoy:** 1 (reserva, `VisitPartNote`). Alcance reserva.
- **Clase:** igual. Confirmada. La muesca se dibuja con `react-native-svg` (ya instalado).
- **Preguntas abiertas:** ¿pasará a la billetera del teléfono? Fuera de esta ola.

### action-tile · ActionTile  ·  template-tile · TemplateTile

- **Uso real hoy:** `ActionTile` 10 usos en 7 archivos (casi todos de la reserva, más opciones de un
  bloqueo); `TemplateTile` 2 en Inicio.
- **Qué dicen:** Apple: blanco táctil de 44 pt; estado pulsado visible.
  [HIG · Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- **Clase:** igual. Confirmadas.
- **API móvil:** las mismas, sobre `VahoPressable`. Sin escala al pulsar (decisión de `Card`, ola B).
- **Accesibilidad:** botón con título y pista. **Tacto:** sin háptico.
- **Web en pantalla chica:** igual.
- **Preguntas abiertas:** ninguna.

### template-catalog-drawer · TemplateCatalogDrawer

- **Uso real hoy:** 1 (Inicio, para elegir el tablero).
- **Tarea en el teléfono:** el dueño elige una plantilla de tablero. Rara vez desde el teléfono.
- **Qué dicen:** Apple: colecciones en rejilla para elegir por imagen.
  [HIG · Collections](https://developer.apple.com/design/human-interface-guidelines/collections)
- **Clase:** se transforma. Confirmada, pero la bajo de prioridad: va al final de la ola.
- **API móvil:** pantalla modal con buscador en la cabecera; estantes como secciones con scroll
  horizontal; la ficha de una plantilla, `push`.
- **Web en pantalla chica:** la hoja inferior a altura completa.
- **Preguntas abiertas:** ¿Inicio con plantillas llega al teléfono? Si no, se queda solo web.

---

## Piezas sin uso en el producto

### kanban · Kanban

- **Uso real hoy:** ninguno. Su ejemplo es de vacantes, no de barbería.
- **Qué dicen:** Apple: arrastrar y soltar siempre con alternativa en menú.
  [HIG · Drag and drop](https://developer.apple.com/design/human-interface-guidelines/drag-and-drop)
- **Clase:** se transforma. **Propongo:** **solo web** hasta que una pantalla lo pida. Si llega, una
  columna por página (`HorizontalPager` / scroll con páginas) y «Mover a…» en el menú de la tarjeta.
- **Preguntas abiertas:** ¿lo confirmas fuera de la ola?

### tree · Tree

- **Uso real hoy:** ninguno.
- **Clase:** se transforma. **Propongo:** **solo web** hasta que se pida. Si llega: un nivel por
  pantalla, entrando con la pila (Archivos de iOS).
  [HIG · Disclosure controls](https://developer.apple.com/design/human-interface-guidelines/disclosure-controls)

### gallery · image-grid · media-preview · preview-card

- **Uso real hoy:** ninguno. La reserva tiene su propio visor (`GalleryViewer`, sobre `Carousel`).
- **Tarea en el teléfono:** ver las fotos de cortes de un barbero; abrir una a pantalla completa.
- **Qué dicen:** Apple: rejilla de miniaturas y visor a pantalla completa con pellizco.
  [HIG · Collections](https://developer.apple.com/design/human-interface-guidelines/collections) ·
  [HIG · Image views](https://developer.apple.com/design/human-interface-guidelines/image-views)
- **Referentes:** Fotos.
- **Clase:** confirmo las cuatro, pero quedan **para cuando se pidan**. Recomiendo que el día que se
  haga, `media-preview` sea el visor de la reserva y sustituya a `GalleryViewer`.
- **API móvil (cuando toque):** `ImageGrid` en tres columnas con `expo-image`, sin bento;
  `MediaPreview` como ruta `fullScreenModal` con pellizco (Gesture Handler) y deslizar abajo para
  cerrar; compartir con `ShareLink` (iOS) o la hoja del sistema.
- **Web en pantalla chica:** rejilla de tres; el visor a pantalla completa.

### record-modal · RecordModal

- **Uso real hoy:** ninguno.
- **Clase:** se transforma. Confirmada como «pantalla de detalle en la pila», sin construir hasta que se
  pida. Pasar al anterior o al siguiente: deslizar de lado no, porque choca con el gesto de volver;
  flechas en la cabecera.

### activity-dropdown · ActivityDropdown

- **Uso real hoy:** ninguno (solo su demo).
- **Clase:** igual. **Propongo:** no construir; su papel lo hace `Accordion` (ola B) con filas.

### attachment-list · AttachmentList  ·  file-preview · FilePreview

- **Uso real hoy:** ninguno en features (`FilePreview` lo usa `ImportCsvPanel`).
- **Qué dicen:** Apple: vista previa del sistema (Quick Look) para documentos.
  [Quick Look](https://developer.apple.com/documentation/quicklook)
- **Clase:** igual. Confirmadas, para cuando se pidan. Tocar un archivo abre la vista del sistema:
  Quick Look no viene en Expo; `expo-sharing` abre la hoja de compartir con «Abrir en…».
- **Preguntas abiertas:** ¿hace falta un módulo propio de Quick Look? Solo si los adjuntos llegan al
  teléfono.

---

## Carrusel y portada (reserva)

### carousel · Carousel  ·  thema-carousel · ThemaCarousel

- **Uso real hoy:** `Carousel` 3 (reserva: visor de fotos, tira de fotos, reseñas); `ThemaCarousel`
  ninguno.
- **Tarea en el teléfono:** el cliente pasa las fotos del local o las reseñas con el dedo.
- **Qué dicen:** Apple: control de página con puntos para pocas páginas; no para navegar entre
  secciones. [HIG · Page controls](https://developer.apple.com/design/human-interface-guidelines/page-controls).
  Material: carrusel con elementos que crecen y se encogen.
  [M3 · Carousel](https://m3.material.io/components/carousel/overview)
- **Clase:** se transforman. **Ajusto:** `thema-carousel` **se absorbe** en `carousel` en la app (cero
  usos; su cabecera es `SectionHeader`).
- **API móvil:** `ScrollView` horizontal con `pagingEnabled` y puntos propios en los dos sistemas. Así
  el contenido sigue siendo de React Native. El `Carousel` de Compose solo admite contenido de Compose.
- **Estados:** una sola página (sin puntos), letra grande, «Reducir movimiento» (sin autoavance).
- **Accesibilidad:** el carrusel es ajustable: deslizar arriba o abajo con VoiceOver cambia de
  página; se anuncia «Foto 2 de 5». Las flechas de la web no van.
- **Tacto:** `selection` al cambiar de página solo si lo hizo el dedo.
- **iOS vs Android:** igual.
- **Web en pantalla chica:** Embla ya arrastra con el dedo; se quitan las flechas por debajo de
  1024 px.
- **Preguntas abiertas:** ninguna.

### cover-hero · CoverHero

- **Uso real hoy:** 1 (reserva, `AgendaCover`).
- **Tarea en el teléfono:** el cliente reconoce la barbería por la foto al entrar.
- **Qué dicen:** Apple: imagen de cabecera que se estira al tirar hacia abajo es común en el sistema
  (Música, App Store); el contenido sigue legible.
  [HIG · Image views](https://developer.apple.com/design/human-interface-guidelines/image-views)
- **Clase:** se transforma. Confirmada.
- **API móvil:** las mismas props; la foto con `expo-image` y el estiramiento con
  `useAnimatedScrollHandler` de Reanimated. El velo del modo oscuro, igual.
- **Estados:** sin foto (fondo del tema), oscuro, «Reducir movimiento» (sin estirar).
- **Accesibilidad:** la foto es decorativa salvo que diga algo; el título es encabezado.
- **Web en pantalla chica:** igual.
- **Preguntas abiertas:** ninguna.

---

## Menús y popovers de la web, pieza por pieza

La ola A dejó `DropdownMenuContent` y `PopoverContent` anclados por debajo de 1024 px (DECISIONES).
Aquí va cada pieza que los usa. Regla:

- **Hoja de acciones** si es una lista de verbos («Reagendar», «Escribir por SMS»). Es lo mismo que
  hace `Menu` en Android y en la web chica.
- **Hoja** (`bottom-sheet` web, «fit» o «half») si tiene controles, una lista larga, un formulario o
  un buscador *dentro* del contenido. El teclado sube la hoja a «full».
- **Anclado** solo si se escribe en el disparador y la lista acompaña lo que se escribe. Una hoja
  taparía el campo.
- **Nada** si la pieza no se ve por debajo de 1024 px.

Recomiendo hacerlo con una prop en la base y no pantalla por pantalla:
`<DropdownMenuContent compact="action-sheet">` y `<PopoverContent compact="sheet" title="…">`. Por
defecto sigue anclado, como hoy, y se pasa pieza por pieza.

### Sobre `ui/dropdown-menu` (21 archivos)

| Pieza (archivo) | Por debajo de 1024 px | Por qué |
|---|---|---|
| `ScreenHeaderActions` (action-rail) | Hoja de acciones | Es el «⋯» de la cabecera; igual que `Menu` |
| `AccountMenu` (app-shell) | Hoja | Ya decidido en la ola A: submenú lateral no cabe |
| `AppSidebar` (app-shell) | Nada | No se pinta: lo sustituye la barra de pestañas |
| `CompanyMenu` (app-shell) | Nada | Sin uso; se absorbe en la cuenta |
| `HelpMenu` (app-shell) | Hoja de acciones | Tres puertas con una línea de ayuda cada una |
| `SidebarIconRail` (app-shell) | Nada | Se oculta por debajo de 1024 px |
| `WorkspaceMenu` (app-shell) | Hoja | Va en la pantalla de cuenta (matriz) |
| `ActionFooter` / `ActionMenu` (blocks) | Hoja de acciones | El «⋮» del pie de un caso |
| `DataListHeader` (blocks) | Hoja de acciones | Acciones de lo marcado; en la web chica manda el FAB |
| `DataListViews` (blocks) | Hoja de acciones con marca | Elegir una vista es elegir un valor corto |
| `ChatAgentMessage` (chat) | Hoja de acciones | Compartir, crear tarea, reportar |
| `ChatAttachMenu` (chat) | Hoja | Lleva interruptores de conectores, no solo verbos |
| `CommentsPanel` (comments) | Anclado | Revisión interna; el panel ya va a pantalla completa |
| `RowActionsMenu` (data-display) | Hoja de acciones | El menú de fila (ola D lo pide primero) |
| `TableHeaderControls` (data-display) | Nada | Sin uso; la tabla pasa a lista |
| `ResourceDayGrid` (scheduling) | Hoja de acciones | Menú del barbero en la cabecera de su columna |
| `ShiftWeekGrid` (scheduling) | Hoja de acciones | Menú de la persona en su fila |
| `CalendarToolbar` (calendar) | Hoja de acciones | El «⋯» de la agenda |
| `WriteMenu` (calendar) | Hoja de acciones | Escribir al cliente: SMS o correo |
| `AppointmentMessages` (calendar) | Hoja de acciones | Reenviar o escribir de nuevo |
| `AddMenu` (calendar, cobro) | Hoja de acciones | Añadir al cobro: producto, servicio, propina |

### Sobre `ui/popover` (32 archivos)

| Pieza (archivo) | Por debajo de 1024 px | Por qué |
|---|---|---|
| `ConfirmActionPopover` (action-rail) | Hoja con botones apilados | Ya absorbido en la ola A |
| `RailOverflowMenu` (action-rail) | Nada | En la web chica lo sustituye `ActionFab` |
| `RailSettingsMenu` (action-rail) | Nada | Se oculta (matriz) |
| `AppHeader` · notificaciones (app-shell) | Hoja «half/full» | Lista larga que se desplaza |
| `NewsMenu` (app-shell) | Hoja «half/full» | Novedades con texto largo |
| `ProcessCenter` (app-shell) | Hoja «half» | Lista de procesos con estado |
| `RoleMenu` (app-shell) | Hoja | Ya mira el corte; va con la cuenta |
| `HeatmapExplorer` · Personalizar (charts) | Hoja «full» | Ajustes con scroll propio |
| `TableConfigButton` (data-display) | Nada | Se oculta: la lista no tiene columnas |
| `DatePicker` (date) | Hoja «fit» | Calendario de un mes; el nativo llega en la ola E |
| `DateRangePicker` (date) | Hoja «full» | Dos fechas y atajos |
| `DualDateRangePicker` (date) | Hoja «full» | Pasa a `DateRangePicker` (matriz) |
| `MonthPicker` (date) | Hoja «fit» | Sin uso; rejilla de 12 meses |
| `PeriodStepper` (date) | Hoja «fit» | El selector que abre el periodo |
| `QuarterSelector` (date) | Hoja de acciones | Sin uso; cuatro opciones |
| `TimePicker` (date) | Anclado | Se escribe la hora en el campo y la lista sugiere |
| `eventCalendarViews` · «+N más» (date) | Hoja «half» | Lista de eventos de un día |
| `FilterPanel` (filters) | Hoja «half/full» | Filtros en hoja, como pide la ola D |
| `MultiSelect` (forms) | Hoja «full» | Buscador dentro y marcas; el teclado la sube |
| `SearchableSelect` (forms) | Hoja «full» | El disparador es un botón; el buscador va dentro |
| `SingleSelect` (forms) | Hoja de acciones (≤7) o hoja | Regla de selects de la ola C |
| `DemoHints` (booking/preview) | Hoja «half» | Ayuda de la demo con texto para copiar |
| `CalendarSearch` (calendar) | Anclado | El campo es el ancla y la lista sigue lo escrito |
| `CalendarViewOptions` (calendar) | Hoja «half» | Ajustes agrupados con interruptores |
| `TeamPicker` (calendar) | Hoja «half» | Lista de barberos con foto y marca |
| `AfterVisit` · anular venta (calendar) | Hoja «fit» | Formulario corto con motivo |
| `PanelBody` · cancelar o no asistió (calendar) | Hoja con botones apilados | Es una confirmación |
| `StageParts` · tarjeta que confirma (calendar) | Hoja con botones apilados | Es una confirmación |
| `StatusConfirm` (calendar) | Hoja con botones apilados | Es una confirmación |
| `RetentionPage` · reglas (customers2) | Hoja «fit» | Texto de ayuda; el globo no cabe a 375 px |
| `LanguageSelector` (i18n, login) | Hoja de acciones | Dos idiomas |
| `ThemeSelector` (themes) | Hoja «half» | Diez temas con muestra de color |

**Orden propuesto:** primero los cinco de acciones del calendario y `RowActionsMenu` (es lo que se toca
de pie), luego las confirmaciones del panel de la cita, luego selects y filtros. `CalendarSearch` y
`TimePicker` no cambian. En la app nativa ninguno de estos existe como tal: cada uno ya cae en `Menu`,
`useActionSheet`, `confirm` o una ruta con hoja.

---

## Orden de construcción

0. **Prueba de la barra de selección (1 día).** Ocultar `NativeTabs` mientras se selecciona y poner
   `Stack.Toolbar placement="bottom"` (iOS) y `HorizontalFloatingToolbar` (Android). Decide si la barra
   va sin volver a montar las pestañas. Si no, la barra va encima de las pestañas.
1. **Núcleo:** `railActions.ts` al paquete compartido, con sus pruebas.
2. **Cajas iguales:** `panel-box`, `panel-card`, `panel-question`, `drawer-section`, `info-card`,
   `timeline`, `action-tile`, `template-tile`, `attention-strip`. Rápidas y con 250 usos.
3. **Filas que entran:** `panel-field` → `inline-list` → `panel-subpage` (rutas hijas).
4. **Ajustes:** `settings` → `settings-drawer` (modal con pila).
5. **Acciones:** `rail-button` → `action-rail-shell` (barra de selección) → `data-list-action-rail` →
   `action-fab` (FAB de crear en Android) → `action-footer`.
6. **Tareas:** `task-panel`.
7. **Avisos:** `attention-center`.
8. **Web chica:** la prop `compact` en `DropdownMenuContent` y `PopoverContent`, y las piezas de la
   tabla en el orden propuesto.
9. **Reserva:** `carousel`, `cover-hero`, `ticket-card`.
10. **Se absorben o esperan:** `rail-overflow-menu`, `drawer-action-rail`, `thema-carousel`,
    `activity-dropdown`; y `kanban`, `tree`, los medios, `record-modal`, adjuntos y `save-indicator`
    hasta que una pantalla los pida.

## Riesgos

- **Ocultar las pestañas en caliente.** La ola A vio que `NativeTabs` vuelve a montarse al cambiar
  pestañas. Si ocultarlas durante la selección también lo hace, se pierde el scroll de la lista.
- **El FAB solo en Android.** La misma pantalla tiene la acción arriba en iOS y abajo en Android. Es lo
  correcto para cada sistema, pero las guías de ayuda y las capturas tendrán que decirlo dos veces.
- **Modal con pila en Android.** `SettingsDrawer` y `TaskPanel` dependen de un `Stack` dentro de un
  modal. Hay que probar el gesto atrás: primero la página, luego el modal.
- **230 usos de cajas iguales.** Si `InfoCard` o `PanelBox` cambian en la web, el móvil se queda
  viejo. Conviene una prueba que compare props de las dos piezas.
- **Los menús de la web chica.** Pasar 40 piezas a hoja una a una es mucho trabajo pequeño. Si se hace
  con la prop en la base, el riesgo es que una pieza con buscador acabe en hoja y tape el campo: por
  eso la prop no es el valor por defecto.
- **Expo UI cambia rápido.** `HorizontalFloatingToolbar` y `ExtendedFloatingActionButton` van detrás de
  piezas de Vaho, nunca directo en pantallas.
- **Referentes sin capturas.** Falta ver el cobro rápido y la selección múltiple de Fresha y Square en
  un teléfono antes de aprobar `task-panel` y `action-rail-shell`.
