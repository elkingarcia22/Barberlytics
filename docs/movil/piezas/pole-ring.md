# PoleRing en móvil

## Pieza web actual

`src/components/atmosphere/PoleRing.tsx` + `.pole-ring`. La rueda: ticks del primario en
`repeating-conic-gradient`, enmascarados a un anillo, que giran una vuelta cada 80 s. Mide `56rem`
(896 px) por defecto con `opacity` 0,6, centrada en un padre `relative`. `aria-hidden` y sin puntero.
Vive en la landing.

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- No añadir movimiento por añadirlo; lo gratuito distrae.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Con «Reducir movimiento», quitar giros y movimiento de los bordes.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- Sin patrón para un adorno que gira sin fin.

### Fluent 2 · Motion
<https://fluent2.microsoft.design/motion>
- Lo lineal solo para lo que gira a ritmo fijo; limitar el movimiento al elemento enfocado.

## Decisión para Vaho

Se queda en la web, por la regla de la marca: rueda, sello, poste y corte son de la landing. La app pone
`Halo` quieto arriba.

- **Medidas.** Halo a todo el ancho y unos 320 pt.
- **Al tocar.** Nada.
- **Estados.** El halo es quieto.
- **Disposición.** Ninguna pantalla lleva rueda.
- **Lector.** Oculto.
- **Solo en la app.** Nada propio.
- **Solo en la web.** Las franjas, `size`, `opacity` y el giro.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Ninguna.
