# OptionTile en móvil

## Pieza web actual

`src/components/selection/OptionTile.tsx`. Una opción con icono, texto y radio en una fila: 12 px de
relleno (8 con `compact`), `rounded-xl`, icono en caja de unos 34 px, título en 14 negrita y descripción
en 12, los dos con `truncate`. El radio mide 16 px. `layout="stacked"` pone el icono arriba. 5 usos. En la
app es `CardSelection` (una `SelectableRow`).

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Textos cortos para no recortar; la marca aparece tras tocar.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- 44 × 44 pt por control y aire entre ellos.

### Material 3 · Radio button (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/RadioButton.md>
- El radio lleva su texto al lado y mide al menos el blanco táctil.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Opciones en rejilla con marca; `columns` decide cuántas por fila.

## Decisión para Vaho

La matriz acierta: igual, sobre `SelectableRow`.

- **Medidas.** Web: unos 58 px de alto, o 48 con `compact`. App: 56 pt mínimo (48 con `size="sm"`),
  título en 17, descripción en 15 y marca de 24.
- **Al tocar.** Web: clic o espacio. App: toda la fila es el blanco, con háptico `selection`.
- **Estados.** Los dos: elegida, apagada y compacta. La web tiene hover; la app, pulsado.
- **Disposición.** Siempre en fila y apiladas en una columna. En la app no existe `stacked`.
- **Lector.** `role="radio"` con su estado; el `radiogroup` lo pone el contenedor en las dos.
- **Solo en la app.** El háptico y que la descripción se envuelve en vez de cortarse.
- **Solo en la web.** `layout="stacked"`, la etiqueta (`badge`) y el hover del icono.

## Diferencias con la matriz

Ninguna.

## Fallos que vi en la web

- Título y descripción se cortan con `truncate`; con el dedo no se pueden leer enteros.
- La etiqueta mide 10 px y 14 de alto.

## Dudas abiertas

- ¿Dónde va la etiqueta en la app? La misma duda que en `card-selection`.
