# CompositionDonut en móvil

## Pieza web actual

`src/components/charts/CompositionDonut.tsx`. Un anillo de ECharts en `canvas` de 136 px con la cifra
en el centro (30 px en columna, 20 al lado, 14 si es larga) y la leyenda al lado o debajo según quepa
(`layout="auto"`). Las filas de leyenda en columna miden unos 36 px. Con `onSliceClick`, porción y fila
abren su detalle. 13 usos en 7 archivos.

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Mejor tipos conocidos. Actividad anima sus anillos para enseñar a leerlos.

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Separadores entre marcas contiguas; no depender solo del color.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- Las porciones chicas llevan llamada; la cifra grande del centro da el total o la porción tocada.

### Carbon · Legends
<https://carbondesignsystem.com/data-visualization/legends/>
- En móvil, la leyenda de al lado pasa a columna, debajo.

## Decisión para Vaho

Mismo anillo, dibujado en SVG como `SegmentDonut`, con la leyenda siempre debajo.

- **Medidas.** Anillo de 120 pt con grosor de 14, cifra del centro en 28 (17 si es larga) y su etiqueta
  en 12. Filas de leyenda de 44 pt con letra de 15.
- **Al tocar.** Tocar una porción o su fila abre su detalle en hoja. La porción tocada crece 4 pt mientras
  el dedo sigue encima.
- **Estados.** Con partes, una sola parte, vacío (dice que aún no hay reparto, sin anillo gris) y cifra
  larga. La web suma el encima de ECharts.
- **Disposición.** Anillo arriba, centrado, y la leyenda debajo a lo ancho. Con más de seis partes, la
  leyenda va en dos columnas.
- **Lector.** Web: imagen con la etiqueta y la leyenda como botones. App: el anillo va oculto; se lee
  el centro («369 citas») y luego cada parte con su porcentaje.
- **Solo en la app.** El dibujo en SVG que anima una vez al aparecer, y el anuncio del centro primero.
- **Solo en la web.** `layout="side"` y `auto`, que eligen según el ancho, y `variant="inset"`.

## Diferencias con la matriz

Ninguna. «Igual» vale para la API; el dibujo cambia de `canvas` a SVG.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Dos toques, como `chart-legend`: destacar y luego abrir desde la fila.
- Una sola columna de leyenda; en dos, a 375, no caben nombre, cifra y porcentaje.
- `variant="inset"` sí existe, para varios repartos en un panel.

## Dudas abiertas

- ¿Anillo de 120 o más grande, ya que va solo arriba? Lo mido en un iPhone SE.
