# Ola D · Listas — investigación

21 dic 2026. Primera investigación de la ola D de `docs/movil/MATRIZ.md`: las 19 piezas con las que el
teléfono reemplaza a las tablas. Sigue el protocolo de `docs/MOVIL_PLAN.md` (11 partes por pieza).
Es una propuesta: nada se construye hasta que la apruebes.

Cubre dos alcances con la misma decisión:

- **La app nativa** (`apps/mobile`, Expo SDK 58, React Native 0.88, NativeWind 4, Reanimated 4,
  Gesture Handler 3).
- **La web en pantalla chica** (por debajo de 1024 px, el corte de `useCompactViewport`).

La pieza central es `data-list-block`. Las otras 18 son sus partes o sus vecinas.

---

## Lo que encontré en el código (antes de decidir)

- `DataListBlock` se usa en **16 pantallas** (`src/features`). 15 dan `renderListItem`; solo
  `customers2/retention/BarberSection.tsx` no lo da.
- **Solo 3 usan `fit`** (`FollowUpQueue`, `SatisfactionClients`, `CampaignPeopleTable`). Hoy la tabla
  pasa a lista solo con `fit` y un marco angosto. **Las otras 13 se quedan en tabla en el teléfono**
  salvo que la persona elija «lista» en el menú de columnas. Es el hallazgo más importante para la web
  en pantalla chica.
- **Ninguna pantalla usa `useServerList` todavía.** Existe, está probado (`useServerList.test.tsx`) y
  ya habla el contrato de la API (`page`, `pageSize`, `search`, `sort`), pero todas las listas filtran
  y cortan en el navegador.
- 9 pantallas declaran `recordActions`; 8 tienen `views`; 1 usa `renderDetail` (Transacciones).
- Las 15 `renderListItem` ya hacen la traducción columna → fila con el mismo molde (ver
  `ServicesPage.tsx` y `BookPage.tsx`): `leading` = casilla + avatar o glifo; `title` = el nombre;
  `description` = dos datos unidos con « · »; `meta` = la cifra; `actions` = un badge de estado + el
  menú de la fila. La regla de la ola sale de ahí, no de cero.
- Las acciones de un registro ya tienen un contrato único: `RailActionSpec`
  (`src/components/action-rail/railActions.ts`), con `scope`, `tone`, `blockedReason` y confirmación.
  Las acciones al deslizar se cuelgan de ese mismo contrato.

---

## Decisiones de la ola

### 1. Motor de lista: FlashList v2

| | FlatList | FlashList v2 (Shopify) | Legend List | Expo UI `List` |
|---|---|---|---|---|
| Qué es | La de React Native | Lista con reciclado de celdas | Lista 100 % JS | `List` de SwiftUI / `LazyColumn` de Compose |
| Nueva arquitectura | Sí | **Solo nueva arquitectura** | Sin declaración oficial | Sí |
| En Expo 58 | Incluida | **Versión recomendada ~2.3.2, incluida en Expo Go** | Paquete aparte | `@expo/ui` ~58.2.0, en Expo Go |
| Medir filas | `getItemLayout` a mano | Ya no pide `estimatedItemSize` | Tamaños dinámicos | `estimatedItemSize` (64 por defecto) |
| Deslizar para actualizar | `refreshControl` | `onRefresh` + `refreshing` | Sí | `onRefresh` (no en web) |
| Filas con NativeWind | Sí | Sí | Sí | No: las filas son piezas de Expo UI |
| Acciones al deslizar | Con Gesture Handler | Con Gesture Handler | Con Gesture Handler | Solo iOS (`SwipeActions`); Compose no trae |

**Decisión: FlashList v2 para `DataListBlock` y toda lista larga.**

- Es la recomendada por Expo en el SDK 58 y entra en Expo Go: sirve para el vistazo con Expo Go.
- Expo 58 corre solo en la nueva arquitectura (RN 0.82 fue la primera que la exige), así que el límite
  de FlashList v2 no nos cuesta nada.
- `onEndReached`, `onRefresh`, `ListEmptyComponent`, `ListFooterComponent`, `keyExtractor` y
  `getItemType` están documentados en v2. `maintainVisibleContentPosition` viene encendido.
- Las filas siguen siendo `ListItem` de Vaho con NativeWind: misma pieza, mismos tokens.

**Legend List queda de reserva** para el chat de la ola H (`maintainScrollAtEnd`, `alignItemsAtEnd`
sin invertir la lista). No se mezcla en la ola D.

**Expo UI `List` no** para listas de datos: obliga a filas de Expo UI (sin NativeWind) y no tiene
deslizar en Android. Sí puede servir para pantallas tipo Ajustes (ola A / G).

**FlatList** solo dentro de piezas cortas que ya existan (menos de ~30 filas fijas). No se elige en
pantallas nuevas.

Cuidado con el reciclado: una fila reciclada conserva su `useState` al mostrar otro registro. El estado
de la fila (abierta al deslizar, detalle desplegado) va fuera de la fila o con `useRecyclingState`.

### 2. De columnas a fila

En el teléfono no hay columnas. Cada pantalla declara **una sola vez** cómo se lee un registro en una
fila. La regla es la que ya siguen las 15 `renderListItem`:

| Parte de la fila | Qué columna va ahí | Regla |
|---|---|---|
| `leading` | Avatar, glifo o `IconTile` | Siempre igual de ancho en toda la lista |
| `title` | La columna principal (la que en `fit` no tiene ancho) | Una línea, elipsis al final |
| `description` | Una o dos columnas de contexto, unidas con « · » | Una línea; nunca tres datos |
| `meta` | La cifra: importe, duración, cuántos | Dígitos tabulares, a la derecha |
| `badge` | El estado (`StatusBadge`, etapa, activo) | **Uno solo.** Si hay dos, el segundo va a la descripción |
| `accessory` | Flecha si tocar abre otra pantalla | La da el bloque, no la pantalla |
| — | El resto de columnas | Solo en la ficha del registro |

El ordenar por columna sale del menú «Ordenar» de la cabecera (lo que hoy hace `FilterSortHeader`).
Los totales al pie (`cells[id].foot`) pasan a una línea de resumen bajo el título.

### 3. Selección múltiple

- Se entra con **«Seleccionar»** en la cabecera. Se sale con **«Listo»**. Así funciona en las dos
  plataformas y la web.
- En modo selección: la casilla aparece a la izquierda de cada fila, tocar la fila la marca (no abre),
  el título dice «3 seleccionados» (`rail-selection-chip`) y deslizar se apaga.
- Las acciones de lo marcado van en una **barra inferior**, la misma lógica que la barra flotante de
  hoy: con varios solo las que comparten todos (`sharedBy`), con uno también las individuales.
- **Android:** además, mantener pulsada una fila entra en el modo selección con esa fila marcada. Es la
  costumbre de Android (Gmail lo hace; compruébalo en tu teléfono). **iOS:** mantener pulsada abre el
  menú contextual, no la selección.
