# AILoader en móvil

## Pieza web actual

`src/components/ai-interaction/AILoader.tsx`. Espera de IA con tres formas: `inline` (giro de 16 y texto de 14), `block` (punteado, con tres barras) y `card` (tarjeta con icono de 40 y barra de 8). Cinco estados con texto fijo. Sin usos en el producto.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/loading>
- Decir qué pasa en concreto mientras se espera, no un texto genérico.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Una sola forma de indicador para cada tipo de espera en toda la app.

### Polaris
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/spinner.mdx>
- El giro es para esperas cortas y no sustituye a la carga de una página.

### Ant Design Mobile
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/loading/index.en.md>
- Dos esperas mínimas, puntos y giro, que toman el tamaño del texto de al lado.

## Decisión para Vaho

- **Medidas.** Web: `inline` con giro de 16 y letra de 14. `block` y `card` llevan relleno de 16 y 24 y barras de 8 a 10. App: No existe en la app: usa `AiAnalyzingState`, con `inline` en una fila de 44 pt y `panel` en el hueco.
- **Al tocar.** Web: No se pulsa: es una espera sin acciones. App: No se toca: `AiAnalyzingState` tampoco tiene acciones ni vibra.
- **Estados.** Web: `thinking`, `generating`, `analyzing`, `complete` y `error`, cada uno con su texto fijo. App: Sin estados propios: `AiAnalyzingState` cambia el titular y el error lo pinta la pantalla con `Alert`.
- **Disposición.** Web: `inline` en una línea, `block` punteado en el flujo y `card` como tarjeta suelta. App: Lo de `block` y `card` va en el `panel` de `AiAnalyzingState`; lo de `inline`, en su fila.
- **Lector de pantalla.** Web: `role="status"` con `aria-live`: lee el texto fijo de cada estado. App: Lo anuncia `AiAnalyzingState`, con el titular concreto de quien la usa y como mucho cada pocos segundos.
- **Solo en la app.** Web: No existe en la web: allí conviven `AILoader` y `AiAnalyzingState` para la misma espera. App: Una sola espera de IA: la app no porta `AILoader`, porque dos dibujos para lo mismo confunden.
- **Solo en la web.** Web: Los textos fijos como «Pensando…», la tarjeta `card` y el estado `complete`. App: No existen en la app: el titular lo escribe quien la usa y lo terminado es el contenido que llega.

## Diferencias con la matriz

Corrijo la clase a **se absorbe** en `ai-analyzing-state`, como la ola H: dos piezas para la misma espera es lo que el sistema evita. Material lo dice igual: una sola forma por tipo de espera.

## Dudas abiertas

- ¿Se retira `AILoader` también de la web, con su línea en `RETIRED`?
