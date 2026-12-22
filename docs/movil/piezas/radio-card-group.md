# RadioCardGroup en móvil

## Pieza web actual

`src/components/selection/RadioCardGroup.tsx`. Elegir una opción entre tarjetas, sobre `RadioGroup` de
Radix. Cada tarjeta tiene `p-5` (20 px), icono en caja de 40, título de 14 en negrita, descripción de 12
en dos líneas y una insignia opcional. El check de 20 px aparece arriba a la derecha al elegirla.
Rejilla de 1 a 4 columnas (una bajo 640 px) con 16 px de hueco. Cero usos en el producto.

En la app ya existe: es `CardSelection` (`apps/mobile/src/vaho/selection/CardSelection.tsx`), una
columna de `SelectableRow` con la marca a la derecha.

## Cómo lo resuelven otros

### Apple HIG · Toggles
<https://developer.apple.com/design/human-interface-guidelines/toggles>
- iOS solo documenta el interruptor y el botón de dos estados; la casilla y el radio quedan en macOS.
  Por eso Vaho dibuja su propia marca (`select-mark`).

### Material 3 · Radio button (Compose)
<https://developer.android.com/develop/ui/compose/components/radio-button>
- Fila entera de 56 dp seleccionable, con `Role.RadioButton` y el grupo marcado con `selectableGroup`.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Opciones con `label` y `description` en `columns` columnas, `multiple` y `showCheckMark` (por defecto
  sí).

### Polaris · ChoiceList
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/choice-list.mdx>
- Lista apilada de radios o casillas con título y ayuda bajo cada opción; para listas largas, el select.

## Decisión para Vaho

- **Medidas.** Cada opción es una `SelectableRow` de 56 pt (48 en `sm`), con título de 17 y descripción
  de 15. La marca mide 24. Hueco de 8 entre tarjetas.
- **Al tocar.** Toda la tarjeta elige, con háptico «selección». No hay flechas: el teclado de la web no
  existe en el teléfono.
- **Estados.** Elegida, sin elegir y desactivada. La insignia y el icono grande de la web no van: no
  caben en una fila.
- **Disposición.** Siempre una columna. `columns` no aplica en el teléfono.
- **Lector.** Web: `radiogroup` de Radix con flechas. App: `accessibilityRole="radiogroup"` en el grupo y
  cada fila «radio, seleccionado», con título y descripción en el nombre.
- **Solo en la app.** El háptico de selección.
- **Solo en la web.** Rejilla de columnas, insignia, `eyebrow`, flechas y `name` para formularios.

## Diferencias con la matriz

Sí. La matriz dice «igual · Mismas tarjetas», pero la app ya la construyó como filas en una columna, sin
insignia ni icono grande. Es **transforma**: mismo propósito, otra forma. Propongo la nota «Filas de
`CardSelection` en una columna».

## Fallos de la web vistos

- Textos de la ficha y del componente en inglés (comentarios JSDoc: «Array of selectable options»…).
- La tarjeta desactivada usa `grayscale` y `opacity-50`; el lector no oye el motivo.

## Dudas abiertas

- ¿Se documenta `radio-card-group` como alias de `card-selection` y no se construye aparte? Recomiendo
  que sí.
- Si una opción necesita la insignia («Recomendado»), ¿va como `Tag` al lado del título?