- «Seleccionar todo» en la cabecera del modo. Con `server`, «todo» son los que ya llegaron; el texto
  lo dice («Seleccionar los 40 cargados»).

### 4. Acciones al deslizar

- Se declaran en `recordActions`, no aparte: cada `RailActionSpec` gana `swipe?: "leading" | "trailing"`.
  Así la acción existe también en el menú de la fila y en la barra.
- **Máximo 2 por lado.** Recomendado: 1 al inicio (la positiva: «Confirmar», «Marcar pagado») y hasta 2
  al final (la frecuente y la destructiva, esta la última y roja).
- **Deslizar completo** ejecuta solo la primera del lado, y solo si se puede deshacer (aviso con
  «Deshacer»). Lo que no tiene vuelta (borrar sin papelera) abre la confirmación aunque el deslizar sea
  completo. Apple Mail hace lo mismo: el deslizar completo a la izquierda usa la acción del extremo.
- **Alternativa visible siempre:** el «⋯» de la fila (o la pulsación larga) ofrece las mismas acciones.
  La HIG lo pide para todo gesto propio: no puede ser la única forma de hacer algo.
- **Háptico:** un toque de «selección» al cruzar el umbral del deslizar completo. Ninguno al abrir. El
  resultado (éxito o error) lo da el aviso, con su háptico.
- Se apaga en modo selección y con «Reducir movimiento» no cambia la función, solo acorta la animación.

### 5. Búsqueda

- **La barra nativa de la cabecera**: `headerSearchBarOptions` de la pila (expo-router / react-native-
  screens). En iOS es el `UISearchController`; en Android, la barra del sistema en la cabecera.
- Se conecta al bloque así: `onChangeText` → `server.onSearchChange` (que ya espera 250 ms) o al filtro
  local. `placeholder` = `searchPlaceholder` («Buscar por nombre, celular o correo»).
- `hideWhenScrolling` en `false` en listas de trabajo (clientes, servicios): la búsqueda es lo primero
  que se hace. Solo iOS; en Android no aplica.
- La lista necesita `contentInsetAdjustmentBehavior="automatic"` en iOS para que la barra se integre.
- En iOS 26 la búsqueda puede ir abajo (la HIG lo recomienda «si hay sitio»). `allowToolbarIntegration`
  y `placement` lo controlan. Queda como pregunta abierta: decidirlo con la pantalla piloto.
- Las `views` no son búsqueda: van en un control segmentado bajo la cabecera (hasta 3) o en el menú
  del título (más de 3). En iOS podrían ser la *scope bar*; se decide en la ola A con la cabecera.

### 6. Filtros en hoja

- El botón «Filtros» de la cabecera (con su contador) abre una **hoja inferior** (`bottom-sheet` de la
  ola A) con los mismos criterios de `FilterPanel`.
- Al pie de la hoja: «Limpiar» y **«Ver N resultados»**, que cierra. El número se recalcula al cambiar.
- Los filtros puestos se ven fuera, como chips con «×», en una fila con scroll horizontal bajo la
  cabecera. Los mismos chips sirven para `filter-tiles`.
- Los filtros viven en la URL igual que hoy (expo-router tiene parámetros de búsqueda).

### 7. Carga por páginas

- En el teléfono **no hay páginas**: se carga al llegar al final (`onEndReached`).
- Con `server` (de `useServerList`): `onEndReached` → `server.onLoadMore()` si `hasMore && !loadingMore`.
  Al pie, `ListFooterComponent`: skeleton de 2 filas mientras carga; «No se pudo cargar más ·
  Reintentar» si `loadError`; nada al terminar (o «Son todos: 128 clientes» si hay más de una página).
- Sin `server`, el bloque corta en tramos de `pageSize` como hace hoy `useLazyRows`.
- **Recomendación:** que la app móvil use `useServerList` desde el principio en clientes y
  transacciones. En un teléfono no conviene traer y filtrar miles de registros.

### 8. Deslizar para actualizar

- Toda lista de datos del servidor lo trae: `onRefresh` llama a `refetch()` de la consulta.
- El indicador es el del sistema (`RefreshControl` en iOS, el de Material en Android), con el color
  primario del tema.
- Sin háptico propio.
- Además, la consulta se renueva sola al volver a la app (`refetchOnWindowFocus` adaptado a
  `AppState`). Deslizar es para quien quiere estar seguro, no la única vía.

### 9. Vacío, error y carga

| Estado | Qué se ve |
|---|---|
| Carga inicial | La cabecera y 6 filas de skeleton con la forma de `ListItem` |
| Vacío de verdad | `EmptyState` con su acción («Agregar el primer servicio») |
| Nada coincide | `noMatch`: «Ningún cliente coincide» y «Quitar filtros» |
| Error al cargar | Mensaje de `toastError` en el cuerpo + «Reintentar»; la cabecera se queda |
| Error al cargar más | Lo que llegó se queda; al pie «Reintentar» |
| Sin conexión | Lo último en caché, con el aviso de `offline-banner` (ola I) |

### 10. La web en pantalla chica

`DataListBlock` cambia de forma solo, sin `if (isMobile)` en la pantalla:

1. **Por debajo de 1024 px se lee siempre como lista** si hay `renderListItem`, con `fit` o sin él. Hoy
   13 de 16 listas no lo hacen. Es un cambio de una línea en `asList` y arregla 13 pantallas a la vez.
2. Carga al bajar en vez de páginas (`config.isLazy` forzado en compacto).
3. La cabecera se apila: título arriba; buscador a todo lo ancho con «Cancelar»; vistas como select
   si no caben; «Filtros» abre una hoja (`sheet` desde abajo) en vez del popover.
4. «Seleccionar» / «Listo» en vez de casillas siempre visibles; la barra de lo marcado abajo.
5. El «⋯» de la fila abre una hoja de acciones, no un desplegable.
6. Deslizar funciona con eventos de puntero táctil (`pointerType === "touch"`). Con ratón no se ofrece.
7. Lo que el navegador no puede: háptico en iPhone, el menú contextual con vista previa, la barra de
   búsqueda del sistema. Se dice en cada ficha.

---

## Las piezas

### DataListBlock `data-list-block`

**Uso real hoy.** 16 pantallas: Servicios, Productos, Inventario, Gastos, Transacciones, Inicio
(Dashboard), Clientes (libro), Seguimiento (por hacer y resultados), Retención por barbero,
Satisfacción, Equipo, Campañas, personas de campaña, Nómina y Mi pago. Usa buscador, vistas, filtros,
selección con barra flotante, acciones por fila, total al pie y, en una, detalle desplegable.

**Tarea en el teléfono.** Recepción busca un cliente para llamarlo o abrir su ficha, de pie y con una
mano. El dueño mira gastos o transacciones del día y marca uno. El barbero ve su nómina o sus clientes.
Casi siempre es: **buscar → abrir uno**, o **mirar → actuar sobre uno**. Actuar sobre muchos es raro en
el teléfono (campañas, activar servicios en lote).

