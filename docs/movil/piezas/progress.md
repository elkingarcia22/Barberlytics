# Progress en móvil

## Pieza web actual

`src/components/ui/progress.tsx`. Barra de Radix de 8 px de alto, `rounded-full`, fondo `muted`. El relleno
se mueve con `translateX` y transición. Cuatro colores: primario, éxito, aviso y error. 21 archivos.

Nativa: `apps/mobile/src/vaho/feedback/Progress.tsx`. Barra de 8 pt, solo primaria, con `label` y
`accessibilityValue` de 0 a 100. El relleno cambia de ancho sin animación.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- La barra se llena del inicio al final y se va al terminar. Sé preciso con el avance. Una descripción
  corta ayuda; evita «cargando».

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Pista de 4 dp por defecto y 8 como variante gruesa. Hueco de 4 dp entre relleno y pista, y un punto de
  parada al final.

### Ant Design Mobile · ProgressBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/progress-bar/index.en.md>
- Pista de 8 px, esquinas redondas y porcentaje opcional.

### Polaris · Progress bar
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/progress-bar.mdx>
- Dice cuánto va y cuánto falta. No se usa para cargar una página entera.

## Decisión para Vaho

La matriz acierta: la misma barra de 8. No adopto el hueco ni el punto de parada de Material: Vaho
usa la misma barra en iOS y Android.

- **Medidas.** Web: 8 px, cuatro colores. App: 8 pt, hoy solo primaria.
- **Al tocar.** Ninguna de las dos se toca.
- **Estados.** Web: 0–100 con transición. App: 0–100 sin transición; lo indeterminado es `Spinner`.
- **Disposición.** Las dos debajo de su texto, a lo ancho.
- **Lector.** Web: sin porcentaje (ver fallos). App: `progressbar` con valor y `label`.
- **Solo en la app.** `label`.
- **Solo en la web.** `color` y la transición.

## Diferencias con la matriz

Ninguna en clase. A la nativa le falta `color`, que la ola B dio como igual a la web.

## Fallos de la web vistos

- La pieza saca `value` de las props y no se lo pasa a `ProgressPrimitive.Root`. Radix la cree
  indeterminada: no hay `aria-valuenow` y el lector no oye el porcentaje.
- No pide nombre: si quien la usa no pone `aria-label`, el lector dice solo «barra de progreso».

## Dudas abiertas

- ¿La app anima el relleno con `scaleX` en Reanimated, como pide la ola B, o basta el salto? Con
  «Reducir movimiento» saltaría igual.
