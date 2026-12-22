# UploadZone en móvil

## Pieza web actual

`src/components/upload/UploadZone.tsx`. Zona de 160 px de alto como mínimo, borde punteado de 2 px,
`rounded-xl` y `p-6`. Icono de 24 en un círculo y texto de 14. Al arrastrar encima crece a `scale-[1.01]`.
También se abre con clic, Intro o espacio. Lo elegido sale en píldoras de 12 px. Dos usos: marca y perfil.

Solo web.

**Fallos en la web.**
- Textos por defecto en inglés: «Drag and drop files here or click to browse» y «Drop files here...».
- Con dedo dice «arrastra», que no se puede hacer en un teléfono.
- La equis de cada píldora mide 12 px y no recibe el toque de 44.

## Cómo lo resuelven otros

### Apple HIG · Drag and drop
<https://developer.apple.com/design/human-interface-guidelines/drag-and-drop>
- Siempre hay que dar otra forma de hacer lo que se arrastra.

### Polaris · Drop zone
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/drop-zone.mdx>
- Arrastrar o pulsar «Agregar archivo» en cualquier punto de la zona; se enfoca con teclado.

### Android · Photo picker
<https://developer.android.com/training/data-storage/shared/photo-picker>
- En el teléfono, el camino es el selector del sistema.

### Ant Design Mobile · ImageUploader
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-uploader/index.en.md>
- Para móvil, un cuadro «+» que se toca, sin zona de soltar.

## Decisión para Vaho

La matriz acierta: solo web. En la app es el botón de `file-upload`.

- **Medidas.** La app usa el botón de 44 pt de `file-upload`, a lo ancho.
- **Al tocar.** Tocar abre el selector o la hoja «Tomar foto o elegir». No hay arrastrar.
- **Estados.** Los de `file-upload`: vacío, elegido, inválido y subiendo. No hay «arrastrando».
- **Disposición.** El botón a lo ancho y la lista debajo.
- **Lector.** El botón dice qué elige; no hay zona que anunciar.
- **Solo en la app.** La cámara y el selector del sistema desde el mismo botón.
- **Solo en la web.** Arrastrar y soltar, el barrido de hover y el estilo de IA.

## Diferencias con la matriz

Ninguna. En la web por debajo de 1024 px, el texto debe decir «Toca para elegir» sin mencionar arrastrar.

## Dudas abiertas

- En tableta con teclado y ratón sí se arrastra. ¿Se conserva la zona en tableta horizontal?