**HIG / Material 3.**
- HIG, Lists and tables: el formato de filas es el mejor para leer texto; en iOS hay que entrar en
  modo edición para seleccionar; la flecha (*disclosure indicator*) es para navegar, el botón de
  información solo para ver más. <https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- HIG, Searching: si buscar importa, darle un lugar principal; dejar claro sobre qué se busca.
  <https://developer.apple.com/design/human-interface-guidelines/searching>
- Material 3, Lists: <https://m3.material.io/components/lists/overview> (la página se carga con JS y
  no pude leer su texto; lo verificable de Android está en las piezas de abajo).

**Referentes.**
- Mail (iOS): búsqueda en la cabecera, «Editar»/selección, acciones al deslizar configurables en
  Ajustes › Mail › Opciones de deslizamiento. <https://support.apple.com/guide/iphone/organize-email-in-mailboxes-iph376ef8aa3/ios>
- Gmail (Android): deslizar a cada lado configurable (archivar, eliminar, leído, mover, posponer).
  <https://support.google.com/mail/answer/2819492>
- Del sector (Fresha, Booksy) no pude verificar su lista de clientes sin capturas: queda para la
  revisión en teléfono.

**Clase.** Se transforma · L. **Confirmada.**

**API móvil.**

```ts
// packages/native · DataListBlock
interface DataListBlockProps<T> {
  // Igual que web
  tableId: string;               // recuerda orden y vista también en el teléfono
  rows: readonly T[];
  getRowId: (row: T) => string;
  getRowLabel?: (row: T) => string;
  noun: string;
  gender?: "f" | "m";
  searchBy?: (row: T) => string;
  searchPlaceholder?: string;
  server?: DataListServer;       // de useServerList, sin cambios
  pageSize?: number;             // tamaño del tramo al bajar
  loading?: boolean;
  emptyState?: ReactNode;
  noMatch?: DataListNoMatch;
  views?: DataListView[];
  view?: string;
  onViewChange?: (id: string) => void;
  selectable?: boolean;
  selected?: ReadonlySet<string>;
  onSelectedChange?: (next: ReadonlySet<string>) => void;
  recordActions?: RailActionSpec[]; // + swipe?: "leading" | "trailing"

  // Cambian
  title?: string;                // va a la cabecera de la pantalla, no a un marco
  item: (row: T, state: DataListRowState) => ListItemSpec; // sustituye columns/cells/renderListItem
  filters?: { count: number; onClear: () => void; content: ReactNode }; // se abre en hoja
  sortOptions?: { id: string; label: string }[]; sort?: string; onSortChange?: (id: string) => void;
  summary?: string;              // lo que en web era el total al pie

  // Nuevas
  onRowPress?: (row: T) => void; // abre la ficha (pantalla de la pila)
  onRefresh?: () => Promise<unknown>;
  error?: unknown; onRetry?: () => void;
  sectionBy?: (row: T) => string; // agrupar por letra, día o estado, con cabecera pegajosa
}

interface ListItemSpec {
  leading?: ReactNode;
  title: string;
  description?: string;
  meta?: string;
  badge?: ReactNode;      // uno solo
  accessory?: "chevron" | "none";
}
// Sin sentido en móvil: columns, cells, fit, fitMinWidth, viewsVariant, actions,
// onActionsPlacementChange (siempre barra), renderDetail (→ ficha u hoja).
```

En la web se suma `item` como alternativa a `renderListItem`: la misma traducción la pintan las dos
plataformas, y la regla de «un solo badge» la impone el tipo.

**Estados.** Los de la tabla de la decisión 9. Además: teclado abierto con la búsqueda (la lista se
achica, no se tapa); letra grande (la fila crece, `meta` baja a la segunda línea si no cabe); oscuro;
iPhone SE (título sin elipsis en 320 pt con avatar de 40); tableta (la misma lista, con la ficha al
lado si la ola A trae vista dividida).

**Accesibilidad.** Lista con `role="list"`; cada fila `listitem` con una etiqueta que junta título,
descripción, cifra y estado («Carlos Pérez, hace 3 semanas, Sede Norte, En riesgo»). En selección,
`accessibilityState={{ selected }}`. Las acciones de la fila (deslizar y menú) también como
`accessibilityActions` (ver `swipe-row`). El total y «N seleccionados» se anuncian al cambiar.

**Tacto.** Tocar abre. Deslizar actúa. Mantener pulsado: menú (iOS) o selección (Android). Háptico solo
al cruzar el umbral de deslizar completo y al entrar en modo selección (selección).

**iOS vs Android.** Pulsación larga (menú vs selección). Barra de búsqueda del sistema de cada uno.
Indicador de actualizar de cada uno. El resto igual.

**Web en pantalla chica.** Ver decisión 10. El cambio de `asList` va antes que la app: se puede revisar
ya a 375 px.

**Preguntas abiertas.**
1. ¿Cambiamos ya `asList` en la web para que toda lista con `renderListItem` sea lista bajo 1024 px?
   (Recomiendo que sí.)
2. ¿Clientes y Transacciones pasan a `useServerList` antes de la app? Afecta también a la web.
3. `BarberSection` no tiene `renderListItem`: ¿se le da, o en el teléfono esa tabla se queda fuera?
4. `renderDetail` (Transacciones): ¿en el teléfono abre la cuenta en una hoja o en otra pantalla?

### ListItem `list-item`

**Uso real hoy.** La pieza más usada de la ola: 66 archivos de producto. Fila con `leading`, título,
descripción, `meta`, acciones, `selected` y dos tamaños.

**Tarea en el teléfono.** Ser la fila de toda lista: tocarla entera para abrir.

**HIG / Material 3.** HIG: texto breve por fila; si es largo, solo el título y el detalle en otra
vista. Android: blanco táctil de al menos 48 × 48 dp; `ListItem` de Material ya lo cumple.
<https://developer.android.com/guide/topics/ui/accessibility/apps>

**Referentes.** Ajustes y Mail (iOS), Gmail (Android): fila entera tocable, flecha solo si navega.

**Clase.** Igual · M. **Confirmada**, con un matiz: en móvil las `actions` de la derecha se reducen a
un badge y el `accessory`. Botones dentro de la fila compiten con el toque de la fila entera.

**API móvil.**

```ts
interface ListItemProps {
  leading?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;            // nuevo: el estado, separado de `actions`
  actions?: ReactNode;          // se mantiene, pero se desaconseja en filas tocables
  accessory?: "chevron" | "check" | "none"; // nuevo
  onPress?: () => void;         // en vez de href/onClick
  onLongPress?: () => void;     // nuevo
  selected?: boolean;
  size?: "sm" | "default";      // sm ≥ 44 pt / 48 dp; nunca menos
  accessibilityLabel?: string;  // por defecto se arma con título, descripción, meta y badge
}
```

**Estados.** Normal, pulsado (fondo `muted`), seleccionado, apagado, skeleton. Letra grande: alto libre.

