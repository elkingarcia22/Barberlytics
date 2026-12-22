# ChartLegend en móvil

## Pieza web actual

`src/components/charts/ChartLegend.tsx`. La leyenda que es el control: cada parte con su punto de 8 px,
nombre de 12 y cifra (14 en fila, 18 en columna). En `inline` son botones de 32 px en fila; en `stacked`,
uno por fila. Pasar el cursor o enfocar destaca la parte (`onFocusChange`); clic abre o filtra
(`onSelect`, `aria-pressed`). La gráfica va `aria-hidden` y esto es lo que se lee. 6 usos.

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- La leyenda explica lo que no dice la posición, como el color; no se depende solo del color.

### Carbon · Legends
<https://carbondesignsystem.com/data-visualization/legends/>
- Debajo por defecto. Clic aísla una categoría; pasar el cursor baja el resto al 30 %. En móvil, la
  leyenda de al lado pasa a columna.

### AntV F2 (Ant, gráficas para móvil) · Legend
<https://antv.gitbook.io/f2/api/chart/legend>
- La leyenda es tocable por defecto (`clickable`) y filtra al tocar.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Cada parte con descripción única y 48 dp de toque; el rol dice que es botón.

## Decisión para Vaho

Sin cursor, destacar pasa al primer toque y abrir al segundo. En columna siempre.

- **Medidas.** Filas de 44 pt (48 dp en Android), punto de 10, nombre de 15 y cifra de 17. En la web,
  los botones de 32 px suben a 44 de toque con dedo.
- **Al tocar.** El primer toque destaca la parte y atenúa el resto al 40 %, con `selection`. El segundo
  abre su detalle con `onSelect`. Tocar fuera quita lo destacado.
- **Estados.** Reposo, destacada, filtrando (`selectedId`) y parte en cero que se lee pero no abre. La
  web suma el foco de teclado.
- **Disposición.** `stacked` debajo de la gráfica, una parte por fila. La web usa `inline` debajo.
- **Lector.** Web: botones con `aria-pressed` si filtran. App: «Satisfechos, 64 %, botón»; con filtro,
  dice «seleccionado».
- **Solo en la app.** Los dos toques (destacar y abrir) y el háptico.
- **Solo en la web.** Destacar con el cursor o el foco, `inline` y `align`.

## Diferencias con la matriz

Ninguna. Preciso la nota: no es «tocar destaca» a secas, son dos toques.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Dos toques. Sin `onSelect`, el segundo suelta la parte.
- Lo destacado se quita tocándolo otra vez, no tocando fuera.

## Dudas abiertas

- ¿Dos toques o uno que abre? Dos es más lento, pero deja leer la gráfica sin salir.
