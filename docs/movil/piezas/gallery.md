# Gallery en móvil

## Pieza web actual

`src/components/media/Gallery.tsx`. Junta un `SectionHeader` y un `ImageGrid`, separados 24 px, y pone
`EmptyGalleryState` si no hay fotos. No la usa ninguna pantalla del producto; la reserva tiene su propio
visor (`GalleryViewer`). Bajo 640 px la rejilla cae a **una** columna de tarjetas `aspect-video`.

No hay versión nativa. Está decidida en la ola G, para cuando se pida.

## Cómo lo resuelven otros

### Apple HIG · Collections
<https://developer.apple.com/design/human-interface-guidelines/collections>
- Rejilla o fila estándar para contenido de imagen. Tocar elige, mantener edita, deslizar desplaza.
- Para texto, mejor una lista que una colección.

### Android · Listas y rejillas en Compose
<https://developer.android.com/develop/ui/compose/lists>
- `LazyVerticalGrid` con columnas fijas o adaptables; carga solo lo visible.

### Android · Selector de fotos
<https://developer.android.com/training/data-storage/shared/photopicker>
- El sistema muestra las fotos como miniaturas cuadradas en rejilla.

### Ant Design Mobile · ImageViewer
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/image-viewer/index.en.md>
- Se toca la miniatura y se abre el visor; `ImageViewer.Multi` pasa a las demás deslizando.

## Decisión para Vaho

Confirmo la matriz: rejilla de tres con visor a pantalla completa. Es lo que hacen Fotos y el selector
de Android.

- **Medidas.** Título de sección de 20 pt. Tres columnas cuadradas con 2 pt de hueco: unos 122 pt por
  miniatura en 375. Cinco columnas en tablet.
- **Al tocar.** Tocar abre `media-preview`. Mantener pulsado entra en modo selección y vibra.
- **Estados.** Cargando (skeleton de miniaturas), con fotos, vacía y en selección. Sin «desactivada».
- **Disposición.** Sin texto sobre la miniatura: título y datos viven en el visor.
- **Lector.** `imagebutton` con el `alt` y «Foto 3 de 12».
- **Solo en la app.** Visor, selección con pulsación larga y compartir con la hoja del sistema.
- **Solo en la web.** `columns`, `variant` y la acción del `SectionHeader` en la misma fila.

## Diferencias con la matriz

Ninguna en clase ni ola. Una corrección a la web compacta: la matriz dice «rejilla de tres», pero hoy la
web pone **una** columna bajo 640 px (`grid-cols-1`). Para que la web chica haga lo de la app, la rejilla
debe pasar a `grid-cols-3` con `compact` por debajo de 640.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La acción va junto al título de la sección, donde se ve.

## Dudas abiertas

- ¿Quién pide la galería primero: fotos de cortes del barbero o fotos del local en la reserva?
- Las 2 pt de hueco vienen de Fotos de iOS, de memoria: no lo vi en ninguna página.
