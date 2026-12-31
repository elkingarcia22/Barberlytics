# Vaho en móvil · estado

Investigación: `docs/MOVIL_INVESTIGACION.md` · Plan: `docs/MOVIL_PLAN.md` ·
Matriz: `docs/movil/MATRIZ.md` (`npm run movil:matriz`) · App: `apps/mobile`.

**Antes de tocar nada de móvil: `docs/movil/REGLAS.md`** (qué pieza va, márgenes, cabecera, Clipper y hojas). Auditoría en
curso: `docs/movil/auditoria/`.

## Balance del 22 dic 2026: qué falta para desarrollar pantallas

De las 223 piezas que van a la app (207 del catálogo y 16 solo de móvil), **189 están hechas**, todas en
`beta`, y **34 no necesitan pieza propia** (otra hace su papel o nadie las usa; la lista está en la matriz).
**No queda ninguna por hacer**: las olas A a J están completas. Las 270 fichas tienen su investigación. Todas las pestañas
funcionan con datos: Inicio, Agenda, Clientes, Mi cartera, Caja, Mi pago y Más. Las 16 solo de móvil tienen su ficha en la doc.

| # | Bloque | Por qué va aquí | Termina cuando |
|---|---|---|---|
| 1 | **Red de seguridad** (empezada el 22 dic) | La app no tenía ninguna prueba. Así llegó a `main` un `SwipeRow` cuyo deslizar completo no hacía nada. Ya hay 46 pruebas, cada una en iOS y Android, y 4 del gesto con el dedo. Todo en local: no hay CI, porque gastaba el cupo de GitHub | Cubiertos también `PhoneInput`, `InputOtp`, los filtros, la búsqueda, `Rating` y `Sortable` (22 dic). Falta mirar en un teléfono lo que las pruebas no ven |
| 2 | **Teléfono de verdad** | Nada se ha probado en iOS ni en Android. Hojas, teclado, menús y lector solo están compilados | La lista de «Lo que necesita un teléfono» de `DECISIONES.md`, recorrida en un iPhone y un Android |
| 3 | **Cerrar A–D** | Las piezas están todas (22 dic). Faltan retoques: `AvatarGroup`; carga y error en `SelectionScreen`; «Cambios sin guardar» en las hojas | Las piezas de A–D en `stable`. Las absorbidas ya están marcadas (22 dic) |
| 4 | **Datos y sesión** | **Hecho el 22 dic**: se entra con el código, la sesión se guarda en el teléfono y Clientes sale del mismo contrato que la web. Desde el mismo día sale en inglés si el teléfono está en inglés | Falta mirar en un teléfono el llavero, Face ID y el código que propone el teclado |
| 5 | **Pantalla piloto** | **Hecha en la web de la app el 22 dic**: Clientes y Mi cartera con grupos, filtros y orden; la ficha con resumen, visitas y datos; y crear, editar, anotar, bloquear y borrar según el rol. `e2e/customers.spec.ts` lo recorre en los cinco roles | Falta mirarla en un iPhone y un Android |
| 6 | **Agenda** (olas E, F y G) | **Hecha en la web de la app el 22 dic**: el día por barbero, la cita con lo que toca, crear, cambiar, mover, cobrar y bloquear según el rol. `e2e/agenda.spec.ts` lo recorre en los cinco roles. **El 24 dic se suman** la lista del día, la semana, el mes, la búsqueda, los ajustes de la vista, el resumen del día, la lista de espera y las ausencias con su aprobación: todo entra por el «⋯» y `e2e/agenda-vistas.spec.ts` lo recorre en los cinco roles. También las horas sin el equipo compartido ocupado, los filtros por servicio, equipo y tipo de cliente, los bloqueos que se repiten o duran varios días y su edición, las citas enlazadas y el asistente del día (`e2e/agenda-completa.spec.ts`) | Falta mirarla en un iPhone y un Android. No están en el teléfono, a propósito: la densidad de la rejilla (un hueco bajaría de 44 pt) y el estilo «Vivo». Enlazar y desenlazar citas a mano y «Ver en el calendario» desde una ausencia o un bloqueo también están (`e2e/agenda-enlaces.spec.ts`) |
| 7 | **Caja** | **Hecha en la web de la app el 22 dic**: lo que entró en el día, las cuentas, vender, anotar, devolver y cerrar por turnos o el día, según el rol. `e2e/caja.spec.ts` lo recorre en los cinco roles | Falta mirarla en un iPhone y un Android |
| 8 | **Inicio, Mi pago y Más** | **Hechas en la web de la app el 22 dic**: el día y la meta del mes; el pago de cada barbero por comisión o renta; y los demás módulos, que se abren en la web. `e2e/inicio.spec.ts` y `e2e/pago.spec.ts` las recorren | Falta mirarlas en un iPhone y un Android |
| 8 b | **Seguimiento y Campañas** | **Hechas en la web de la app el 24 dic**, desde «Más»: por hacer, mensajes por aprobar, el caso del cliente y resultados (los cinco roles; mandar mensajes, solo dueño y administración), y las campañas con su detalle y crear una en tres pasos (dueño y administración). `e2e/seguimiento.spec.ts` y `e2e/campanas.spec.ts` las recorren | Falta mirarlas en un iPhone y un Android. Se quedan en la web: las reglas del seguimiento, los borradores de mensaje con IA, lo que el cliente tiene a su favor dentro del caso, los filtros combinados para elegir a quién va una campaña (en la app: buscar, condición y grupos guardados), guardar grupos y la comparación entre campañas. En la web una campaña tampoco se edita: se cancela lo pendiente o se repite |
| 8 c | **Métricas y Fidelización** | **Hechas en la web de la app el 24 dic**, desde «Más». Métricas: la venta primero, y clientes, barberos, marketing y sugerencias cada uno en su pantalla; los barberos ven solo lo suyo y recepción no entra. Fidelización (dueño y administración): lo que calificó cada cliente, atender una mala con el mensaje ya escrito, los momentos (la misma cola de Seguimiento, con `?ambito=momentos`) y si todo eso los trae de vuelta. Se filtra por periodo, barbero, servicio y sentimiento, y los mismos filtros valen en Satisfacción y en sus métricas. Satisfacción suma tema, canal, etapa, ritmo y reseña de Google, que las métricas no usan (igual que en la web). «Por cobrar», canceladas y ausencias abren sus citas del periodo (`mas/metricas/citas?estado=`). El caso de un momento enseña lo que el cliente tiene y lo que ya se le dio. «Configurar» (dueño y administración): cada parte de la encuesta y cada momento en su hoja, con su propio «Guardar». `e2e/metricas.spec.ts`, `e2e/fidelizacion.spec.ts` | Falta mirarlas en un iPhone y un Android. **Solo en la web, por ahora:** los atajos de días, porcentajes y saldo al configurar un momento (en la app se suman o se escriben) |
| 9 | **H, I y J** | Las tres están completas (22 dic) | Chat, avisos y atmósfera, probados en un teléfono |

