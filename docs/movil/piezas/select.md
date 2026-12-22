# Select en móvil

## Pieza web actual

`src/components/ui/select.tsx`. El `Select` de Radix: un campo de 40 px de alto, letra de 13 y radio
`rounded-md`, que abre una lista flotante con las opciones (filas de unos 36 px, marca a la derecha).
Se arma con hijos (`SelectItem`, `SelectGroup`, `SelectLabel`). Con dedo, las filas `role="option"`
crecen a 44 px (`globals.css`).

La versión nativa existe: `apps/mobile/src/vaho/selection/Select.tsx` (beta), con `options` en vez de
hijos.

## Cómo lo resuelven otros

### Apple HIG · Pickers y Menus
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Lista corta: un botón con menú (pull-down). Media o larga: un picker, cerca del campo. Muy larga: una
  lista o tabla, que crece y puede tener índice.
- No cambies de vista para mostrar un picker.
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Lo más usado arriba; un menú largo se divide.

### Material 3 · Menus (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Menu.md>
- El campo de selección es un *exposed dropdown menu*: el menú cuelga del campo y lo cubre a lo ancho.

### Ionic · ion-select
<https://ionicframework.com/docs/api/select>
- Cuatro formas para lo mismo: alerta, hoja de acciones, popover y modal. La hoja de acciones no admite
  selección múltiple y elige al tocar, sin botón de aceptar.

### Polaris · Select
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/select.mdx>
- Usa el `<select>` del navegador, que en el teléfono abre el selector del sistema. Con menos de cuatro
  opciones recomienda una lista de opciones a la vista.

## Decisión para Vaho

- **Medidas.** Campo de 44 pt (iOS) o 48 dp (Android), letra de 17 y radio `rounded-xl`. Las filas del
  menú y de la pantalla de selección son las del sistema o de `SelectableRow` (56).
- **Al tocar.** Un toque abre. Hasta 7 opciones de texto: el menú del sistema en iOS y la hoja de
  acciones en Android. Desde 8, o con foto o detalle: la pantalla de selección. Elegir vibra
  «selección». La web suma teclado: flechas, escribir para saltar y Esc.
- **Estados.** Los dos: sin elegir, elegido, desactivado y con error. La web suma «abierto» con el
  borde en primario; en la app el abierto es el menú o la pantalla, no el campo.
- **Disposición.** Web: lista flotante pegada al campo. App: menú anclado, hoja abajo o pantalla en la
  pila, según cuántas opciones haya.
- **Lector.** Los dos son `combobox` con el valor elegido. En la app el valor va en
  `accessibilityValue` y dice «Sin elegir» si no hay.
- **Solo en la app.** `presentation` fuerza menú o pantalla; buscador solo con más de 10 opciones.
- **Solo en la web.** Grupos con título y separador, `position` y `size`.

## Diferencias con la matriz

Ninguna en clase y ola. Una diferencia con la ola C: allí Android usaba el menú Material anclado
(`ExposedDropdownMenuBox`); el código usa la hoja de acciones. Material pide el menú anclado para un
campo; la hoja es más fácil de alcanzar con el pulgar. Hay que decidir.

## Dudas abiertas

- Android: ¿menú anclado (Material) u hoja de acciones (lo construido)?
- Web bajo 1024 px: la ola C decidió hoja de acciones (≤ 7) u hoja grande (8+). No está construido:
  hoy sigue la lista de Radix con filas de 44.
- ¿Los grupos de la web (`SelectGroup`) pasan a `sections` en la pantalla de selección?