**Accesibilidad.** Un solo elemento accesible por fila (`accessible`), con la etiqueta compuesta. El
avatar es decorativo. Blanco ≥ 44 pt / 48 dp.

**Tacto.** Fondo pulsado inmediato; sin animación de escala.

**iOS vs Android.** Igual en los dos. Ondulación (*ripple*) de Android con `android_ripple` del tema.

**Web en pantalla chica.** La misma pieza de hoy; `size="sm"` sube a 44 px de alto en compacto.

**Preguntas abiertas.** ¿Separadores entre filas (estilo iOS) o filas con borde y radio como
`ListItemGroup` de hoy? Recomiendo lista continua con separador en el teléfono: las tarjetas apiladas
gastan alto y es «caja dentro de caja» cuando la pantalla ya es la superficie.

### NavRow `nav-row`

**Uso real hoy.** 2 archivos (panel de la cita: `ClientPage`, `bookingStyle`). Fila con icono, título,
resumen y flecha.

**Tarea en el teléfono.** Ir a otra pantalla: «Sus citas · 2 próximas».

**HIG / Material 3.** HIG: la flecha (*disclosure indicator*) para profundizar en la jerarquía.

**Referentes.** Ajustes de iOS; Ajustes de Android.

**Clase.** Igual · S. **Corrijo:** no es pieza aparte en móvil. Es `ListItem` con `accessory="chevron"`.
Se mantiene el nombre como atajo.

**API móvil.** `NavRow = (props: { icon?, leading?, title, description?, onPress }) => <ListItem accessory="chevron" … />`.

**Estados.** Normal, pulsado, apagado.

**Accesibilidad.** Rol `button`; la pista dice a dónde lleva («Abre sus citas»).

**Tacto.** Toque; la pila empuja la pantalla nueva.

**iOS vs Android.** iOS pinta la flecha; en Android Material no la usa por norma. Propuesta: flecha en
los dos, por coherencia con la web. (Pregunta abierta.)

**Web en pantalla chica.** Igual que hoy.

**Preguntas abiertas.** ¿Flecha también en Android?

### SwipeRow `swipe-row` (nueva)

**Uso real hoy.** No existe en web. Las acciones que tendría ya existen: `recordActions` en 9 pantallas
y el menú de fila.

**Tarea en el teléfono.** Lo frecuente sobre una fila sin abrirla: confirmar una cita, marcar pagado,
llamar, archivar.

**HIG / Material 3.**
- HIG, Gestures: dar más de una forma de hacer lo mismo; un gesto propio no puede ser la única vía.
  <https://developer.apple.com/design/human-interface-guidelines/gestures>
- Android: `SwipeToDismissBox` (Material 3) actualiza o descarta al deslizar a cada lado.
  <https://developer.android.com/develop/ui/compose/touch-input/user-interactions/swipe-to-dismiss>
- Material 3, gestos: <https://m3.material.io/foundations/interaction/gestures> (no pude leer el texto).

**Referentes.** Mail (iOS), Gmail (Android): una acción por lado configurable, deslizar completo
ejecuta.

**Clase.** Solo móvil (nueva) · M. **Confirmada.**

**API móvil.**

```ts
// Sobre ReanimatedSwipeable de Gesture Handler 3:
// import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable"
interface SwipeRowProps {
  leading?: SwipeAction[];      // máx. 2
  trailing?: SwipeAction[];     // máx. 2; la destructiva, la última
  fullSwipe?: boolean;          // ejecuta la primera del lado; solo si se puede deshacer
  disabled?: boolean;           // en modo selección
  rowLabel: string;             // para accessibilityActions
  children: ReactNode;          // el ListItem
}
interface SwipeAction {
  id: string; label: string; icon: ReactNode;
  tone?: "default" | "positive" | "danger";
  onPress: () => void;
}
// DataListBlock la arma sola desde recordActions con `swipe` puesto.
```

Usa `friction`, `leftThreshold`/`rightThreshold`, `overshootLeft/Right` y los métodos `close()` /
`reset()` de `ReanimatedSwipeable`. <https://docs.swmansion.com/react-native-gesture-handler/docs/components/reanimated_swipeable>

**Estados.** Cerrada, abriendo, abierta (solo una fila abierta a la vez: abrir otra cierra la
anterior), cruzando el umbral, ejecutando, apagada. Al reciclar, se cierra.

**Accesibilidad.** Lo clave de la ola. Cada acción de deslizar va también como acción accesible de la
fila:

```tsx
<View
  accessible
  accessibilityLabel="Carlos Pérez, cita 10:30, Corte"
  accessibilityActions={[
    { name: "activate" },
    { name: "confirm", label: "Confirmar" },
    { name: "cancel", label: "Cancelar la cita" },
  ]}
  onAccessibilityAction={(e) => run(e.nativeEvent.actionName)}
/>
```

En VoiceOver salen en el rotor de acciones; en TalkBack, en el menú de acciones. Hay que comprobarlo
en el dispositivo. <https://reactnative.dev/docs/accessibility>

**Tacto.** El fondo de la acción se revela con el dedo (transform, no ancho). Háptico de selección al
cruzar el umbral del deslizar completo. Animación de cierre con el token de duración corto; con
«Reducir movimiento», sin rebote.

**iOS vs Android.** Igual en los dos. En iOS, `dragOffsetFromLeft` (10 por defecto) evita chocar con el
gesto de volver desde el borde; revisarlo con la pila de la ola A.

**Web en pantalla chica.** Eventos de puntero táctil. Con ratón no hay deslizar: el «⋯» basta.

**Preguntas abiertas.**
1. ¿Qué acción va a cada lado en cada pantalla? Propuesta inicial: Agenda: inicio «Confirmar», final
   «Cobrar» y «Cancelar». Clientes: inicio «Llamar», final «Mensaje». Gastos: final «Borrar».
2. ¿Dejamos que cada persona elija sus acciones (como Mail y Gmail)? Recomiendo que no en la primera
   versión.

### PullToRefresh `pull-to-refresh` (nueva)

**Uso real hoy.** No existe. Las consultas se renuevan con TanStack Query.

**Tarea en el teléfono.** «¿Llegó la cita nueva?»: bajar la lista para traer lo último.

**HIG / Material 3.** Android: `PullToRefreshBox` de Material 3 envuelve la lista y pide `isRefreshing`
y `onRefresh`. <https://developer.android.com/develop/ui/compose/components/pull-to-refresh>

**Referentes.** Mail, Gmail: bajar en la bandeja.

**Clase.** Solo móvil (nueva) · S. **Corrijo:** no es una pieza que se monte; es una prop
(`onRefresh`) de `DataListBlock` y de la pantalla con scroll. Detrás, el `RefreshControl` del sistema.

**API móvil.**

```ts
// En DataListBlock y en ScreenScroll (ola A)
onRefresh?: () => Promise<unknown>; // el bloque pone `refreshing` mientras la promesa no se resuelve
// usePullToRefresh(query) → { refreshing, onRefresh } para pantallas sin lista
```