**En la web por debajo de 1024 px**, lo que más frena: en tableta no se mueve una cita con el dedo
(`useScheduleDrag` descarta `touch`), once archivos de `src/features` arman `Table` a mano en vez de usar la lista, y el
teclado puede tapar «Guardar» en las hojas (nada usa `visualViewport`). El resto está en
`docs/movil/investigacion/HALLAZGOS.md`.

## Fase 0 · Preparar el terreno — hecha el 21 dic 2026, con un pendiente

| Qué | Estado |
|---|---|
| App de Expo en `apps/mobile` (Expo Router, dos pestañas nativas, claro y oscuro) | ✅ |
| Compila para iOS y Android (`npm run export:check`) y `expo-doctor` 20/20 | ✅ |
| La web intacta: carpeta aparte, sin workspaces; el lint de la raíz la ignora | ✅ |
| Node 22 instalado con nvm al lado del 20 (Expo 58 pide Node ≥ 22.13); la web sigue en 20 | ✅ |
| **Xcode y Android Studio** para simulador y emulador | ⏳ los instalas tú (ver abajo) |

### Versiones fijadas

| Paquete | Versión |
|---|---|
| Expo SDK | 58 (`expo` ~58.1.4) |
| React Native | 0.88.2 (nueva arquitectura, la única desde 0.82) |
| React | 19.3.0 |
| Expo Router (con Native Tabs) | ~58.1.1 |
| Expo UI (SwiftUI / Jetpack Compose) | ~58.2.0 |
| Reanimated | 4.7.1 (con react-native-worklets 0.13.3) |
| Gesture Handler | ~3.3.0 |
| TypeScript | ~6.0.3 |

