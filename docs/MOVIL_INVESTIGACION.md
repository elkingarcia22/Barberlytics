# Vaho en móvil: investigación

21 dic 2026. Cómo llevar Vaho, hoy un sistema para web (React, Tailwind 3, Radix), a las apps de iOS y
Android sin que sea otro sistema: los mismos fundamentos, la misma voz y las mismas fichas, con piezas
que en el teléfono cambian para servir mejor y piezas que solo existen allí.

## En corto

- **Recomendación: React Native con Expo** (TypeScript, la misma lengua que ya usa el equipo), con
  NativeWind para escribir los estilos con las mismas clases de Tailwind 3 y `rn-primitives` como el
  equivalente de Radix. Lo que debe sentirse 100 % del sistema operativo (pestañas de abajo, menús,
  selectores de fecha, interruptores) sale de **Expo Router Native Tabs** y **Expo UI**, que pintan
  SwiftUI en iOS y Jetpack Compose en Android. Swift y Kotlin quedan para lo que solo vive fuera de
  la app (widgets, Live Activities, reloj), como módulos.
- **Un Vaho, dos implementaciones.** Se comparte lo que no es pantalla: tokens, temas, voz, i18n,
  esquemas Zod, contrato de la API, búsqueda, festivos, reglas de negocio. Se reescribe lo que es
  pantalla, con la misma API de props donde la pieza es la misma.
- **Cada componente es de una de cuatro clases:** igual en los dos, se transforma en móvil, nativo del
  sistema, o de una sola plataforma. La clase va en la ficha.
- **La doc sigue siendo una:** cada ficha gana pestañas **Web · Móvil** (y dentro de Móvil, las
  diferencias iOS/Android), un selector de plataforma global en la cabecera que filtra el menú, la
  búsqueda ⌘K, el catálogo y el MCP, y una sección Fundamentos › Móvil. Es lo que hacen Fluent 2 y
  Material 3; separar en dos sitios duplica lo compartido y lo hace divergir.

## 1. Cómo lo resuelven otros sistemas

| Sistema | Plataformas | Cómo se documenta | Qué se comparte | Lección |
|---|---|---|---|---|
| **Microsoft Fluent 2** | Web (React y Web Components), iOS (Swift), Android (Kotlin), Windows | Un solo sitio; el componente tiene página por plataforma | Lenguaje de diseño y tokens | iOS es «un subconjunto que encaja con los componentes nativos de Apple»: no todo existe en todas partes, y se dice |
| **Material 3** | Android (Compose), Flutter, Web | Una página por componente con pestañas: guía, especificaciones, accesibilidad, implementación por plataforma | Especificación y tokens | La guía de diseño es una; la implementación se elige en una pestaña |
| **Spotify Encore** | iOS, Android, Web | Un sistema de base y sistemas por plataforma encima | Fundamentos y tokens | Cada componente se investiga con gente de las tres plataformas a la vez y tiene un responsable |
| **Wealthfront** | iOS, Android, Web | Un sistema, contrapartes equivalentes por plataforma | Tokens y la lista de piezas | Una pieza que falta en una plataforma confunde a diseño e ingeniería: la paridad se sigue |
| **Apple HIG / Material** | — | Guías por plataforma | — | En iOS el título de la barra va centrado; en Android a la izquierda. Esas diferencias se documentan, no se esconden |

Tres maneras de ordenarlo, de la más a la menos usada:

1. **Una doc, pestañas por plataforma dentro de cada pieza** (Fluent 2, Material 3). Lo compartido se
   escribe una vez; lo propio de cada plataforma vive en su pestaña.
2. **Sitios separados por plataforma** (SAP Fiori tiene guías distintas para web, iOS y Android). Claro
   para quien solo hace una, pero lo común se copia y se desincroniza.
3. **Componentes universales con una sola API** (Expo UI universal, Tamagui). Una pieza para todo; sirve
   si se empieza de cero, no cuando la web ya existe y está madura, como aquí.

