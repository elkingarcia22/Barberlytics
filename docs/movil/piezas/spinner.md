# Spinner en móvil

## Pieza web actual

`src/components/feedback/Spinner.tsx`. Un arco que gira sobre una pista tenue, en `currentColor`.
Tamaños `xs` 12, `sm` 16, `md` 24 y `lg` 32 px; tonos `default`, `primary` e `inverse`. Lleva
`role="status"`, `aria-live="polite"` y el texto oculto («Cargando»). Con movimiento reducido se queda
quieto. 21 archivos.

En la app existe: `apps/mobile/src/vaho/primitives/Spinner.tsx`, el `ActivityIndicator` del sistema con
`small` o `large`, color del tema y `accessibilityLabel`.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- El indicador de actividad gira; uno quieto parece colgado. Si se sabe cuánto falta, mejor uno
  determinado. Evita textos vagos como «Cargando».

### Material 3 · Progress y Loading indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- El circular mide 40 dp de diámetro por defecto.
<https://github.com/material-components/material-components-android/blob/master/docs/components/LoadingIndicator.md>
- M3 Expressive suma un indicador de 38 dp en un contenedor de 48, para esperas de menos de 5 s.

### React Native · ActivityIndicator
<https://reactnative.dev/docs/activityindicator>
- `small` o `large` en las dos plataformas; un número solo en Android. En iOS pinta `#999999` si no le
  das color.

### Polaris · Spinner
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/spinner.mdx>
- Solo para acciones en curso o lo que no tiene skeleton, como una gráfica.

## Decisión para Vaho

La matriz acierta: el del sistema. La regla de la web se queda: el spinner es de acciones; las cargas de
pantalla son skeleton.

- **Medidas.** Web: 12, 16, 24 o 32 px. App: `small` o `large` del sistema; `xs` y `sm` van a `small`, y
  `md` y `lg` a `large`.
- **Al tocar.** No se toca en ninguna. En la app, el botón que lo contiene queda bloqueado mientras gira.
- **Estados.** Web: gira o, con movimiento reducido, se queda quieto. App: gira siempre; Apple pide no
  parar el indicador porque parece colgado.
- **Disposición.** Dentro de un botón o una fila en las dos. En la app, el botón con `loading` lo pinta
  solo y cambia su texto.
- **Lector.** Web: `role="status"` con texto oculto. App: `accessibilityLabel` con lo que pasa
  («Cobrando»), no «Cargando».
- **Solo en la app.** El dibujo propio de cada sistema: rayos en iOS y el arco de Material en Android.
- **Solo en la web.** Los cuatro tamaños, el tono `inverse` y el giro que se para con movimiento reducido.

## Diferencias con la matriz

Ninguna en clase ni ola. Dos ajustes a la pieza nativa de hoy:
- Su API usa `small` y `large`; la ola B pidió los nombres de la web (`xs`…`lg`) con el mapeo de arriba.
- El tono por defecto es `primary` en la app y `default` en la web. Propongo igualarlo a `default`.

## Dudas abiertas

- Los pt exactos de `small` y `large` (20 y 37 en iOS, de memoria) no los vi en una página.
- ¿La web debe seguir parando el giro con movimiento reducido? Apple dice que uno quieto parece colgado.
