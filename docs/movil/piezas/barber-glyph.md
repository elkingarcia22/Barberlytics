# BarberGlyph en móvil

## Pieza web actual

`src/components/atmosphere/BarberGlyph.tsx`. Peine o navaja en trazo SVG (`kind`), con `rotate` y
`floating` (14 s en bucle). El ancho lo pone el padre; siempre `aria-hidden`. Ninguna pantalla del
producto lo usa; sí `BarberScene` y las páginas de marca.

## Cómo lo resuelven otros

### Apple HIG · Branding
<https://developer.apple.com/design/human-interface-guidelines/branding>
- La marca acompaña sin quitarle sitio al contenido.

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- Respetar «Reducir movimiento».

### Material 3 · Motion
<https://m3.material.io/styles/motion/overview>
- El movimiento decorativo se reduce cuando el sistema lo pide.

### React Native · AccessibilityInfo
<https://reactnative.dev/docs/accessibilityinfo>
- `isReduceMotionEnabled` para dejar quieto el fondo.

## Decisión para Vaho

- **Medidas.** Hasta el 80 % del ancho, opacidad 0,06, sin área táctil.
- **Al tocar.** No recibe toques.
- **Estados.** Quieto o flotando con Reanimated; quieto con «Reducir movimiento».
- **Disposición.** Solo en «sin citas hoy» y el inicio de sesión, uno por pantalla.
- **Lector.** Oculto.
- **Solo en la app.** La regla de uno por pantalla.
- **Solo en la web.** Libre en portadas y escenas.

## Diferencias con la matriz

Ninguna en clase (se transforma, J, S). Confirmo la corrección de la ola J: SVG, no Skia.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La web y la app leen los mismos trazos (`barberGlyphPaths.ts`).
- Va encima del título del vacío, no detrás del texto: cruzado con el botón ensuciaba.

## Dudas abiertas

- ¿Otros estados vacíos además de «sin citas hoy»?
