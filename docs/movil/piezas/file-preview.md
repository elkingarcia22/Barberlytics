# FilePreview en móvil

## Pieza web actual

`src/components/upload/FilePreview.tsx`. La ficha de un archivo: icono por tipo, nombre y tamaño.
Tres formas: `card` (`p-4`, `rounded-xl`, icono de 24), `row` (`p-3`, `rounded-lg`, icono de 20) y
`compact` (píldora de letra de 12). El tamaño y el tipo van en 10 px. Con `error`, borde y aviso rojos.

No hay versión nativa todavía. Va en la ola G.

**Fallos en la web.**
- La equis mide 16 px en `compact` y 28 en `row` y `card`, sin el toque de 44 con dedo.
- El tipo sale en inglés: `image`, `pdf`, `spreadsheet` (es la clave de `getFileKind`).
- La letra de 10 px se lee mal en un teléfono.

## Cómo lo resuelven otros

### Apple · Quick Look
<https://developer.apple.com/documentation/quicklook>
- La vista previa del sistema para documentos, imágenes y PDF.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Fila con icono delante, dos líneas y acción detrás.

### Expo · Sharing
<https://docs.expo.dev/versions/latest/sdk/sharing/>
- Abre la hoja de compartir del sistema con el archivo; desde ahí se puede «Abrir en…».

### Ant Design Mobile · ImageUploader
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md>
- `onPreview` al tocar la miniatura y `deletable` para la equis.

## Decisión para Vaho

La matriz acierta: es la misma ficha.

- **Medidas.** `row` de 56 pt con icono de 24; nombre de 17 y detalle de 13; equis de 24 con toque de 44.
- **Al tocar.** Una foto abre el visor de pantalla completa. Un documento abre la hoja de compartir.
- **Estados.** Normal, con error y desactivada. Suma «subiendo», con `UploadProgress` en la fila.
- **Disposición.** `row` a lo ancho; `compact` en una fila con scroll; `card` solo en rejilla de fotos.
- **Lector.** Se lee «Recibo.pdf, 1,2 MB, PDF». La equis dice «Quitar Recibo.pdf».
- **Solo en la app.** Abrir con el sistema y el estado «subiendo».
- **Solo en la web.** El borde de hover y el `title` con el nombre entero.

## Diferencias con la matriz

Ninguna. Quick Look no viene en Expo: hasta que haga falta, la hoja de compartir lo cubre.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Un archivo se describe con `uri`, `size` y `type`; no hay `File`. El peso lleva coma decimal.

## Dudas abiertas

- ¿Hace falta un módulo propio de Quick Look? Solo si los adjuntos llegan al teléfono.
- Los 56 pt y la letra de 13 son de Vaho, no de una página concreta.
