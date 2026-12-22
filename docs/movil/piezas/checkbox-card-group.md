# CheckboxCardGroup en móvil

## Pieza web actual

`src/components/selection/CheckboxCardGroup.tsx`. Las tarjetas de `CardSelection`, pero de elección
múltiple: relleno de 20 px, título en 14, descripción en 12 y una casilla de 20 px en la esquina. Dos
columnas desde `sm` por defecto. Debajo de cada tarjeta hay un `Checkbox` invisible. No tiene usos en el
producto. En la app la cubre `CardSelection` con `mode="multiple"`.

## Cómo lo resuelven otros

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- iOS no tiene casilla: la deja para macOS. El estado debe verse por algo más que el color, como una
  marca.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- En una lista de opciones, la marca de elegido aparece en la fila tocada.

### Material 3 · Checkbox (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Checkbox.md>
- Marcada, sin marcar e indeterminada; el control mide al menos el blanco táctil.

### Ant Design Mobile · CheckList
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/check-list/index.en.md>
- La lista con marca, sobre `List`, con `multiple` para elegir varias. Es la forma de Vaho en la app.

## Decisión para Vaho

La matriz acierta en la clase. En la app no es una pieza aparte: es `CardSelection` con `mode="multiple"`.

- **Medidas.** App: filas de 56 pt mínimo, título en 17, descripción en 15 y marca cuadrada de 24 al
  final.
- **Al tocar.** Web: clic en la tarjeta. App: cada toque marca o desmarca con háptico `selection`.
- **Estados.** Los dos: marcada, sin marcar, apagada y error. La web pinta la casilla vacía solo con
  hover; la app la pinta siempre.
- **Disposición.** Web: rejilla de dos columnas. App: una columna con 8 pt entre filas.
- **Lector.** App: cada fila es `checkbox` con su estado, y el grupo tiene nombre.
- **Solo en la app.** La casilla vacía siempre visible y el háptico.
- **Solo en la web.** `columns`, `badge`, `eyebrow` y la casilla que aparece con hover.

## Diferencias con la matriz

Ninguna en clase. Propongo que su ficha móvil diga que es un alias de `CardSelection` y no se construya
aparte, como pedía la ola C.

## Fallos que vi en la web

- El lector encuentra dos controles por tarjeta: un `Checkbox` invisible y un botón sin estado ni rol.
- Sin marcar y con icono, la casilla tiene `opacity-0` salvo con hover: con el dedo no se ve que se
  puedan elegir varias.
- El título se corta con `truncate`.

## Dudas abiertas

- Ninguna sobre la forma. Falta una pantalla que la pida.
