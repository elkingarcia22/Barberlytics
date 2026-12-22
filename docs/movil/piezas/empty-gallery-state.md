# EmptyGalleryState en móvil

## Pieza web actual

`src/components/media/EmptyGalleryState.tsx`. Un `EmptyState` con textos fijos: «Sin elementos
multimedia» y una línea sobre subir archivos. Caja con borde punteado de 2 px, fondo `muted/30`,
relleno de 48 y 300 px de alto como mínimo. Icono `GlassIcon` de 64, título `h3` de 18 en negrita,
descripción de 14 (384 px como tope) y una acción. Lo pinta `Gallery`, que hoy no usa ninguna pantalla.

La app ya tiene `EmptyState` (`apps/mobile/src/vaho/feedback/EmptyState.tsx`): icono en caja de 56,
título `Heading` 4 y relleno de 24 × 40.

## Cómo lo resuelven otros

### Apple HIG · Writing
<https://developer.apple.com/design/human-interface-guidelines/writing>
- Da pasos claros en una pantalla vacía y, si se puede, un botón para darlos. Lo vacío es temporal: no
  pongas ahí nada crucial.

### Apple HIG · Loading
<https://developer.apple.com/design/human-interface-guidelines/loading>
- Mientras carga, muestra marcadores de contenido, no una pantalla vacía.

### Ant Design Mobile · ErrorBlock
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/error-block/index.en.md>
- Ilustración de 100 px, o de 200 a página completa, con estados `empty`, `disconnected` y `busy`.

### Polaris · Empty state
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/empty-state.mdx>
- Explica el beneficio, una sola acción principal y nunca culpa a quien no ha empezado.

### Atlassian · Empty state
<https://atlassian.design/components/empty-state/usage>
- Ancho `wide` de 464 px o `narrow` de 304; ilustración opcional y de tono neutro.

## Decisión para Vaho

Igual: es `EmptyState` con textos propios. En la app no lleva caja punteada, porque el vacío ocupa el
hueco de la galería y no hace falta otra caja.

- **Medidas.** Web: caja de 300 px de alto, relleno de 48, icono de 64, título de 18. App: sin caja,
  relleno de 24 × 40, icono en caja de 56, título de 20 y descripción de 17.
- **Al tocar.** Web: solo se toca la acción, con clic. App: la acción es un `Button` de 44 pt; tocar el
  resto no hace nada.
- **Estados.** Web: vacío y nada más. App: vacío, cargando con `Skeleton` y sin conexión, que cambia el
  texto.
- **Disposición.** Web: caja punteada en el sitio de la rejilla. App: centrado en el hueco que deja la
  galería, a lo ancho.
- **Lector.** Web: el título es `h3` fijo y el icono no tiene nombre. App: el título es encabezado, el
  icono se oculta y la acción dice qué sube.
- **Solo en la app.** Ofrecer «Tomar foto» y «Elegir de la galería», porque las fotos están en el
  teléfono.
- **Solo en la web.** El borde punteado, que en la web sugiere soltar archivos encima.

## Diferencias con la matriz

Ninguna en clase ni ola. Como `Gallery` no tiene usos en el producto, va al final de la ola B.

## Fallos de la web vistos

- Los textos por defecto están escritos a mano, sin `t()`: en inglés siguen saliendo en español.
- «No se han encontrado recursos» es impersonal y usa «recursos»; la voz pide tuteo y palabras de
  barbería.
- El relleno de 48 a 375 px deja la descripción en una columna de unos 270.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Las acciones se pasan con `onTakePhoto` y `onPickPhoto`. Sin ellas, `action` recibe otra.
- Abrir la cámara o las fotos pide `expo-image-picker`, que llega con la ola I.

## Dudas abiertas

- ¿Qué texto llevan los dos botones de la app? Depende de `camera-capture` (ola I).
