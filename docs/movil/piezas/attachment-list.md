# AttachmentList en móvil

## Pieza web actual

`src/components/upload/AttachmentList.tsx`. Pinta una colección de `FilePreview` con `gap-4`: `list`
(filas), `grid` (tarjetas en 1, 2 o 3 columnas según el ancho) o `compact` (píldoras que se envuelven).
Vacía, muestra `EmptyState` con `py-8`. `removable` pone la equis en cada archivo. Sin usos en
`features`.

No hay versión nativa todavía. Va en la ola G.

**Fallo en la web.** Las equis de quitar son `<button>` sin `data-slot`: no reciben el toque de 44 px.

## Cómo lo resuelven otros

### Apple HIG · Collections
<https://developer.apple.com/design/human-interface-guidelines/collections>
- Rejilla para lo que se reconoce por imagen; para texto, mejor una lista.
- Por defecto: tocar elige, mantener edita y deslizar desplaza.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Filas con el blanco táctil como alto mínimo.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas de dos líneas con el icono delante y la acción detrás.

### Ant Design Mobile · ImageUploader
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md>
- Fotos en rejilla con `columns`, `deletable` en cada una y `maxCount` que esconde el botón de subir.
- `showFailed` deja a la vista la que falló.

## Decisión para Vaho

La matriz acierta: es la misma colección.

- **Medidas.** Filas de 56 pt; miniaturas de foto en rejilla de 3 columnas; equis tocable en 44.
- **Al tocar.** Tocar abre el archivo. Mantener abre la hoja de acciones: abrir, compartir y quitar.
- **Estados.** Vacía, con archivos, uno con error y desactivada. Suma «subiendo» por archivo.
- **Disposición.** `list` en una columna. `grid` solo para fotos. `compact` en fila con scroll lateral.
- **Lector.** Cada archivo se lee «nombre, tamaño, tipo». La lista dice cuántos hay.
- **Solo en la app.** Mantener para la hoja de acciones y compartir con la hoja del sistema.
- **Solo en la web.** La rejilla de 3 columnas para documentos y las píldoras que se envuelven.

## Diferencias con la matriz

Ninguna en clase y ola. Bajaría el esfuerzo a S: es una `FlatList` de `FilePreview`. No se construye
hasta que una pantalla lo pida.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- En `grid`, lo que no es foto sale debajo en filas, con su nombre.

## Dudas abiertas

- El alto de 56 pt y las 3 columnas son de Vaho (ola D), no los vi en una página para este caso.
