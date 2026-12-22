# EmptyState en móvil

## Pieza web actual

`src/components/feedback/EmptyState.tsx`. Tres variantes. `default`: `Card` con borde punteado de 2 px,
relleno de 48, `GlassIcon` de 64 (`aria-hidden`), título `h3` de 18 en negrita y texto de 14. `filtered`:
sin tarjeta ni ilustración, letra de 14. `inline`: línea punteada `rounded-xl` con la acción al lado.
Nativa: `apps/mobile/src/vaho/feedback/EmptyState.tsx`, baldosa de 56 pt, `Heading` de nivel 4 (20 pt),
texto de 15, sin variantes.

## Cómo lo resuelven otros

### Apple · ContentUnavailableView
<https://developer.apple.com/documentation/swiftui/contentunavailableview>
- Título con icono, descripción y acciones; también `.search` para una búsqueda sin resultados.

### Ant Design Mobile · ErrorBlock
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/error-block/index.en.md>
- Imagen de 100 px, o de 200 a página completa. Estados `empty`, `disconnected` y `busy`.

### Polaris · Empty state
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/empty-state.mdx>
- Una sola acción principal con verbo y nombre. La ilustración es decorativa.

### Atlassian · Empty state
<https://atlassian.design/components/empty-state/usage>
- Ilustración opcional y fuera si no cabe. Tono según el caso.

## Decisión para Vaho

Igual. La app ya tiene la base; le faltan las variantes `filtered` e `inline`.

- **Medidas.** Baldosa de 56, título de 20, texto de 15, relleno de 24 y 40.
- **Al tocar.** Solo la acción, un `Button` de 44 pt.
- **Estados.** Vacío hoy; se suman `filtered` (sin icono, «Quitar filtros») e `inline` (línea punteada).
- **Disposición.** Centrado en el hueco de la lista, sin tarjeta.
- **Lector.** Título con `role="heading"`; el icono no se anuncia.
- **Solo en la app.** Sin borde en pantalla completa y baldosa en vez de cristal.
- **Solo en la web.** `iconTone` con cristal y el borde punteado.

## Diferencias con la matriz

Ninguna en clase. La nativa debe sumar `variant` para cumplir «igual»: hoy solo pinta `default`.

## Dudas abiertas

- Material 3 no tiene pieza de vacío: no encontré una página de Material que abrir.
- ¿El caso «sin conexión» de ErrorBlock lo cubre `EmptyState` o una pieza aparte?
