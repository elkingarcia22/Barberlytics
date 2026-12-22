# AiAnalyzingState en móvil

## Pieza web actual

`src/components/ai-interaction/AiAnalyzingState.tsx`. La única espera de la IA. `panel` es un bloque de 300 px de alto como mínimo, con borde de degradado, chispa de 42, titular de 16 que entra con fundido y barra de 6 px con porcentaje. `inline` es una línea de 12,5 px con chispa de 18. Hoy no tiene usos en el producto.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Mensajes concretos de lo que pasa mientras genera, no «Procesando…», y dejar seguir usando la app.

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/loading>
- Indicador determinado si se sabe cuánto falta; si no, uno indeterminado con texto.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Determinado o indeterminado, con descripción para TalkBack; una sola forma por tipo de espera.

### Polaris
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/spinner.mdx>
- El giro dice que el pedido llegó y su etiqueta describe el estado en pocas palabras.

## Decisión para Vaho

- **Medidas.** Web: `panel` mide 300 px de alto como mínimo, con chispa de 42, titular de 16 y barra de 6. `inline` es una línea de 12,5 con chispa de 18. App: `panel` ocupa el hueco de la pantalla, con chispa de 42 pt y titular de 17. `inline` es una fila de 44 con chispa de 18 y letra de 15.
- **Al tocar.** Web: No se pulsa: es una espera. Mientras dura, el resto de la pantalla sigue respondiendo al puntero. App: No se toca ni vibra. La vibración llega con el resultado, no con la espera.
- **Estados.** Web: Con progreso, sin progreso y titular que cambia con un fundido. No tiene error ni terminado: los pinta quien la usa. App: Los mismos tres. Con «Reducir movimiento» el titular cambia sin fundido y el halo no late.
- **Disposición.** Web: `panel` centrado dentro de una tarjeta o un cajón; `inline` en la línea de una tarjeta que se rehace. App: `panel` centrado en el cuerpo de la pantalla o de la hoja; `inline` en la fila de la tarjeta que se rehace.
- **Lector de pantalla.** Web: `role="status"` con `aria-live="polite"`: lee cada titular nuevo en cuanto cambia. App: Anuncia el titular con `announceForAccessibility`, como mucho cada pocos segundos. La barra se lee como `progressbar` con su porcentaje.
- **Solo en la app.** Web: No existe en la web: no hay límite de anuncios y el lector oye cada cambio de titular. App: El límite de anuncios, para que VoiceOver no encadene titulares, y la barra sobre `Progress`, que escala con `transform`.
- **Solo en la web.** Web: El borde con el degradado de IA y el brillo `shimmer-mirror` que recorre el panel. App: No existe en la app: el brillo que recorre cuesta en el teléfono y el borde del degradado se queda quieto.

## Diferencias con la matriz

Ninguna en clase (igual), ola (H) ni esfuerzo (S). Absorbe a `ai-loader` en la app.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El titular nuevo se anuncia como mucho cada 3 segundos.
- El halo es el del orbe; el panel no lleva el brillo que recorre.

## Dudas abiertas

- ¿Cada cuántos segundos como máximo se anuncia un titular nuevo? Propongo 3.
- ¿El brillo `shimmer-mirror` se prueba con Reanimated o se queda fuera del todo?