**Estados.** Quieto, tirando, actualizando, terminado, falló (aviso con `toastError`; la lista se
queda).

**Accesibilidad.** Lectores de pantalla no hacen el gesto: hace falta otra vía. La consulta se renueva
al volver a la app, y la cabecera puede tener «Actualizar» en el menú «⋯» de la pantalla.

**Tacto.** El gesto del sistema. Sin háptico propio.

**iOS vs Android.** El indicador de cada sistema; color con el primario del tema (`tintColor` /
`colors`).

**Web en pantalla chica.** En el navegador, bajar recarga la página entera: no se toca. En la web
instalada, el propio queda para después (con `overscroll-behavior` para no pelear con el navegador).

**Preguntas abiertas.** ¿Vale en la web con «se renueva al volver» y sin gesto propio hasta que haya
web instalada? Recomiendo que sí.

### RowActionsMenu `row-actions-menu`

**Uso real hoy.** Dentro de `DataListBlock` (columna «Acciones» y `state.menu`) y suelto en 3 pantallas
(notas del cliente, proveedores, niveles).

**Tarea en el teléfono.** Ver todo lo que se puede hacer con un registro.

**HIG / Material 3.** HIG, Context menus y Menus: pocos ítems, lo destructivo al final. Material 3,
Menus: <https://m3.material.io/components/menus/overview>.

**Referentes.** Sin referente verificado; el patrón sale de la HIG (Context menus: todo lo del menú contextual también en la interfaz).

**Clase.** Nativa del sistema · S. **Confirmada.** iOS: `Menu` de Expo UI (SwiftUI). Android:
`DropdownMenu` de Expo UI (Compose).

**API móvil.** La misma de web: `{ actions: RowAction[]; rowLabel?: string; onOpenChange? }`. Lo
bloqueado sale apagado con su motivo (en un menú normal sí se apaga; en el contextual se oculta).

**Estados.** Cerrado, abierto, acción bloqueada, sin acciones (no se pinta).

**Accesibilidad.** «Acciones de Carlos Pérez» como etiqueta; blanco de 44 pt aunque el icono sea de 20.

**Tacto.** Toque; menú del sistema. Sin háptico propio.

**iOS vs Android.** Menú anclado al botón en los dos (UIMenu / DropdownMenu).

**Web en pantalla chica.** Hoja de acciones (`action-sheet` de la ola A).

**Preguntas abiertas.** ¿El «⋯» se ve siempre en la fila, o solo deslizar + pulsación larga? Recomiendo
que se vea cuando hay acciones y no hay deslizar.

### RowContextMenu `row-context-menu`

**Uso real hoy.** Clic derecho en las filas de `DataListBlock`, en la vista de agenda del calendario y
en `ResourceDayGrid`.

**Tarea en el teléfono.** Atajo: mantener pulsada una cita o un cliente para actuar sin abrir.

**HIG / Material 3.** HIG, Context menus: atajo a lo más probable; **siempre disponible también en la
interfaz**; ocultar lo no disponible (no apagarlo); lo destructivo al final y en rojo; una vista previa
que confirme sobre qué se actúa. <https://developer.apple.com/design/human-interface-guidelines/context-menus>

**Referentes.** Mail y Notas (iOS): vista previa del mensaje con el menú.

**Clase.** Nativa del sistema · M. **Confirmada en iOS** (`ContextMenu` de Expo UI, solo SwiftUI).
**Corrijo en Android:** no hay menú contextual del sistema con vista previa; la pulsación larga entra en
selección (decisión 3) y las acciones salen en la barra.

**API móvil.** `{ actions: RowAction[]; rowLabel?: string; preview?: ReactNode; children }`.
`preview` es nuevo (solo iOS).

**Estados.** Cerrado, abierto con vista previa, sin acciones (no envuelve).

**Accesibilidad.** En Android, `longpress` como acción accesible estándar. En iOS, las mismas acciones
van en `accessibilityActions`.

**Tacto.** La animación del sistema. Háptico: el que dé el sistema; no se suma uno propio.

**iOS vs Android.** Ver «Clase».

**Web en pantalla chica.** Pulsación larga abre la hoja de acciones. Cuidado con el menú del navegador
y la selección de texto (`-webkit-touch-callout: none` en la fila).

**Preguntas abiertas.** ¿La vista previa es una mini ficha (cliente: foto, última visita) o solo la
fila? Mini ficha cuesta más; recomiendo la fila en la primera versión.

### ContextMenu `context-menu`

**Uso real hoy.** Ninguna pantalla lo usa directo: solo `RowContextMenu` por dentro.

**Tarea en el teléfono.** La misma que `row-context-menu`.

**HIG / Material 3.** HIG, Context menus (arriba).

**Referentes.** Los de `row-context-menu`.

**Clase.** Nativa del sistema · M. **Corrijo el alcance:** en móvil se construye solo como base de
`row-context-menu`. Sin submenús de más de un nivel (la HIG lo pide) ni casillas/radios en la primera
versión.

**API móvil.** `ContextMenu` con `items: { id, label, icon?, destructive?, onSelect }[]` y `preview?`.

**Estados.** Igual que `row-context-menu`.

**Accesibilidad.** Igual que `row-context-menu`.

**Tacto.** El del sistema.

**iOS vs Android.** iOS: `ContextMenu` de SwiftUI. Android: `DropdownMenu` anclado a la pulsación.

**Web en pantalla chica.** Hoja de acciones.

**Preguntas abiertas.** Ninguna.

### SearchField `search-field`

**Uso real hoy.** 8 archivos: venta rápida, búsqueda del calendario, visitas y servicios en la ficha,
destinatarios de campaña. Y por dentro de `DataListBlock`.

**Tarea en el teléfono.** Encontrar un cliente por nombre o celular escribiendo poco.

**HIG / Material 3.**
- HIG, Search fields: buscar mientras se escribe; texto de ejemplo que diga qué se busca; en iOS la
  búsqueda va en la barra de abajo si hay sitio, arriba si no, o en línea si filtra una sola vista.
  <https://developer.apple.com/design/human-interface-guidelines/search-fields>
- Android: `SearchBar` arriba y `SearchView` a pantalla completa con historial, sugerencias y resultados.
  <https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md>
- Material 3, Search: <https://m3.material.io/components/search/overview>.

**Referentes.** Música (iOS) filtra la biblioteca con un campo en línea; Mail deja claro en qué buzón
se busca.

**Clase.** Nativa del sistema · M. **Confirmada** para la búsqueda de la pantalla (cabecera).
**Matiz:** dentro de una hoja o una ficha (venta rápida, servicios de la ficha) no hay cabecera de
pila: ahí va un campo propio de Vaho con el mismo aspecto.

**API móvil.**

```ts
// En la pantalla: hook sobre headerSearchBarOptions de la pila
useScreenSearch({
  value: string; onChange: (text: string) => void;
  placeholder: string;
  hideWhenScrolling?: boolean;  // solo iOS
  autoFocus?: boolean;          // solo Android en el sistema; en iOS por ref.focus()
});
// Dentro de una hoja: <SearchField value onChange placeholder size="md" />, igual que web
```

