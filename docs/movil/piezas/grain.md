# Grain en móvil

## Pieza web actual

`src/components/atmosphere/Grain.tsx` + `.grain`. Un mosaico de ruido de 160 px hecho con
`feTurbulence`, a opacidad 0,4 y con mezcla `soft-light`. `scope` lo fija al contenedor o a la ventana.
Va en el inicio de sesión (dos veces), la reserva y el sitio de demo. No se toca y es `aria-hidden`.

En la app, `apps/mobile/src/vaho/atmosphere`.

## Cómo lo resuelven otros

### Apple HIG · Materials
<https://developer.apple.com/design/human-interface-guidelines/materials>
- El fondo de la app usa materiales estándar; el vidrio es de los controles. Una textura propia va en la
  capa de contenido y no debe competir con ella.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Con «Aumentar contraste», dar una versión con más contraste.

### React Native · AccessibilityInfo
<https://reactnative.dev/docs/accessibilityinfo>
- `isDarkerSystemColorsEnabled` (iOS) y `isHighTextContrastEnabled` (Android) dicen si el usuario pidió
  más contraste.

### react-native-svg · Usage
<https://github.com/software-mansion/react-native-svg/blob/main/USAGE.md>
- `feTurbulence` aparece como no implementado. El SVG de la web no se puede reusar.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- Sin pauta de texturas. El grano es quieto: no gasta tokens de movimiento.

## Decisión para Vaho

- **Medidas.** PNG de ruido de 128 pt en mosaico, a 3 o 4 % de opacidad.
- **Al tocar.** `pointerEvents="none"`.
- **Estados.** Claro y oscuro con dos opacidades. Con más contraste pedido, no se pinta.
- **Disposición.** Solo detrás del inicio de sesión, `scope="page"`.
- **Lector.** Oculto con `accessibilityElementsHidden` y `importantForAccessibility`.
- **Solo en la app.** El apagado con los ajustes de contraste.
- **Solo en la web.** `feTurbulence` y `soft-light`.

## Diferencias con la matriz

Ninguna: la matriz ya dice PNG en mosaico y sin Skia.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Tres tamaños del mismo ruido (128 pt a 1x, 2x y 3x). El color lo pone el tema.
- La opacidad es de 0,06 porque el ruido ya trae su propia transparencia. A simple vista equivale al 3 o 4 % decidido.
- Sin `scope`: cubre a su padre.

## Dudas abiertas

- En OLED y a 3 % el grano casi no se ve. Hay que mirarlo en un teléfono real.
