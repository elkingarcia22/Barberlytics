# Enter en móvil

## Pieza web actual

`src/components/atmosphere/Enter.tsx` + `.enter` en `src/styles/atmosphere.css`. Un `div` que sube 14 px
y aparece en 500 ms (`--duration-slow`, `--ease-out-expo`) al montarse, con `delay` para escalonar. Es
CSS puro: el estado final es visible aunque el JavaScript llegue tarde. Se usa en `auth/LoginPage`
(logo, antetítulo, titular y texto, a 0, 80, 140 y 200 ms) y en `customers2/FollowUpMomentDetail`.

En la app, `apps/mobile/src/vaho/atmosphere`.

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Movimiento con propósito y breve. No hacer esperar a nadie a que acabe una animación.
- En apps, evitar animar lo que pasa muchas veces.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Con «Reducir movimiento», recortar las animaciones automáticas y repetidas.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- Lo que entra usa la curva *emphasized decelerate* (`0.05, 0.7, 0.1, 1`). Duraciones de 50 a 600 ms;
  más largas cuanto más lejos viaja. Un fundido entra en 150 ms.

### Atlassian · Motion
<https://atlassian.design/foundations/motion>
- Entradas de 150 a 400 ms. Lo que se ve una vez por sesión puede ser más expresivo; lo que se repite,
  por debajo de 150.

### Reanimated · Entering animations
<https://docs.swmansion.com/react-native-reanimated/docs/layout-animations/entering-exiting-animations/>
- `entering={FadeInUp}` con `.duration()`, `.delay()` y `.reduceMotion()`. Los fundidos duran 300 ms
  por defecto.

## Decisión para Vaho

- **Medidas.** Sube 14 pt, como la web, pero en 300 ms: 500 ms en el teléfono se siente lento y
  Material pone las entradas medias en 250–350. Ocupa lo que su hijo.
- **Al tocar.** No se toca ni vibra. El hijo responde al dedo desde el primer cuadro.
- **Estados.** Entrando, visible y ya visto: al volver a la pantalla no anima otra vez. Con «Reducir
  movimiento» aparece quieto (`ReduceMotion.System`).
- **Disposición.** Hasta cinco bloques de una pantalla al abrirla, de 40 en 40 ms. Nunca filas de una
  lista ni nada que se repita a diario.
- **Lector.** `Animated.View` sin rol. El contenido está en el árbol desde el principio.
- **Solo en la app.** `distance` y la memoria de «ya visto».
- **Solo en la web.** Props de `div` y animación sin JavaScript.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Un ajuste: la duración baja de 500 a 300 ms en la app.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `FadeInUp` de Reanimated baja desde arriba. Se hizo un `Keyframe` propio que sube desde +14.
- No guarda memoria de «ya visto»: anima al montarse, y al volver atrás la pantalla sigue montada.

## Dudas abiertas

Ninguna.
