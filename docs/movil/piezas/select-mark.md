# SelectMark en móvil

## Pieza web actual

`src/components/selection/SelectMark.tsx`. La marca de elegir de las tarjetas y filas que no son un
control nativo. Círculo (`radio`) o casilla con `rounded-md` (`checkbox`), de 24 px o de 20 en `sm`,
borde de 1. Vacía con `border-input`; llena del primario con el check. Se enciende el borde cuando el
puntero pasa por la fila. Es `aria-hidden`: el estado lo lleva quien la contiene. 6 usos, todos en la
reserva.

En la app ya existe (`apps/mobile/src/vaho/selection/SelectMark.tsx`), con borde de 2, punto en el radio
y estado mixto.

## Cómo lo resuelven otros

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- En iOS solo hay interruptor y botón de dos estados; casilla y radio aparecen en macOS.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- La lista de opciones resalta la fila un momento y añade un check para decir «elegida».

### Material 3 · Card
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- La tarjeta que se marca pinta un `checkedIcon` de 24 dp arriba al final, con 8 dp de margen.

### Material 3 · Radio button (Compose)
<https://developer.android.com/develop/ui/compose/components/radio-button>
- El radio va con `onClick = null` dentro de la fila: la fila manda y el lector oye un solo elemento.

## Decisión para Vaho

- **Medidas.** 24 pt, o 20 en `sm`, con borde de 2 para que se vea con sol y en alto contraste. El check
  es de 16; el punto del radio, de 8.
- **Al tocar.** No se toca: el blanco es la fila o la tarjeta que la contiene.
- **Estados.** Vacía, llena, mixta (casilla), desactivada e inválida. La web no tiene mixta ni inválida;
  la app no tiene el borde de «encima».
- **Disposición.** A la derecha de la fila por defecto; a la izquierda en listas con «elegir todos».
- **Lector.** Web: `aria-hidden`; el rol va en el botón padre. App: `accessibilityElementsHidden` y
  `importantForAccessibility="no-hide-descendants"`; el estado lo dice la fila.
- **Solo en la app.** Estado mixto, `invalid` y el punto del radio.
- **Solo en la web.** El borde que se enciende con el puntero sobre la fila.

## Diferencias con la matriz

Ninguna en clase ni ola. La web debería ganar `indeterminate` e `invalid` para que la API sea la misma.

## Fallos de la web vistos

- Borde de 1 px con `border-input`: sobre `surface` en claro se ve poco. La app ya usa 2.
- El radio lleno pinta un check, no un punto: se lee igual que la casilla.

## Dudas abiertas

- «El check entra con un trazo corto» (ola C) no está construido en ninguna de las dos.
