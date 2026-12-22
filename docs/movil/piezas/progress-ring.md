# ProgressRing en móvil

## Pieza web actual

`src/components/data-display/ProgressRing.tsx`. Anillo SVG de 32, 44 o 64 px con trazo de 3, 4 o 5.
Lo conseguido en color pleno y `pending` en el mismo color al 35 %. El centro acepta un conteo o un
icono, oculto al lector. `role="progressbar"` con `aria-valuenow`; el nombre lo da `aria-label`. El
arco se alarga con transición y se queda quieto con «reducir movimiento».

Nativa: `apps/mobile/src/vaho/data-display/ProgressRing.tsx`, en `react-native-svg`.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- El circular se llena en el sentido de las agujas. Mejor determinado que indeterminado, y avanzar con
  la verdad: no correr al 90 % y parar.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Indicador circular con pista y trazo de grosor configurable; la variante gruesa recomienda 8 dp.

### Ant Design Mobile · ProgressCircle
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/progress-circle/index.en.md>
- Anillo de 50 px con pista de 3 y contenido propio en el centro (`children`).

### Polaris · Badge
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/badge.mdx>
- El avance que se ve en un dibujo lleva un texto para el lector que dice cuánto falta.

## Decisión para Vaho

Misma pieza y mismas medidas. Lo que cambia es el lector y la animación.

- **Medidas.** 32, 44 y 64 pt con trazo de 3, 4 y 5. A 44 coincide con el blanco táctil, pero no se toca.
- **Al tocar.** No es un control. Si el anillo abre algo, lo toca la fila o la tarjeta que lo contiene.
- **Estados.** Vacío, en curso, con `pending`, completo y oscuro. Hoy salta al valor nuevo, sin animar.
- **Disposición.** En línea con su texto, a la izquierda de una fila o en el centro de una tarjeta.
- **Lector.** `role="progressbar"` con `accessibilityValue`. Debe sumar el texto del valor («3 de 5
  visitas»), como pidió la ola B.
- **Solo en la app.** `label` nombra el anillo y el centro también se lee.
- **Solo en la web.** `className`, las props de un `div` y la transición del arco.

## Diferencias con la matriz

Ninguna en clase. Dos huecos frente a la ola B: falta `accessibilityValue.text` («3 de 5 visitas») y
falta animar el arco con Reanimated, quieto con «Reducir movimiento».

## Dudas abiertas

- Con letra grande, ¿el anillo `lg` crece o se queda en 64 y solo crece el texto de al lado?