El acuerdo entre todos: **los tokens viven en un formato neutro** y de ahí se generan CSS, Swift,
Kotlin o el tema de React Native. El formato estándar es el de la Design Tokens Community Group, que
publicó su primera versión estable (2025.10) en octubre de 2025; Style Dictionary v5 lo usa de base.

## 2. Qué de Vaho ya sirve en el teléfono

Más de lo que parece, porque mucho del sistema es TypeScript puro:

| Parte | Hoy | En móvil |
|---|---|---|
| Temas y tokens (`src/themes/buildTokens.ts`, presets, «Personalizado») | TS puro que calcula un mapa `--variable → valor` | **Se reutiliza tal cual**; solo cambia la salida (objeto de tema en vez de `style.setProperty`) |
| `src/styles/tokens.css` (colores fijos, radios, sombras, motion, z) | CSS | Se pasa a JSON (DTCG) y se genera el CSS de hoy y el tema móvil del mismo archivo |
| Voz y tono (`scripts/lib/voice.mjs`, `ai-tools/VOZ.md`) | Reglas y revisor | Igual; el revisor (`revisar_texto`) mira también los textos de la app |
| i18n (`src/i18n`) | Mensajes por clave | Se reutilizan; `LocaleProvider` se adapta (sin `localStorage`) |
| `src/lib`: help, holidays, time, search, conditions, booking, query | La mayoría sin DOM | Se mueven a un paquete compartido. `api`, `chat` y `comments` tocan `window`/`localStorage` en 6 archivos: se aíslan detrás de un adaptador |
| Esquemas Zod y `docs/API_CONTRACT.md` | Por módulo en `src/features` | Iguales: la app habla con el mismo backend |
| MSW (`src/mocks`) | Navegador | MSW tiene modo React Native: la app de demo usa los mismos datos |
| TanStack Query | Web | Igual en React Native |
| Iconos (Hugeicons, `iconRegistry.ts`) | `@hugeicons/react` | Hugeicons tiene paquete para React Native; el registro concepto → icono se comparte |
| Tailwind 3 (`tailwind.config.js`) | Clases | NativeWind v4 trabaja sobre Tailwind 3: el mismo `theme.extend` sirve de base |

Lo que **no** cruza y se rehace:

| Web | Móvil |
|---|---|
| Radix (`radix-ui`) | `rn-primitives` (port de Radix) o la pieza nativa |
| `framer-motion` | Reanimated (y Moti si se quiere la misma forma de escribir) |
| Recharts / ECharts | Victory Native (sobre Skia) |
| Atmósfera en CSS (grano, halo, vidrio con `backdrop-filter`) | Skia; en iOS 26 el vidrio es el del sistema (Liquid Glass) |
| `AdminShell`, cabecera, menú lateral | Pestañas de abajo nativas + pila de pantallas |
| Hover, ⌘K, menú contextual con clic derecho | Pulsación larga, búsqueda como pantalla, menú nativo |

## 3. Las opciones de tecnología

«El lenguaje adecuado» depende de qué se quiera compartir. Las cinco opciones reales:

| | Lengua | Se comparte con la web | Sensación nativa | Equipo | Coste | Riesgo |
|---|---|---|---|---|---|---|
| **A. React Native + Expo** | TypeScript | Tokens, temas, voz, i18n, Zod, API, lógica, pruebas | Alta: componentes nativos reales, y SwiftUI/Compose con Expo UI | El mismo de hoy | Medio | Bajo. Desde RN 0.82 la nueva arquitectura es la única; Thoughtworks la pasó a «Adopt» en abril de 2026 |
| **B. Nativo puro** (SwiftUI + Jetpack Compose) | Swift y Kotlin | Solo tokens (generados) | Máxima | Hay que contratar dos | Alto: dos apps más la web | Tres implementaciones de cada pieza que divergen |
| **C. Compose Multiplatform** | Kotlin | Solo tokens | Alta en Android; en iOS pinta su propio UI (estable desde mayo de 2025) | Kotlin | Medio-alto | Dos mundos (Kotlin y la web en TS) |
| **D. Flutter** | Dart | Solo tokens | Media: dibuja todo él, imita iOS | Dart | Medio | Nada de lo hecho se reutiliza |
| **E. Envolver la web** (Capacitor / PWA) | TS | Todo | Baja: es la web en una caja | El mismo | Bajo | No cumple lo pedido: no hay piezas móviles ni nativas |

