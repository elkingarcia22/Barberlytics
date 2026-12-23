# Ola A · Esqueleto — investigación

> **22 dic 2026:** en cabeceras, Clipper y acción principal manda `docs/movil/REGLAS.md` (reglas 3 y 4), no esta ola.

21 dic 2026. Cubre las 25 piezas de la ola A de `docs/movil/MATRIZ.md`: las 21 del catálogo y las 4 nuevas,
que solo existen en móvil (`bottom-sheet`, `action-sheet`, `screen-header`, `keyboard-footer`). Son el
esqueleto: pestañas, pila de pantallas, cabeceras, hojas, alertas, menús y teclado. Todo lo demás vive
dentro de esto. Cada decisión vale para los dos alcances: la app nativa (Expo SDK 58) y la web por debajo
de 1024 px.

**Fuentes.** Apple HIG y Material 3 (enlaces en cada pieza; el texto de Apple se leyó entero desde su
JSON público). La guía de Material se leyó en la documentación de Material Components para Android
(`material-components-android/docs/components/*.md`), que copia el texto de m3.material.io. La doc de
Expo (`docs.expo.dev`, «latest» = SDK 58). Los nombres de props de Expo Router, react-native-screens
y Expo UI se comprobaron en los tipos instalados en `apps/mobile/node_modules` (expo-router ~58.1.1,
react-native-screens 4.31.0, @expo/ui ~58.2.0). El «uso real» sale de buscar `<Pieza` en
`src/features`, `src/app`, `src/booking-app` y `src/help`.

**Referentes de terceros.** No pude abrir Fresha, Booksy, Square Appointments ni Vagaro en un teléfono.
No afirmo nada de ellas. Cito solo apps de Apple cuyo comportamiento describe la propia HIG (Mail,
Notas, Música, Calendario, Reloj). Las capturas de las apps del sector quedan como tarea antes de
aprobar cada ficha.

---

## Decisiones de la ola

