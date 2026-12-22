# SegmentDonut en móvil

## Pieza web actual

`src/components/charts/SegmentDonut.tsx`. Un anillo SVG partido en porciones: 208 px de diámetro, 26 de
grosor, 3 px de aire entre porciones y la destacada 6 px más gruesa. Pasar el ratón destaca, el clic
elige y `half` lo hace medio anillo. Va oculto al lector: su leyenda es el control. Tres usos
(recuperación, condición en Retención y campañas).

No hay versión nativa. La matriz la deja igual (ola F), en SVG nativo.

## Cómo lo resuelven otros

### Apple HIG · Gauges
<https://developer.apple.com/design/human-interface-guidelines/gauges>
- El medidor circular de capacidad se llena hasta el valor. Etiquetas cortas con el valor y los extremos.

### Apple HIG · Charts
<https://developer.apple.com/design/human-interface-guidelines/charts>
- Separadores entre marcas contiguas y nada que dependa solo del color.

### Material 3 · Progress indicators (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Indicador circular con un hueco de 4 dp entre tramo y pista, por contraste, y su `contentDescription`.

### Carbon · Chart anatomy
<https://carbondesignsystem.com/data-visualization/chart-anatomy/>
- El centro dice el total o, al interactuar, la cifra de la porción.

## Decisión para Vaho

Se porta casi línea a línea con `react-native-svg`, como `ProgressRing`.

- **Medidas.** 160 pt de diámetro y 20 de grosor a 375; la destacada crece 4. Aire de 3 pt entre
  porciones.
- **Al tocar.** Tocar una porción la destaca y cambia el centro; tocar otra vez o fuera la suelta.
  Vibra «selección».
- **Estados.** Porción destacada, porciones en cero (no se pintan) y medio anillo. Sin «encima».
- **Disposición.** Centrado, con su leyenda debajo en filas de 44.
- **Lector.** Oculto; la leyenda se lee parte por parte y el centro anuncia la porción destacada.
- **Solo en la app.** La vibración al destacar y soltar al tocar fuera.
- **Solo en la web.** Destacar al pasar el ratón y los colores con `color-mix` o `goldCss`.

## Diferencias con la matriz

Ninguna. En la app los colores llegan resueltos del tema, porque RN no tiene `color-mix`.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- La suelta tocar la misma porción o el centro. Fuera de la pieza no: no se entera de esos toques.
- El grosor cambia sin transición.

## Dudas abiertas

- Con «Reducir movimiento», ¿el grosor de la destacada cambia sin transición? Parece lo correcto.