NativeWind (4.2.x, sobre Tailwind 3), rn-primitives y Hugeicons para React Native entran en la fase 2,
cuando llegue el tema de Vaho; se instalan con `npx expo install` para que cuadren con el SDK.

### Lo que falta para ver la app

La lista completa de qué mirar, paso a paso, está en `docs/movil/PRUEBA_TELEFONO.md`. Los pasos para las tiendas, en `docs/movil/PUBLICAR.md`.

Hay tres caminos; el primero no pide nada más que el teléfono:

1. **En tu teléfono, ya:** instalar Expo Go y, en `apps/mobile`, `nvm use && npx expo start`; escanear
   el QR. Con Expo Go no van la voz, los avisos, Face ID, los widgets ni los atajos:
   para eso hace falta instalar la app (*development build*).
2. **Simulador de iPhone:** instalar Xcode desde la App Store (~15 GB), abrirlo una vez para aceptar
   la licencia y que instale los simuladores, y `sudo xcode-select -s /Applications/Xcode.app`.
   Luego `npx expo run:ios`.
3. **Emulador de Android:** instalar Android Studio, crear un dispositivo virtual (Pixel reciente) y
   poner `ANDROID_HOME` en el perfil. Luego `npx expo run:android`.

Decisión del 21 dic: los simuladores quedan para el final. Mientras tanto cada pieza pasa tipos,
`export:check`, pruebas y la web en pantalla chica; al cerrar la ola A, un vistazo con Expo Go.
El 21 dic se liberaron ~32 GB de cachés (npm y actualizadores): el disco pasó de 15 a 47 GB libres,
suficiente para el emulador de Android cuando toque.

## Fase 1 · Matriz de paridad — primera pasada hecha, falta tu revisión

`docs/movil/MATRIZ.md`: las 256 piezas con clase, ola, esfuerzo, alcance (plataforma o reserva), cómo
son en la app y **qué hace la web en pantalla chica**, más 15 piezas nuevas solo de móvil.

El 21 dic se ajustó con tres decisiones (detalle en `docs/MOVIL_PLAN.md`): la plataforma es una sola
app para todos los roles; cada pieza se resuelve a la vez para la app y para la web en tableta y
teléfono; y la prueba en simuladores queda para el final, con controles baratos en cada pieza.

**Antes de seguir, revisa sobre todo:**

1. **Las 40 «solo web».** No van a la app nativa; si alguna la quieres en el teléfono, cambia de clase.
2. **La columna «En web, pantalla chica»**, sobre todo en las nativas y en las solo web.
3. **Las 15 nuevas** (hoja inferior, deslizar fila, Face ID, widgets…): ¿falta alguna?

Para cambiar una pieza: se edita su fila (o su entrada en `WEB_COMPACTA`) en
`scripts/lib/movilClasificacion.mjs` y `npm run movil:matriz`. Si nace un componente nuevo en el
catálogo, el script falla hasta que se clasifica.

## Fase 2 · El tema en la app — hecha el 21 dic 2026

- `src/styles/tokens.json` (DTCG) sale del CSS con `npm run tokens:json`; una prueba avisa si se queda viejo.
- La app resuelve preset, modo, radio y densidad con los mismos `buildTokens` de la web
  (`apps/mobile/src/vaho/theme`), y NativeWind usa los mismos nombres de clase.