1. **La hoja inferior es la del sistema, como pantalla de la pila.** Un drawer, un modal o un panel se
   abre como ruta de Expo Router con `presentation: "formSheet"` (react-native-screens). Trae gratis
   alturas (`sheetAllowedDetents`), asa (`sheetGrabberVisible`, solo iOS), deslizar para cerrar, gesto
   atrás de Android, VoiceOver sobre el asa y el teclado del sistema. Además tiene URL: se puede abrir
   desde una notificación. [Expo · Modals](https://docs.expo.dev/router/advanced/modals/)
2. **Para lo efímero se usa lo nativo de Expo UI, no una hoja propia.** Elegir una acción, confirmar o
   escoger de una lista corta no necesita ruta. En iOS: `ConfirmationDialog` y `Menu`/`ContextMenu`
   de `@expo/ui/swift-ui`. En Android: `ModalBottomSheet` y `DropdownMenu` de
   `@expo/ui/jetpack-compose`. Su contenido es SwiftUI o Compose, no vistas de React Native; por eso
   solo sirve para filas simples (texto, icono, marca).
3. **@gorhom/bottom-sheet queda como plan B, no como base.** Es JS sobre Reanimated (v5.2.14, pide
   Reanimated ≥ 4) y funciona en Expo Go. Pero repite lo que el sistema ya hace y la accesibilidad del
   asa hay que hacerla a mano. Solo entra si la prueba del punto 0 del orden de construcción muestra un
   caso que la hoja nativa no cubre (por ejemplo, una hoja no modal sobre la agenda en Android).
4. **Navegación: pestañas nativas por rol, con una pila dentro de cada una.** `NativeTabs` de
   `expo-router/native-tabs` y un `<Stack />` dentro de cada pestaña (las pestañas nativas no tienen
   cabecera propia). Las pestañas se calculan **una vez, al entrar**, desde `buildAppNavigation` y
   `canOpen` (el mismo árbol del menú web). Expo no admite añadir ni quitar pestañas en caliente:
   `hidden` vuelve a montar el navegador y pierde el estado. Cambiar de rol o de sucursal vuelve a
   montar la app a propósito, con una transición. [Expo · Native tabs](https://docs.expo.dev/router/advanced/native-tabs/)
5. **Como máximo cinco pestañas, la última es «Más».** Android no admite más de cinco y Material pide de
   tres a cinco. Cada rol tiene cuatro destinos diarios y una quinta pestaña «Más» con el resto del
   árbol, en una lista. Apple desaconseja la pestaña «More» automática; la nuestra es una pantalla de
   lista propia, no la del sistema.
6. **La cabecera es la del sistema.** iOS: título grande que se pliega
   (`headerLargeTitleEnabled`, el antiguo `headerLargeTitle` está obsoleto). Android: la barra superior
   pequeña de Material, que ya da react-native-screens. Las acciones van con `Stack.Toolbar`
   (`placement="right"`) y el menú «⋯» con `Stack.Toolbar.Menu`. Nada de cabeceras dibujadas a mano.
7. **Las confirmaciones son alertas del sistema.** `Alert.alert` de React Native (UIAlertController /
   AlertDialog), con los textos de Vaho. Las elecciones con varias salidas van en hoja de acciones (HIG:
   «Use an action sheet — not an alert — to offer choices related to an intentional action»).
8. **iPad: el teléfono más ancho, salvo dos cosas.** `sidebarAdaptable` en `NativeTabs` convierte las
   pestañas en barra lateral (iPad, iOS 18+). `Popover` es un globo real (Apple pide no usar globos en
   anchos compactos, sí en anchos regulares). El panel al lado de la agenda en iPad (`side-panel-shell`)
   queda como pregunta abierta: no está en la ola A.
9. **La web en pantalla chica usa el mismo corte y la misma pieza.** Un solo token
   (`--breakpoint-compact: 1023px`) y un solo hook (`useCompactViewport`, que hoy vive en
   `action-rail/` y pasa a `src/lib/viewport/`). Las piezas cambian por dentro; la pantalla nunca
   escribe `if (isMobile)`. La hoja web se hace sobre `ui/sheet` (Radix) con el arrastre de
   framer-motion. No se instala `vaul`: arrastra `@radix-ui/react-dialog` suelto y el repo usa el
   paquete único `radix-ui`.
10. **Tres piezas no se portan como piezas propias.** `confirm-action-popover`, `company-menu` y
    `tabs-nav` no tienen ningún uso en el producto hoy (cero `<Pieza` fuera de la doc). En móvil se
    resuelven con `action-sheet`, la pantalla de cuenta y `segmented-control`. Se dicen en la ficha web
    como «en móvil: usa X».

### Pestañas por rol (propuesta, para que la apruebes)

Salen de `src/app/navigation.ts` y de `ROLE_HOME` (`src/features/access/access.ts`). La primera es la
de aterrizaje.

| Rol | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Dueño · administración | Inicio (`/metricas`) | Agenda | Clientes | Caja (transacciones) | Más |
| Recepción | Agenda | Clientes | Caja | — | Más |
| Barbero (comisión o renta) | Agenda | Mi cartera | Mi pago («Mi negocio» en renta) | — | Más |

«Más» lista el resto de lo que el rol puede abrir (Fidelización, Equipo, Servicios, Productos, Gastos,
Nómina, Configuración) y, abajo, Ayuda y Novedades.

---

## Piezas nuevas (solo móvil)

### bottom-sheet · la hoja inferior con alturas

- **Uso real hoy:** no existe. Hoy su papel lo hacen `DrawerShell` (21 archivos), `ModalShell` (9) y
  `SidePanelShell` (11), que por debajo de 1024 px ya cae a `DrawerShell side="bottom"`.
- **Tarea en el teléfono:** recepción cobra o edita una cita sin perder la agenda; el barbero mira una
  ficha corta de pie; el dueño abre el detalle de una gráfica. Todo con el pulgar.
- **Qué dicen:** Apple: alturas «medium» y «large», asa en toda hoja que cambia de tamaño, deslizar para
  cerrar y, si hay cambios sin guardar, una hoja de acciones antes de cerrar; una sola hoja a la vez.
  [HIG · Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets). Material: la
  hoja modal bloquea el resto, se cierra tocando fuera o deslizando, ancho máximo 640 dp, asa opcional
  pero necesaria para TalkBack (48 dp arriba).
  [M3 · Bottom sheets](https://m3.material.io/components/bottom-sheets/overview) ·
  [MDC BottomSheet](https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md)
- **Referentes:** Notas usa una hoja no modal para dar formato mientras se escribe; Mail abre la
  redacción solo a altura completa (los dos, citados por la HIG). Apps del sector: sin verificar.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** dos formas con el mismo vocabulario. Ruta para lo que tiene contenido; componente
  para lo que se abre en el sitio y no necesita URL.

```ts
type SheetDetent = "fit" | "half" | "full" | number; // número = fracción de la pantalla, 0–1

/** Opciones de Stack.Screen para una ruta que es hoja: lo que usan drawer, modal y panel. */
function sheetScreenOptions(o?: {
  detents?: SheetDetent[];        // por defecto ["half", "full"]; Android admite 3 como máximo
  initialDetent?: number | "last"; // sheetInitialDetentIndex
  undimmedUpTo?: number | "none" | "last"; // sheetLargestUndimmedDetentIndex: deja ver lo de atrás
  grabber?: boolean;               // por defecto true (sheetGrabberVisible, iOS)
}): NativeStackNavigationOptions;

/** Para abrir en el sitio, con contenido de React Native. */
interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;                 // nombre accesible; obligatorio si no hay cabecera propia
  description?: string;
  leading?: React.ReactNode;      // como DrawerShell
  detents?: SheetDetent[];        // por defecto ["fit"]
  onDetentChange?: (index: number) => void;
  dirty?: boolean;                // nuevo: al deslizar para cerrar pregunta «¿Descartar cambios?»
  footer?: React.ReactNode;       // va dentro de keyboard-footer
  loading?: boolean;              // cabecera fija, cuerpo = skeleton del panel
  children: React.ReactNode;
}
```

- **Estados:** carga (skeleton bajo la cabecera), error (aviso en el cuerpo con «Reintentar»), sin
  conexión (aviso fijo arriba del cuerpo), teclado abierto (la hoja sube a «full»; en iOS lo hace el
  sistema), letra grande (la altura «fit» crece; si no cabe, pasa a «full» con scroll), modo oscuro
  (fondo `surface`; en iOS 26 el sistema pone vidrio, `sheetBackgroundEffect: "color"` lo apaga),
  iPhone SE (sin «half» si el contenido no cabe), iPad (hoja centrada).
- **Accesibilidad:** el título se anuncia al abrir y el foco va a él, no al primer campo. El asa es
  ajustable con VoiceOver en iOS. En Android hace falta un botón «Cerrar» visible porque TalkBack no
  desliza. Blanco táctil: asa y botones de 44 pt / 48 dp.
- **Tacto:** arrastrar entre alturas y hacia abajo para cerrar. Háptico `selection` al cambiar de
  altura solo si lo pide el usuario con el dedo; `warning` al aparecer «¿Descartar cambios?».
  Animación del sistema; en web `--duration-slow` y `--ease-out-expo`, y sin movimiento con
  «Reducir movimiento».
- **iOS vs Android:** Android no pinta cabecera ni pila anidada dentro de una `formSheet`: título y
  acciones van en el contenido. Android tiene `unstable_sheetFooter` (pie fijo en todas las alturas);
  iOS no. iOS acepta cualquier número de alturas; Android tres.
- **Web en pantalla chica:** `ui/sheet` con `side="bottom"` gana alturas y arrastre (framer-motion,
  `drag="y"`), `max-height: calc(100dvh - 4rem)` como ya hace `SidePanelShell`, y
  `padding-bottom: env(safe-area-inset-bottom)`. Es la pieza que usan `DrawerShell`, `ModalShell` y
  `SidePanelShell` por debajo de 1024 px.
- **Preguntas abiertas:** ¿la hoja de la cita deja ver la agenda detrás (`undimmedUpTo: 0`) o la tapa?
  ¿Altura por defecto «half» o «fit»?

### action-sheet · elegir una acción desde abajo

- **Uso real hoy:** no existe. Hace falta para el «⋮» del pie de los drawers, la barra de acciones en
  el teléfono (ya pasa a botón flotante), `ConfirmActionPopover` y los menús de fila (ola D).
- **Tarea en el teléfono:** recepción toca «⋯» en una cita y elige Reagendar, Marcar ausencia o
  Cancelar. El barbero, con una mano.
- **Qué dicen:** Apple: para elecciones ligadas a una acción que la persona empezó; la destructiva
  arriba y con estilo destructivo; «Cancelar» abajo; que no haga scroll.
  [HIG · Action sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets).
  Material no tiene hoja de acciones aparte: usa la hoja inferior modal como «alternativa a menús y
  diálogos simples en el móvil».
  [M3 · Bottom sheets](https://m3.material.io/components/bottom-sheets/overview)
- **Referentes:** Mail, al cancelar un borrador: Eliminar borrador / Guardar borrador (citado por la
  HIG). Sector: sin verificar.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:**

```ts
interface ActionSheetAction {
  id: string;
  label: string;          // verbo: «Reagendar», nunca «Aceptar»
  icon?: IconConcept;     // el registro de Vaho; todos o ninguno
  destructive?: boolean;
  disabled?: boolean;
}
interface ActionSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;         // una línea
  message?: string;       // solo si hace falta
  actions: ActionSheetAction[]; // aviso en desarrollo si pasan de 6
  cancelLabel?: string;   // «Cancelar»
  onSelect: (id: string) => void;
}
/** Forma imperativa, para no montar estado en cada pantalla. */
function useActionSheet(): (o: Omit<ActionSheetProps, "open" | "onOpenChange" | "onSelect">) => Promise<string | null>;
```

- **Estados:** acción deshabilitada (atenuada y con motivo en `message`), letra grande (filas que
  crecen; en iOS el sistema puede hacer scroll), oscuro e iPad (en iPad sale como globo anclado: hay que
  pasar el ancla).
- **Accesibilidad:** cada fila es un botón con su etiqueta; la destructiva se anuncia por la palabra, no
  solo por el color. 44 pt / 48 dp por fila.
- **Tacto:** se abre con un toque o tras una pulsación larga (`press` solo si la pieza la reconoce).
  Tras elegir, el háptico es el del resultado (`success` / `error`), no el de la elección.
- **iOS vs Android:** iOS: `ConfirmationDialog` de `@expo/ui/swift-ui` (o `ActionSheetIOS`). Android:
  `ModalBottomSheet` de `@expo/ui/jetpack-compose` con una fila por acción y «Cancelar» abajo.
- **Web en pantalla chica:** la hoja web de `bottom-sheet` en «fit», con las filas apiladas y Cancelar
  abajo. Sustituye a `DropdownMenu` y a `ConfirmActionPopover` por debajo de 1024 px.
- **Preguntas abiertas:** ¿iconos en las filas (Android los suele llevar, iOS no)?

### screen-header · la cabecera de pantalla

- **Uso real hoy:** no existe. Reúne lo que hacen `AppHeader`, `PageHeader` (5 pantallas) y la cabecera
  de `ModuleShell` (22 archivos).
- **Tarea en el teléfono:** saber dónde se está y en qué sucursal, volver atrás, la acción principal a
  mano.
- **Qué dicen:** Apple: título grande que se pliega al hacer scroll; título corto (menos de 15
  caracteres); una sola acción destacada, a la derecha; Atrás y Cerrar estándar, sin texto «Atrás».
  [HIG · Toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars). Material:
  barra superior pequeña, y las nuevas «medium flexible» y «large flexible» para las que se pliegan.
  [M3 · App bars](https://m3.material.io/components/app-bars/overview) ·
  [MDC TopAppBar](https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md)
- **Referentes:** Mail pone «Nuevo mensaje» como botón de la barra sobre la lista (citado por la HIG).
  Sector: sin verificar.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:** una capa fina sobre `Stack.Screen`, `Stack.Title` y `Stack.Toolbar`.

```ts
interface HeaderAction {
  id: string; label: string; icon: IconConcept; // el label es el nombre accesible
  onPress: () => void; destructive?: boolean; badge?: number | "dot";
}
interface ScreenHeaderProps {
  title: string;
  large?: boolean;               // por defecto: true en la raíz de una pestaña, false en las empujadas
  primaryAction?: HeaderAction;  // una; a la derecha y destacada
  actions?: HeaderAction[];      // hasta 2 visibles; el resto va al menú «⋯» (Stack.Toolbar.Menu)
  menu?: HeaderAction[];
  search?: { placeholder: string; onChangeText: (q: string) => void }; // headerSearchBarOptions
  showAccount?: boolean;         // el avatar de la cuenta a la derecha (por defecto en la raíz)
  backTitle?: "minimal" | "default"; // headerBackButtonDisplayMode
}
```

- **Estados:** título largo (se corta; el completo, al lector), letra grande (iOS escala el título
  grande; hay que probarlo con «AX5»), oscuro, iPad (barra con pestañas arriba).
- **Accesibilidad:** el título es encabezado. Botones de icono con etiqueta. Orden: atrás, título,
  acciones. 44 pt / 48 dp.
- **Tacto:** el pliegue es del sistema. Sin háptico.
- **iOS vs Android:** iOS pliega el título grande (necesita scroll que llene la pantalla y
  `contentInsetAdjustmentBehavior="automatic"`). Android: barra pequeña; el título grande plegable de
  Material no lo da react-native-screens.
- **Web en pantalla chica:** `AppHeader` a 56 px con el título de la pantalla a la izquierda (lo que
  hoy pone `ShellHeaderSlot`), las acciones a la derecha y el chip de cuenta. El título de
  `PageHeader` pasa a esta barra al hacer scroll (con `IntersectionObserver`).
- **Preguntas abiertas:** ¿Android con barra pequeña siempre, o «large flexible» hecha a mano con
  Reanimated? ¿La búsqueda general va como pestaña de búsqueda de iOS 26 (`role="search"`) o en la
  cabecera?

### keyboard-footer · el pie que sube con el teclado

- **Uso real hoy:** no existe. En web, `PanelFooter` deja la acción principal fija abajo del panel.
- **Tarea en el teléfono:** escribir un dato del cliente y tocar «Guardar» sin cerrar el teclado.
- **Qué dicen:** Apple y Material no tienen una pieza con ese nombre. Apple: la acción principal visible
  y a la derecha en hojas; Material: el pie de la hoja fijo en todas las alturas. Expo: en Android la
  ventana no cambia de tamaño con el teclado (edge-to-edge) y hay que moverlo en código.
  [Expo · Keyboard handling](https://docs.expo.dev/guides/keyboard-handling/)
- **Referentes:** sin verificar.
- **Clase:** solo móvil (nueva). Confirmada.
- **API móvil:**

```ts
interface KeyboardFooterProps {
  children: React.ReactNode;  // normalmente un Button «primary» a todo el ancho
  safeArea?: boolean;         // por defecto true: respeta la barra de inicio
  offset?: number;            // si hay una barra de pestañas debajo
  hideWhileTyping?: boolean;  // por defecto false
}
```

- **Estados:** teclado cerrado (pie sobre el área segura), abierto (encima del teclado), letra grande
  (el botón crece en alto), iPhone SE (el pie no debe tapar el campo enfocado).
- **Accesibilidad:** el botón principal sigue en el orden del foco después del último campo.
- **Tacto:** sigue al teclado cuadro a cuadro, sin animación propia.
- **iOS vs Android:** dentro de una `formSheet` iOS ya mueve la hoja con el teclado; Android usa
  `unstable_sheetFooter`. Fuera de una hoja: `KeyboardStickyView` de react-native-keyboard-controller
  (no viene en Expo Go: pide development build) o, mientras tanto, `KeyboardAvoidingView` con
  `behavior="padding"`.
- **Web en pantalla chica:** pie `position: sticky; bottom: 0` que se eleva con `visualViewport`
  (iOS Safari) y con `interactive-widget=resizes-content` en el viewport (Chrome Android).
- **Preguntas abiertas:** ¿aceptamos pasar a development build ya en la ola A para usar
  keyboard-controller? Recomiendo que sí: el vistazo con Expo Go del final de ola se haría con ella.

---

## Navegación y marco

### thema-mobile-tab-bar · ThemaMobileTabBar

- **Uso real hoy:** ninguno en el producto (solo la doc). Existe y está lista para conectar al shell.
- **Tarea en el teléfono:** ir de la agenda a los clientes y volver sin perder dónde estaba.
- **Qué dicen:** Apple: navegación, no acciones; siempre visible salvo bajo un modal; etiquetas de una
  palabra; no esconder ni deshabilitar pestañas; badge solo para lo crítico.
  [HIG · Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars). Material:
  de tres a cinco destinos, cada uno con icono y etiqueta.
  [M3 · Navigation bar](https://m3.material.io/components/navigation-bar/overview)
- **Referentes:** Reloj (Alarma, Cronómetro, Temporizador) y Música (la barra se minimiza al bajar),
  citados por la HIG.
- **Clase:** nativa del sistema. Confirmada.
- **API móvil:** se mantiene `items`, `badge` (`count` → `NativeTabs.Trigger.Badge`, `dot` → badge
  vacío), el límite de cinco. Cambia: ya no hay `activeItemId`/`onItemSelect` (lo lleva el router).

```ts
interface AppTabsProps {
  tabs: { id: string; route: string; label: string; icon: IconConcept; badge?: { count?: number; dot?: boolean } }[]; // máx. 5
  minimizeOnScroll?: boolean; // minimizeBehavior="onScrollDown", iOS 26
}
```

- **Estados:** badge de 1 a «9+», letra grande (iOS muestra la etiqueta grande al mantener pulsado),
  oscuro, iPad (pestañas arriba o barra lateral con `sidebarAdaptable`), teclado abierto (Android:
  `tabBarRespectsIMEInsets`).
- **Accesibilidad:** cada pestaña dice su nombre, «seleccionada» y el badge
  («Agenda, 3 avisos»): `accessibilityLabel` del trigger.
- **Tacto:** el sistema. Tocar la pestaña activa vuelve a la raíz y sube arriba (iOS por defecto).
  Sin háptico propio.
- **iOS vs Android:** iOS 26 dibuja la barra con vidrio y no hace caso de `backgroundColor` (lo dice el
  tipo de `NativeTabs`). Android pinta el indicador con `indicatorColor` y sí usa el fondo.
- **Web en pantalla chica:** `ThemaMobileTabBar` fija abajo, con `env(safe-area-inset-bottom)`, en vez
  del menú lateral; las mismas pestañas por rol.
- **Preguntas abiertas:** ¿la tableta (768–1023 px) en web lleva barra abajo o el rail plegado?

### admin-shell · AdminShell

- **Uso real hoy:** uno, `src/app/layouts/AppLayout.tsx`; envuelve toda la app.
- **Tarea en el teléfono:** es la app: pestañas, pila y cuenta.
- **Qué dicen:** lo de pestañas (arriba) y Apple en iPad: barra de pestañas que puede pasar a barra
  lateral. [HIG · Tab bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- **Referentes:** ver `thema-mobile-tab-bar`.
- **Clase:** se transforma. Confirmada. En la app no es un componente sino el `_layout.tsx` raíz:
  proveedores, `NativeTabs` por rol y un `Stack` por pestaña.
- **API móvil:** desaparecen `scrollContent`, `showFooter`, `onNavigateHome`, `contentWidth` y los tres
  slots. `ShellRailSlot` pasa a `Stack.Toolbar placement="bottom"` o al botón flotante (ola G);
  `ShellHeaderSlot` pasa a `screen-header`; `ShellAgentPanelSlot` pasa a una hoja.

```ts
interface AppRootProps {
  access: Access;        // el mismo de src/features/access
  onRoleChange: (role: TeamRole) => void;   // vuelve a montar las pestañas
  onBranchChange: (id: string) => void;     // vuelve a cargar los datos
}
```

- **Estados:** sin sesión (pila de entrada sin pestañas), cambiando de rol (pantalla de carga breve),
  sin conexión (aviso arriba), «Ver como» (aviso fijo de que se mira como otro rol).
- **Accesibilidad:** el orden es cabecera, contenido, pestañas.
- **Tacto:** sin gestos propios.
- **iOS vs Android:** Android con gesto atrás: en la raíz de una pestaña que no es la primera vuelve a
  la primera (`backBehavior`).
- **Web en pantalla chica:** el mismo `AdminShell`, que por debajo de 1024 px ya esconde el menú
  lateral; ahora pinta `ThemaMobileTabBar` abajo y quita el pie legal de la vista (pasa a «Más»).
- **Preguntas abiertas:** ninguna aparte de las pestañas por rol.

### page-shell · PageShell

- **Uso real hoy:** uno directo (`features/legal/LegalPage.tsx`); el resto lo hace `AdminShell`.
- **Tarea en el teléfono:** el scroll de cada pantalla: área segura, deslizar para actualizar, teclado.
- **Qué dicen:** Apple y Material no la nombran; es el scroll del sistema.
- **Referentes:** —
- **Clase:** se transforma. Confirmada.
- **API móvil:** `maxWidth` solo vale en iPad (columna centrada); se quitan `className` y el padding de
  página, que pasa a token.

```ts
interface ScreenScrollProps {
  children: React.ReactNode;
  onRefresh?: () => Promise<void>;  // RefreshControl; depende de pull-to-refresh (ola D)
  maxWidth?: "narrow" | "normal" | "wide" | "full"; // solo en anchos regulares (iPad)
  keyboardAware?: boolean;          // por defecto true si hay campos
}
```

- **Estados:** vacío, carga (skeleton), error, sin conexión, teclado, letra grande, SE, iPad.
- **Accesibilidad:** scroll a la vista del campo enfocado.
- **Tacto:** deslizar para actualizar con háptico `tap` al soltar; rebote del sistema.
- **iOS vs Android:** iOS: `contentInsetAdjustmentBehavior="automatic"` para que el título grande se
  pliegue y la barra de pestañas no tape. Android: las pestañas nativas ya ponen el margen de abajo.
- **Web en pantalla chica:** el `main` del shell con `padding` de móvil (`px-4`), `overscroll-behavior`
  y sin `max-w`.
- **Preguntas abiertas:** ninguna.

### app-header · AppHeader

- **Uso real hoy:** lo monta solo `AdminShell`.
- **Tarea en el teléfono:** ver quién soy y en qué sucursal; buscar; ver avisos.
- **Qué dicen:** ver `screen-header`.
- **Referentes:** —
- **Clase:** se transforma. Confirmada; en la app es `screen-header` con `showAccount`.
- **API móvil:** sus piezas se reparten. Búsqueda → `search` de la cabecera (o pestaña de búsqueda en
  iOS 26). Notificaciones → icono con badge en la cabecera de la raíz. Ayuda y Novedades → «Más».
  Cuenta → avatar que abre `account-menu`. `onToggleSidebar` y `onSlotRef` desaparecen.
- **Estados:** sin foto (iniciales), notificaciones sin leer (punto), sin conexión.
- **Accesibilidad:** el avatar se anuncia «Cuenta: Sucursal Centro, Recepción», no solo el nombre.
- **Tacto:** —
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** el mismo `AppHeader`, que ya se queda con búsqueda, notificaciones y chip
  de cuenta por debajo de `md`; se le quita el botón «Menú» porque la navegación pasa a las pestañas.
- **Preguntas abiertas:** ¿el chip de cuenta en la app enseña la sucursal en texto (como en web) o solo
  la foto? La guía web dice que no se quede «en la cara sola» en móvil.

### account-menu · AccountMenu

- **Uso real hoy:** lo monta `AppHeader`; cero usos en features.
- **Tarea en el teléfono:** el dueño cambia de sucursal; quien tiene dos roles cambia de rol; todos
  cierran sesión.
- **Qué dicen:** Apple: menús cortos y submenús de un nivel; para más, otra vista.
  [HIG · Menus](https://developer.apple.com/design/human-interface-guidelines/menus)
- **Referentes:** sin verificar.
- **Clase:** se transforma. Confirmada: es una pantalla (hoja con alturas `["half", "full"]`), no un
  menú. Tiene tres ramas, listas largas de sucursales y anillos de uso: no cabe en un UIMenu.
- **API móvil:** se mantienen `user`, `companies`, `activeCompany`, `roles`, `activeRole`, `labels`,
  `showUsage`, `onLogout`, `onSelectCompany`, `onSelectRole`. Cambian: `links` pasa a filas de la
  pantalla. Nuevo: confirmar el cambio de sucursal si hay un formulario abierto.
- **Estados:** una sola sucursal (sin fila de cambio), un solo rol (sin lista), «Ver como» activo,
  cerrando sesión (fila con spinner).
- **Accesibilidad:** filas de 44 pt / 48 dp; la sucursal activa se anuncia «seleccionada».
- **Tacto:** `selection` al cambiar de sucursal o rol; luego la app vuelve a montarse.
- **iOS vs Android:** igual en los dos; la confirmación de «Cerrar sesión» es una alerta del sistema.
- **Web en pantalla chica:** el mismo contenido en la hoja inferior de la web en vez del menú desplegable
  con submenú lateral (un submenú lateral no cabe a 375 px).
- **Preguntas abiertas:** ¿cambiar de sucursal también con pulsación larga sobre el avatar, como atajo?

### company-menu · CompanyMenu

- **Uso real hoy:** ninguno. La cabecera ya no lo monta; su trabajo lo hace `AccountMenu`.
- **Tarea en el teléfono:** la misma que la fila «Sucursal» de la cuenta.
- **Qué dicen:** —
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» a **solo web** (o «no se porta»). Motivo: cero usos y su
  contenido ya vive en la pantalla de cuenta. Si un producto sin roles lo necesita, se hará entonces.
- **API móvil:** ninguna. `CompanyMark` sí se porta (ola B, como `avatar`), porque la pantalla de cuenta
  lo usa.
- **Estados / Accesibilidad / Tacto / iOS vs Android:** no aplica.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se confirma retirarlo de la ola A?

### module-shell · ModuleShell

- **Uso real hoy:** 22 archivos, 31 usos: todas las pantallas de módulo (Clientes, Fidelización,
  Equipo, Servicios…).
- **Tarea en el teléfono:** entrar en un módulo y cambiar entre sus pantallas (Lista, Seguimiento,
  Métricas) con el pulgar.
- **Qué dicen:** Apple: control segmentado para vistas hermanas, como mucho unos cinco segmentos en
  iPhone; para secciones separadas, pestañas.
  [HIG · Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls).
  Material: pestañas primarias bajo la barra superior.
  [M3 · Tabs](https://m3.material.io/components/tabs/overview)
- **Referentes:** Calendario usa un control segmentado en «Nuevo evento» para pasar de evento a
  recordatorio (citado por la HIG).
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `title`, `description`, `leading`, `meta`, `actions`, `tabs`, `tab`,
  `onTabChange`, `forbidden`, `children`. Cambian: `breadcrumbs` desaparece (lo hace el botón Atrás de
  la pila); `actions` pasa a `primaryAction` + `menu` de `screen-header`.

```ts
interface ModuleScreenProps {
  title: string;
  description?: string;     // en iOS bajo el título grande, dentro del contenido
  leading?: React.ReactNode;
  meta?: React.ReactNode;
  primaryAction?: HeaderAction;
  menu?: HeaderAction[];
  tabs?: TabItem[];         // ≤ 4 → segmentado; 5 → pestañas superiores deslizables
  tab?: string;
  onTabChange?: (id: string) => void; // normalmente router.replace a su ruta
  forbidden?: string;       // EmptyState con el motivo, sin pestañas
  children: React.ReactNode;
}
```

- **Estados:** sin permiso (vacío con motivo), una sola pestaña (sin tira), contador en pestaña, carga.
- **Accesibilidad:** el segmentado se anuncia «pestaña, 2 de 3»; el título es encabezado.
- **Tacto:** cambiar de pestaña: `selection`. Deslizar de lado entre pestañas solo en Android (pestañas
  superiores con `TopTabs`); en iOS no, porque el segmentado no lo hace.
- **iOS vs Android:** iOS: segmentado (Expo UI `Picker` con estilo segmentado). Android: botones
  segmentados de Material con hasta cuatro; con cinco, pestañas primarias.
- **Web en pantalla chica:** el mismo `ModuleShell`: las migas se van, el título pasa a la cabecera y la
  tira `page` se vuelve segmentada (≤4) o `scrollable` (5).
- **Preguntas abiertas:** ¿los módulos con cinco pestañas se pueden quedar en cuatro en el teléfono?

### page-header · PageHeader

- **Uso real hoy:** 5 pantallas.
- **Tarea en el teléfono:** título de una página que no es de un módulo (Legal, Ayuda).
- **Qué dicen:** ver `screen-header`.
- **Referentes:** —
- **Clase:** se transforma. Confirmada; es `screen-header` + un bloque de cabecera en el contenido.
- **API móvil:** `title`, `description`, `meta` se mantienen; `breadcrumbs` se va; `actions` → acciones de
  la cabecera (máximo una primaria y el resto al «⋯»); `extras` (el agente de IA) → ola H.
- **Estados:** descripción larga (dos líneas y corta; en web hoy usa un tooltip, que en el teléfono no
  existe: el texto completo va al lector de pantalla).
- **Accesibilidad:** sin tooltips: lo que hoy dice un tooltip se escribe o se anuncia.
- **Tacto:** —
- **iOS vs Android:** como `screen-header`.
- **Web en pantalla chica:** las acciones ya bajan bajo el título; además la descripción deja de usar
  tooltip y pasa a dos líneas.
- **Preguntas abiertas:** ninguna.

### thema-tabs · ThemaTabs

- **Uso real hoy:** 24 archivos, 26 usos (la tira de `ModuleShell` incluida).
- **Tarea en el teléfono:** cambiar de vista dentro de una pantalla (`view`) o de pantalla hermana
  (`page`).
- **Qué dicen:** Apple: segmentado, como mucho unos cinco segmentos en iPhone, solo texto o solo icono,
  sustantivos. Material: pestañas primarias (pantalla) y secundarias (dentro del contenido).
  [HIG · Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) ·
  [M3 · Tabs](https://m3.material.io/components/tabs/overview)
- **Referentes:** Calendario (ver arriba).
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `tabs`, `activeTabId`, `onTabChange`, `variant`, `tabs[].count`,
  `hideEmpty`. Cambian: `icon` y texto no se mezclan en el segmentado (o todos con icono o ninguno);
  `badge` pasa a un punto en la pestaña; `fitContent` y `scrollable` se deciden solos por número.
- **Estados:** contador, pestaña vacía oculta, letra grande (con más de tres segmentos y «AX» pasa a
  pestañas deslizables), modo oscuro.
- **Accesibilidad:** `accessibilityRole="tab"`, «seleccionada», «2 de 4»; 44 pt de alto.
- **Tacto:** `selection` al cambiar.
- **iOS vs Android:** iOS: segmentado nativo. Android: `SingleChoiceSegmentedButtonRow` de
  `@expo/ui/jetpack-compose` (≤4) o pestañas de Material (5).
- **Web en pantalla chica:** el mismo `ThemaTabs` con `scrollable` por defecto por debajo de 1024 px.
- **Preguntas abiertas:** ¿se adelanta `segmented-control` (ola C) a esta ola? Sin él, ThemaTabs no
  tiene base.

### tabs · Tabs

- **Uso real hoy:** 2 archivos (12 usos), sobre todo `calendar/dayPanel/DayPanel.tsx`; y debajo de
  `ThemaTabs`.
- **Tarea en el teléfono:** la misma que `thema-tabs`.
- **Qué dicen:** como `thema-tabs`.
- **Referentes:** —
- **Clase:** se transforma. Confirmada, pero no lleva trabajo propio: en móvil es el mismo segmentado.
- **API móvil:** `value`, `onValueChange`, `disabled` se mantienen; `orientation="vertical"` no tiene
  sentido en el teléfono; `TabsContent` se monta solo el activo.
- **Estados / Accesibilidad / Tacto / iOS vs Android:** como `thema-tabs`.
- **Web en pantalla chica:** sin cambio propio.
- **Preguntas abiertas:** ¿se pasan los dos usos directos a `ThemaTabs` y `Tabs` queda solo como base?

### tabs-nav · TabsNav

- **Uso real hoy:** ninguno.
- **Tarea en el teléfono:** elegir periodo o filtro.
- **Qué dicen:** Apple: para elegir un valor, segmentado.
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» a **no se porta en la ola A**. Motivo: cero usos; la propia
  ficha manda a `segmented-control` para elegir un valor. Se resuelve allí (ola C).
- **API móvil:** ninguna.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se retira también de la web?

---

## Capas: hojas, diálogos y menús

### sheet · Sheet

- **Uso real hoy:** ninguno en features; es la base de `DrawerShell`.
- **Tarea en el teléfono:** ninguna propia.
- **Qué dicen:** ver `bottom-sheet`.
- **Referentes:** —
- **Clase:** se transforma. **Ajusto el esfuerzo:** de L a S en la app (no hay `Sheet` nativo: lo cubre
  `bottom-sheet`) y M en la web, donde `ui/sheet` gana alturas y arrastre para ser la hoja web.
- **API móvil:** en la app, ninguna. En web, nuevas: `detents`, `onDetentChange`, `draggable`.
- **Estados:** los de `bottom-sheet`.
- **Accesibilidad:** el arrastre siempre tiene alternativa (botón cerrar y el asa como botón que cambia
  de altura).
- **Tacto:** en web, `--duration-slow` al entrar, `--duration-normal` al salir, `--ease-out-expo`;
  quieto con `prefers-reduced-motion`.
- **Web en pantalla chica:** es la pieza.
- **Preguntas abiertas:** ninguna.

### drawer-shell · DrawerShell

- **Uso real hoy:** 21 archivos (alta de cliente, fichas, configuración…).
- **Tarea en el teléfono:** crear o editar un registro, o mirar su detalle.
- **Qué dicen:** Apple: hoja para tareas cortas; para flujos largos, pantalla completa; Cancelar a la
  izquierda y Hecho a la derecha. Material: diálogo a pantalla completa para tareas largas en el
  teléfono. [HIG · Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) ·
  [M3 · Dialogs](https://m3.material.io/components/dialogs/overview)
- **Referentes:** Mail, redacción a altura completa (HIG).
- **Clase:** se transforma. Confirmada: ruta con `sheetScreenOptions({ detents: ["full"] })` para
  editar; `["half", "full"]` para mirar un detalle.
- **API móvil:** se mantienen `title`, `description`, `leading`, `children`, `actions`, `footer`,
  `loading`, `showCloseButton`. Se van: `side`, `size`, `modal`, `overlayClassName`, `overlayStyle`,
  `contentStyle`, `disablePadding`, `disableScrollbarGutter`, `onInteractOutside`. Nuevos: `dirty`,
  `detents`. `onOpenAutoFocus` pasa a `autoFocus` en el campo (por defecto apagado).
- **Estados:** carga, error al guardar (aviso + háptico `error`), cambios sin guardar, teclado, letra
  grande, SE.
- **Accesibilidad:** cierre con texto «Cerrar» o «Cancelar», a la izquierda en iOS.
- **Tacto:** deslizar abajo cierra si no hay cambios; con cambios, hoja «¿Descartar cambios?».
  Guardar bien: `success`.
- **iOS vs Android:** Android: la cabecera va dentro del contenido (la `formSheet` no la pinta) y el
  pie con `unstable_sheetFooter`.
- **Web en pantalla chica:** ya cae abajo con `side="bottom"` en `SidePanelShell`; ahora `DrawerShell`
  lo hace solo por debajo de 1024 px, con la hoja web y `max-height: calc(100dvh - 4rem)`.
- **Preguntas abiertas:** ¿qué drawers son «editar» (altura completa) y cuáles «mirar» (media)? Lo
  marcaría cada ficha en la ola G.

### modal-shell · ModalShell

- **Uso real hoy:** 9 archivos; uno o dos campos. Ninguno usa `size="full"` hoy.
- **Tarea en el teléfono:** poner un dato rápido (un motivo, un monto).
- **Qué dicen:** Apple: popovers y modales centrados no van en anchos compactos; mejor hoja.
  [HIG · Popovers](https://developer.apple.com/design/human-interface-guidelines/popovers)
- **Referentes:** sin verificar.
- **Clase:** se transforma. Confirmada: hoja `["fit"]`.
- **API móvil:** como `DrawerShell`. `size` se va (en `full` pasa a `detents: ["full"]`); `headerActions`
  y `titleLeading` se mantienen; `scroll` se va.
- **Estados:** teclado abierto (la hoja sube y el campo queda visible), letra grande.
- **Accesibilidad:** foco en el título al abrir; el primer campo se enfoca solo si es de edición.
- **Tacto:** como `DrawerShell`.
- **iOS vs Android:** como `DrawerShell`.
- **Web en pantalla chica:** el diálogo centrado pasa a la hoja web en «fit».
- **Preguntas abiertas:** ninguna.

### dialog · Dialog

- **Uso real hoy:** 4 archivos en features, 5 piezas encima.
- **Tarea en el teléfono:** la de `modal-shell`.
- **Qué dicen:** como `modal-shell`.
- **Referentes:** —
- **Clase:** se transforma. Confirmada; es `bottom-sheet` sin cabecera fija.
- **API móvil:** `open`, `onOpenChange`, `DialogTitle`, `DialogDescription`, `DialogClose`; `modal`
  siempre verdadero.
- **Estados / Accesibilidad / Tacto / iOS vs Android:** como `bottom-sheet`.
- **Web en pantalla chica:** `DialogContent` se dibuja como hoja web por debajo de 1024 px.
- **Preguntas abiertas:** ¿se pasan los 4 usos directos a `ModalShell`?

### side-panel-shell · SidePanelShell

- **Uso real hoy:** 11 archivos, casi todos del calendario (panel de la cita con sus «páginas»:
  reagendar, enviar recibo).
- **Tarea en el teléfono:** recepción abre una cita, la cobra o la reagenda; el barbero la marca como
  atendida.
- **Qué dicen:** Apple: en iPhone, hoja o pantalla; en iPad, hoja no modal o vista dividida para
  trabajar mirando lo de atrás.
  [HIG · Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets)
- **Referentes:** sin verificar (capturar el detalle de cita de Fresha y Square).
- **Clase:** se transforma. Confirmada: **pantalla empujada en la pila**, no hoja. Motivo: el panel
  tiene páginas internas (reagendar, enviar recibo); en una
  `formSheet` Android no admite pila ni cabecera dentro. Cada página del panel es un `push`.
- **API móvil:** como `DrawerShell`; `headerActions` pasa a `screen-header`; `actions` al
  `keyboard-footer` (un único botón principal, como en web).
- **Estados:** carga, cita cambiada por otra persona (aviso), sin conexión.
- **Accesibilidad:** Atrás estándar; el título es el nombre del cliente y la hora.
- **Tacto:** deslizar desde el borde para volver (iOS) y gesto atrás (Android).
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** ya cae a hoja inferior por debajo de 1024 px. Se mantiene así (la web no
  tiene pila). Sus páginas internas siguen dentro de la hoja.
- **Preguntas abiertas:** ¿en iPad el panel va al lado de la agenda (vista dividida)? Recomiendo
  dejarlo para la ola E, con la agenda.

### alert-dialog · AlertDialog

- **Uso real hoy:** ninguno en features; es la base de `ConfirmDialog`.
- **Tarea en el teléfono:** decidir antes de algo que no se deshace.
- **Qué dicen:** Apple: título que dice qué pasa, botones con verbo («Eliminar», no «OK»), «Cancelar»
  siempre, hasta tres botones; no alertar por cosas que se pueden deshacer.
  [HIG · Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) ·
  [M3 · Dialogs](https://m3.material.io/components/dialogs/overview)
- **Referentes:** —
- **Clase:** nativa del sistema. Confirmada.
- **API móvil:** `Alert.alert(title, message, buttons)` envuelto en `confirmNative()` con los textos
  de Vaho. `AlertDialogMedia` (icono) y `size` no existen en la alerta del sistema.
- **Estados:** letra grande (el sistema pone scroll), oscuro (el sistema).
- **Accesibilidad:** la del sistema.
- **Tacto:** el sistema; el háptico es el del resultado.
- **iOS vs Android:** Android admite como mucho tres botones (neutro, negativo, positivo); iOS más en
  columna.
- **Web en pantalla chica:** hoja web en «fit» con los botones apilados (principal arriba, Cancelar
  abajo).
- **Preguntas abiertas:** ninguna.

### confirm-dialog · ConfirmDialog

- **Uso real hoy:** 32 archivos, 38 usos: la confirmación de todo el producto.
- **Tarea en el teléfono:** cancelar una cita, borrar un gasto, cerrar la caja.
- **Qué dicen:** como `alert-dialog`; además Apple pide no confirmar lo que se puede deshacer, y la
  ficha web ya lo dice («hazlo y ofrece Deshacer»).
- **Referentes:** —
- **Clase:** nativa del sistema. **Confirmo con dos excepciones** que van a `bottom-sheet`:
  `confirmationText` (escribir el nombre para confirmar; la alerta de Android no tiene campo) y
  `secondaryLabel` cuando son tres salidas con una destructiva (eso es una hoja de acciones).
- **API móvil:** se mantienen `title`, `description`, `variant`, `confirmLabel`, `cancelLabel`,
  `onConfirm`, `onCancel`, `secondaryLabel`, `onSecondary`. Cambia `loading`: la alerta del sistema
  no puede mostrar un spinner; se cierra al tocar y el progreso se ve en la pantalla (botón o aviso).

```ts
/** Igual que hoy, más una forma imperativa. */
function useConfirm(): (o: Pick<ConfirmDialogProps,
  "title" | "description" | "variant" | "confirmLabel" | "cancelLabel" | "confirmationText">) => Promise<boolean>;
```

- **Estados:** operación en curso (después de cerrar), error (aviso + `error`), éxito (`success`).
- **Accesibilidad:** la del sistema; el botón destructivo se nombra con el verbo.
- **Tacto:** `warning` al abrir solo si `variant="destructive"` y la acción no la eligió la persona
  (regla de Apple sobre el estilo destructivo).
- **iOS vs Android:** como `alert-dialog`.
- **Web en pantalla chica:** hoja web con botones apilados; `confirmationText` igual que hoy.
- **Preguntas abiertas:** ¿se revisan los 38 usos para quitar los que confirman algo que se puede
  deshacer?

### confirm-action-popover · ConfirmActionPopover

- **Uso real hoy:** ninguno fuera de su propio archivo y la doc.
- **Tarea en el teléfono:** confirmar una acción de la barra sobre filas marcadas.
- **Qué dicen:** Apple: en anchos compactos, nada de globos.
  [HIG · Popovers](https://developer.apple.com/design/human-interface-guidelines/popovers)
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» a **se absorbe** (sin pieza móvil). En la app,
  `RailConfirmButton` llama a `useConfirm()` o a `useActionSheet()`. El esfuerzo S pasa a cero.
- **API móvil:** ninguna propia.
- **Web en pantalla chica:** la barra ya pasa a botón flotante; su confirmación es la hoja web con
  botones apilados.
- **Preguntas abiertas:** ninguna.

### dropdown-menu · DropdownMenu

- **Uso real hoy:** 4 archivos en features (calendario: barra, menú de escribir, añadir al cobro) y 17
  piezas encima.
- **Tarea en el teléfono:** acciones secundarias de algo («⋯»), elegir una opción.
- **Qué dicen:** Apple: el menú lo abre la persona cuando quiere; las elecciones ligadas a una acción ya
  empezada van en hoja de acciones; submenús de un nivel y de unas cinco opciones; diseño «medium» con
  tres acciones arriba.
  [HIG · Menus](https://developer.apple.com/design/human-interface-guidelines/menus) ·
  [HIG · Pull-down buttons](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons).
  Material: menú desplegable anclado.
  [M3 · Menus](https://m3.material.io/components/menus/overview)
- **Referentes:** Notas usa el diseño «medium» (Escanear, Bloquear, Fijar), citado por la HIG.
- **Clase:** nativa del sistema. Confirmada.
- **API móvil:** se mantienen ítems, grupos, separadores, `variant="destructive"`, casillas y radios
  (UIMenu y Compose los tienen), submenú de un nivel. Se van: atajos de teclado (`Shortcut`), `inset`,
  `align`, `side`, `sideOffset`, el resaltado `FluidHighlight`.

```ts
interface MenuItem { id: string; label: string; icon?: IconConcept; destructive?: boolean; disabled?: boolean; checked?: boolean; children?: MenuItem[] }
interface MenuProps { trigger: React.ReactNode; items: MenuItem[]; onSelect: (id: string) => void; title?: string }
```

- **Estados:** ítem deshabilitado (se ve, no responde), lista dinámica larga (scroll permitido).
- **Accesibilidad:** el disparador dice «Más acciones»; los ítems, su verbo.
- **Tacto:** el sistema; sin `press` propio (UIMenu ya vibra).
- **iOS vs Android:** iOS: `Menu` de `@expo/ui/swift-ui` (o `Stack.Toolbar.Menu` en la cabecera).
  Android: `DropdownMenu` de `@expo/ui/jetpack-compose`.
- **Web en pantalla chica:** `DropdownMenuContent` se dibuja como `action-sheet` por debajo de 1024 px.
- **Preguntas abiertas:** ¿se admiten submenús en móvil o se aplanan siempre?

### popover · Popover

- **Uso real hoy:** 8 archivos en features (selector de equipo, opciones de vista y búsqueda del
  calendario, piezas del panel de la cita) y 22 piezas encima.
- **Tarea en el teléfono:** un filtro, un ajuste, un selector junto al botón.
- **Qué dicen:** Apple: no usar globos en anchos compactos; usar hoja. En iPad sí, apuntando al botón.
  [HIG · Popovers](https://developer.apple.com/design/human-interface-guidelines/popovers)
- **Referentes:** Calendario cambia fecha u hora en un globo (iPad), citado por la HIG.
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `open`, `onOpenChange`, el contenido. Se van `side`, `align`,
  `sideOffset`, `collisionPadding`, `container`, `liquid`.

```ts
interface PopoverProps {
  open: boolean; onOpenChange: (o: boolean) => void;
  title: string;            // nuevo y obligatorio: en el teléfono es una hoja con nombre
  trigger: React.ReactNode; // ancla del globo en iPad
  children: React.ReactNode;
}
```

- **Estados:** iPhone: hoja «fit»; iPad: globo (`Popover` de `@expo/ui/swift-ui`, con
  `attachmentAnchor` y `arrowEdge`).
- **Accesibilidad:** título anunciado; foco atrapado dentro.
- **Tacto:** como `bottom-sheet`.
- **iOS vs Android:** Android no tiene globo: hoja siempre.
- **Web en pantalla chica:** `PopoverContent` se dibuja como hoja web «fit» por debajo de 1024 px.
- **Preguntas abiertas:** ¿los 8 usos son de verdad «popover» o algunos son menús (pasarían a
  `dropdown-menu`)? Se revisa en la ola G.

---

## Orden de construcción

0. **Prueba de la hoja (2 días, antes que nada).** Una ruta `formSheet` en iOS y Android con: alturas,
   scroll largo, teclado con un campo, pie fijo, y una hoja de acciones con Expo UI. Decide si
   @gorhom/bottom-sheet hace falta. Es lo único que recomiendo mirar en un teléfono ya.
1. **Fundamento:** el hook único `useCompactViewport` y el token del corte (web).
2. **Navegación:** `thema-mobile-tab-bar` (pestañas por rol) → `admin-shell` (raíz con un `Stack` por
   pestaña) → `screen-header` → `page-shell`.
3. **Confirmar:** `alert-dialog` → `confirm-dialog` (`useConfirm`) → `action-sheet` (`useActionSheet`).
4. **Hojas:** `sheet` (web) → `bottom-sheet` → `keyboard-footer` → `drawer-shell`, `modal-shell`,
   `dialog`.
5. **Menús:** `dropdown-menu` → `popover`.
6. **Pestañas de pantalla:** `segmented-control` (adelantado de la ola C) → `tabs` → `thema-tabs` →
   `page-header` → `module-shell` → `app-header`.
7. **Lo que se apoya en todo:** `side-panel-shell` (pantalla de la pila) y `account-menu` (pantalla de
   cuenta, cambio de rol que vuelve a montar las pestañas).
8. **Se absorben sin construir:** `confirm-action-popover`, `company-menu`, `tabs-nav`.

## Riesgos

- **Hoja en Android.** La `formSheet` de Android no pinta cabecera ni admite pila dentro, tiene tres
  alturas como máximo y su pie es `unstable_`. Si la prueba del punto 0 sale mal, entra
  @gorhom/bottom-sheet y la accesibilidad del asa se hace a mano.
- **Teclado y Expo Go.** react-native-keyboard-controller no viene en Expo Go. O se pasa ya a
  development build, o el pie del teclado se hace a medias hasta el final.
- **Pestañas que no cambian en caliente.** Cambiar de rol o de sucursal vuelve a montar la app. Hay que
  diseñar esa transición y guardar lo que se estaba escribiendo.
- **iOS 26 y el vidrio.** El sistema dibuja la barra de pestañas y las hojas con vidrio y no hace caso
  del color de fondo. El tema de Vaho se ve en los iconos y el texto, no en el fondo de la barra.
- **Expo UI cambia rápido.** Cambió de import entre SDK 54 y 58. Se usa detrás de piezas de Vaho, nunca
  directo en pantallas, para cambiarlo en un solo sitio.
- **Listas y pestañas nativas.** Expo avisa: con `FlatList` no funcionan «subir arriba» ni «minimizar al
  hacer scroll» de la barra. Afecta a la ola D.
- **iPad.** Las hojas en ancho regular se ven centradas y las alturas pueden no aplicarse; la barra de
  pestañas va arriba. Sin simulador no se puede comprobar: queda para el final.
- **La web sin `vaul`.** La hoja web con arrastre se hace a mano sobre Radix y framer-motion: más trabajo
  y hay que probarla en Safari de iPhone (scroll dentro de la hoja contra arrastre de la hoja).
- **Referentes sin capturas.** Las decisiones se apoyan en Apple, Material y Expo. Falta mirar Fresha,
  Booksy y Square en un teléfono antes de aprobar las fichas de `side-panel-shell` y `module-shell`.