Props del sistema: `placeholder`, `onChangeText`, `onCancelButtonPress`, `autoCapitalize` (poner
`"none"`: en iOS el valor por defecto es «frases»), `placement` y `allowToolbarIntegration` (iOS 26).
<https://github.com/software-mansion/react-native-screens/blob/main/guides/GUIDE_FOR_LIBRARY_AUTHORS.md>

**Estados.** Vacío, escribiendo, con resultados, sin resultados (`noMatch`), buscando en el servidor
(indicador en la lista, no en el campo), teclado abierto.

**Accesibilidad.** La del sistema. Que el número de resultados se anuncie al cambiar.

**Tacto.** Teclado con «Buscar» como tecla de envío; sin háptico.

**iOS vs Android.** Cada uno su barra. En Android, «atrás» cierra la búsqueda antes que la pantalla.

**Web en pantalla chica.** El `SearchField` de hoy a todo lo ancho, `type="search"` con
`enterkeyhint="search"`, y «Cancelar» al lado mientras tiene foco.

**Preguntas abiertas.** Búsqueda abajo en iOS 26 (más cerca del pulgar) o arriba como en Android.

### GlobalSearch `global-search`

**Uso real hoy.** En la cabecera del shell (`AppHeader`), con ⌘K: registros, pantallas, acciones de la
pantalla y preguntar al agente.

**Tarea en el teléfono.** «Abrir a Carlos» o «ir a Nómina» sin navegar por las pestañas.

**HIG / Material 3.** HIG, Searching: un solo lugar para encontrar todo; en apps con pestañas, la
búsqueda puede ser una pestaña propia (Fotos, Apple TV); mostrar búsquedas recientes y dejar
borrarlas. <https://developer.apple.com/design/human-interface-guidelines/searching>. Android:
`SearchView` a pantalla completa.

**Referentes.** Fotos y Apple TV (iOS): búsqueda como pestaña.

**Clase.** Se transforma · L. **Confirmada.** Una pantalla de búsqueda con la barra nativa: antes de
escribir, recientes y acciones de la pantalla; al escribir, grupos (Clientes, Citas, Pantallas,
Preguntar a Clipper).

**API móvil.** La misma de web (`objects`, `navigate`, `onAsk`, `actions`, `recentsKey`). Cambia:
`recentsKey` guarda en el almacenamiento del teléfono vía el adaptador del núcleo; no hay atajo ⌘K.

**Estados.** Recientes, escribiendo, sin resultados, sin conexión (solo pantallas y recientes).

**Accesibilidad.** Grupos con cabecera; cada resultado dice su tipo («Cliente, Carlos Pérez»).

**Tacto.** Tocar abre; deslizar un reciente lo borra (con «Borrar recientes» visible).

**iOS vs Android.** iOS: puede ser la pestaña `role="search"` de las pestañas nativas (expo-router
`NativeTabs`). Android: icono de lupa en la cabecera que abre la pantalla.
<https://docs.expo.dev/versions/v58.0.0/sdk/router/native-tabs/>

**Web en pantalla chica.** La lupa de la cabecera abre la búsqueda a pantalla completa en vez del
diálogo centrado.

**Preguntas abiertas.** ¿Pestaña de búsqueda en iOS (gasta una de las 5) o lupa en la cabecera en las
dos? Depende de cuántas pestañas tenga cada rol (ola A).

### FilterPanel `filter-panel`

**Uso real hoy.** 9 archivos: filtros del calendario, seguimiento, libro de clientes, retención,
satisfacción, visitas, destinatarios de campaña.

**Tarea en el teléfono.** «Solo los de Sede Norte que no vuelven hace 6 semanas».

**HIG / Material 3.** HIG, Search fields: *scope bar* y *tokens* para acotar la búsqueda; empezar
amplio y dejar acotar.

**Referentes.** No verificado en apps del sector; queda para la revisión en teléfono.

**Clase.** Se transforma · L. **Confirmada.**

**API móvil.**

```ts
interface FilterSheetProps {
  count: number;              // criterios puestos
  resultCount?: number;       // para «Ver N resultados»
  onClear: () => void;
  label?: string;             // «Filtros»
  children: ReactNode;        // FilterSheetSelect, FilterSheetSwitch… (los de web, como filas)
}
// FilterPanelSelect → fila que abre la pantalla de selección (ola C)
// FilterPanelSwitch → fila con interruptor y su cuenta
// AppliedFilter → chip con «×» fuera de la hoja
```

**Estados.** Sin filtros, con filtros (contador), contando, cero resultados (el botón dice «Sin
resultados» y no se apaga: deja ver por qué).

**Accesibilidad.** El botón dice «Filtros, 2 puestos». Cada chip: «Quitar Sede Norte».

**Tacto.** Hoja con alturas (media y completa); arrastrar abajo cierra y aplica lo puesto.

**iOS vs Android.** Igual en los dos (la hoja es de la ola A).

**Web en pantalla chica.** La misma hoja hecha sobre `sheet`.

**Preguntas abiertas.** ¿Se aplica al cambiar cada criterio (como hoy) o solo con «Ver N resultados»?
Recomiendo al cambiar, con el número vivo: igual que la web.

### FilterBar `filter-bar`

**Uso real hoy.** 6 archivos, sobre todo en la ficha del cliente v2 y en Retención: búsqueda, selects,
chips y «Limpiar».

**Tarea en el teléfono.** Ver qué filtros hay puestos y quitarlos.

**HIG / Material 3.** HIG, Search fields (tokens).

**Referentes.** Mail (iOS) usa tokens para filtrar por contacto; Mensajes, para filtrar por fotos (ejemplos de la HIG, Search fields).

**Clase.** Se transforma · M. **Confirmada.** Búsqueda → cabecera; selects → hoja de filtros; chips →
fila con scroll horizontal bajo la cabecera.

**API móvil.** `FilterChips({ filters: ActiveFilter[]; onClear?; clearLabel? })`. Lo demás lo reparten
`useScreenSearch` y `FilterSheet`.

**Estados.** Sin chips (no ocupa alto), con chips, muchos chips (scroll).

**Accesibilidad.** Grupo «Filtros puestos»; cada chip con su «Quitar».

**Tacto.** Toque en «×»; blanco de 44 pt aunque el chip sea más bajo.

**iOS vs Android.** Igual en los dos.

**Web en pantalla chica.** Igual que en la app.

**Preguntas abiertas.** Ninguna.

### FilterTiles `filter-tiles`

**Uso real hoy.** 6 archivos: Productos, Servicios, Transacciones, Equipo y sus skeletons. Fichas con
cuenta que filtran de un toque.

**Tarea en el teléfono.** Ver cuántos hay por categoría y saltar a una.

**HIG / Material 3.** HIG, Search fields: *scope bar* para categorías claras. Material 3, Chips:
<https://m3.material.io/components/chips/overview>.

