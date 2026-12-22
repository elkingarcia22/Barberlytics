# HairCanvas en móvil

## Pieza web actual

`src/components/atmosphere/HairCanvas.tsx`. Un `canvas` 2D con hebras de cabello que caen, se mecen y
giran en bucle. Una hebra por cada 22 000 px² y 70 como tope; `density` las multiplica y `onChrome`
cambia el color sobre el cromo oscuro. Se para fuera de pantalla o con la pestaña oculta y no se monta
con «reducir movimiento». Va detrás del formulario del inicio de sesión (`density` 1,15) y en la landing.

## Cómo lo resuelven otros

### Apple HIG · Motion
<https://developer.apple.com/design/human-interface-guidelines/motion>
- El movimiento gratuito distrae y puede incomodar. En apps, no animar lo que se ve muy seguido.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Con «Reducir movimiento», quitar lo automático y repetido, incluido el movimiento de los bordes.

### Material 3 · Motion (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/theming/Motion.md>
- El movimiento es de transiciones con duración. No hay patrón para un fondo en bucle.

### WCAG 2.2 · Pause, Stop, Hide
<https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html>
- Lo que se mueve solo más de 5 s junto a otro contenido necesita cómo pararse.

### Carbon · Motion
<https://carbondesignsystem.com/elements/motion/overview/>
- Si la gente nota el movimiento a menudo, recortarlo. En móvil, versiones reducidas.

## Decisión para Vaho

Se queda en la web. En la app, el inicio de sesión lleva `Halo` y `Grain`, quietos.

- **Medidas.** Halo a todo el ancho y unos 400 pt de alto.
- **Al tocar.** Nada: el dedo pasa al formulario.
- **Estados.** El halo es quieto y se apaga con los ajustes de contraste.
- **Disposición.** Halo y grano detrás del inicio de sesión; en las pantallas de trabajo, solo el halo.
- **Lector.** Oculto.
- **Solo en la app.** Nada propio.
- **Solo en la web.** El bucle, `density`, `onChrome` y la paleta en vivo.

## Diferencias con la matriz

La clase «web» está bien, pero la nota («Portada de landing») no: hoy cae detrás del inicio de sesión
del producto. Por eso la ficha dice qué pone la app ahí. En la web chica cae solo con menos hebras, porque
el número sale del área.

## Dudas abiertas

- ¿La web chica con dedo debería quitar el cabello del inicio de sesión, como pide WCAG 2.2.2?
