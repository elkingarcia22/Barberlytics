# ClipperOrb en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> en chico va en la pestaña Clipper; no hay botón del agente en las cabeceras.

## Pieza web actual

`src/components/ai-interaction/ClipperOrb.tsx` + `clipperOrb.css`. El orbe de Clipper: lado en `size`
(128 por defecto, 18–24 junto a un nombre), `state` quieto, escuchando o pensando, y `bare` sin halo ni
anillo. Desde 28 px cambia las franjas SVG por CSS. Lleva `aria-hidden`.

## Cómo lo resuelven otros

### Apple HIG · Generative AI
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Indicar con claridad dónde actúa la IA.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Animar con propósito y respetar «Reducir movimiento».

### Material 3 · Motion
<https://m3.material.io/styles/motion/overview>
- El movimiento expresa estado y se reduce cuando el sistema lo pide.

### Expo · Skia
<https://docs.expo.dev/versions/latest/sdk/skia/>
- Skia viene en Expo Go; da `SweepGradient`, desenfoque y mezcla.

## Decisión para Vaho

- **Medidas.** Los mismos lados en pt; bajo 32, sin halo ni anillo. No se toca.
- **Al tocar.** No recibe toques; los recibe el botón que lo envuelve.
- **Estados.** Los tres, vivos solo en el chat y la voz; fuera, imagen quieta.
- **Disposición.** Portada del chat y de la voz; chico en la cabecera y en el botón del agente.
- **Lector.** Oculto al lector en los dos sistemas.
- **Solo en la app.** Quieto fuera del chat, por batería; Skia.
- **Solo en la web.** Franjas SVG y degradado cónico de CSS.

## Diferencias con la matriz

Ninguna: igual, ola H, M.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se dibuja con `react-native-svg` y Reanimated, no con Skia: Skia suma varios megas a la app por un solo dibujo. El anillo son dos arcos que giran.
- `live` es falso por defecto: solo el chat y la voz lo animan.

## Dudas abiertas

- Si la ola H va antes que la F, Skia entra aquí (unos megas).