**A es la que cumple las dos cosas a la vez**: comparte de verdad con Vaho (no solo colores) y deja
usar lo nativo de cada sistema donde importa. B solo gana si algún día la app necesita algo que React
Native no alcance, y aun así se puede entrar a Swift/Kotlin desde A con un módulo de Expo, pieza por
pieza.

Por qué no «una sola base de código para web y móvil» (Expo + react-native-web, Tamagui, Solito): la
web de Vaho tiene 256 piezas maduras sobre Radix y Tailwind; reescribirla en primitivas universales es
rehacer el sistema para ganar algo que la web no necesita.

### La pila recomendada

- **Expo** (SDK actual) con **Expo Router**: rutas por archivos, como hoy; enlaces profundos gratis.
- **NativeWind**: `className="bg-primary text-primary-foreground rounded-lg"` igual que en web.
- **`rn-primitives`** (y React Native Reusables como referencia: es shadcn/ui portado a React Native
  con NativeWind, que es justo de donde viene Vaho).
- **Expo Router Native Tabs** para la barra de abajo: es la del sistema y en iOS 26 trae Liquid Glass.
- **Expo UI** (estable desde SDK 56) para piezas nativas: interruptor, selector de fecha y hora, menú,
  búsqueda, deslizar para actualizar. Tiene una capa universal y, cuando hace falta, la específica de
  SwiftUI o de Compose.
- **Reanimated + Gesture Handler** para movimiento y gestos; **Skia** para atmósfera y gráficas.
- Hoja inferior con alturas (detents): la del sistema donde Expo la dé, o `@gorhom/bottom-sheet`.
- **Hápticos** (`expo-haptics`) como parte del sistema, con tokens propios.
- Pruebas: Testing Library de React Native (las mismas formas que hoy) y Maestro para e2e.

Antes de fijar versiones, abrir la doc de Expo del SDK vigente: Expo UI y Native Tabs cambiaron de
nombre de import entre SDK 54 y 58.

## 4. Cómo se transforma cada componente

### Las reglas de la transformación

1. **Se adapta, no se encoge.** Una tabla de 8 columnas a 375 px no es una tabla pequeña: es una lista.
2. **Dedo, no cursor.** Blanco táctil mínimo 44 pt (iOS) / 48 dp (Android). Nada vive solo en hover.
3. **La zona del pulgar manda.** Acciones principales abajo; arriba, solo título y lo que se lee.
4. **Una tarea por pantalla.** Lo que en web es panel lateral, en el teléfono es otra pantalla o una
   hoja inferior.
5. **El sistema operativo ya resolvió muchas cosas.** Fecha, hora, menús, compartir, interruptores:
   se usa el nativo, vestido con los tokens.
6. **Gestos con alternativa visible.** Deslizar una fila para «Cobrar» siempre tiene también un botón.
7. **Mismo nombre, misma intención.** Si la pieza se llama igual en las dos, sus props dicen lo mismo;
   lo que cambia es cómo se ve y se toca.

### Las cuatro clases

| Clase | Qué significa | Ejemplos de Vaho |
|---|---|---|
| **Igual** | Misma pieza y mismas props, estilos con los mismos tokens | `button`, `badge`, `status-badge`, `avatar`, `progress-ring`, `skeleton`, `empty-state`, `chip`, `heading`, `text`, `tag`, `rating`, `input-otp` |
| **Se transforma** | Mismo propósito y API parecida; otra forma | ver la tabla de abajo |
| **Nativa del sistema** | Vaho la viste, el sistema la pinta | barra de pestañas, menús, selector de fecha y hora, interruptor, hoja de compartir, búsqueda de la barra |
| **Una sola plataforma** | Existe solo en web o solo en móvil | ver las listas de abajo |

