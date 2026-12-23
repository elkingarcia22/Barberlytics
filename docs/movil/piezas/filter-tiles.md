# FilterTiles en móvil

## Pieza web actual

`src/components/blocks/FilterTiles.tsx`. Fichas `OptionTile` compactas que reparten una lista y la
filtran: icono de 14 en una caja de 26, nombre de 14 en negrita y la cuenta como insignia. Cada ficha
mide unos 44 px de alto con `rounded-xl` (12). En el celular miden 176 px de ancho y se deslizan en
fila; desde `sm`, rejilla de 3, y de 5 o 6 desde `xl`. Arriba, `title` de 14, `hint` de 12 y
`actions`. Es un `radiogroup`; siempre hay una elegida.

La versión nativa existe: `apps/mobile/src/vaho/filters/FilterTiles.tsx` (beta).

## Cómo lo resuelven otros

### Apple HIG · Search fields (scope bar)
<https://developer.apple.com/design/human-interface-guidelines/search-fields>
- La barra de ámbito filtra entre categorías claras y empieza por la más amplia, como en Mail.

### Material 3 · Chips (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Chips de filtro de 32 dp con blanco de 48. `singleSelection` y `selectionRequired` dejan una sola y
  siempre una. `singleLine` los pone en una fila con scroll.

### Ant Design Mobile · CapsuleTabs
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/capsule-tabs/index.en.md>
- Pestañas en cápsula para cambiar de grupo en listas de pantallas de consulta.

## Decisión para Vaho

Chips de una sola elección con su cifra, en una fila con scroll.

- **Medidas.** Web: fichas de unos 44 px de alto y 176 de ancho en el celular, `rounded-xl`. App:
  chips de 32 pt de alto, tan anchos como su texto, redondos y con toque de 44.
- **Al tocar.** Web: clic o flechas del teclado dentro del grupo; no vibra. App: pulsar elige el chip
  con vibración de selección.
- **Estados.** Web: elegida, sin elegir y cargando con el nombre conocido. App: elegido, sin elegir y
  cargando con cuatro chips sin nombre.
- **Disposición.** Web: fila deslizable en el celular y rejilla desde `sm`, con título encima. App:
  una fila que empieza a 16 pt y se desliza hasta el borde, sin título a la vista. `leading` deja «Filtros» en
  la misma fila: bajo la cabecera hay una sola línea de controles.
- **Lector.** Web: `radiogroup` con `aria-label` y cada ficha como `radio`. App: `radiogroup`; cada
  chip se lee «Cortes, 12, seleccionado».
- **Solo en la app.** La vibración al elegir.
- **Solo en la web.** `title` a la vista, `hint`, `actions`, el icono de cada ficha y la rejilla.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- Con `views` y fichas a la vez (Servicios) hay dos filas de chips. La ola D propone `views` como
  segmentado arriba y las fichas debajo; falta probarlo a 375.