- Iconos (`ThemaIcon` nativo) y hápticos (`src/lib/haptics`) con tokens compartidos.
- Pendiente: textos (`i18n`) y permisos por rol dentro de la app; llegan con las primeras pantallas.

## Fase 3 · La doc para dos plataformas — hecha el 21 dic 2026

- **Vista «Móvil» en cada ficha** (`src/docs/mobile/PlatformView.tsx`, desde el 2026-12-21; antes era una
  pestaña aparte, solo texto): las mismas secciones con el mismo diseño; la pieza toma las medidas de la
  app y «Código › Importar» cuenta lo de la app. Antes: cómo es en la app, qué hace la web por
  debajo de 1024 px, de qué depende, su ola de investigación y, si ya está hecha, el import nativo.
  Sale de la matriz y de `nativeImplementations.ts`; nada se escribe a mano en la ficha.
- **Selector Web · Móvil debajo del encabezado de cada ficha** (desde el 2026-12-21 ya no hay uno global
  en la cabecera de la doc, ni filtro del menú): cambia todas las secciones a la vez y se recuerda en el
  navegador, así la siguiente ficha abre igual.
- **Fundamentos › Móvil** (`#/foundations/mobile`) y **Empezar › Paridad web y móvil** (`#/guides/paridad`).
- La demo nativa dentro de la ficha aparece cuando `VITE_NATIVE_DEMO_URL` apunta a la app de piezas
  en Expo web (`npx expo start --web`), y la pieza tiene `demo: true`.
- `buscar_piezas` del MCP filtra por `plataforma: "movil"` y `npm run check` avisa si la matriz se queda vieja.

## Fase 4 · Ola A (esqueleto) — hecha el 21 dic 2026

Investigación en `docs/movil/olas/ola-a.md`; lo que decidí sin ti, en `docs/movil/DECISIONES.md`.

Hecho:
- **Un solo corte de pantalla chica** en la web: `src/lib/viewport` (1024 px). Lo usan el marco y el panel lateral.
- **Pestañas por rol** (`src/features/access/mobileTabs.ts`, compartido con la app): dueño, recepción y
  barbero tienen las suyas, como máximo cinco con «Más». Se prueba en la app con «Más › Ver como».
- **Una pila por pestaña** con la cabecera del sistema (`screenHeaderOptions`).
- **Hoja de acciones** (`useActionSheet`): la del sistema en iOS, la de Material en Android.
- **Confirmar** (`confirm`): la alerta del sistema.
- **Hoja como ruta** (`sheetScreenOptions`) y la ruta de prueba «Más › Prueba de la hoja».

- **Control segmentado** del sistema y **ThemaTabs** (segmentado hasta cinco, tira deslizable con más).
- **Menú «⋯»** (`Menu`): el del sistema en iOS, la hoja de acciones en Android y web.
- **Popover** en el teléfono: una ruta con hoja «fit» (no hay globo en anchos compactos).
- En la **web chica**: la barra de pestañas del teléfono, las listas en vez de tablas, campos de
  16 px, cajones y modales como hoja inferior con asa, el foco a la hoja (sin teclado de golpe) y
  filas de menú de 44 px con dedo.

- **ModuleScreen** (module-shell y page-header): título en la cabecera y el «⋯», la acción principal en el botón redondo de abajo, pestañas
  debajo y el motivo si no hay permiso.
- **ScreenScroll**: el contenido de toda pantalla empujada. El campo sube con el teclado y lo último no queda tras la barra de Android.
- **KeyboardFooter**: el pie con «Guardar» sube con el teclado (react-native-keyboard-controller, que viene en Expo Go).
- **La cuenta** (`/cuenta`, desde «Más»): sucursal, rol y cerrar sesión, en una hoja.

Queda para el teléfono de verdad: el arrastre de las hojas, el teclado y el menú de Android anclado.
Los menús y popovers de la web siguen anclados (ver DECISIONES): se pasan a hoja pieza por pieza en
la ola G.

## Fase 4 · Ola B (lo básico) — hecha el 21 dic 2026

