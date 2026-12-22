# MediaPreview en móvil

## Pieza web actual

`src/components/media/MediaPreview.tsx`. Vista previa **en línea** de un elemento: recuadro de 240 px
de alto mínimo y 600 de máximo (`object-contain`), título de 18, datos de 12 y descripción de 14. Las
acciones van a la derecha y bajan bajo el texto por debajo de 768 px. No hay zoom, ni pantalla completa,
ni gestos. Sin elemento, pinta un `EmptyState`.

No hay versión nativa. La reserva usa `GalleryViewer` (un `Dialog` con `Carousel`, flechas y miniaturas).

## Cómo lo resuelven otros

### Apple HIG · Scroll views
<https://developer.apple.com/design/human-interface-guidelines/scroll-views>
- Si permites zoom, pon escala mínima y máxima razonables.

### Apple HIG · Image views
<https://developer.apple.com/design/human-interface-guidelines/image-views>
- Cuidado con el texto sobre imágenes: contraste o capa de fondo.

### Material 3 · Carousel (pantalla completa)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Carousel.md>
- La estrategia de pantalla completa muestra un elemento de borde a borde.

### Ant Design Mobile · ImageViewer
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-viewer/index.en.md>
- Visor con `maxZoom` de 3 por defecto, pie propio (`renderFooter`) y varias fotos con `Multi`.

## Decisión para Vaho

La matriz pide «visor con pellizco y deslizar para cerrar». Es un cambio de forma, no de tamaño: la web
de hoy es una vista en línea, no un visor.

- **Medidas.** Foto a pantalla completa sobre negro. Cerrar de 44 pt arriba. Pie con título de 17 y
  datos de 15.
- **Al tocar.** Pellizcar hasta 3×, doble toque alterna, deslizar de lado pasa y deslizar abajo cierra.
- **Estados.** Cargando, con imagen, acercada, sin vista previa y sin conexión.
- **Disposición.** Ruta `fullScreenModal`. Un toque esconde y muestra el pie y las acciones.
- **Lector.** «Foto 2 de 5, corte degradado»; deslizar arriba o abajo con VoiceOver pasa de foto.
- **Solo en la app.** Zoom, cerrar deslizando y compartir.
- **Solo en la web.** `emptyState` y acciones en fila.

## Diferencias con la matriz

La clase y la ola valen. El esfuerzo M se queda corto si además sustituye a `GalleryViewer`: zoom con
Gesture Handler, varias fotos y lector ajustable. Propongo **L** si se junta con el visor de la reserva.
También propongo partir la pieza: la vista en línea de hoy se queda «igual» y el visor es pieza nueva.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Es un modal transparente, no `fullScreenModal`: al bajar la foto se ve la pantalla de atrás.
- Comparte la dirección con `Share` de React Native. Compartir el archivo pide `expo-sharing`, que no está instalado.

## Dudas abiertas

- El 3× de zoom sale de Ant Design Mobile; Fotos de iOS no publica su máximo.
- El doble toque para alternar zoom lo pongo de memoria (Fotos); no lo vi escrito en una guía.
