# FilterPanel en móvil

## Pieza web actual

`src/components/filters/FilterPanel.tsx`. Botón `outline` de 32 px «Filtros» con la cuenta en una píldora.
En escritorio abre un popover de 320 px de ancho y hasta 576 de alto. Bajo 1024 (`useCompactViewport`)
abre un `Sheet` desde abajo de hasta 85 % del alto, con «Limpiar» en la cabecera y «Listo» de 48 al pie.
Dentro: `FilterPanelSelect`, `FilterPanelSwitch` y `AppliedFilter`. Cada criterio se aplica al cambiar.

Nativa: `apps/mobile/src/vaho/filters/FilterSheet.tsx` y `FilterSheetScreen.tsx` (beta). Botón píldora de
32 pt (44 de toque) que empuja `/filtros/[id]`, una hoja con alturas media y completa. «Borrar» en la
cabecera y «Ver 12 clientes» al pie, que no se apaga con cero.

## Cómo lo resuelven otros

### Apple HIG · Sheets
<https://developer.apple.com/design/human-interface-guidelines/sheets>
- Detents grande y medio; el medio deja ver lo esencial sin agrandar. El asa cambia de alto y funciona
  con VoiceOver.

### Material 3 · Bottom sheets (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/BottomSheet.md>
- Hoja modal sobre un velo, con asa opcional; `halfExpandedRatio` de 0,5 por defecto.

### Polaris · Filters
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/filters.mdx>
- Cada control con su etiqueta; los cambios de estado se anuncian; todo se puede hacer con teclado.

### Ant Design Mobile · Dropdown y Popup
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/dropdown/index.en.md>
- El panel cae desde una barra de filtros; para más contenido, `Popup` desde abajo.

## Decisión para Vaho

La matriz acierta: hoja «Filtros» con cuenta y «Ver N resultados».

- **Medidas.** Botón de 32 pt con blanco de 44, letra de 15. Pie de 44 pt a lo ancho (48 dp en Android).
- **Al tocar.** Tocar abre la hoja; el asa cambia de alto y bajarla cierra con lo puesto aplicado.
- **Estados.** Sin filtros, con cuenta, «Ver 12 clientes» vivo y «Sin clientes» encendido.
- **Disposición.** Hoja de la pila con título, «Borrar» arriba a la derecha y el botón al pie.
- **Lector.** «Filtros, 2 puestos». Cada criterio es una fila de `Field` con su valor.
- **Solo en la app.** `resultCount`, el sustantivo y las alturas.
- **Solo en la web.** El popover, `align` y `FilterPanelAction`.

## Diferencias con la matriz

Ninguna en la app. En la web chica, la hoja ya existe, pero su pie dice «Listo» y no la cuenta. Propongo
que `FilterPanel` reciba `resultCount` y diga lo mismo que la app.

## Fallos de la web vistos

- El botón con dedo depende del `::after` de `Button` para llegar a 44; el `AppliedFilter` usa
  `icon-xs`, que no comprobé con dedo.
- Lector: el botón dice «Filtros 2», sin «puestos»; el número suelto no se entiende.
- Texto: «Limpiar» en la web y «Borrar» en la app para lo mismo.

## Dudas abiertas

- ¿«Limpiar» o «Borrar»? Hay que dejar una sola palabra en las dos.
- No medí cuántos criterios caben en la altura media de un iPhone SE.