**Referentes.** Mail en iPhone: la *scope bar* pasa de todo el buzón al buzón abierto (ejemplo de la HIG). Del sector, sin verificar.

**Clase.** Se transforma · M. **Confirmada.** Chips de una sola elección con su cifra, en fila con
scroll horizontal. La primera («Todas») quita el filtro.

**API móvil.** Igual que web (`title`, `label`, `items`, `value`, `onChange`, `loading`). Sin
`actions` (van al «⋯» de la pantalla) ni `hint` (se dice en el resumen de la lista).

**Estados.** Cargando (siluetas), elegida, cuenta en cero.

**Accesibilidad.** Grupo de radio: «Cortes, 12, seleccionado».

**Tacto.** Toque; háptico de selección al cambiar.

**iOS vs Android.** Igual en los dos.

**Web en pantalla chica.** Igual que en la app (`overflow-x-auto` con *snap*).

**Preguntas abiertas.** Con `views` y `filter-tiles` a la vez (Servicios) son dos filas de chips. ¿Se
funden en el teléfono? Recomiendo: `views` como control segmentado y las fichas como chips debajo.

### TableHeaderControls `table-header-controls`

**Uso real hoy.** `FilterSortHeader` en 4 pantallas de clientes; `SelectionHeaderMenu` dentro del
bloque.

**Tarea en el teléfono.** Ordenar y seleccionar, sin columnas.

**HIG / Material 3.** HIG, Lists and tables: en iOS se entra en modo edición para seleccionar.

**Referentes.** Mail y Fotos (iOS): «Seleccionar» en la cabecera.

**Clase.** Se transforma · S. **Confirmada**, repartida:
- `SelectionHeaderMenu` → «Seleccionar» / «Seleccionar todo» / «Listo» de la cabecera.
- `FilterSortHeader` → «Ordenar» en el menú de la cabecera + criterio en la hoja de filtros.
- `SortOnlyHeader` → «Ordenar».

**API móvil.** `useSelectionMode({ selectable, count, onSelectAll, onDone })` y
`SortMenu({ options, value, onChange })`.

**Estados.** Normal, en selección, todo seleccionado.

**Accesibilidad.** «Seleccionar» anuncia que entra en modo selección; «Listo» que sale.

**Tacto.** Háptico de selección al entrar en el modo.

**iOS vs Android.** iOS: «Seleccionar» como texto en la cabecera. Android: además, pulsación larga.

**Web en pantalla chica.** Igual que en la app.

**Preguntas abiertas.** Ninguna.

### RailSelectionChip `rail-selection-chip`

**Uso real hoy.** Dentro de `DataListActionRail` (la barra flotante) mientras hay filas marcadas.

**Tarea en el teléfono.** Saber a cuántos afecta la acción y salir de la selección.

**HIG / Material 3.** HIG, Context menus: con varios mensajes marcados, el título dice cuántos.

**Referentes.** Mail (iOS) y Gmail (Android): el número marcado en la cabecera.

**Clase.** Se transforma · S. **Confirmada.** El número va al título de la pantalla; la «×» es «Listo».

**API móvil.** No es componente: `useSelectionMode` pone `title = "3 seleccionados"` (con `gender`).

**Estados.** 1 (singular), varios, todo.

**Accesibilidad.** Se anuncia al cambiar («4 seleccionados»).

**Tacto.** Ninguno propio.

**iOS vs Android.** Igual en los dos.

**Web en pantalla chica.** El mismo título en la cabecera compacta.

**Preguntas abiertas.** Ninguna.

### TableShell `table-shell`

**Uso real hoy.** 5 archivos: historial del cliente, tablero de barberos, Inicio, Equipo, ingeniería
de menú. Tablas cortas dentro de una tarjeta.

**Tarea en el teléfono.** Leer un bloque corto de datos dentro de una ficha.

**HIG / Material 3.** HIG, Lists and tables: el estilo agrupado separa con cabeceras y pies.

**Referentes.** Ajustes de iOS: secciones con título y pie.

**Clase.** Se transforma · M. **Confirmada.** Sección de lista: título, descripción, filas, pie, y su
vacío. Sin scroll horizontal.

**API móvil.** `ListSection({ title, description?, action?, footer?, empty?, emptyState?, loading?,
children })`. Lo de dentro son `ListItem`, no filas de tabla. `stickyHeader` y `surface` no aplican.

**Estados.** Cargando, vacío, con filas.

**Accesibilidad.** El título es una cabecera (`role="header"`).

**Tacto.** Ninguno propio.

**iOS vs Android.** Igual en los dos.

**Web en pantalla chica.** Las tablas de `TableShell` sin `renderListItem` se desplazan de lado (hoy).
Cada una necesita su forma de fila: es trabajo por pantalla, no por pieza.

**Preguntas abiertas.** ¿Cuáles de las 5 llegan al teléfono? El tablero de barberos y la ingeniería de
menú quizá se queden en web.

### PaginationShell `pagination-shell`

**Uso real hoy.** Ninguna pantalla lo usa directo; `DataListBlock` pagina por su cuenta.

**Tarea en el teléfono.** Ninguna visible: se carga al bajar.

**HIG / Material 3.** HIG (watchOS, aplicable): mostrar lo más relevante y una forma de ver más.

**Referentes.** Mail y Gmail: cargan al bajar, sin páginas.

**Clase.** Se transforma · S. **Corrijo:** no hay pieza móvil. Se vuelve el pie de la lista
(`ListFooter`: cargando, reintentar, «son todos») dentro de `DataListBlock`.

**API móvil.** Interna: `ListFooter({ state: "loading" | "error" | "end"; onRetry; total; noun })`.

**Estados.** Cargando más, falló, fin.

**Accesibilidad.** «Cargando más clientes» se anuncia; «Reintentar» es botón.

**Tacto.** Ninguno.

**iOS vs Android.** Igual en los dos.

**Web en pantalla chica.** Carga al bajar (decisión 10).

**Preguntas abiertas.** Ninguna.

### Pagination `pagination`

**Uso real hoy.** Ninguna pantalla de producto (0 archivos).

**Tarea en el teléfono.** Ninguna.

**HIG / Material 3.** —

**Referentes.** —

**Clase.** Se transforma · S. **Corrijo a «Solo web»:** sin uso en producto y sin forma en el
teléfono. En la web en pantalla chica tampoco se ofrece.

**API móvil.** Ninguna.

**Estados / Accesibilidad / Tacto / iOS vs Android.** No aplica.

**Web en pantalla chica.** Si alguna pantalla la usara, se cambia por carga al bajar.

**Preguntas abiertas.** ¿La pasamos a «Solo web» en `scripts/lib/movilClasificacion.mjs`?

### Sortable `sortable`

**Uso real hoy.** Orden del equipo (`LineupPage`, `BarberOrderPage`), orden de servicios
(`ServiceOrderPage`) y el kanban. Arrastre con ratón y teclado, con anuncios `aria-live`.

