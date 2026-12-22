# Accordion en móvil

## Pieza web actual

`src/components/ui/accordion.tsx`, sobre Radix. Cada `AccordionItem` lleva una línea debajo; el
disparador es la fila entera con letra de 14, `py-2.5` (unos 40 px) y un chevrón de 16 que cambia de
abajo a arriba. El contenido entra con `animate-accordion-down`. `type` «single» o «multiple» lo decide
quien la usa.

En la app: `apps/mobile/src/vaho/data-display/Collapsible.tsx` (`Accordion`). Una tarjeta con borde y
radio de 16; cada fila mide 48 pt como mínimo, letra de 17 y `summary` a la derecha mientras está
cerrada. `single` por defecto. Vibra con `selection` al abrir y el contenido entra con un fundido de
180 ms, quieto con «Reducir movimiento».

## Cómo lo resuelven otros

### Apple HIG · Disclosure controls
<https://developer.apple.com/design/human-interface-guidelines/disclosure-controls>
- Lo más usado arriba y siempre visible; lo avanzado, oculto. La etiqueta dice qué se esconde.
- El triángulo apunta hacia dentro cerrado y hacia abajo abierto.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Material no tiene acordeón. Usa filas de lista con sus estados y listas por secciones.

### Ant Design Mobile · Collapse
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md>
- `accordion` para abrir solo uno; el chevrón gira solo y cada panel puede ir apagado.

### Polaris · Collapsible
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/utilities/collapsible.mdx>
- Para lo de menos prioridad, nunca para esconder errores. El botón lleva `aria-expanded` y
  `aria-controls`.

## Decisión para Vaho

La matriz acierta: misma pieza, con medidas de dedo.

- **Medidas.** Web: filas de unos 40 px, letra de 14 y chevrón de 16. App: filas de 48 pt, letra de 17 y
  tarjeta con radio de 16.
- **Al tocar.** Web: clic o Intro y espacio en el disparador. App: tocar la fila entera, con vibración
  de selección.
- **Estados.** Web: abierto, cerrado, encima y apagado. App: abierto y cerrado con `summary`; no hay
  encima ni apagado.
- **Disposición.** Web: filas sueltas con línea debajo. App: una tarjeta con las filas dentro.
- **Lector.** Web: `button` con `aria-expanded` dentro de un encabezado. App: `role="button"` con
  `accessibilityState.expanded` y el resumen en la etiqueta.
- **Solo en la app.** `summary` visible cerrado, la vibración y `single` por defecto.
- **Solo en la web.** El subrayado al pasar el ratón y el control con `value` y `onValueChange`.

## Diferencias con la matriz

Ninguna en clase ni ola. La app pierde `disabled`, que la ola B pedía igual que en la web.

## Fallos de la web vistos

- El disparador mide unos 40 px de alto: por debajo de 44 para el dedo en pantalla chica.

## Dudas abiertas

- La ola B pedía animar la altura en `duration.normal`; la app hace un fundido de 180 ms. ¿Basta?
