# HeatmapChart en móvil

## Pieza web actual

`src/components/charts/HeatmapChart.tsx`. Mapa de calor de ECharts dentro de `ChartCard`: columnas por
filas, 300 px de alto por defecto, rótulos de 12 px y cinco niveles de un solo matiz (`brandScale`), sin
barra de escala. El valor sale en un globo al pasar el ratón, encerrado en el lienzo. Un uso: «Cuándo
viene» en la ficha del cliente (días por franjas).

No hay versión nativa. La matriz la transforma en la ola F, esfuerzo M.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- No depender solo del color; si las marcas son chicas, agrandar la zona de toque.
- En pantalla compacta, todo el ancho para el área de la gráfica y rótulos cortos.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- 48 × 48 dp por lo que se toca. Una celda de 40 pt dentro de una rejilla sin huecos se acepta si
  toda la rejilla responde al dedo.

### Carbon · Chart types
<https://carbondesignsystem.com/data-visualization/chart-types/>
- El mapa de calor es un tipo «avanzado» para correlaciones; no entra en sus gráficas simples.

### React Native · Accessibility
<https://reactnative.dev/docs/accessibility>
- Un elemento `adjustable` deja recorrer las celdas con deslizar arriba o abajo.

## Decisión para Vaho

Se transforma en una rejilla SVG propia que cabe a 375 sin desplazarse.

- **Medidas.** Siete columnas de unos 40 pt, filas de 40 y radio de 6. Rótulos de 13; con letra grande,
  los días pasan a una letra.
- **Al tocar.** Tocar una celda la marca con borde y escribe su valor arriba. Vibra «selección».
- **Estados.** Cargando, vacío, celda sin dato (vacía, no cero) y celda marcada. Más de 7 columnas: se gira.
- **Disposición.** A lo ancho dentro de `ChartCard`, con los días arriba y las franjas a la izquierda.
- **Lector.** Un elemento ajustable que recorre solo las celdas con valor: «Sábado, mañana, 6 visitas».
- **Solo en la app.** Girar la rejilla (`transpose`) y la celda marcada que se queda al soltar.
- **Solo en la web.** El globo al pasar el ratón y cualquier tamaño de rejilla en 300 px.

## Diferencias con la matriz

Ninguna en clase ni ola. La duda de la ola F (escala verde a rojo) ya está resuelta en la web: la pieza
usa un solo matiz. La app usa el mismo.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se gira sola con más de siete columnas; no hay `transpose` ni `onCellSelect`.
- El número no se escribe en la celda: va arriba, y debajo queda la escala con su mínimo y su máximo.
- Con letra grande los rótulos crecen hasta un 10 % en vez de pasar a una letra: «M» sería martes y miércoles.

## Dudas abiertas

- ¿Se escribe el número dentro de la celda cuando cabe, para no leer solo el color?
