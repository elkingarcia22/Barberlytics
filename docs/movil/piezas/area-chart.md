# AreaChart en móvil

## Pieza web actual

`src/components/charts/AreaChart.tsx`. Una `ChartCard` con una serie de línea de ECharts en `canvas`,
suavizada, con puntos de 4 px y el área al 15 %. Lienzo de 300 px por defecto. El valor sale en un globo
al pasar el cursor; los rótulos del eje los reparte ECharts. Se lee como imagen con `ariaLabel`. Un
archivo la usa: el mosaico de cifras del cliente.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Bolsa enseña la línea y deja arrastrar un indicador vertical para leer cada momento. Si las marcas son
  chicas, todo el lienzo es la zona de toque. En compacto, todo el ancho para el trazo.

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Un titular arriba resume la gráfica, como Tiempo. No sustituye a las etiquetas del lector.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Todo lo que se toca mide al menos 48 × 48 dp; la descripción dice el propósito, no el aspecto.
  Material 3 no tiene pieza de gráficas.

### AntV F2 (Ant, gráficas para móvil) · Tooltip
<https://antv.gitbook.io/f2/api/chart/tooltip>
- El valor aparece al tocar y sigue al dedo (`touchstart`, `touchmove`), con línea guía; se va al soltar.

### eBay Playbook · Graphs
<https://playbook.ebay.com/design-system/components/graphs>
- Mantener pulsado y deslizar recorre los periodos. El valor va arriba o abajo, nunca bajo el dedo.

## Decisión para Vaho

Es `CartesianChart` en SVG con una serie `kind: "area"`. Se conserva el dibujo y el relleno al 15 %.
Cambia cómo se lee el valor: en una línea fija arriba, no en un globo.

- **Medidas.** Lienzo de 200 pt a todo el ancho (300 en iPad), trazo de 2 y punto marcado de 8. Cuatro
  rótulos de eje en 12. Todo el lienzo es la zona de toque.
- **Al tocar.** Tocar y arrastrar mueve una guía vertical; la línea de arriba dice «Mar 12 · 840.000».
  Vibra `selection` al cambiar de punto. Soltar deja el punto; tocar fuera lo quita.
- **Estados.** Datos, cargando, vacío, error y punto marcado. La app suma sin conexión con la hora de la
  cifra.
- **Disposición.** Dentro de su `ChartCard`, a lo ancho y en una columna. El titular va encima del
  lienzo.
- **Lector.** Web: `role="img"` con `ariaLabel` y un resumen oculto. App: elemento ajustable que lee el
  titular y pasa de punto en punto al deslizar arriba o abajo.
- **Solo en la app.** Arrastrar con la guía, el háptico y el elemento ajustable.
- **Solo en la web.** El globo de ECharts al pasar el cursor, `onChartReady` y `className`.

## Diferencias con la matriz

Ninguna. La nota ya dice SVG y tocar y arrastrar (la ola F corrigió «Victory Native»).

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El gesto horizontal gana a los 8 pt y el vertical se suelta a la pantalla a los 12.
- El punto se quita tocándolo otra vez.

## Dudas abiertas

- ¿Arrastrar empieza al tocar o tras mantener pulsado? Al tocar choca con el desplazamiento vertical de la
  pantalla; recomiendo que el gesto horizontal gane y el vertical se suelte a la pantalla.