Hecho en la app, con demo en `/piezas/<id>` y vista Móvil en su ficha: Text, Heading, Button,
Spinner, Badge, StatusBadge, Tag, Card, Separator, Avatar, IconTile, Chip, SectionHeader, Alert,
EmptyState, Skeleton, Progress, ProgressRing, Collapsible, Accordion y los avisos (`toast` sobre
sonner-native 0.27.0, con háptico del resultado y anuncio al lector).

En la web chica: los avisos salen arriba al centro por debajo de 1024 px y, con dedo, todo lo que se
toca responde en 44 × 44 px (un `::after` invisible en `globals.css`; no cambia lo que se ve).

Queda para el teléfono de verdad: sentir los hápticos y oír los anuncios del lector.

## Fase 4 · Ola C (formularios) — hecha el 21 dic 2026, con dos pendientes

Investigación en `docs/movil/olas/ola-c.md`; decisiones en `DECISIONES.md` («Ola C · formularios»).

| Qué | Estado |
|---|---|
| Web chica: ningún campo por debajo de 16 px (Safari no hace zoom), con una regla en `globals.css` | ✅ |
| `Field`, `Label`, `Input`, `Textarea` y `FormFocusScope` («Siguiente» en el teclado, foco al primer error) | ✅ |
| `Switch` (el del sistema), `Checkbox`, `RadioGroup`, `SelectableRow`, `SelectMark` | ✅ |
| `Select` (menú hasta 7, pantalla desde 8, buscador desde 11), `MultiSelect` y la pantalla de selección | ✅ |
| `NumberField`, `PhoneInput` (países compartidos con la web) e `InputOtp` (autocompletar del SMS) | ✅ |
| `ToggleGroup`, `Toggle`, `CardSelection`, `Rating`, `ColorPicker`, `FormSection`, `Stepper`, `FormSheet` | ✅ |
| La prueba de la ola: «Crear cliente» en `/piezas/crear-cliente` | ✅ en la web; ⏳ en el teléfono |
| `picker-field` | ✅ (22 dic) |
| `slider` y `range-slider` | Sin uso en el producto: se hacen cuando una pantalla los pida |
| Menú de iOS del `Select` y selector de color del sistema | ⏳ compilan; probar en el teléfono |

## Fase 4 · Ola D (listas) — hecha el 21 dic 2026, con dos pendientes en la web chica

Investigación en `docs/movil/olas/ola-d.md`; decisiones en `DECISIONES.md` («Ola D · listas»).

| Qué | Estado |
|---|---|
| `ListItem`, `NavRow`, `ListSection` (`list-item`, `nav-row`, `table-shell`) | ✅ |
| `SwipeRow`: dos acciones por lado, deslizar del todo, acciones para el lector | ✅ |
| `DataList` sobre FlashList: búsqueda, deslizar para actualizar, carga por tramos, selección con barra | ✅ |
| `ContextMenu` (menú del sistema en iOS, hoja en Android y web) y el «⋯» de la fila | ✅ |
| `SearchField`, `useScreenSearch` y `GlobalSearch` (`/buscar`, recientes en el teléfono) | ✅ |
| `FilterSheet`, `FilterChips` y `FilterTiles` | ✅ |
| `Sortable` tras «Editar orden» | ✅ |
| Web chica: lista siempre, carga al bajar, «⋯» en hoja, «Seleccionar» / «Listo», filtros en hoja | ✅ |
| Web chica: buscador a todo lo ancho, más alto, con «Buscar» en el teclado y «Cancelar» | ✅ |
| Web chica: vistas como select si no caben | ⏳ (hoy pasan con `viewsVariant="select"` por pantalla) |
| Web chica: deslizar filas con el dedo (`pointerType === "touch"`) | ⏳ espera qué acción va a cada lado por pantalla |
| Menú contextual de iOS (que el toque normal llegue a la fila) y la búsqueda de la cabecera | ⏳ compilan; probar en el teléfono |

La prueba de la ola: la lista de clientes en `/piezas/data-list-block`, con 40 clientes, filtros,
segmentos, búsqueda, deslizar y selección.
