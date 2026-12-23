# Halo en móvil

## Pieza web actual

`src/components/atmosphere/Halo.tsx` + `.halo`. Un degradado radial del primario en un punto del padre
`relative`. Por defecto mide `52rem 28rem` (832 × 448 px), centrado en `50% 22%`, con `strength` 0,18. El
inicio de sesión pone tres (fuerza 0,42, 0,2 y 0,14). También en la reserva y el sitio de demo.

En la app, `apps/mobile/src/vaho/atmosphere`.

## Cómo lo resuelven otros

### Apple HIG · Materials
<https://developer.apple.com/design/human-interface-guidelines/materials>
- El vidrio es de los controles y la navegación; el contenido se ve a través. El halo va debajo, en la
  capa de contenido.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- 4,5:1 para el texto hasta 17 pt. Con «Aumentar contraste», dar una versión más contrastada.

### React Native · AccessibilityInfo
<https://reactnative.dev/docs/accessibilityinfo>
- `isReduceTransparencyEnabled` y `isDarkerSystemColorsEnabled` en iOS; `isHighTextContrastEnabled` en
  Android.

### react-native-svg · Usage
<https://github.com/software-mansion/react-native-svg/blob/main/USAGE.md>
- `RadialGradient` con `cx`, `cy`, `fx`, `fy` y paradas: lo que hace falta, sin Skia.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- El halo es quieto: no tiene duración ni curva.

## Decisión para Vaho

Es el fondo de la app.

- **Medidas.** Elipse a todo el ancho y unos 320 pt, con `strength` 0,16.
- **Al tocar.** `pointerEvents="none"`.
- **Estados.** Claro, oscuro algo más fuerte y apagado con más contraste o menos transparencia.
- **Disposición.** `placement="header"`, arriba de cada pantalla raíz. En iOS 26 se ve bajo la cabecera de
  vidrio; en Android empieza bajo la barra opaca.
- **Lector.** Oculto.
- **Solo en la app.** `placement` y el apagado con los ajustes.
- **Solo en la web.** `size` en cualquier longitud CSS y varios halos por pantalla.

## Diferencias con la matriz

Ninguna. Suma al apagado el texto de alto contraste de Android, que la ola J no nombra.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Detrás de la cabecera va a 0,06 en claro y 0,1 en oscuro, no a 0,16. Con 0,16 el texto tenue bajaba de 4,5 de contraste. Suelto, 0,16 y 0,2.
- Lo pone `ModuleScreen`, así sale en todas las pantallas de módulo. La descripción de la pantalla pasa a texto secundario.
- `haloContrast.test.ts` mide los diez temas. En oscuro, el texto tenue ya queda por debajo de 4,5 sin halo: viene del tema.

## La cabecera (23 dic 2026)

Esto manda sobre lo anterior.

- La barra del título era opaca y la luz empezaba debajo: se veía una franja con corte. Ahora la barra toma el
  primer tono de la luz (`useHeaderGlowColor`) y el contenido sigue desde ese tono hasta fundirse a los 420 pt.
- Con `placement="header"` el degradado es vertical y no radial. Una barra lisa solo empalma sin corte con un tono parejo a lo ancho.
- En claro baja a 0,05: con 0,06 tres temas quedaban en 4,48 de contraste.
- No se usa `headerBackground`: mete una vista antes del scroll y el título grande de iOS podría dejar de plegarse.
- Lo que va encima no pinta `bg-background`: tapa la luz y vuelve el corte.

## Dudas abiertas

- ¿Arriba en todas las pantallas o solo en las raíces de cada pestaña? Propongo solo las raíces.
