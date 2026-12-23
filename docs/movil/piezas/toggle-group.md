# ToggleGroup en móvil

## Pieza web actual

`src/components/ui/toggle-group.tsx`, sobre `ToggleGroup` de Radix. Los ítems heredan las medidas de
`Toggle` (28, 32 o 36 px, letra de 14) y se pegan con radio solo en los extremos. La variante
`segmented` pone la pista `tab-track` con `p-1` y `gap-1`; en `sm` la letra baja a 11 px. Tres usos:
encuesta (`SurveySettingsForm`), seguimiento (`FollowUpGeneralTab`) y momentos (`FollowUpMomentDetail`,
este con `type="multiple"`).

Versión nativa: `apps/mobile/src/vaho/selection/ToggleGroup.tsx`. `single` delega en `SegmentedControl`
(segmentos de 36 pt a lo ancho, toque de 44); `multiple` son `Chip` de 32 pt que pasan
a otra línea y, con los días de la semana, siete casillas de 44 de alto en una fila.

**Fallo en la web.** Con dedo, el `::after` de 44 px cubre `role="radio"` (los ítems de `single`) pero no
`data-slot="toggle-group-item"`. Los ítems de `multiple` quedan en 28 px en `FollowUpMomentDetail`.

## Cómo lo resuelven otros

### Apple HIG · Segmented controls
<https://developer.apple.com/design/human-interface-guidelines/segmented-controls>
- En iPhone, cinco segmentos como mucho, del mismo ancho.
- La elección múltiple en un segmentado solo existe en macOS.

### Material 3 · Toggle button group (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/ToggleButtonGroup.md>
- `singleSelection` y `selectionRequired` deciden si se elige uno y si se puede quedar sin nada.
- El segmentado pasa a obsoleto: lo sustituye el *connected button group* de M3 Expressive.
- Cada botón mide 48 dp como mínimo.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- `multiple` para elegir varias, con check en la elegida; filas con `columns` cuando no caben.

## Decisión para Vaho

La matriz acierta: se transforma.

- **Medidas.** `single`: segmentos de 36 pt a lo ancho, toque de 44/48, letra de 15. `multiple`: chips
  de 32 pt con toque de 44; los días de la semana, siete casillas de 44 de alto que se reparten el ancho.
- **Al tocar.** `single` vibra «selección» y no se apaga al tocar el activo. `multiple` alterna cada chip.
- **Estados.** Elegido, sin elegir y desactivado. En `single` no existe «ninguno elegido».
- **Disposición.** El segmentado ocupa el ancho; los chips pasan a otra línea. No se deslizan (22 dic 2026):
  son opciones de un formulario y a 320 el sábado y el domingo quedaban escondidos.
- **Lector.** Segmentado: `tablist` con «2 de 3» como pista. Chips: `checkbox` con `checked`.
- **Solo en la app.** El háptico y el control del sistema en Android e iOS.
- **Solo en la web.** `variant`, `size` y la barra de formato pegada (`outline`).

## Diferencias con la matriz

Sumaría `chip` a las dependencias: el modo `multiple` lo pinta `Chip`. Clase, ola y esfuerzo, igual.

## Dudas abiertas

- La web en pantalla chica pinta `multiple` como segmentado; la app, como chips. ¿Se alinea la web?
- No vi en una página el alto del segmentado de iOS; los 36 pt salen de la pieza nativa.
