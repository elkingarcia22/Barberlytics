# SelectableCard en móvil

## Pieza web actual

`src/components/selection/SelectableCard.tsx`. La tarjeta suelta que se elige, base de los grupos de
tarjetas. `p-5` (20 px), `rounded-xl`, icono en caja de 40, título de 14 en negrita, descripción de 12 en
dos líneas, insignia opcional. Elegida: borde primario y anillo de 2. El indicador de 20 px va arriba a
la derecha. Es un `button` con `role="radio"` o `"checkbox"`. Cero usos en el producto.

No hay versión nativa con este nombre. En la app la tarjeta suelta es una `SelectableRow`.

## Cómo lo resuelven otros

### Material 3 · Card
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- `checkable` pinta un check de 24 dp arriba al final. No trae gesto: el ejemplo marca con pulsación
  larga.

### Apple HIG · Collections
<https://developer.apple.com/design/human-interface-guidelines/collections>
- Tocar elige y mantener edita. Para contenido de texto, mejor una lista que una rejilla.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Opciones en bloque con descripción y check, en columnas, con `multiple`.

## Decisión para Vaho

- **Medidas.** En la app es una `SelectableRow` de 56 pt con título de 17, descripción de 15 y marca de
  24. Toda la tarjeta es el blanco.
- **Al tocar.** Tocar elige, con háptico «selección». Sin pulsación larga: en Vaho mantener abre el menú
  contextual.
- **Estados.** Elegida, sin elegir y desactivada. La marca siempre se ve, también sin elegir.
- **Disposición.** A lo ancho, apilada con las demás. Nunca en rejilla en el teléfono.
- **Lector.** Web: `role="radio"` o `"checkbox"` con `aria-checked`. App: `accessibilityRole` y
  `accessibilityState={{ checked }}` en la fila, con título y descripción en el nombre.
- **Solo en la app.** El háptico y la descripción dentro del nombre accesible.
- **Solo en la web.** Icono grande, insignia, `eyebrow` y el anillo de elegida.

## Diferencias con la matriz

Sí. La matriz dice «igual · Misma tarjeta», pero en la app no hay tarjeta: es `SelectableRow` (o
`CardSelection` para un grupo). Es **transforma**. Como tiene cero usos, recomiendo no construirla en la
app y que su ficha móvil remita a `selectable-row`.

## Fallos de la web vistos

- En `single`, sin elegir, el indicador tiene `opacity-0` y solo aparece con el puntero encima. Con el
  dedo no hay ninguna marca de que se puede elegir.
- `role="radio"` suelto, sin `radiogroup` alrededor: el lector no dice «1 de 3».
- Comentarios JSDoc en inglés («A reusable, low-level selectable card component»).

## Dudas abiertas

- Si alguna pantalla llega a pedir tarjetas en dos columnas en tableta, ¿se permite `columns` solo desde
  768?