### Las que se transforman (las más importantes)

| Web (id) | En móvil | Notas |
|---|---|---|
| `admin-shell`, `app-sidebar`, `app-header` | Pestañas de abajo nativas (4–5) + «Más» + pila de pantallas | Sucursal, rol y configuración siguen en la cabecera, como en web |
| `dialog`, `modal-shell`, `record-modal` | Hoja inferior; pantalla completa si es un formulario largo | |
| `drawer-shell`, `side-panel-shell`, `detail-drawer`, `form-drawer` | Pantalla nueva en la pila, o hoja con alturas (media / completa) | El panel de la cita es una hoja que sube a pantalla completa |
| `alert-dialog`, `confirm-dialog` | Alerta nativa (UIAlertController / AlertDialog) | Texto con la voz de Vaho |
| `confirm-action-popover`, `popover`, `hover-card`, `tooltip` | Hoja de acciones o nada | En móvil no hay hover: lo que decía un tooltip se escribe en la pantalla |
| `dropdown-menu`, `row-actions-menu`, `context-menu`, `row-context-menu` | Menú nativo (UIMenu / DropdownMenu de Compose) con pulsación larga | |
| `table-shell`, `data-list-block`, `table` | Lista con `list-item`, filas deslizables, filtros en una hoja | Las columnas elegidas en web pasan a «qué se ve en la fila» |
| `filter-bar`, `filter-panel`, `filter-tiles` | Chips con scroll horizontal + hoja «Filtros» | |
| `select`, `single-select`, `searchable-select`, `multi-select` | Pantalla de selección con búsqueda o menú nativo si son pocas opciones | |
| `date-picker`, `time-picker`, `date-range-picker` | Selectores nativos con Expo UI | `period-navigator` y `day-strip` se quedan propios: son de Vaho |
| `tabs`, `thema-tabs`, `segmented-control` | Control segmentado nativo (iOS) / pestañas de Material (Android) | |
| `global-search`, `command` (⌘K) | Pantalla de búsqueda con la barra nativa | |
| `action-rail-shell`, `data-list-action-rail` (barra flotante) | Barra de abajo sobre las pestañas (en iOS 26, el «bottom accessory») | Sus tres estados se conservan; la selección sustituye a las de pantalla |
| `action-fab` | Botón flotante en Android; en iOS, la acción va en la barra | Diferencia por plataforma |
| `thema-toaster`, `sonner` | Aviso arriba, con háptico de éxito o error | |
| `resource-day-grid`, `event-calendar` | Un día, un barbero por página con deslizar entre barberos; la semana en vista resumida | Es la pantalla que más cambia: merece su propio estudio |
| `kpi-card`, `metric-card`, gráficas | Tarjetas de ancho completo; tocar abre el detalle en hoja | Mantiene «las gráficas abren cajón» |
| `pagination`, `pagination-shell` | Carga al llegar al final + deslizar para actualizar | |
| `breadcrumbs` | Botón atrás del sistema y título | |
| `file-upload`, `upload-zone`, `image-cropper` | Cámara, fotos y archivos nativos; recorte nativo | |
| `chat-composer`, `chat-voice-mode` | Teclado nativo, dictado y voz del sistema | |
| Atmósfera (`grain`, `halo`, `vapor`) | Skia, más sobria; en iOS 26 el vidrio del sistema | Fondo, nunca protagonista (como en producto web) |

### Solo web

`resizable`, `sidebar-icon-rail`, `kbd`, `hover-card`, `truncation-tooltip`, `table-config`,
`scrollspy`, `comment-layer` (comentar sobre la pantalla), `dual-date-range-picker`, `import-csv-panel`,
`heatmap-explorer`, `kanban` con arrastre de varias columnas (en móvil se ve por columna).

### Solo móvil (piezas nuevas de Vaho)

