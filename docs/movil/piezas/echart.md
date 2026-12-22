# EChart en móvil

## Pieza web actual

`src/components/charts/EChart.tsx`. El envoltorio de Apache ECharts: crea el lienzo (canvas), lo rehace
al cambiar el tema, lo ajusta al ancho con `ResizeObserver` y pinta encima la carga (skeleton por forma) y
el vacío. Mide 300 px de alto por defecto y el ancho del contenedor. Lo usan todas las gráficas de canvas y,
a mano, tres pantallas (radar de temas, mapa de clientes y un cajón de satisfacción).

Es solo web. ECharts no corre en React Native.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Las marcas son pequeñas para el dedo: la zona de toque es todo el lienzo y se arrastra para recorrer
  valores, como en Bolsa.
- Hay que dar VoiceOver a la gráfica: título, resumen y valores reales, no cómo se ve.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Todo lo que se toca mide al menos 48 × 48 dp, y la descripción dice el propósito, no el dibujo.

### AntV F2 · Tooltip
<https://antv.gitbook.io/f2/api/chart/tooltip>
- La librería de gráficas para móvil de Ant muestra el valor con `touchstart` y `touchmove`, y lo esconde
  al soltar; `alwaysShow` lo deja fijo.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- Carbon solo describe el globo al pasar el ratón: no resuelve el toque. Es lo que hay que evitar copiar.

### React Native · Accessibility
<https://reactnative.dev/docs/accessibility>
- `accessibilityRole="adjustable"` con `increment` y `decrement`: deslizar arriba o abajo con VoiceOver o
  TalkBack pasa de valor en valor.

## Decisión para Vaho

La app no tiene `EChart`. Cada gráfica es una pieza SVG propia (`react-native-svg` y `d3`) que dibuja un
`ChartSpec`, como decidió la ola F.

- **Medidas.** Lienzo a todo el ancho y 200 pt de alto por defecto. Todo el lienzo es la zona de toque.
- **Al tocar.** Tocar o arrastrar el dedo recorre los puntos; el valor va en una línea fija arriba y vibra
  «selección» en cada cambio.
- **Estados.** Cargando, vacío, con error y sin conexión, que dice desde cuándo es la cifra.
- **Disposición.** Dentro de `ChartCard`, en una columna; nunca dos gráficas lado a lado.
- **Lector.** Un solo elemento ajustable por gráfica: lee el resumen y, al deslizar, cada punto.
- **Solo en la app.** Arrastrar con háptico y el elemento ajustable.
- **Solo en la web.** Cualquier `EChartsOption`: radar, dispersión, embudo y el globo al pasar el ratón.

En la web de pantalla chica sigue ECharts. Con dedo, el globo debe abrirse al tocar (`triggerOn: "click"`)
y quedarse dentro del lienzo (`confine`). Hoy solo `HeatmapChart` y `CompositionDonut` usan `confine`.

## Diferencias con la matriz

La nota de la matriz dice «sus usos pasan a Victory Native/Skia». La ola F ya lo corrigió: SVG propio con
`d3`, y `victory-native` solo como plan B. La matriz debe decir eso. La clase (solo web) se queda.

## Dudas abiertas

- El radar, el embudo y la dispersión no van a la app: ¿sus pantallas tienen ya su forma de lista?
- Falta medir el arrastre en un Android de gama media (prueba 0 de la ola F).
