# ImportCsvPanel en móvil

## Pieza web actual

`src/components/upload/ImportCsvPanel.tsx`. Una `Card` con `p-6`: cabecera con icono de 24 y título
de 18, `UploadZone` de 160 px de alto, luego `FilePreview` en fila, `UploadProgress` y una `Table` con las
primeras filas en letra de 12 (cabecera de 10 en mayúsculas). Pie con `actions` a la derecha.

Solo web.

**Fallos en la web.**
- La zona sale en inglés: no le pasa `idleText` y `UploadZone` dice «Drag and drop files here or click to browse».
- Los textos propios van fijos en español, fuera de `useT`: en inglés no se traducen.
- Títulos con mayúscula en cada palabra: «Importar Datos», «Previsualización de Datos».
- En 375 px la tabla de vista previa desborda y no tiene scroll lateral propio.

## Cómo lo resuelven otros

### Apple HIG · File management
<https://developer.apple.com/design/human-interface-guidelines/file-management>
- Usar el navegador de archivos del sistema salvo motivo fuerte.

### Polaris · Drop zone
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/drop-zone.mdx>
- Arrastrar o pulsar «Agregar archivo»; validar tipo y tamaño antes de soltar.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Barra determinada mientras se sabe cuánto va.

### Expo · DocumentPicker
<https://docs.expo.dev/versions/latest/sdk/document-picker/>
- Selector de Archivos del sistema, por tipo MIME.

## Decisión para Vaho

La matriz acierta: solo web. Importar un CSV y revisar columnas es trabajo de escritorio.

- **Medidas.** La app no lo pinta.
- **Al tocar.** En la app no hay importación: la pantalla dice «Importa desde la web».
- **Estados.** La app solo tiene el aviso; los estados de carga son de la web.
- **Disposición.** En la web bajo 1024 px, pantalla completa con la tabla con scroll lateral.
- **Lector.** La app lee el aviso como texto normal.
- **Solo en la app.** El aviso que manda a la web.
- **Solo en la web.** Todo el flujo: zona, progreso, vista previa en tabla y acciones.

## Diferencias con la matriz

Ninguna. En la web en pantalla chica, la vista previa debería ser una lista de tarjetas por fila.

## Dudas abiertas

- ¿Quién importaría desde el teléfono un CSV que le llegó por correo? La ola I lo plantea; sin uso real aún.