| Pieza | Para qué |
|---|---|
| `TabBar` nativa | Navegación principal |
| `BottomSheet` con alturas | El sustituto de modales y drawers |
| `SwipeRow` | Acciones al deslizar una fila (cobrar, llamar, cancelar) |
| `PullToRefresh` | Actualizar la lista |
| `ActionSheet` | Elegir una acción entre varias |
| `ScreenHeader` grande que se pliega | El título de iOS; en Android la barra de Material |
| `KeyboardAvoidingFooter` | Que el botón principal no lo tape el teclado |
| `Haptics` (tokens: éxito, aviso, error, selección) | El «sonido» táctil del sistema |
| `OfflineBanner` y cola de envíos | El teléfono pierde señal en la barbería |
| `NotificationPrompt` | Pedir permiso de avisos explicando para qué |
| `BiometricGate` | Entrar con Face ID / huella |
| `QuickActions` (atajos del icono) | «Nueva cita», «Cobrar» |
| Widgets y Live Activities | La próxima cita en la pantalla de inicio; la cita en curso. Swift/Kotlin, como módulos |
| `CameraCapture` | Foto del corte para la ficha del cliente |

## 5. La doc: una sola plataforma con pestañas

### Lo que cambia para quien lee

- **Selector de plataforma en la cabecera de la doc:** `Web · Móvil · Todas`. Queda en la URL
  (`?plataforma=movil`) y en el navegador. Filtra el menú, la búsqueda ⌘K y los fundamentos.
- **Cada ficha abre con lo común:** qué es, `choose` (cuándo esta, cuál en su lugar), voz y anatomía.
  Debajo, **pestañas Web | Móvil**; la de Móvil separa iOS y Android solo donde de verdad difieren.
- **Estado por plataforma** junto al nombre: `Web: estable · Móvil: beta`, o `Solo web`. Así se ve la
  paridad (la lección de Wealthfront) sin abrir el código.
- **La pieza viva en móvil:** dentro del marco de teléfono que ya existe en la vista previa de la
  reserva, renderizada con react-native-web y marcada como aproximada; al lado, un QR para abrirla en
  el teléfono con la app de demo (Expo), donde sí se ve nativa. Capturas de iOS y Android para lo que
  es del sistema.
- **Fundamentos › Móvil:** blancos táctiles, zona del pulgar, áreas seguras, navegación (pestañas,
  pila, hojas), gestos, hápticos, teclado, permisos, sin conexión, tamaño de letra del sistema.
- **Página «Paridad»:** tabla de todas las piezas por plataforma, sacada del registro.

### Lo que cambia en el registro

```ts
// src/docs/registry/types.ts (boceto)
type Platform = "web" | "mobile";

interface PlatformImpl {
  importPath: string;              // import { Button } from "@vaho/native"
  sourcePath?: string;
  status: "stable" | "beta" | "planned";
  kind: "same" | "transformed" | "native";
  examples?: DocExample[];
  props?: DocProp[];               // solo las que difieren de web
  guidelines?: { do?: string[]; dont?: string[] };
  ios?: string;                    // diferencia propia de iOS, si la hay
  android?: string;
  screenshots?: { ios?: string; android?: string };
}

interface DocEntry {
  // …lo de hoy: lo común y la implementación web
  platforms?: Platform[];          // por defecto ["web"]
  mobile?: PlatformImpl;
}
```

- `npm run catalog` añade la plataforma a cada ficha de `ai-tools/` y a `catalog.json`.
- El MCP gana el filtro: `buscar_piezas({ texto, plataforma: "movil" })`, y `revisar_codigo` aprende
  las reglas de la app (no usar `View` con estilos sueltos, blancos táctiles, etc.). Así la IA de quien
  construya la app elige la pieza móvil, no la web.
- `registryProps.test.ts` se extiende a las props móviles.
- `npm run check` gana reglas para el paquete móvil (colores fuera de tokens, iconos fuera del registro).

## 6. Cómo quedaría el repo

Un monorepo con paquetes, sin mover la app web de sitio al principio:

