# CardSelection en móvil

## Pieza web actual

`src/components/selection/CardSelection.tsx`. Elegir una tarjeta entre varias: `Card` con 20 px de
relleno y `rounded-xl`, icono en caja de unos 40 px, título en 14 negrita con `truncate`, descripción en
12 con dos líneas y etiqueta de 10. Una columna, dos desde `sm` y tres desde `lg`, con 16 px de aire. La
nativa existe: `apps/mobile/src/vaho/selection/CardSelection.tsx`, sobre `SelectableRow`.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- En una lista de opciones, la fila se resalta un instante y luego aparece la marca de elegido.

### Material 3 · Card (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- La tarjeta marcable lleva un icono de 24 dp arriba a la derecha y cambia el color del borde.

### Material 3 · Radio button (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/RadioButton.md>
- El radio mide al menos el blanco táctil (`minTouchTargetSize`) y lleva su texto al lado.

### Polaris · Choice list
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/choice-list.mdx>
- Un título que dice qué elegir y opciones con nombres claros.

## Decisión para Vaho

La matriz acierta: igual, en una columna.

- **Medidas.** App: filas `SelectableRow` de 56 pt mínimo, `rounded-xl`, título en 17, descripción en 15 y
  marca de 24 a la derecha. `columns` se ignora bajo 600 pt de ancho.
- **Al tocar.** Web: clic o espacio. App: toda la fila es el blanco, con háptico `selection`.
- **Estados.** Los dos: elegida, apagada y error. La web tiene hover; la app, pulsado y letra grande.
- **Disposición.** Web: rejilla de una a cuatro columnas. App: una columna con 8 pt entre filas.
- **Lector.** Web: cada tarjeta es `role="radio"`, pero el grupo no es `radiogroup`. App: `radiogroup`
  con nombre y cada fila dice título y descripción.
- **Solo en la app.** El háptico, `leading` para la foto y `mode="multiple"`.
- **Solo en la web.** `eyebrow`, `badge`, `columns` y el hover del icono.

## Diferencias con la matriz

Ninguna en clase. Falta decidir dónde va la etiqueta (`badge`) en la app: la nativa no la tiene.

## Fallos que vi en la web

- Las tarjetas son radios sueltos: falta `role="radiogroup"` en el contenedor.
- El título se corta con `truncate` y el tooltip no sale con el dedo.
- La etiqueta mide 10 px, por debajo del mínimo de 11 pt de Apple.

## Dudas abiertas

- ¿La etiqueta va al final de la descripción o como `Badge` junto al título?
