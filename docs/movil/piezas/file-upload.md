# FileUpload en móvil

## Pieza web actual

`src/components/upload/FileUpload.tsx`. Un `Button` `outline` de 40 px que abre un `<input type="file">`
oculto. Valida `accept`, `multiple`, `maxFiles` y `maxSizeMB`. Lista lo elegido en filas de letra de 12
con una equis para quitar. Error y ayuda debajo, en 12 px.

No hay versión nativa todavía. Está decidida en la ola I.

**Fallos en la web.**
- Textos en inglés: «Choose file», «Add more» e «Invalid file selection».
- La equis de quitar mide 20 px y no recibe el toque de 44.
- El `label` no está ligado al botón: el lector no lo dice al llegar a él.

## Cómo lo resuelven otros

### Apple HIG · Privacy
<https://developer.apple.com/design/human-interface-guidelines/privacy>
- Pedir permiso solo cuando hace falta y en el momento en que se usa.

### Expo · ImagePicker
<https://docs.expo.dev/versions/latest/sdk/imagepicker/>
- Abrir la galería no pide permiso. `selectionLimit` acota cuántas.
- La selección múltiple y el recorte se excluyen.

### Android · Photo picker
<https://developer.android.com/training/data-storage/shared/photo-picker>
- Hoja del sistema, media o completa, que da acceso solo a lo elegido.
- Filtra por número, tipo y tamaño.

### Ant Design Mobile · ImageUploader
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md>
- `capture` abre la cámara directo; `maxCount` esconde el botón al llegar al tope.

### Expo · DocumentPicker
<https://docs.expo.dev/versions/latest/sdk/document-picker/>
- El selector de Archivos para CSV y PDF.

## Decisión para Vaho

La matriz acierta: es nativa.

- **Medidas.** Botón de 44 pt (48 dp), letra de 17; filas de archivo de 56 con equis tocable en 44.
- **Al tocar.** Con `allowCamera`, una hoja de acciones: «Tomar foto», «Elegir de Fotos». Si no, el
  selector directo.
- **Estados.** Vacío, elegido, archivo inválido, subiendo y sin conexión. Cancelar no es error.
- **Disposición.** El botón a lo ancho; la lista debajo, en una columna.
- **Lector.** El botón dice qué elige («Elegir foto del corte»). Cada archivo, su nombre.
- **Solo en la app.** La hoja «Tomar foto o elegir», el selector del sistema y el archivo como `uri`.
- **Solo en la web.** El `<input>` con `accept` y `capture`.

## Diferencias con la matriz

Ninguna. Repito de la ola I: los seis `<input type="file">` sueltos de `features` deberían pasar a esta pieza.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Es controlada: `files` y `onFilesChange`, con el mismo `FileItem` de los adjuntos.
- La validación es la de la web (`src/components/upload/uploadUtils.ts`), compartida.
- Una foto que pasa del tope se reduce sola, de 2048 a 800 de ancho, antes de rechazarla.
- No sube nada: quien la usa sube y marca cada archivo.

## Dudas abiertas

- No vi en Expo si `DocumentPicker` filtra por tamaño; la validación se hace al volver.