```text
packages/
  tokens/     # JSON (DTCG) → CSS de hoy + tema NativeWind + (si un día) Swift/Kotlin
  themes/     # buildTokens, presets, «Personalizado» (sale de src/themes)
  core/       # Zod, cliente de API, query, i18n, voz, lib sin DOM
  native/     # @vaho/native: las piezas móviles
apps/
  web/        # lo de hoy (src/)
  mobile/     # la app Expo de Barberlytics
  native-demo/# la app de demo de la doc (cada ficha, abrible por QR)
```

## 7. Fases

| Fase | Qué | Sale |
|---|---|---|
| **0. Decidir** | Este documento; elegir qué app va primero (ver abajo) | Decisión |
| **1. Fundamentos compartidos** | Tokens a JSON y generados; `themes` y `core` como paquetes; la web sigue igual y en verde | El mismo tema en web y en una app vacía |
| **2. Base móvil** | App Expo, NativeWind con el tema, iconos, tipografías, pestañas nativas, hoja, pila; Fundamentos › Móvil en la doc | Esqueleto navegable |
| **3. Piezas «igual»** | ~25 piezas con la misma API; pestaña Móvil en sus fichas; selector de plataforma | Primera paridad visible |
| **4. Piezas que se transforman** | Lista, filtros, selects, fecha y hora, menús, avisos, barra de acciones | Se puede construir una pantalla real |
| **5. Primera pantalla de producto** | La del día del barbero (agenda + cita + cobro), con el backend de siempre | La prueba de fuego del sistema |
| **6. Solo móvil** | Deslizar, notificaciones, biometría, sin conexión, widgets | La app se siente del teléfono |

## 8. Lo que tiene que decidir el negocio

1. **¿Qué app va primero?** Hay al menos tres candidatas con usuarios distintos: la del **barbero**
   (su día, sus citas, su dinero; `docs/BARBERO_VISTA.md`), la del **dueño** (la plataforma en el
   bolsillo) y la del **cliente** (reservar, ya existe como web en `src/booking-app`). Vaho móvil es el
   mismo para las tres, pero el orden de las piezas depende de cuál sea.
2. **¿Paridad o subconjunto?** Fluent iOS es «un subconjunto»: no todas las piezas web necesitan
   versión móvil. Propuesta: subconjunto, con la página Paridad diciendo qué falta y por qué.
3. **¿Se necesita algo que obligue a nativo puro?** (Apple Watch, CarPlay, mucho trabajo en segundo
   plano). Si no, React Native + Expo alcanza, y lo puntual entra como módulo Swift/Kotlin.

## Fuentes

- [Fluent 2 · Start developing](https://fluent2.microsoft.design/get-started/develop) y
  [Fluent 2 · iOS overview](https://fluent2.microsoft.design/components/ios/)
- [Expo UI estable en SDK 56](https://expo.dev/blog/expo-ui-stable-sdk-56) y
  [Expo UI · docs](https://docs.expo.dev/versions/latest/sdk/ui/)
- [Expo Router · Native Tabs](https://docs.expo.dev/router/advanced/native-tabs/)
- [Expo · New Architecture](https://docs.expo.dev/guides/new-architecture)
- [Thoughtworks Radar · React Native](https://www.thoughtworks.com/en-br/radar/languages-and-frameworks/react-native)
- [React Native Reusables](https://www.reactnativereusables.com) y
  [repositorio](https://github.com/founded-labs/react-native-reusables)
- [Design Tokens, primera versión estable (2025.10)](https://w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/)
- [Compose Multiplatform 1.8.0: iOS estable](https://blog.jetbrains.com/kotlin/2025/05/compose-multiplatform-1-8-0-released-compose-multiplatform-for-ios-is-stable-and-production-ready/)
- [Wealthfront · multi-platform design system](https://eng.wealthfront.com/2022/05/10/building-wealthfronts-multi-platform-design-system/)
- [Spotify · más allá de las plataformas](https://www.designsystems.com/how-spotifys-design-system-goes-beyond-platforms/)
- [Material · platform adaptation](https://m1.material.io/platforms/platform-adaptation.html)
