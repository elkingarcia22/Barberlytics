# Stepper en móvil

## Pieza web actual

`src/components/navigation/Stepper.tsx`. `ol` con círculos de 28 px (24 en `sm`), etiquetas de 14 y
conectores. Estados hecho, actual, pendiente y error. Con `onStepClick`, los pasos hechos son botones.
Lo usan el panel de la cita, el alta de equipo y los casos de seguimiento.

En la app ya existe: `apps/mobile/src/vaho/forms/Stepper.tsx`, «Paso 2 de 4 · Servicios» con barra.

## Cómo lo resuelven otros

### Apple HIG · Progress indicators
<https://developer.apple.com/design/human-interface-guidelines/progress-indicators>
- Indicador determinado si se puede, con descripción breve y precisa.

### Material 3 · Progress indicators
<https://github.com/material-components/material-components-android/blob/master/docs/components/ProgressIndicator.md>
- Indicador lineal determinado para un avance conocido.

### Atlassian · Progress tracker
<https://atlassian.design/components/progress-tracker/usage>
- De tres a seis pasos, etiquetas de una o dos palabras. Con menos de tres, un botón «Siguiente».

### Ant Design Mobile · Steps
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/steps/index.en.md>
- Horizontal o vertical, iconos de 18 px y títulos de 13 px en la web móvil.

## Decisión para Vaho

Confirmo la ola C y lo construido.

- **Medidas.** Texto de 15 pt y barra de 4 pt a lo ancho.
- **Al tocar.** Nada: se avanza con el pie y se vuelve con «Atrás».
- **Estados.** Primero, intermedio y último. El error vive en el campo.
- **Disposición.** Fijo arriba de los campos en `FormSheet`.
- **Lector.** `progressbar` con «Paso 2 de 4: Servicios».
- **Solo en la app.** «Atrás» en vez de «Cancelar» desde el segundo paso.
- **Solo en la web.** `orientation`, `size`, `description` y volver tocando el círculo.

## Fallos de la web que vi

- Hecho y error solo se ven por el icono (`aria-hidden`): el lector no oye «hecho» ni «con error».
- Los pasos tocables son `button` sin `data-slot`: no reciben el `::after` de 44.
- En 375 px no cambia: cuatro pasos con etiqueta se aprietan en una fila. `WEB_COMPACTA` dice «igual que
  la app» y hoy no lo es.

## Diferencias con la matriz

Ninguna en la clase. La ola C pedía un estado «paso con error» y la app no lo tiene; lo dejo fuera a
propósito: el error se ve en el campo que falla.

## Dudas abiertas

- ¿Hace falta la lista de pasos hechos que proponía la ola C para `onStepClick`? Nadie la usa hoy.
