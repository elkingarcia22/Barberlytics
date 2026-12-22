# Ola F · Métricas y gráficas — investigación

21 dic 2026. Cubre las 20 piezas de la ola F de `docs/movil/MATRIZ.md`: las cifras (`metric-card`,
`metric-row`, `kpi-card`), las gráficas, sus contenedores (`chart-card`, `chart-shell`,
`dashboard-section`) y el cajón de detalle (`detail-drawer`). En el teléfono las mira sobre todo el
dueño (Inicio = Métricas) y el barbero («Mi pago», «Mi cartera»). Cada decisión vale para los dos
alcances: la app nativa (Expo SDK 58) y la web por debajo de 1024 px.

**Fuentes.** Apple HIG (Charts y Charting data), leída desde su JSON público. Material 3 no tiene
pieza de gráficas; su guía de visualización sigue en Material 2. Los tipos de `@expo/ui` 58.2.0 se
miraron en `apps/mobile/node_modules` (`swift-ui/Chart`, `swift-ui/Gauge`). Las versiones de las
librerías salen del registro de npm (21 dic 2026). El «uso real» sale de buscar `<Pieza` en
`src/features` y `src/app` (sin pruebas ni doc).

**Referentes de terceros.** No pude abrir apps del sector en un teléfono. Cito apps de Apple que la HIG
describe: Bolsa (arrastrar un indicador por la línea), Salud (la gráfica pequeña y su versión grande
con el mismo estilo), Tiempo (un titular que resume la gráfica), Actividad (anillos que se animan para
enseñar a leerlos).

**Cómo está hecha la web.** Casi todo pasa por ECharts (`EChart`, canvas). Las excepciones ya son DOM o
SVG: `BarList`, `DistributionBar`, `SegmentDonut`, `WaffleChart`, `JourneyLoop` y `MetricCard`. Además,
**10 pantallas arman su gráfica a mano** con `ChartCard option={…}` (una `EChartsOption`): barras (8
series), líneas (5), un embudo, un radar y una dispersión. Esas opciones no se pueden llevar al
teléfono. Es el problema central de la ola.

---

## Decisiones de la ola

