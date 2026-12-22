# MetricCard en móvil

## Pieza web actual

`src/components/charts/MetricCard.tsx`. La cifra del producto (59 usos). 24 px de relleno, `rounded-2xl`,
acento de 3 × 16 px, título de 14, icono en un chip de 24, cifra de 26 en extranegrita, píldora de
variación y pie de 12. El icono de información (14 px) abre un tooltip. Con `onOpen`, toda la tarjeta es
un botón que abre su cajón.

No hay versión nativa todavía. La matriz la deja igual (ola F).

## Cómo lo resuelven otros

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- El dato importante se ve sin tocar; la gráfica pequeña dentro de un botón lleva una sola etiqueta.

### Apple HIG · Charting data
<https://developer.apple.com/design/human-interface-guidelines/charting-data>
- Un titular que resume (Tiempo) y el detalle cuando se pide, en otra vista.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta pulsable con ripple al 20 %; el contenido de dentro cuida su propia accesibilidad.

### Android · Accesibilidad
<https://developer.android.com/guide/topics/ui/accessibility/apps>
- 48 × 48 dp para todo lo que se toca: el icono de información no puede quedarse en 14.

### Polaris Viz
<https://github.com/Shopify/polaris-viz>
- La tarjeta pone la cifra; la línea pequeña va con `accessibilityRole="image"` y su etiqueta.

## Decisión para Vaho

Se conserva la pieza y su API. Cambian la medida, el `hint` y la lectura.

- **Medidas.** Relleno de 16 pt y `rounded-2xl`. Título de 15, cifra de 28 y pie de 13. El icono de
  información se toca en 44.
- **Al tocar.** Con `onOpen`, toda la tarjeta se pulsa (fondo, sin escala) y abre la hoja de detalle.
  El icono de información abre una alerta del sistema.
- **Estados.** Cargando, sin medición («Sin datos», sin píldora), cifra larga que baja de tamaño y letra
  grande (la gráfica de al lado pasa abajo).
- **Disposición.** Dos por fila si las cifras son cortas; una por fila con letra grande o con gráfica.
- **Lector.** Una sola lectura: «Ventas de hoy, 840.000 pesos, 12 % más que ayer, bueno».
- **Solo en la app.** La alerta del `hint` y la hoja de detalle a media altura.
- **Solo en la web.** El tooltip del `hint`, el anillo al pasar el ratón y el foco de teclado.

En la web de pantalla chica es la misma; con dedo, el tooltip se abre al tocar el icono.

## Diferencias con la matriz

Ninguna en clase ni ola. Un ajuste: el botón de información de la web mide 14 px y con dedo necesita el
`::after` de 44 que ya usa `Button`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La cifra mide lo que quepa entre 28 y 15, según el ancho de la tarjeta.
- El `hint` se queda como aviso del sistema: también lo usan tarjetas sin detalle.

## Dudas abiertas

- ¿El `hint` cabe en la hoja de detalle y sobra la alerta?
