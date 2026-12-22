# BarChart en móvil

## Pieza web actual

`src/components/charts/BarChart.tsx`. Una `ChartCard` con barras de ECharts en `canvas`, verticales o
`horizontal`, apiladas con `stacked`. Lienzo de 300 px. El globo sale al pasar el cursor sobre una barra.
Se lee como imagen. Dos archivos la usan como pieza; otras ocho series de barras van a mano con
`ChartCard option`.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Barras con base en cero. Las marcas chicas no se apuntan bien con el dedo: todo el lienzo es la zona de
  toque y se desliza para recorrer los valores.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Blanco mínimo de 48 × 48 dp; una barra de 12 dp no lo cumple sola. Material 3 no tiene gráficas.

### eBay Playbook · Graphs
<https://playbook.ebay.com/design-system/components/graphs>
- Un toque muestra el valor del periodo y otro lo quita; mantener y deslizar recorre los periodos.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- El globo repite los valores de los dos ejes; el título dice la conclusión. Solo cubre el puntero.

## Decisión para Vaho

Es `CartesianChart` con series `kind: "bar"`. El dato clave va escrito arriba; tocar solo destaca.

- **Medidas.** Lienzo de 200 pt a lo ancho (300 en iPad), barras con 4 de radio arriba y 4 de hueco
  como mínimo. En horizontal, 28 pt por barra.
- **Al tocar.** Todo el lienzo es la zona de toque: la barra marcada queda entera y las demás al 40 %.
  Arrastrar pasa de barra en barra con `selection`.
- **Estados.** Datos, cargando, vacío, error, barra marcada y negativos con la base en cero visible. La
  app suma sin conexión.
- **Disposición.** Vertical hasta seis categorías cortas. Con etiquetas largas o más de seis, horizontal;
  con más de 12, se agrupan por semana. La gráfica no tiene desplazamiento propio.
- **Lector.** Web: imagen con `ariaLabel`. App: elemento ajustable que lee el titular y luego «Martes,
  23 citas» al deslizar.
- **Solo en la app.** Atenuar el resto al marcar, el háptico y el paso a horizontal por número de
  categorías.
- **Solo en la web.** El globo flotante, la animación de ECharts y `onChartReady`.

## Diferencias con la matriz

Ninguna. Si es un ranking (de mayor a menor), la app usa `bar-list`: se lee mejor en el teléfono.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Horizontal solo si algún nombre pasa de nueve letras, y se pinta con `BarList`. Con negativos, siempre de pie.
- Agrupar por semana le toca a la pantalla: la gráfica no sabe qué suma y qué promedia.
- Apiladas sí, con dos series.

## Dudas abiertas

- ¿Apiladas en el teléfono? Con dos series se leen; con tres, recomiendo `distribution-bar` por fila.
