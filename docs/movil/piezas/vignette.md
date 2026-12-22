# Vignette en móvil

## Pieza web actual

`src/components/atmosphere/Vignette.tsx` y `.vignette` en `atmosphere.css`. Un `div` `aria-hidden` que
cubre el contenedor (`scope="container"`) o el viewport (`page`) con un degradado radial de 120 × 95 %
centrado al 38 % de alto: transparente hasta el 52 % y sombra de 50 % en el borde en oscuro; en claro,
transparente hasta el 60 % y velo del primario al 12 %. `pointer-events: none`. Solo la usa el inicio
de sesión.

No hay versión nativa todavía. Está decidida en la ola J.

## Cómo lo resuelven otros

### Apple HIG · Materials
<https://developer.apple.com/design/human-interface-guidelines/materials>
- Los fondos separan el primer plano del resto, y su aspecto cambia con «Reducir transparencia» y
  «Aumentar contraste».

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- La marca va de forma discreta y siempre cede ante el contenido.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- El contraste se respeta con cualquier ajuste; lo decorativo no puede restarlo.

### react-native-svg · RadialGradient
<https://github.com/software-mansion/react-native-svg/blob/main/USAGE.md>
- `RadialGradient` con `cx`, `cy`, `rx`, `ry` y `Stop` con `stopOpacity`: basta para la misma viñeta
  sin Skia.

## Decisión para Vaho

Se transforma en SVG, solo en el inicio de sesión.

- **Medidas.** Web: el contenedor o el viewport entero. App: toda la pantalla de entrada, detrás del
  área segura, con el mismo óvalo de 120 × 95 %.
- **Al tocar.** Web: `pointer-events: none`. App: `pointerEvents="none"`, el toque pasa al formulario.
- **Estados.** Web: claro y oscuro. App: claro, oscuro y apagada con «Aumentar contraste».
- **Disposición.** Web: una vez, sobre el fondo de la página o de una portada. App: una capa absoluta
  bajo el formulario de entrada.
- **Lector.** Web: `aria-hidden`. App: fuera del árbol de accesibilidad.
- **Solo en la app.** Se apaga con «Aumentar contraste», porque oscurece los bordes de la pantalla.
- **Solo en la web.** `scope` para elegir contenedor o viewport.

## Diferencias con la matriz

Ninguna. La ola J ya corrigió el cómo: SVG, no Skia.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El óvalo es una caja de 240 × 190 % con un degradado redondo que se estira. Así se ve igual en iOS, Android y la vista previa web.

## Dudas abiertas

- ¿La reserva en línea dentro de la app (si llega) la quiere también? Hoy solo el inicio de sesión.
