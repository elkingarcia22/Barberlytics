# WaffleChart en móvil

## Pieza web actual

`src/components/charts/WaffleChart.tsx`. Un reparto en cien celdas: rejilla de 10 × 10 en 200 px, 4 px de
hueco y radio de 3. Pasar el ratón destaca una parte (las demás al 25 %) y el clic la elige. Va oculta al
lector: la leyenda es el control. Tres usos (salud de la satisfacción, Clientela y campañas).

No hay versión nativa. La matriz la deja igual (ola F).

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Si la forma es nueva, enseñar a leerla: Actividad anima sus anillos uno por uno.

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Las marcas chicas no se aciertan con el dedo: la zona de toque es el área entera.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- 48 dp por control. Una celda de 12 pt no es un control: la leyenda sí.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- La leyenda explica qué es cada color; mejor rótulos directos cuando caben.

## Decisión para Vaho

Se conserva la cuadrícula, en cien `Rect` de SVG.

- **Medidas.** 160 pt de lado a 375, celdas de unos 13 pt con 3 de hueco y radio de 3.
- **Al tocar.** Tocar la cuadrícula destaca la parte de esa celda; la leyenda (filas de 44) es lo
  que se toca de verdad. Vibra «selección».
- **Estados.** Parte destacada y sin destacar. Con letra grande no cambia: crece la leyenda.
- **Disposición.** La cuadrícula centrada y la leyenda debajo; en la web puede ir al lado.
- **Lector.** Oculta; la leyenda se lee parte por parte: «Contentos, 72 de cada 100».
- **Solo en la app.** Las celdas se llenan una vez al aparecer, salvo con «Reducir movimiento».
- **Solo en la web.** Destacar al pasar el ratón y la leyenda al lado de la cuadrícula.

## Diferencias con la matriz

Ninguna.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La cuadrícula aparece entera y suave; llenarla celda a celda cansa con varias seguidas.

## Dudas abiertas

- ¿La animación de entrada vale la pena en una lista con tres cuadrículas seguidas?
