# MovingBorderBeam en móvil

## Pieza web actual

`src/components/ui/moving-border-beam.tsx`. Un haz que recorre el borde de un rectángulo redondeado:
1,5 px de grueso, radio 22, una vuelta cada 6 s, degradado de IA. Modo `glow` (mancha de 160 px
recortada al borde) o `line` (un trazo). `framer-motion` con `useAnimationFrame`; se para fuera de
pantalla. Cuatro archivos: el campo del chat, la vista del agente y la búsqueda de Ayuda.

No hay versión nativa. Está decidida en la ola J: SVG + Reanimated, como `border-beam`.

## Cómo lo resuelven otros

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Con «Reducir movimiento», reduce las animaciones automáticas y repetidas.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- El movimiento no debe ser la única forma de comunicar algo. Nada de movimiento gratuito.

### Apple HIG · Generative AI
<https://developer.apple.com/design/human-interface-guidelines/generative-ai>
- Deja claro cuándo y dónde se usa la IA.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Lo que se mueve indica que algo está pasando, y se va al terminar.

## Decisión para Vaho

La matriz y la ola J aciertan. Sumo una regla: en la app el haz corre solo mientras la IA piensa
(`active`). Quieto el resto del tiempo, como borde degradado: dice «IA» sin competir con escribir.

- **Medidas.** Web: 1,5 px, radio 22, 6 s. App: 1,5 pt, radio del campo, 6 s.
- **Al tocar.** Web y app: no se toca; el toque pasa al campo.
- **Estados.** Web: siempre corriendo. App: corre con `active`; quieto con «Reducir movimiento».
- **Disposición.** Web y app: capa absoluta sobre el borde del campo.
- **Lector.** Web: el `svg` no está oculto. App: oculto; el campo y «Pensando» lo dicen.
- **Solo en la app.** `active` y el hilo de la UI.
- **Solo en la web.** `glow`, `line` y `beamSize`.

## Diferencias con la matriz

Ninguna.

## Fallos de la web vistos

- No respeta `prefers-reduced-motion`: la animación es de JavaScript y no hay `MotionConfig` con
  `reducedMotion` en la app web.
- El `svg` decorativo no lleva `aria-hidden`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- En la caja del chat, quieto en reposo y corriendo mientras Clipper contesta. Al escribir desaparece y manda el borde del foco.

## Dudas abiertas

- ¿La web también debería correr solo mientras la IA piensa? Lo dejo a la ola H.
