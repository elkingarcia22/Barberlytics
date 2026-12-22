# Foil en móvil

## Pieza web actual

`src/components/atmosphere/Foil.tsx` + `.foil`. Una o dos palabras de un titular con una lámina del
color de marca (`background-clip: text`) y un barrido de luz cada 7 s. Hereda la letra de su titular:
en `auth/LoginPage` es la palabra de acento del `Heading` de nivel 1. También va en la landing. Con
«reducir movimiento» la lámina queda quieta.

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Lo gratuito distrae. En apps, no animar lo que se ve a menudo; el inicio de sesión se ve a diario.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Con «Reducir movimiento», recortar lo automático y repetido. El texto debe cumplir 4,5:1 hasta 17 pt
  y 3:1 desde 18 pt. Una lámina con brillo cambia el contraste en cada cuadro.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- Los tokens de movimiento son para transiciones; no hay uno para un brillo en bucle sobre texto.

### WCAG 2.2 · Pause, Stop, Hide
<https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html>
- Lo que se mueve solo, dura más de 5 s y va junto a otro contenido necesita cómo pararse.

## Decisión para Vaho

Se queda en la web. La app pone la palabra en el primario del tema, sin lámina.

- **Medidas.** La palabra mide lo que su `Heading`: 28 pt en el inicio de sesión.
- **Al tocar.** No se toca.
- **Estados.** Uno: quieta, en claro y en oscuro.
- **Disposición.** La palabra de acento en su línea del titular, con `tone="primary"`.
- **Lector.** El titular se lee entero con rol de cabecera.
- **Solo en la app.** Nada propio.
- **Solo en la web.** La lámina, el barrido y `as`. En la app recortar un degradado al texto pide
  `@react-native-masked-view`, una dependencia más, para un brillo que distrae.

## Diferencias con la matriz

La clase «web» está bien, pero la nota («Lámina de titular de landing») se queda corta: hoy la lámina
también está en el inicio de sesión del producto. Por eso la app necesita decir qué pone ahí: el primario
quieto.

## Dudas abiertas

- ¿La web chica debería parar el barrido con dedo, como pide WCAG 2.2.2 para lo que dura más de 5 s?
