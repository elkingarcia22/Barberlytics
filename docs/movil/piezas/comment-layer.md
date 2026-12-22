# CommentLayer en móvil

## Pieza web actual

`src/components/comments/CommentLayer.tsx`. Envuelve la superficie que se revisa. Con el panel
abierto pinta los pins (avatar de 32 px con borde de 2, unos 40 px en total) y, en modo comentar, un
clic deja un pin en borrador con su caja de 288 px (`w-72`) al lado. Abajo, una pastilla dice «Haz clic
donde quieras comentar» con «Navegar» y `Esc`. `C` vuelve a comentar; `locate` describe ruta, módulo,
sección y elemento del clic.

No hay versión nativa. La matriz la deja **solo web** (revisión interna del equipo).

## Cómo lo resuelven otros

### Apple HIG · Context menus
<https://developer.apple.com/design/human-interface-guidelines/context-menus>
- En iOS el «tocar y mantener» del sistema ya es el gesto de los menús contextuales. Un segundo uso
  del mismo gesto sobre la pantalla entera chocaría con él.

### Material 3 · Bottom sheets
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- La hoja modal sobre un velo es la forma de pedir algo breve sin sacar a la persona de la pantalla.

### Figma · Guía de la app móvil
<https://help.figma.com/hc/en-us/articles/1500007537281>
- Figma sí deja comentar sobre el lienzo en el teléfono: se mantiene pulsado un punto. Responder y
  resolver se hace en una vista rápida, y la lista sale del menú «⋯».
- Funciona porque en Figma el lienzo es el documento: tocar no abre nada. En una pantalla de Vaho cada
  toque ya hace algo.

### Google Docs · Comentarios en Android
<https://workspaceupdates.googleblog.com/2020/06/new-comment-interface-android-google-docs-sheets-slides.html?hl=en>
- Comentar en el teléfono es una interfaz propia, más grande, con gestos para pasar de un comentario
  al siguiente. No se apoya en pins sobre el contenido.

## Decisión para Vaho

Se queda **solo web**. En la app, la opinión sobre una pantalla entra por la hoja de opinión de «Más»,
con la pantalla como `context` y la captura.

- **Medidas.** Web: pin de unos 40 px, caja de 288 px y pastilla de 40 de alto. App: la hoja de opinión,
  con campo de 44 pt (48 dp), letra de 17 y «Enviar» de 44.
- **Al tocar.** Web: clic donde se quiere comentar, `C` y `Esc`. App: no hay pin; mantener pulsado ya es
  el menú contextual de las filas.
- **Estados.** Web: navegar, comentar, borrador, hilo elegido, sin leer y resuelto. App: la hoja tiene
  escribiendo, enviando, enviado y error.
- **Disposición.** Web: capa encima de la pantalla y la caja junto al pin. App: hoja de abajo sobre la
  pantalla, que no se tapa con marcas.
- **Lector.** Web: cada pin es un botón con «autor: texto» y `aria-pressed`. App: la hoja dice su título
  y el campo, sin pins que recorrer.
- **Solo en la app.** La captura y la pantalla viajan solas con la opinión.
- **Solo en la web.** Pins con posición, `locate`, atajos y modo comentar.

## Diferencias con la matriz

Ninguna en clase. Figma demuestra que se puede comentar con el dedo, pero su lienzo no reacciona al
toque y el de Vaho sí. La revisión interna del equipo es en escritorio.

## Dudas abiertas

- Si el equipo un día revisa desde el teléfono, ¿basta con ver los hilos sin poder dejar pins?