**Tarea en el teléfono.** Rara: el dueño cambia el orden de barberos o servicios una vez cada tanto.

**HIG / Material 3.** HIG, Lists and tables: «a la gente le gusta poder reordenar una lista»; en iOS
se hace en modo edición.

**Referentes.** Sin captura verificada; la HIG pide el modo edición para reordenar en iOS.

**Clase.** Se transforma · M. **Confirmada**, con un cambio: no se reordena con pulsación larga en la
lista normal (choca con el menú contextual y la selección). Se entra con **«Editar orden»** y aparecen
asas; arrastrar desde el asa, háptico al levantar y al soltar.

**API móvil.** La misma de web (`items`, `getId`, `onReorder`, `getLabel`, `renderItem`, `disabled`).
`handle` siempre cierto. `orientation` solo vertical.

**Estados.** Quieta, editando, arrastrando, guardando, falló (vuelve al orden anterior con aviso).

**Accesibilidad.** Cada fila con `accessibilityActions` «Subir» y «Bajar» (custom); se anuncia «Corte
clásico, posición 2 de 8».

**Tacto.** Háptico de impacto al levantar y de selección al cruzar cada fila. La fila levantada sube con
sombra (transform y opacidad).

**iOS vs Android.** Igual en los dos.

**Web en pantalla chica.** El `Sortable` de hoy con sensor táctil y las mismas asas.

**Preguntas abiertas.** Qué librería de arrastre sobre Reanimated 4 + Gesture Handler 3 (no elegí
ninguna: hay que verificar su compatibilidad con FlashList v2). Alternativa simple: `Animated` de
Reanimated sobre una `ScrollView`, que basta para listas de menos de 30.

---

## Orden de construcción

1. **Web en pantalla chica, ya:** `asList` bajo 1024 px sin depender de `fit`, carga al bajar en
   compacto, «⋯» → hoja de acciones. Se revisa a 375 px sin teléfono.
2. `list-item` nativo (+ `nav-row` como variante). Todo lo demás lo usa.
3. `swipe-row` sobre `ReanimatedSwipeable`, con `accessibilityActions` desde el día uno.
4. `context-menu` → `row-context-menu` y `row-actions-menu` (Expo UI `ContextMenu` / `Menu` /
   `DropdownMenu`).
5. `search-field` (`useScreenSearch` sobre `headerSearchBarOptions`). Depende de la pila de la ola A.
6. `pull-to-refresh` (prop) y el pie de carga (`pagination-shell`).
7. `filter-panel` en hoja + `filter-bar` (chips) + `filter-tiles`. Depende de la hoja de la ola A.
8. Modo selección: `table-header-controls` + `rail-selection-chip` + barra inferior.
9. `table-shell` como `ListSection`.
10. **`data-list-block`**: junta 2–9 sobre FlashList v2. Primera pantalla: Clientes (libro).
11. `sortable` y `global-search` al final: menos uso diario y dependen de más cosas.

Antes del paso 10, decidir si Clientes pasa a `useServerList` (pregunta abierta 2 de `data-list-block`).

## Riesgos

- **Gestos que chocan.** Deslizar una fila, volver desde el borde (iOS), el scroll vertical y la hoja
  inferior. Probarlo pronto en Expo Go, no al final.
- **Reciclado.** FlashList recicla filas: una fila abierta al deslizar o con estado local puede
  aparecer en otro registro. Estado fuera de la fila o `useRecyclingState`.
- **Android sin menú contextual con vista previa.** La pulsación larga hace cosas distintas en cada
  plataforma; hay que contarlo en la doc para que nadie lo «arregle».
- **La web en pantalla chica hoy.** 13 de 16 listas se ven como tabla en el teléfono. Hasta que el paso
  1 entre, la revisión a 375 px va a fallar en esas pantallas.
- **Listas grandes en el teléfono.** Ninguna pantalla usa `useServerList`. Traer miles de clientes al
  teléfono y filtrarlos ahí gasta memoria y datos.
- **Accesibilidad de las acciones.** `accessibilityActions` está documentado en React Native, pero cómo
  lo presenta cada lector cambia con la versión: probar con VoiceOver y TalkBack reales.
- **La búsqueda del sistema cambia.** iOS 26 movió la búsqueda abajo y `cancelButtonText` ya no hace
  nada. Las props de `headerSearchBarOptions` son distintas en iOS y Android.
- **Expo UI joven.** `ContextMenu` solo en SwiftUI y sin deslizar en Compose. Si una pieza falla, el
  plan B es una hoja de acciones propia.
- **Páginas de Material 3 sin texto legible.** m3.material.io se carga con JS y no pude citar su texto;
  lo de Android sale de developer.android.com y de Material Components. Revisarlo a mano antes de
  aprobar.

## Fuentes

- Apple HIG: [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) ·
  [Searching](https://developer.apple.com/design/human-interface-guidelines/searching) ·
  [Search fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) ·
  [Context menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) ·
  [Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)
- Material 3: [Lists](https://m3.material.io/components/lists/overview) ·
  [Search](https://m3.material.io/components/search/overview) ·
  [Menus](https://m3.material.io/components/menus/overview) ·
  [Chips](https://m3.material.io/components/chips/overview) ·
  [Gestures](https://m3.material.io/foundations/interaction/gestures)
- Android: [Swipe to dismiss](https://developer.android.com/develop/ui/compose/touch-input/user-interactions/swipe-to-dismiss) ·
  [Pull to refresh](https://developer.android.com/develop/ui/compose/components/pull-to-refresh) ·
  [Accesibilidad (48 dp)](https://developer.android.com/guide/topics/ui/accessibility/apps) ·
  [Material Components: Search](https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md)
- React Native: [Accessibility (accessibilityActions)](https://reactnative.dev/docs/accessibility)
- FlashList: [Docs](https://shopify.github.io/flash-list/docs/) ·
  [Migración a v2](https://shopify.github.io/flash-list/docs/v2-migration) ·
  [Uso](https://shopify.github.io/flash-list/docs/usage) ·
  [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/flash-list/)
- [Legend List (README)](https://github.com/LegendApp/legend-list)
- Expo: [Expo UI SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/ui/) ·
  [Expo UI List](https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/list/) ·
  [Stack y barra de búsqueda](https://docs.expo.dev/router/advanced/stack/) ·
  [Native tabs](https://docs.expo.dev/versions/v58.0.0/sdk/router/native-tabs/)
- [react-native-screens: opciones de la barra de búsqueda](https://github.com/software-mansion/react-native-screens/blob/main/guides/GUIDE_FOR_LIBRARY_AUTHORS.md)
- [Gesture Handler: ReanimatedSwipeable](https://docs.swmansion.com/react-native-gesture-handler/docs/components/reanimated_swipeable)
- Referentes: [Mail en iPhone](https://support.apple.com/guide/iphone/organize-email-in-mailboxes-iph376ef8aa3/ios) ·
  [Gmail: acciones al deslizar](https://support.google.com/mail/answer/2819492)
