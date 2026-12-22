# Tilt en móvil

## Pieza web actual

`src/components/atmosphere/Tilt.tsx` con `useTilt`. Envuelve una tarjeta o un panel y lo inclina hacia
el puntero: hasta 6° por eje (`maxDegrees`; 2–3 en un panel grande), perspectiva de 1100 px y 160 ms de
transición. Solo actúa con puntero fino (`hover: hover` y `pointer: fine`) y sin «reducir
movimiento»; en táctil es un `div` normal. No añade área táctil: la da lo que envuelve.

No hay versión nativa: la matriz la deja como «web».

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- El vidrio responde con más énfasis al toque directo y más suave con trackpad: el efecto depende de
  cómo se interactúa.
- «Evita en general añadir movimiento a interacciones frecuentes».

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Con «Reducir movimiento», evitar animar cambios de profundidad en el eje z y seguir el gesto de
  forma directa.

### Apple · Reduced Motion evaluation criteria
<https://developer.apple.com/help/app-store-connect/manage-app-accessibility/reduced-motion-evaluation-criteria>
- El paralaje y la simulación de profundidad son disparadores: se apagan o se cambian.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- La respuesta al toque de una tarjeta es el ripple, no una inclinación.

## Decisión para Vaho

Se queda en la web. En la app la tarjeta responde con su fondo pulsado.

- **Medidas.** Web: lo que mida la tarjeta, con 6° de tope. App: `Card` con `onPress` se pulsa entera y
  el blanco es la tarjeta.
- **Al tocar.** Web: sigue al ratón y vuelve al salir; con dedo no hace nada. App: pulsar oscurece el
  fondo (`active:bg-muted`); no hay inclinación.
- **Estados.** Web: quieta, inclinada y volviendo. App: reposo y pulsada.
- **Disposición.** Web: envuelve una sola tarjeta o panel de landing. App: la tarjeta va en su lista o
  rejilla, sin envoltorio.
- **Lector.** Web: no cambia nada para el lector. App: lo que diga la tarjeta como `button`.
- **Solo en la app.** Nada propio: el pulsado ya es de `Card`.
- **Solo en la web.** La inclinación hacia el puntero.

## Diferencias con la matriz

Ninguna. Sin puntero no hay a qué seguir, y la inclinación con el giroscopio sería paralaje, que Apple
cuenta como disparador de mareo.

## Dudas abiertas

- Ninguna.
