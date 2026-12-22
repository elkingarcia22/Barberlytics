# BarList en móvil

## Pieza web actual

`src/components/charts/BarList.tsx`. Un ranking en DOM: cada fila es una rejilla con la etiqueta en
7,5 rem, una barra de 6 px que crece con `scaleX` y la cifra a la derecha, en letra de 14. Las filas
miden unos 24 px, con 10 de hueco. Con `onItemClick`, un botón cubre la fila y cambia el fondo al pasar.
Con `limit`, se corta. Es la gráfica más usada: 16 usos en 9 archivos.

## Cómo lo resuelven otros

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- No todo dato necesita gráfica: a veces una lista que se recorre es mejor. Tiempo de uso de iOS pone
  cada app con su barra.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de una o dos líneas con el alto mínimo del blanco táctil (`minTouchTargetSize`).

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- Cada fila de una lista lleva una descripción distinta; 48 dp como mínimo para tocar.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- Etiquetar directo sobre la gráfica evita leyendas largas. Es lo que hace la fila.

## Decisión para Vaho

Misma pieza y misma API. Cambian el alto de fila y dónde va la etiqueta.

- **Medidas.** Fila de 44 pt como mínimo (48 dp en Android) cuando se toca; 32 cuando solo se lee. Letra
  de 15, cifra de 15 seminegrita, barra de 6 pt.
- **Al tocar.** Tocar la fila oscurece el fondo y abre su detalle en hoja. No vibra: abrir una hoja ya
  responde.
- **Estados.** Con filas, vacío con su motivo, cortada con «Ver todos» y fila con tono propio. La web
  suma el encima al pasar.
- **Disposición.** La etiqueta pasa arriba de la barra si no cabe en una línea; con letra grande, siempre
  arriba. La cifra queda a la derecha.
- **Lector.** Web: cada fila lleva `title` y el botón dice «Corte clásico: 42». App: «Corte clásico, 42
  ventas, 1.º de 8»; con `onItemClick`, rol de botón.
- **Solo en la app.** El puesto en el anuncio y la etiqueta arriba de la barra.
- **Solo en la web.** El `title` al pasar, `className` y la etiqueta fija de 7,5 rem.

## Diferencias con la matriz

Clase «igual» confirmada: la API no cambia. Arreglo para la web chica: con dedo la fila de 24 px no
llega a 44 de toque; sube con un área invisible, como el `Button`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- «Ver todos» despliega ahí mismo, o llama a `onShowAll` si la pantalla prefiere una hoja.
- Si un nombre no cabe al lado, todos van encima: así las barras empiezan en el mismo punto.

## Dudas abiertas

- ¿«Ver todos» abre hoja o pantalla propia? Hoja si son menos de 20; si no, pantalla.
