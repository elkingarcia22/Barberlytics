# DrawerShell en móvil

## Pieza web actual

`src/components/overlays/DrawerShell.tsx`, sobre `ui/sheet`. Cajón lateral de 384 a 1280 px
(`size`, por defecto 448), con cabecera (título, descripción, `leading`, `headerActions`), cuerpo con
relleno de 16 y pie con las acciones en fila a la derecha. La equis es un botón de 28 px. Bajo
1024 px sube desde abajo: pegado a los bordes, esquinas de 16, asa para arrastrar y hasta el alto
menos 64 px. Ahí el foco va a la hoja y no al primer campo. Se usa en 27 archivos.

No hay pieza nativa propia: en la app es una ruta con `sheetScreenOptions` (`bottom-sheet`).

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Dos alturas: media y completa. La media muestra lo más importante; la redacción de Mail va solo
  a altura completa.
- Asa si cambia de altura, que también funciona con VoiceOver.
- Deslizar abajo cierra; con cambios sin guardar, hoja de acciones para confirmar.
- Cancelar a la izquierda y Hecho a la derecha. Una sola hoja a la vez.

### Apple HIG · Modality
<https://developer.apple.com/design/human-interface-guidelines/modality>
- Tareas cortas; si hay subvistas, un solo camino. Un título que nombre la tarea.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Hoja modal sobre un velo, con media altura al 50 %. El asa mide 48 dp y TalkBack la usa para
  subir y bajar.

### Polaris · Sheet
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/sheet.mdx>
- En pantalla chica entra desde abajo; en grande, desde la derecha. Lo mismo que hace Vaho.

## Decisión para Vaho

La matriz acierta: hoja del sistema con alturas, o pantalla modal si el contenido tiene páginas.

- **Medidas.** Web: de 384 a 1280 px de ancho y equis de 28 que con dedo llega a 44. En pantalla
  chica, esquinas de 16 y hasta el alto menos 64. App: hoja con esquinas de 24, asa del sistema y
  botones de cabecera de 44 pt.
- **Al tocar.** Web: equis, Esc o clic fuera; en pantalla chica, arrastrar el asa hacia abajo. App:
  arrastrar entre alturas y hacia abajo cierra. Con cambios, pregunta «¿Descartar cambios?».
- **Estados.** Web: abierto, cargando con skeleton y no modal. App: media altura, completa, cargando,
  con cambios sin guardar y con el teclado arriba.
- **Disposición.** Web: a la derecha en escritorio y abajo bajo 1024 px; pie en fila a la derecha.
  App: abajo; para mirar, media y completa; para editar, solo completa, con el principal en el pie.
- **Lector.** Web: `dialog` con su título; la equis dice «Close». App: el título se anuncia al abrir;
  «Cancelar» o «Cerrar» con texto, a la izquierda en iOS.
- **Solo en la app.** `detents`, `dirty`, URL propia y el gesto atrás de Android.
- **Solo en la web.** `side`, `size`, `modal`, `overlayClassName`, `contentStyle` y
  `onInteractOutside`.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo.

## Fallos de la web vistos

- La equis de `ui/sheet` dice «Close» en el lector (`sr-only`), en inglés.
- La web chica no tiene media altura: siempre sube hasta donde mida el contenido.

## Dudas abiertas

- ¿Qué cajones son «mirar» (media y completa) y cuáles «editar» (completa)? Lo marca cada ficha.
- En Android la `formSheet` no pinta cabecera: la cabecera va dentro del contenido. Falta probarlo en
  un teléfono.