1. **Las gráficas se dibujan con `react-native-svg` (ya instalado) y `d3-shape`/`d3-scale`.** Tres
   opciones comparadas:

   | | `react-native-svg` + d3 (propio) | `victory-native` 45 | `react-native-gifted-charts` 1.4.83 |
   |---|---|---|---|
   | Qué es | Dibujo SVG; d3 solo calcula escalas y trazos (JS puro) | Gráficas sobre Skia, gestos con Reanimated | Gráficas listas sobre SVG |
   | Instalado | SVG sí (15.16.0); d3 son ~30 kB sin nativo | No: pide `react-native-skia` ≥ 2.15.5 | No; pide SVG y `expo-linear-gradient` |
   | Expo Go | Sí | Dudoso: Expo 58 recomienda Skia 2.14.0, Victory pide 2.15.5+ → *development build* | Sí |
   | Se ve como Vaho | Sí: el dibujo es nuestro, con los tokens | Sí, con trabajo | Su propio estilo; mucho por apagar |
   | Tocar y arrastrar | Lo hacemos con Gesture Handler + Reanimated (ya instalados) | Trae `useChartPressState` | Trae `pointerConfig` |
   | Accesibilidad | La hacemos nosotros (ver punto 5) | A mano | Pobre, sin documentar |
   | Web (Expo web y demos) | Funciona | Skia en web pide CanvasKit | Funciona |

   Recomiendo la primera. Las gráficas del producto son pocas y simples (barras, línea, área, anillo,
   cuadrícula, calor); cinco piezas de la web ya son SVG o DOM y se portan casi línea a línea; y no
   suma Skia ni rompe Expo Go. `victory-native` queda como plan B si el arrastre por la línea se siente
   lento en un Android de gama media. **Corrige la nota «Victory Native» de la matriz.**
   [react-native-svg en Expo](https://docs.expo.dev/versions/latest/sdk/svg/) ·
   [d3-shape](https://d3js.org/d3-shape) ·
   [victory-native](https://github.com/FormidableLabs/victory-native-xl) ·
   [Skia en Expo](https://docs.expo.dev/versions/latest/sdk/skia/) ·
   [gifted-charts](https://github.com/Abhinandan-Kushwaha/react-native-gifted-charts)
2. **No se usa `Chart` de Expo UI (Swift Charts).** Es solo iOS 16+ y Android no tiene nada
   equivalente en Expo UI. Daría VoiceOver y Audio Graphs gratis en iOS, pero dos dibujos distintos para
   la misma cifra. `Gauge` de SwiftUI tampoco: el medidor (`MetricDial`) se hace en SVG como
   `ProgressRing`.
3. **Una descripción de datos compartida: `ChartSpec`.** En vez de `EChartsOption`, las pantallas
   describen la gráfica con datos: tipo, categorías, series, formato y tono. La web la convierte en
   `EChartsOption` (`toEChartsOption`, en `src/components/charts`); la app la dibuja en SVG. Vive en
   `src/lib/charts` sin DOM, como pide el núcleo compartido. Las 10 pantallas con `option` se pasan a
   `ChartSpec` cuando su módulo llegue al teléfono; el embudo, el radar y la dispersión no (punto 7).

```ts
/** src/lib/charts/spec.ts — lo que dice una gráfica, sin cómo se dibuja. */
type ChartTone = "brand" | "positive" | "warning" | "negative" | "neutral" | `gold-${1 | 2 | 3}`;
interface ChartSeries {
  id: string;
  label: string;                 // «Ventas»
  kind: "bar" | "line" | "area";
  values: (number | null)[];     // null = sin dato (cerrado), no cero
  tone?: ChartTone;
  axis?: "primary" | "secondary"; // segunda escala, oculta (citas sobre ventas)
  format?: "money" | "count" | "percent" | "minutes";
}
interface ChartSpec {
  categories: string[];          // «Lun», «Sem 1», «Ene»: cortas
  series: ChartSeries[];         // máx. 2 en el teléfono
  orientation?: "vertical" | "horizontal";
  stacked?: boolean;
  zeroBaseline?: boolean;        // por defecto true en barras y área
  summary: string;               // la frase que lee el lector y el titular: «Las ventas subieron 12 %»
}
```

4. **Sin hover: el valor se lee arriba, al tocar o arrastrar.** La HIG pone a Bolsa de ejemplo:
   arrastrar un indicador vertical por la línea. Como las barras son finas para el dedo, **todo el
   lienzo** es la zona de toque. El valor no flota en un globo: va en una línea fija sobre la gráfica
   («Mar 12 · $ 840.000 · 23 citas»), que sin tocar dice el total o el último dato. `selection` cada
   vez que cambia el punto. Soltar deja el punto marcado; tocar fuera lo quita. Nada importante depende
   de tocar: el dato clave está escrito.
   [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
5. **Accesibilidad: un elemento ajustable por gráfica.** La gráfica es un solo elemento con
   `accessibilityRole="adjustable"`: se anuncia el titular (`summary`) y, al deslizar arriba o abajo con
   VoiceOver o TalkBack, pasa de punto en punto («Martes 12, 840.000 pesos, 23 citas»). Es lo más
   cercano a Audio Graphs sin Swift Charts. Ejes y rótulos van ocultos al lector, como pide Apple.
   [RN · Accessibility actions](https://reactnative.dev/docs/accessibility#accessibility-actions) ·
   [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data)
6. **Toda gráfica y toda cifra abren su detalle en una hoja.** Es la regla de la web («las gráficas
   abren cajón»). En la app, `detail-drawer` es una ruta con `sheetScreenOptions({ detents: ["half",
   "full"] })`: a media altura la cifra y lo que la explica; al subir, las pestañas con la lista. A otra
   pantalla solo se va desde el botón del pie.
7. **Lo que no cabe en el teléfono no se encoge: se cuenta de otra forma.** Embudo → `distribution-bar`
   o `bar-list` con los pasos en orden. Radar (temas de satisfacción) → `bar-list`. Dispersión
   (`ClientMap`) → no va a la app; su pantalla enseña la lista. `heatmap-explorer` y `heatmap-matrix`
   ya son solo web.
8. **Una columna y dos cifras por fila.** El tablero va en una columna (`DashboardGrid` ya lo hace
   debajo de 1024 px). Las cifras, en rejilla de dos cuando son cortas; nada de carrusel horizontal:
   esconde cifras sin avisar y el dueño las quiere ver todas de un vistazo. Corrige la nota de
   `metric-row`.
9. **Las animaciones enseñan a leer, no adornan.** Las barras crecen y el anillo se dibuja una vez al
   aparecer (`--duration-slow`, `--ease-out-expo`), como Actividad con sus anillos. Al cambiar de
   periodo, los valores se mueven a los nuevos. Con «Reducir movimiento», nada se anima. Lo que cambia
   se anuncia con palabras, no solo con la animación.
10. **La web en pantalla chica cambia poco.** ECharts sigue; con dedo (`pointer: coarse`) el globo se
    dispara al tocar (`triggerOn: "click"`, `confine: true`) y las leyendas destacan al tocar, no al
    pasar. `DetailDrawer` ya sale como hoja inferior (ola A). Las cifras pasan a dos por fila.

### Propuesta de cambios en la matriz

| Pieza | Hoy | Propongo | Por qué |
|---|---|---|---|
| `area-chart`, `bar-chart`, `line-chart` | Transforma, M, «Victory Native» | Transforma, **una sola pieza nativa** (`CartesianChart`) con tres atajos; nota «SVG con tocar y arrastrar» | Comparten ejes, toque y accesibilidad; los usos reales mezclan barra y línea |
| `line-chart` | Transforma, M | Transforma, **S, sin construir aparte** | Cero usos; es `CartesianChart` con `kind: "line"` |
| `donut-chart` | Transforma, M, «Victory Native» | **Se absorbe** en `composition-donut` | Cero usos; `CompositionDonut` cubre el reparto con leyenda |
| `kpi-card` | Igual, S | **Se absorbe** en `metric-card` | Cero usos; `MetricCard` hace lo mismo y tiene 59 |
| `chart-card` | Transforma, M | Transforma, **L** | Tiene que pasar de `EChartsOption` a `ChartSpec` (decisión 3) |
| `metric-row` | Transforma, S, «Rejilla de dos o carrusel horizontal» | Transforma, S, «Rejilla de dos; una por fila si la tarjeta lleva gráfica al lado» | El carrusel esconde cifras |
| `heatmap-chart` | Transforma, L | Transforma, **M** | Un solo uso, 7 días × pocas franjas: cabe girado sin scroll |
| `journey-loop` | Transforma, L | Transforma, **M** | La web ya tiene la forma angosta (dos listas, `md:hidden`) |
| `composition-donut` | Igual, M | Igual, M; nota «SVG, la leyenda debajo» | En la web es canvas; en la app, SVG como `SegmentDonut` |

---

## Contenedores y detalle

### dashboard-section · DashboardSection

- **Uso real hoy:** 5 archivos, 22 usos: resumen de Fidelización, Retención (y su sección Clientela),
  la ficha del cliente (resumen y métricas).
- **Tarea en el teléfono:** el dueño baja por el tablero y lee, grupo por grupo, una pregunta y su
  respuesta.
- **Qué dicen:** Apple: un título que resume lo que importa antes de mirar el detalle; coherencia entre
  gráficas del mismo dato. [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data).
  Material: [Data visualization (M2)](https://m2.material.io/design/communication/data-visualization.html)
- **Referentes:** Salud de Apple: la pestaña Resumen, una tarjeta por dato, en una columna.
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `title`, `description`, `actions`, `loading`, `children`. Se van
  `className` y `id` (en la app no hay ancla; el enlace a una sección es un scroll programado con
  `sectionId`). `actions` admite como mucho un control: si es un filtro, va como chip bajo el título.
- **Estados:** carga (siluetas, un solo anuncio), vacío (la sección dice por qué no hay datos), error
  de una gráfica (solo esa tarjeta), sin conexión (la última cifra con «Actualizado hace 2 h»), letra
  grande, oscuro, iPad (dos columnas, como la web en `lg`).
- **Accesibilidad:** el título es encabezado; VoiceOver salta de sección en sección con el rotor de
  encabezados.
- **Tacto:** sin gestos propios; el scroll y «deslizar para actualizar» (`onRefresh`) de la pantalla.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio: ya es una columna debajo de 1024 px.
- **Preguntas abiertas:** ninguna.

### detail-drawer · DetailDrawer

- **Uso real hoy:** 9 archivos: paneles de Retención, visitas, productos y servicios del cliente,
  barberos del recorrido, detalle de métricas, contactos, satisfacción y gráficas de campañas.
- **Tarea en el teléfono:** el dueño toca «Clientes perdidos: 14» y ve quiénes son, sin perder el
  tablero.
- **Qué dicen:** Apple: hoja con alturas «medium» y «large» y asa; las gráficas pequeñas son una
  vista previa que lleva a la grande con el mismo estilo (Salud).
  [HIG · Sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) ·
  [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data).
  Material: hoja inferior modal.
  [M3 · Bottom sheets](https://m3.material.io/components/bottom-sheets/overview)
- **Referentes:** Salud (de la tarjeta al detalle con la misma gráfica más grande). Sector: sin
  verificar.
- **Clase:** se transforma. Confirmada.
- **API móvil:** se mantienen `title`, `description`, `leading`, `hero`, `tabs`, `tab`, `onTabChange`,
  `subpage`, `destination`, `moreDestinations`, `actions`, `loading`, `empty`. Cambian: `open` y
  `onClose` desaparecen en la forma de ruta (la abre `router.push`); `moreDestinations` va al «⋯» de
  la cabecera de la hoja; las pestañas son `ThemaTabs` (segmentado hasta cinco).

```ts
/** Ruta: app/(…)/detalle/[metric].tsx con sheetScreenOptions({ detents: ["half", "full"] }). */
interface DetailSheetProps {
  title: string; description?: string; leading?: React.ReactNode;
  hero?: DetailHeroProps;            // la cifra y hasta 4 números: lo que se ve a media altura
  chart?: ChartSpec;                 // nuevo: la misma gráfica de la tarjeta, más grande
  tabs?: DetailTab[];                // las de cero no salen
  tab?: string | null; onTabChange?: (tab: string) => void;
  subpage?: { title: string; onBack: () => void; content: React.ReactNode } | null;
  destination?: { label: string; onSelect: () => void }; // cierra la hoja y navega
  moreDestinations?: { label: string; onSelect: () => void }[];
  actions?: React.ReactNode;         // va en keyboard-footer
  loading?: boolean; empty?: string;
}
```

- **Estados:** media altura (cifra, tendencia, los cuatro números), altura completa (pestañas y
  lista), subpágina (cambia el contenido de la hoja, con «Atrás» en su cabecera; no se abre otra
  hoja), carga (cabecera fija, cuerpo en silueta), vacío, error, letra grande (abre en «full»), oscuro.
- **Accesibilidad:** el título se anuncia al abrir y el foco va a él. La cifra del `hero` se lee
  completa («Clientes perdidos, 14, 3 más que el mes pasado, malo»). El botón del pie dice adónde va
  («Abrir Retención»).
- **Tacto:** arrastrar entre alturas; `selection` al cambiar de pestaña. El botón del pie cierra la
  hoja y empuja la pantalla destino con los filtros puestos.
- **iOS vs Android:** Android no pinta cabecera ni pila dentro de una `formSheet` (ola A): título,
  «Atrás» de la subpágina y «⋯» van en el contenido. Por eso la subpágina es un cambio de contenido y
  no un `push`, en los dos.
- **Web en pantalla chica:** ya es `DrawerShell`, que sube como hoja inferior con asa (ola A). Sin
  cambio propio.
- **Preguntas abiertas:** ¿a media altura se ve la gráfica grande o solo la cifra? Propongo solo la
  cifra; la gráfica aparece al subir.

### metric-row · MetricRow

- **Uso real hoy:** 27 archivos, 48 usos: la fila de cifras de casi todas las pantallas (Clientes,
  Servicios, Productos, Gastos, Nómina, Transacciones, Equipo, Campañas…).
- **Tarea en el teléfono:** leer de un vistazo cuánto se vendió hoy, cuántas citas y cuántos clientes
  nuevos.
- **Qué dicen:** Apple: mostrar primero lo que decide; dejar el detalle para cuando se pida.
  [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data)
- **Referentes:** Salud y Actividad: tarjetas de una cifra en rejilla. Sector: sin verificar.
- **Clase:** se transforma. Confirmada; **cambio la nota** (sin carrusel).
- **API móvil:** la misma (`label`, `items`, `loading`, `stacked`), sin `className` ni `testId`
  (`testID` en RN). Reglas de columnas en el teléfono: 2 por fila si ninguna lleva `chart` al lado; 1
  por fila si lo llevan o si la letra es grande. Con 3 cifras, la primera ocupa la fila entera (es la
  que decide el día).
- **Estados:** carga (mismas tarjetas, cifra en silueta), una que no toca por permiso (`false`, se
  salta y la rejilla se reacomoda), todas vacías (no pinta nada), letra grande (una por fila).
- **Accesibilidad:** la fila es un grupo con su `label`; cada tarjeta se lee entera.
- **Tacto:** las tarjetas con `onOpen` abren su hoja.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** hoy es una columna por debajo de 640 px. Propongo dos columnas también
  ahí, con las mismas reglas que la app.
- **Preguntas abiertas:** ¿dos por fila a 375 px se leen bien con cifras de dinero largas
  («$ 12.480.000»)? Hay que probarlo con datos reales; si no, la cifra baja de tamaño sola.

### chart-card · ChartCard

- **Uso real hoy:** 10 archivos, 11 usos, casi todos con `option` (ECharts a mano): ventas y citas en
  Métricas, tendencias de Fidelización, cohortes de Retención, satisfacción y huecos del cliente,
  campañas. Además, base de cinco piezas.
- **Tarea en el teléfono:** ver la tendencia de ventas del mes y tocar un día.
- **Qué dicen:** Apple: título que dice qué se mide; el tamaño según la función; en espacios
  compactos, todo el ancho para el trazo y rótulos de eje cortos.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** Tiempo de Apple (un titular que resume la gráfica). Sector: sin verificar.
- **Clase:** se transforma. Confirmada; **subo el esfuerzo a L** por el paso de `option` a
  `ChartSpec`.
- **API móvil:** se mantienen `title`, `description`, `meta`, `actions`, `footer`, `loading`,
  `loadingShape`, `empty`, `error`, `height`. Cambian: `option` → `spec: ChartSpec`; `children` sigue
  para gráficas propias (anillo, cuadrícula); `summary` pasa a ser `spec.summary` y además se ve como
  titular. Nuevos: `onOpen` (abre su hoja de detalle) y `onPointSelect`. Se van `ariaLabel` (es el
  título), `className`, `onChartReady`.

```ts
interface ChartCardProps {
  title: string; description?: string; meta?: string;
  spec?: ChartSpec;                     // o children
  children?: React.ReactNode;
  height?: number;                      // por defecto 200 en el teléfono (300 en web)
  footer?: React.ReactNode;
  onOpen?: () => void;                  // tocar el título o «Ver detalle» abre la hoja
  onPointSelect?: (index: number | null) => void;
  loading?: boolean; loadingShape?: "bar" | "line" | "donut";
  empty?: boolean | string;             // string = el motivo
  error?: string | null;
  onRetry?: () => void;                 // nuevo: el error trae «Reintentar»
}
```

- **Estados:** datos, carga (silueta de la forma), vacío (con motivo), error (con «Reintentar»), sin
  conexión (última versión y la hora), punto marcado, letra grande (el titular y los rótulos crecen;
  el lienzo no baja de 160 pt), oscuro (colores del tema), iPhone SE, iPad (alto 300).
- **Accesibilidad:** la tarjeta se lee: título, titular y luego la gráfica ajustable (decisión 5).
  «Ver detalle» es un botón aparte, no toda la tarjeta: tocar el lienzo es para leer valores.
- **Tacto:** tocar y arrastrar sobre el lienzo marca el punto (`selection`); tocar el título o «Ver
  detalle» abre la hoja.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** la `ChartCard` de hoy; con dedo, el globo de ECharts al tocar
  (`triggerOn: "click"`) y dentro de la tarjeta (`confine`). El título lleva el botón «Ver detalle».
- **Preguntas abiertas:**
  1. ¿Se aprueba `ChartSpec` como contrato compartido, y que la web también lo use al migrar cada
     pantalla? Sin eso, cada gráfica del teléfono se escribe dos veces.
  2. ¿Dos series como máximo en el teléfono? La de ventas y citas tiene dos ejes; la segunda escala
     queda oculta y el valor se lee arriba.

### chart-shell · ChartShell

- **Uso real hoy:** ninguno directo; está dentro de `ChartCard` y de `EChart`.
- **Tarea en el teléfono:** ninguna propia: los cuatro estados de toda gráfica.
- **Qué dicen:** Apple: avisar de lo que cambia con algo más que una animación.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** —
- **Clase:** igual. Confirmada.
- **API móvil:** `height`, `loading`, `loadingShape`, `empty`, `error`, `summary`, `footer`,
  `children`. Se van `option` y `onChartReady`. Es la pieza que pone el elemento ajustable (decisión
  5) alrededor de cualquier gráfica.
- **Estados:** los cuatro, con prioridad error > carga > vacío > datos, como en web.
- **Accesibilidad:** el error y el vacío se anuncian al aparecer.
- **Tacto:** —
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

---

## Cifras

### metric-card · MetricCard

- **Uso real hoy:** 16 archivos, 59 usos directos, más los de `metric-row`. Es la cifra del producto.
- **Tarea en el teléfono:** leer el número grande y si va mejor o peor que antes; tocar para saber de
  dónde sale.
- **Qué dicen:** Apple: el dato en texto, la gráfica como contexto; no depender solo del color.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** Actividad y Salud (la cifra grande con una gráfica pequeña). Sector: sin verificar.
- **Clase:** igual. Confirmada.
- **API móvil:** la misma (`label`, `value`, `caption`, `tone`, `icon`, `delta`, `deltaLabel`,
  `deltaTone`, `chart`, `chartPlacement`, `onOpen`, `openLabel`, `loading`). Cambia `hint`: sin
  tooltip, el icono de información abre una alerta del sistema con la frase (como el `hint` de
  `StatusBadge` en la ola B). `DeltaPill` se porta con ella.
- **Estados:** carga (título e icono fijos, cifra en silueta), sin medición («—», tono neutro, sin
  píldora), cifra larga (baja de tamaño sola, sin cortar), letra grande (la gráfica de al lado pasa
  abajo), oscuro.
- **Accesibilidad:** una sola lectura: «Ventas de hoy, 840.000 pesos, 12 % más que ayer, bueno». La
  flecha de la píldora no se lee; se lee «más» o «menos» y si es bueno o malo. Con `onOpen`, es botón
  («Ver detalle: Ventas de hoy»). El icono de información es un botón aparte de 44 pt.
- **Tacto:** con `onOpen`, estado pulsado (fondo, sin escala, como la `Card` de la ola B) y abre la
  hoja. Sin háptico.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio, salvo `hint`: con dedo, el tooltip se abre al tocar el icono
  y no al pasar.
- **Preguntas abiertas:** ninguna.

### kpi-card · KpiCard

- **Uso real hoy:** ninguno.
- **Tarea en el teléfono:** la de `metric-card`.
- **Qué dicen:** —
- **Referentes:** —
- **Clase:** **corrijo:** de «igual» a **se absorbe** en `metric-card`. Las dos hacen lo mismo y solo
  una se usa.
- **API móvil:** ninguna.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se retira de la web y se pasa la doc a `MetricCard`?

### sparkline-chart · SparklineChart

- **Uso real hoy:** 7 archivos, 9 usos: pulso de Métricas, Fidelización, Inicio, pulso de la cartera,
  tarjetas de fidelidad y de cifras del cliente, inicio del equipo. Casi siempre dentro de una
  `MetricCard`.
- **Tarea en el teléfono:** ver si la cifra viene subiendo o bajando.
- **Qué dicen:** Apple: las gráficas pequeñas son para mirar de un vistazo o como vista previa de una
  grande.
  [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data)
- **Referentes:** Bolsa, la línea de cada valor en la lista.
- **Clase:** igual. Confirmada.
- **API móvil:** `data`, `height`, `trend`, `rolling`, `loading`, `ariaLabel`. Se van `showTooltip`
  (una línea de 32 pt no se recorre con el dedo: el detalle está en la hoja) y `empty` (sin datos, no
  se pinta). Un `Path` de `d3-shape` (`curveMonotoneX`) con el color del tono.
- **Estados:** sin datos (no se pinta), días cerrados (`rolling`), carga.
- **Accesibilidad:** va oculta al lector; la tarjeta ya dice la tendencia. Si va sola, se lee
  `ariaLabel`.
- **Tacto:** ninguno.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio; el tooltip se apaga con dedo.
- **Preguntas abiertas:** ninguna.

---

## Gráficas

### area-chart · AreaChart

- **Uso real hoy:** 1 archivo, 2 usos (el mosaico de cifras del cliente).
- **Tarea en el teléfono:** ver cómo se acumula algo en el tiempo (visitas, gasto).
- **Qué dicen:** Apple: líneas para el cambio en el tiempo; eje que empieza en cero si la forma lo
  pide.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** Salud (pasos por día).
- **Clase:** se transforma. Confirmada; es `CartesianChart` con una serie `kind: "area"`.
- **API móvil:** se mantienen `data`, `seriesName`, `smooth` y las del encabezado y los estados de
  `ChartCard`. Se van `ariaLabel`, `className`, `onChartReady`. Relleno al 15 % como en web.

```ts
/** La pieza nativa que dibujan bar-chart, line-chart y area-chart. */
interface CartesianChartProps {
  spec: ChartSpec;
  height?: number;
  selectedIndex?: number | null;
  onSelectIndex?: (index: number | null) => void;
  formatValue?: (value: number, series: ChartSeries) => string;
  maxTicks?: number;                 // rótulos del eje X; por defecto 4 a 375 pt (cada N se salta)
}
```

- **Estados / Accesibilidad / Tacto:** los de `chart-card` (decisiones 4 y 5).
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** la de hoy con el globo al tocar.
- **Preguntas abiertas:** ninguna.

### bar-chart · BarChart

- **Uso real hoy:** 2 archivos (Clientela en Retención y el mosaico del cliente). Pero las barras son
  el tipo más usado: 8 series dentro de `ChartCard option` en otras pantallas.
- **Tarea en el teléfono:** comparar días o semanas; tocar uno.
- **Qué dicen:** Apple: barras para comparar categorías; base en cero; marcas pequeñas → todo el
  lienzo es la zona de toque.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** Tiempo de pantalla de iOS (barras por día, tocar una).
- **Clase:** se transforma. Confirmada.
- **API móvil:** `data`, `seriesName`, `horizontal`, `stacked` más los de `ChartCard`. `horizontal`
  es lo normal en el teléfono cuando las etiquetas pasan de una palabra o hay más de seis categorías.
  Si es un ranking, mejor `bar-list`.
- **Estados:** muchas categorías (más de 12 en vertical: se agrupan por semana o se pasa a horizontal
  con scroll de la pantalla, no de la gráfica), valores negativos (devoluciones: base en cero visible),
  barra marcada (las demás al 40 %).
- **Accesibilidad / Tacto:** los de `chart-card`.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** la de hoy; `horizontal` por debajo de 640 px si hay más de seis
  categorías.
- **Preguntas abiertas:** ninguna.

### line-chart · LineChart

- **Uso real hoy:** ninguno como pieza; 5 series de línea dentro de `ChartCard option`.
- **Tarea en el teléfono:** seguir una tasa en el tiempo (satisfacción, retorno).
- **Qué dicen:** Apple: Bolsa, arrastrar el indicador por la línea; puntos encima para destacar
  valores.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** Bolsa.
- **Clase:** se transforma, **S y sin construir aparte**: es `CartesianChart` con `kind: "line"`.
- **API móvil:** la de `area-chart` sin relleno. Un `null` en `values` corta la línea (día cerrado),
  no la baja a cero.
- **Estados / Accesibilidad / Tacto:** los de `chart-card`.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** la de hoy.
- **Preguntas abiertas:** ninguna.

### bar-list · BarList

- **Uso real hoy:** 9 archivos, 16 usos: de dónde sale el ingreso, servicios y productos que más se
  venden, rankings de la cartera.
- **Tarea en el teléfono:** ver qué servicio se vende más y tocarlo.
- **Qué dicen:** Apple: no todo dato necesita gráfica; a veces una lista es mejor.
  [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data)
- **Referentes:** Tiempo de pantalla de iOS, la lista de apps con su barra.
- **Clase:** igual. Confirmada. Es la gráfica que mejor se lee en el teléfono: recomiendo preferirla
  en la app cuando hay duda.
- **API móvil:** la misma (`title`, `description`, `count`, `items`, `formatValue`, `tone`, `sorted`,
  `limit`, `actions`, `onItemClick`, `emptyLabel`). En el teléfono la etiqueta va arriba de la barra
  (no a su izquierda) cuando no cabe en una línea; la cifra, siempre a la derecha.
- **Estados:** vacío, `limit` con «Ver todos» (abre la hoja), fila marcada con tono, letra grande
  (etiqueta arriba siempre), oscuro.
- **Accesibilidad:** cada fila se lee «Corte clásico, 42 ventas, 1.º de 8». Con `onItemClick`, es
  botón.
- **Tacto:** fila con estado pulsado; abre su detalle.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** hoy la etiqueta tiene 7,5 rem fijos; a 375 px se propone la misma regla
  (etiqueta arriba si no cabe).
- **Preguntas abiertas:** ninguna.

### chart-legend · ChartLegend

- **Uso real hoy:** 4 archivos, 6 usos: medidor de recuperación, radar de temas, salud de la
  satisfacción y gráficas de campañas.
- **Tarea en el teléfono:** saber qué es cada color y tocar una parte.
- **Qué dicen:** Apple: la leyenda explica lo que no dice la posición (el color); no depender solo del
  color.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** —
- **Clase:** se transforma. Confirmada.
- **API móvil:** la misma (`items`, `layout`, `align`, `focusId`, `onFocusChange`, `onSelect`,
  `selectedId`). `onFocusChange` ya no viene del hover: el primer toque destaca la parte, el segundo
  abre su detalle (`onSelect`). `layout="stacked"` es lo normal en el teléfono.
- **Estados:** parte destacada (las demás atenuadas en la gráfica), parte en cero (`disabled`, se lee
  pero no abre), filtro puesto (`selectedId`).
- **Accesibilidad:** es lo que se lee de la gráfica (la gráfica va oculta). Cada parte: «Satisfechos,
  64 %, botón».
- **Tacto:** `selection` al destacar; filas de 44 pt.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** con dedo, el primer toque destaca y el segundo abre, igual que la app.
- **Preguntas abiertas:** ¿dos toques (destacar, luego abrir) o uno solo que abre? Dos toques es más
  lento pero deja leer la gráfica.

### composition-donut · CompositionDonut

- **Uso real hoy:** 7 archivos, 13 usos: clientes en Métricas, citas, Fidelización, «Mi cartera»,
  Clientela, cifras y mosaico del cliente.
- **Tarea en el teléfono:** ver de dónde vienen las citas (reserva en línea, recepción, WhatsApp).
- **Qué dicen:** Apple: barras también sirven para parte del todo; separar los tramos contiguos.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** Actividad (anillos).
- **Clase:** igual. Confirmada; en la app es SVG (en la web es canvas), con el dibujo de
  `SegmentDonut`.
- **API móvil:** la misma. `layout` es siempre `stacked` en el teléfono: el anillo arriba, la leyenda
  debajo. `size` por defecto 120.
- **Estados:** vacío (no pinta un anillo gris de ceros), una sola parte, cifra larga en el centro (baja
  de tamaño), letra grande, oscuro.
- **Accesibilidad:** el anillo va oculto; se lee la leyenda, parte por parte, y el centro primero
  («369 citas»).
- **Tacto:** tocar una porción o su fila abre su detalle (`onSliceClick`).
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** `layout="stacked"` por debajo de 640 px.
- **Preguntas abiertas:** ninguna.

### donut-chart · DonutChart

- **Uso real hoy:** ninguno.
- **Tarea en el teléfono:** la de `composition-donut`.
- **Qué dicen:** —
- **Referentes:** —
- **Clase:** **corrijo:** de «se transforma» a **se absorbe** en `composition-donut`.
- **API móvil:** ninguna.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ¿se retira de la web?

### segment-donut · SegmentDonut

- **Uso real hoy:** 3 archivos, 4 usos: medidor de recuperación (medio anillo), anillo de condición en
  Retención, campañas.
- **Tarea en el teléfono:** ver cuánto va resuelto.
- **Qué dicen:** como `composition-donut`.
- **Referentes:** Actividad.
- **Clase:** igual. Confirmada. Ya es SVG en la web: se porta casi línea a línea con `react-native-svg`
  (como `ProgressRing`, ola B).
- **API móvil:** la misma (`segments`, `size`, `thickness`, `half`, `focusId`, `onFocusChange`,
  `onSelect`, `children`). `onFocusChange` lo dispara el toque, no el ratón. `color-mix` y `goldCss`
  no existen en RN: los colores llegan ya resueltos desde el tema.
- **Estados:** porción destacada, porciones en cero (no se pintan), medio anillo.
- **Accesibilidad:** oculto; va con su `ChartLegend`.
- **Tacto:** tocar una porción la destaca (`selection`).
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

### distribution-bar · DistributionBar

- **Uso real hoy:** 6 archivos, 10 usos: clientes y citas en Métricas, opiniones, recomendados, salud
  de la satisfacción, campañas.
- **Tarea en el teléfono:** ver cómo se reparte el día (mañana, tarde, noche).
- **Qué dicen:** Apple: separadores visibles entre tramos contiguos.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** el almacenamiento en Ajustes de iOS (una barra con tramos y la leyenda debajo).
- **Clase:** igual. Confirmada. Es también el reemplazo del embudo en el teléfono (decisión 7).
- **API móvil:** la misma, con `legend="column"` por defecto.
- **Estados:** todo en cero (`emptyLabel`), un tramo muy pequeño (mínimo 4 pt de ancho para que se
  vea; la cifra real en la leyenda).
- **Accesibilidad:** la barra va oculta; la leyenda se lee tramo por tramo con su porcentaje.
- **Tacto:** tocar un tramo o su fila lo destaca.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio; ya usa `legend="column"` en tarjetas estrechas.
- **Preguntas abiertas:** ninguna.

### waffle-chart · WaffleChart

- **Uso real hoy:** 3 archivos: salud de la satisfacción, Clientela, campañas.
- **Tarea en el teléfono:** contar con los ojos «uno de cada cuatro».
- **Qué dicen:** Apple: si la gráfica es nueva para la gente, enseñar a leerla (Actividad anima sus
  anillos).
  [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data)
- **Referentes:** —
- **Clase:** igual. Confirmada; cien `Rect` en SVG.
- **API móvil:** la misma (`segments`, `side`, `size`, `focusId`, `onFocusChange`, `onSelect`). `size`
  por defecto 160 a 375 pt (cada celda ~14 pt).
- **Estados:** parte destacada, letra grande (no cambia: la leyenda crece).
- **Accesibilidad:** oculta; va con su leyenda.
- **Tacto:** las celdas son pequeñas: tocar la cuadrícula destaca la parte que se tocó; mejor tocar la
  leyenda.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio.
- **Preguntas abiertas:** ninguna.

### heatmap-chart · HeatmapChart

- **Uso real hoy:** 1 archivo: «Cuándo viene» en las métricas de la ficha del cliente (días de la
  semana × franjas del día).
- **Tarea en el teléfono:** ver qué día y a qué hora suele venir un cliente, para ofrecerle esa hora.
- **Qué dicen:** Apple: no depender solo del color; el tamaño según la función.
  [HIG · Charts](https://developer.apple.com/design/human-interface-guidelines/charts)
- **Referentes:** —
- **Clase:** se transforma. Confirmada; **bajo el esfuerzo a M**. El único uso es de 7 columnas por
  pocas franjas: cabe a 375 pt sin scroll (celdas de ~40 pt). Con más de 7 columnas, la gráfica se
  gira (los días en filas).
- **API móvil:** se mantienen `xLabels`, `yLabels`, `data`, `seriesName`, `min`, `max` y los de
  `ChartCard`. Nuevos: `onCellSelect` (hoy se hace con `onChartReady`) y `transpose`.
- **Estados:** celda sin dato (vacía, no cero), celda marcada (borde), letra grande (los rótulos de
  día pasan a una letra: «L M M J V S D», con el nombre completo al lector), oscuro.
- **Accesibilidad:** ajustable como las demás, pero por celdas con valor, en orden de lectura
  («Sábado, mañana, 6 visitas»). El color se acompaña del número dentro de la celda cuando cabe.
- **Tacto:** tocar una celda la marca y dice su valor arriba (`selection`).
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** la de hoy a ancho completo con `height` de 200; el globo al tocar.
- **Preguntas abiertas:** ¿la escala verde–rojo tiene sentido para visitas? Su propia ficha dice que
  no siempre es «bueno–malo». Para «cuándo viene» sería mejor una escala de un solo color.

### journey-loop · JourneyLoop

- **Uso real hoy:** 2 archivos: «Mi cartera» del barbero y el ciclo de etapas de Retención.
- **Tarea en el teléfono:** el barbero ve cuántos clientes se le alejan y cuántos vuelven, y toca una
  etapa para verlos.
- **Qué dicen:** Apple: preferir tipos de gráfica conocidos; si no, enseñar a leerlo.
  [HIG · Charting data](https://developer.apple.com/design/human-interface-guidelines/charting-data)
- **Referentes:** —
- **Clase:** se transforma. Confirmada; **bajo el esfuerzo a M**. La web ya tiene su forma angosta
  (`md:hidden`): dos listas, el camino y la vuelta. La app usa esa forma, en vertical, con flechas
  hacia abajo y la frase de cada paso («pasa el 53 %»).
- **API móvil:** la misma (`path`, `transitions`, `weakTransition`, `loop`, `outLabel`, `backLabel`,
  `ariaLabel`).
- **Estados:** paso débil (tono de aviso en su flecha), etapa destacada, etapa sin personas (sin
  botón), letra grande, oscuro.
- **Accesibilidad:** se lee en orden: etapa, cifra, paso a la siguiente. Cada etapa con personas es un
  botón.
- **Tacto:** tocar una etapa abre su hoja con la lista.
- **iOS vs Android:** igual en los dos.
- **Web en pantalla chica:** sin cambio: ya cambia a las dos listas.
- **Preguntas abiertas:** ninguna.

---

## Orden de construcción

0. **Prueba de toque (medio día).** Una `CartesianChart` de barras con 31 días: arrastrar el dedo con
   Gesture Handler y Reanimated, el valor arriba y el háptico en cada día. En Expo Go y en un Android
   de gama media. Decide si hace falta `victory-native` (y una *development build*).
1. **`ChartSpec` y la paleta** en `src/lib/charts` (núcleo): tipos, formatos y los tonos resueltos del
   tema. `toEChartsOption` en la web, con prueba que compara la salida con la opción de hoy en una
   pantalla (Ventas de Métricas).
2. **Contenedores:** `chart-shell` → `chart-card` → `dashboard-section`.
3. **Cifras:** `metric-card` (con `DeltaPill`) → `metric-row` → `sparkline-chart`.
4. **Detalle:** `detail-drawer` como ruta de hoja. Con esto ya se puede armar Inicio del dueño.
5. **Gráficas SVG que ya existen en web:** `segment-donut` → `composition-donut` → `chart-legend` →
   `distribution-bar` → `waffle-chart` → `bar-list`.
6. **Cartesianas:** `CartesianChart` → `bar-chart` → `area-chart` (y `line-chart` sin pieza aparte).
7. **Las raras:** `heatmap-chart` → `journey-loop`.
8. **Se absorben:** `kpi-card`, `donut-chart`.

## Riesgos

- **10 pantallas con `EChartsOption` a mano.** Sin `ChartSpec`, cada gráfica se escribe dos veces y
  dirán cosas distintas. Migrarlas toca `src/features` (estricto en `npm run check`). Se hace módulo a
  módulo, cuando llegue al teléfono.
- **El arrastre por la línea.** Hacerlo propio con SVG puede ir lento si se repinta todo el SVG en cada
  cuadro. La línea vertical y el punto deben moverse con Reanimated (`useAnimatedProps`), no con estado
  de React. Si no basta, entra `victory-native`.
- **`victory-native` y Expo 58.** La versión 45 pide `react-native-skia` 2.15.5 o más; Expo 58
  recomienda `@shopify/react-native-skia` 2.14.0, que es lo que trae Expo Go. Usarla obliga a una
  *development build* y a fijar Skia a mano. Hay que comprobarlo antes de elegirla.
- **Colores que la web mezcla en CSS.** `color-mix()` y la escala dorada (`goldCss`) no existen en
  React Native. El tema nativo tiene que traer esos colores ya calculados (`buildTokens`).
- **Accesibilidad hecha a mano.** El elemento ajustable por gráfica hay que probarlo con VoiceOver y
  TalkBack de verdad; sin teléfono no se sabe si se siente natural.
- **Cifras largas.** Las cifras de dinero tienen muchos dígitos («$ 12.480.000»). Dos tarjetas por fila a 375
  pt pueden no caber con letra grande. La regla «una por fila con letra grande» lo cubre, pero hay que
  verlo con datos reales.
- **Sin conexión.** Un tablero viejo que parece nuevo engaña. Toda cifra que no viene del servidor en
  este momento dice desde cuándo es.
- **Referentes sin capturas.** Las decisiones se apoyan en Apple y en cómo está hecha la web. Falta
  mirar cómo enseñan las cifras las apps del sector en un teléfono.
