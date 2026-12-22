# AttentionStrip en móvil

## Pieza web actual

`src/components/feedback/AttentionStrip.tsx`. Franja `rounded-2xl` de unos 52 px (relleno de 10 arriba y
abajo): filete de tono, disco de 32, cifra de 12,5 en negrita y detalle de 11. Los `AttentionAction` son
botones de 32 con icono, nombre, cifra y flecha, con tooltip (`hint`) y `aria-pressed`. No llevan
`data-slot="button"`: con dedo no crecen a 44. Usos: Inicio y reacomodo del calendario.

## Cómo lo resuelven otros

### Apple HIG · Feedback
<https://developer.apple.com/design/human-interface-guidelines/feedback>
- El estado va de forma pasiva y no solo con color.

### Material 3 · Chips (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Chips de 32 dp con toque de 48. `singleLine` y un scroll horizontal para una sola fila.

### Fluent 2 iOS · Card nudge
<https://fluent2.microsoft.design/components/ios/core/cardnudge/usage>
- Arriba del contenido, bajo la barra, con una acción corta. Se descarta deslizando.

### Polaris · Banner
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/banner.mdx>
- Lo crítico primero; en pantallas chicas el icono puede irse.

## Decisión para Vaho

Igual, con la API de la web. Cambia la forma de acomodarse y el `hint`.

- **Medidas.** Franja de 64 pt como mínimo, disco de 36, letra de 15 y 13. Chips de 36 tocables en 44.
- **Al tocar.** Tocar un motivo filtra o hace `push`; la fila de motivos se desliza de lado.
- **Estados.** Cinco tonos, encendido, pulsado y letra grande.
- **Disposición.** Dos filas: cifra arriba, motivos debajo en scroll horizontal.
- **Lector.** «Sin confirmar, 4, botón»; `hint` como pista; tono dicho en palabra.
- **Solo en la app.** El `hint` como pista del lector.
- **Solo en la web.** Tooltip, flecha animada y `className`.

## Diferencias con la matriz

Ninguna en clase ni ola. Dos arreglos para la web: el `AttentionAction` debe crecer a 44 con dedo (sumar
`data-slot="button"` o un `::after`), y su `hint` no se ve sin puntero.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Las mismas medidas de la decisión. El motivo encendido se rellena con el primario.

## Dudas abiertas

- La franja no se descarta deslizando, como el card nudge de Fluent: es estado, no sugerencia. ¿De acuerdo?
- ¿Convive con `attention-center` en la misma pantalla del teléfono?
