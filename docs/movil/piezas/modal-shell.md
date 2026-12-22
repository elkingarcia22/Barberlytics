# ModalShell en móvil

## Pieza web actual

`src/components/overlays/ModalShell.tsx`, sobre `ui/dialog`. Diálogo centrado de 384 a 576 px
(`size`, por defecto 448) con título, descripción, cuerpo y acciones. `size="full"` ocupa casi toda
la ventana, con cabecera fija, equis de 28 px y cuerpo con su scroll. Bajo 1024 px, el diálogo
centrado pasa a una hoja abajo «fit»: a todo el ancho, esquinas de 16, asa y hasta el alto menos
64 px. `full` se queda como está. Se usa en 12 archivos.

No hay pieza nativa propia: en la app es una ruta con `sheetScreenOptions({ detents: ["fit"] })`.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Hoja para pedir un dato o hacer una tarea simple y volver. Tamaño justo para su contenido.

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Pantalla completa para lo complejo o de varios pasos. Siempre una forma obvia de cerrar.

### Material 3 · Dialogs (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Dialog.md>
- Básico para lo urgente y corto; a pantalla completa para tareas de varios pasos, como crear un
  evento del calendario.

### Polaris · Modal
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/modal.mdx>
- No más de dos botones abajo, para no apretar las pantallas de móvil. Título siempre, aunque se
  esconda.

## Decisión para Vaho

La matriz acierta: hoja «fit» en la app; `full` es una pantalla modal.

- **Medidas.** Web: de 384 a 576 px; en pantalla chica, hoja a todo el ancho con esquinas de 16.
  App: hoja con esquinas de 24 y la altura de su contenido; `full` es la pantalla entera.
- **Al tocar.** Web: equis, Esc o clic fuera; en pantalla chica, arrastrar el asa. App: deslizar
  abajo cierra; con el teclado arriba, la hoja sube y el campo queda a la vista.
- **Estados.** Web: centrado, hoja «fit» y pantalla completa. App: «fit» y completa. Con letra grande
  la hoja «fit» crece hasta completa y se desliza.
- **Disposición.** Web: botones en fila a la derecha. App: el principal a lo ancho en el pie, encima
  del teclado; lo secundario a la izquierda de la cabecera.
- **Lector.** Web: `dialog` con su título; la equis dice «Close». App: foco en el título al abrir;
  el primer campo se enfoca solo si la hoja es de escribir.
- **Solo en la app.** Que la hoja suba con el teclado y el cierre con el gesto atrás de Android.
- **Solo en la web.** `size`, `scroll` y la ranura de la barra flotante dentro de `full`.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo.

## Fallos de la web vistos

- La equis de `ui/dialog` dice «Close» en el lector (`sr-only`), en inglés.
- En `full`, la cabecera se apila bajo 768 px y las acciones de `headerActions` pueden ocupar dos
  líneas: el título queda arriba solo.

## Dudas abiertas

- ¿`full` es `presentation: "modal"` o una hoja de altura completa? Si tiene páginas dentro, modal
  (ola G, decisión 5).
