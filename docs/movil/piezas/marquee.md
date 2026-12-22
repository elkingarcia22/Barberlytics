# Marquee en móvil

## Pieza web actual

`src/components/atmosphere/Marquee.tsx` + `.marquee`. Ticker de palabras en bucle sin costura, letra de
18 px (`text-lg`), `py-4` con bordes arriba y abajo (unos 60 px de alto), una vuelta cada 48 s. Se pausa
con el puntero encima. Es `aria-hidden`. Con «reducir movimiento» se vuelve una lista fija que envuelve.
Vive en la landing.

## Cómo lo resuelven otros

### WCAG 2.2 · Pause, Stop, Hide
<https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html>
- Lo que se mueve solo, dura más de 5 s y va junto a otro contenido necesita cómo pausarse.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Cuidado con lo que se mueve rápido o parpadea. Con «Reducir movimiento», recortar lo automático.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- Movimiento de transición con duración. No hay patrón de texto que corre.

### Ant Design Mobile · NoticeBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/notice-bar/index.en.md>
- El texto largo corre a 50 px/s tras 2 s, o envuelve con `wrap`. Es un aviso, no un adorno.

## Decisión para Vaho

Se queda en la web. Lo que diría va como texto quieto.

- **Medidas.** Letra de 17 pt, en párrafo o en etiquetas que envuelven.
- **Al tocar.** Nada: no hay que pausar.
- **Estados.** Uno, quieto.
- **Disposición.** Varias líneas, sin franja.
- **Lector.** Se lee como texto.
- **Solo en la app.** Nada propio.
- **Solo en la web.** El bucle, `duration` y la pausa al pasar encima.

## Diferencias con la matriz

La clase está bien. **Cambiaría la web chica** (`WEB_COMPACTA`: «Igual»): con dedo no hay puntero que lo
pause, así que no cumple WCAG 2.2.2. Con `(hover: none)` debería ser la lista fija, como con «reducir
movimiento».

## Dudas abiertas

- ¿Se aplica la misma regla de `(hover: none)` a `foil` y `hair-canvas` en la web chica?
