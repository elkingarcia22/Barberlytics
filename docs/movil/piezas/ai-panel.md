# AIPanel en móvil

## Pieza web actual

`src/components/ai/AIPanel.tsx`. Tarjeta con fondo primario suave, icono de 20 y título de 18, acciones a la derecha y las tarjetas en una columna. Cargando, un giro de 32 con «Generando insights estratégicos…» en 96 px de alto; vacío, `EmptyState` sin borde. Se usa en el asistente del calendario.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/loading>
- Mostrar la forma del contenido mientras carga y no dejar la pantalla vacía.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta como contenedor de un tema, con el contenido accesible por separado.

### Polaris
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Las acciones fijas en la cabecera de la tarjeta; la del paso siguiente, al pie.

### Carbon
<https://carbondesignsystem.com/components/ai-label/usage/>
- Un contenedor hecho por IA se marca arriba a la derecha, con margen.

## Decisión para Vaho

- **Medidas.** Web: Tarjeta con relleno `p-card`, icono de 20 y título de 18. Cargando reserva 96 px de alto, con un giro de 32. App: A todo el ancho, con relleno de 16 pt, icono de 20 y título de 20. Las acciones de cabecera se tocan en 44.
- **Al tocar.** Web: La tarjeta no se pulsa. Las acciones de cabecera y pie son botones, con puntero y teclado. App: La tarjeta no se toca y sus acciones son botones. Tirar de la pantalla que la contiene vuelve a pedir los hallazgos.
- **Estados.** Web: Con contenido, cargando con giro y texto fijo, y vacío. El error lo pinta quien la usa. App: Con contenido, cargando con `Skeleton` en forma de tarjetas, vacío y error con «Reintentar».
- **Disposición.** Web: Tarjeta en la pantalla, con las acciones a la derecha del título y las tarjetas en una columna. App: A todo el ancho. Las acciones bajan debajo del título si no caben y el pie va a lo ancho.
- **Lector de pantalla.** Web: Un `div` sin rol; el título es `CardTitle` y la carga no se anuncia. App: El título es encabezado (`role="header"`). Al terminar de cargar, anuncia cuántos hallazgos hay.
- **Solo en la app.** Web: No existen en la web: la pieza no trae error ni reintento propios. App: `error` con `onRetry` dentro de la pieza y el anuncio del número de hallazgos.
- **Solo en la web.** Web: Las subpartes de `Card` (`CardHeader`, `CardFooter`) y el texto de carga fijo. App: No existen en la app: su `Card` es una sola pieza y la carga se ve con la forma, no con un texto.

## Diferencias con la matriz

Ninguna en clase (igual), ola (H) ni esfuerzo (M). Suma en la app el error con reintento dentro de la pieza.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `error` y `onRetry` van dentro de la pieza. Actualizar tirando es de la pantalla que la contiene.

## Dudas abiertas

- ¿El texto de carga fijo se quita también en la web, a favor del `Skeleton`?
- ¿Cuántas tarjetas como mucho muestra el panel en el teléfono antes de un «Ver todos»?
