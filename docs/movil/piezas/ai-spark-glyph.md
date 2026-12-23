# AiSparkGlyph en móvil

> **Desde el 22 dic 2026 manda `docs/movil/REGLAS.md`, reglas 3 y 4.** Lo de abajo es la investigación; donde la contradiga, vale esto:
> no hay botón del agente en las cabeceras: Clipper tiene su pestaña.

## Pieza web actual

`src/components/ai-interaction/AiSparkGlyph.tsx`. El `ClipperOrb` en estado pensando: 42 px en el panel de «Analizando» y 18 en una línea; bajo 32 va sin halo ni anillo. Es CSS y lleva `aria-hidden`.

## Cómo lo resuelven otros

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Respetar «Reducir movimiento» y no animar sin motivo.

### Apple HIG
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Indicar con claridad dónde trabaja la IA.

### Material 3
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- El indicador circular se pinta encima de un botón o una tarjeta y lleva descripción si informa.

### Carbon
<https://carbondesignsystem.com/components/ai-label/usage/>
- La marca de IA toma su tamaño del texto que acompaña.

## Decisión para Vaho

- **Medidas.** Web: Cuadrado de 42 px en el panel y de 18 en una línea. Bajo 32 va sin halo ni anillo. App: Los mismos lados en pt, pintados con Skia. Bajo 32 pt va sin halo ni anillo; en `inline` crece con la letra.
- **Al tocar.** Web: No se pulsa: es decorativa y el puntero la atraviesa. App: No se toca ni vibra: solo marca que la IA trabaja.
- **Estados.** Web: Uno: el orbe pensando, que gira rápido y aviva el halo. Queda quieto con «Reducir movimiento». App: Pensando o quieto. Se anima solo mientras se ve y se para con «Reducir movimiento» del sistema.
- **Disposición.** Web: Dentro de `AiAnalyzingState`, del botón del agente y del buscador de Ayuda. App: Dentro de `AiAnalyzingState` y del botón del agente en la cabecera. No va suelta en una pantalla.
- **Lector de pantalla.** Web: Lleva `aria-hidden`: el nombre lo pone el texto de al lado. App: Lleva `accessibilityElementsHidden` e `importantForAccessibility="no"`: lo dice el texto de al lado.
- **Solo en la app.** Web: No existe en la web: el giro sigue aunque el orbe quede fuera de la vista. App: La pausa del giro cuando sale de la pantalla, para no gastar batería.
- **Solo en la web.** Web: El dibujo con CSS sobre los tokens del degradado, sin peso extra. App: No existe en la app: el CSS del orbe no corre en nativo y Skia lo sustituye.

## Diferencias con la matriz

Ninguna en clase (igual), ola (H) ni esfuerzo (S). Depende de Skia, que llega con el orbe.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Se dibuja con `react-native-svg` y Reanimated, no con Skia: Skia suma varios megas a la app por un solo dibujo. El anillo son dos arcos que giran.
- `scaled` la hace crecer con la letra del sistema.

## Dudas abiertas

- Si la ola H va antes que la F, ¿se instala Skia aquí?
