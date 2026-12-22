# ActionTile en móvil

## Pieza web actual

`src/components/utility/ActionTile.tsx`. Tarjeta pulsable `rounded-2xl` con borde, `p-3` y `gap-3`.
En `row`: icono delante, título seminegrita de 14, pista de 12 y flecha que se mueve al pasar el puntero.
En `stacked`: apilada para rejilla. Tonos `default`, `dashed` y `accent`. Con `href`, es un enlace. 10
usos en 7 archivos, casi todos de la reserva.

No hay versión nativa todavía. Va en la ola G.

## Cómo lo resuelven otros

### Apple HIG · Buttons
<https://developer.apple.com/design/human-interface-guidelines/buttons>
- Zona de toque de 44 × 44 pt como mínimo y estado pulsado visible.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- La flecha a la derecha dice que la fila lleva a otro sitio.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta pulsable con ripple; `outlined` con borde de 1 dp y radio `CornerMedium`.

### Polaris · Card
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- Agrupa conceptos y tareas para leerlos de un vistazo; la acción va en la cabecera, una sección o el pie.

## Decisión para Vaho

La matriz acierta: es la misma tarjeta pulsable.

- **Medidas.** 56 pt de alto como mínimo, título de 17, pista de 15, `rounded-2xl`, flecha de 16.
- **Al tocar.** Pulsado en el fondo en iOS y ripple en Android. Sin escala ni háptico.
- **Estados.** Reposo, pulsado y desactivado. No hay «encima»: la flecha no se mueve.
- **Disposición.** `row` a lo ancho, una debajo de otra. `stacked` en rejilla de dos columnas.
- **Lector.** Botón con el título como nombre y la pista como `accessibilityHint`.
- **Solo en la app.** El ripple de Android y `href` como `Link asChild` de Expo Router.
- **Solo en la web.** El hover del borde, la flecha que se mueve y `type="submit"`.

## Diferencias con la matriz

Ninguna. En la web el lector junta título y pista en un solo nombre largo; la app los separa.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- En `stacked` ocupa la mitad del ancho y crece si está sola.

## Dudas abiertas

- Los 56 pt y la letra de 15 son de Vaho (ola B), no de una página concreta.
