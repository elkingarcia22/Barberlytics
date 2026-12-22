# BorderBeam en móvil

## Pieza web actual

`src/components/ui/border-beam.tsx`. Una capa `absolute inset-0` con el radio del padre y una máscara
que deja ver solo un borde de 1,5 px. Detrás gira un cuadrado de 4000 × 4000 px con un degradado
cónico (una vuelta cada 15 s por defecto). `pointer-events-none`. Un solo uso: el campo del chat de la
reserva (`booking/variants/chat/ChatHome`, `size={140}`, `duration={8}`, degradado de IA).

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- El movimiento es opcional y no puede ser la única forma de decir algo. Nada de movimiento gratuito.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- Duraciones y curvas con nombre. No trae un borde animado: es un adorno propio.

### Reanimated · useReducedMotion
<https://docs.swmansion.com/react-native-reanimated/docs/device/useReducedMotion/>
- Lee el ajuste «Reducir movimiento» del sistema para apagar la animación.

## Decisión para Vaho

Confirmo la ola J: se transforma en un `Rect` de SVG con `strokeDasharray` animado por Reanimated.

- **Medidas.** Del tamaño del padre, trazo de 1,5 pt; el radio lo pasa el padre (`radius`).
- **Al tocar.** `pointerEvents="none"`: el toque llega a lo de debajo.
- **Estados.** Animado; quieto con el degradado si hay «Reducir movimiento»; parado fuera de pantalla.
- **Disposición.** Una sola pieza por pantalla, nunca en filas de una lista.
- **Lector.** Oculto (`accessibilityElementsHidden`, `importantForAccessibility="no-hide-descendants"`).
- **Solo en la app.** La pausa fuera de pantalla, por batería.
- **Solo en la web.** `anchor`, que en un trazo no tiene sentido.

## Diferencias con la matriz

- **Alcance: `p` → `r`.** El único uso es la reserva del cliente (el chat de `booking`), no la
  plataforma. Si llega a la plataforma, será por `moving-border-beam`.

## Fallos de la web vistos

- No respeta `prefers-reduced-motion`: el `animate-[spin…]` no tiene `motion-reduce:` y ninguna regla
  global lo para. Con «Reducir movimiento» el haz sigue girando.
- El `div` decorativo no lleva `aria-hidden`. Está vacío, así que no se lee, pero conviene marcarlo.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Doce trozos seguidos con distinta opacidad hacen el fundido del haz. Con ocho se notaban los escalones.
- Una vuelta en 8 s y colores de marca por defecto. La web trae 15 s y naranja a violeta.

## Dudas abiertas

- ¿El trazo corre a la misma velocidad que en la web (8 s por vuelta en la reserva)? Lo dice la prueba
  en el teléfono.
