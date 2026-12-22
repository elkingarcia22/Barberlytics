# Command en móvil

## Pieza web actual

`src/components/ui/command.tsx`. `cmdk`: campo, lista (288 px como máximo), grupos, filas de unos 32
px (`py-1.5`, 14 px) que crecen a 44 con dedo, y `FluidHighlight` en la fila activa. `CommandDialog`
la abre en una ventana a un tercio del alto. La usan `GlobalSearch`, `SingleSelect`, `MultiSelect` y
`SearchableSelect`.

## Cómo lo resuelven otros

### Apple HIG · Search fields
<https://developer.apple.com/design/human-interface-guidelines/search-fields>
- Campo con icono, botón para borrar y texto de ayuda; recientes antes de escribir y barra de alcance.

### Material 3 · Search (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md>
- `SearchBar` en la pantalla y `SearchView`, un modal a pantalla completa, al tocarla.

### Ant Design Mobile · SearchBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/search-bar/index.en.md>
- Botón «Cancelar» que limpia lo escrito.

## Decisión para Vaho

La matriz acierta: solo web. En la app:

- La búsqueda global es `GlobalSearch`, una pantalla en `/buscar` con la barra del sistema.
- La lista con buscador de los selectores es `selection-screen`.

Aspecto por aspecto: filas de 44 o más; tocar en vez de flechas; recientes, resultados por tipo y sin
resultados; pantalla propia; la barra se anuncia como búsqueda; recientes guardados en el teléfono;
⌘K y los atajos quedan en la web.

## Diferencias con la matriz

Ninguna en clase. `WEB_COMPACTA` dice «La pantalla de búsqueda (GlobalSearch)», pero `Command` también
vive dentro de los tres selectores. Propongo: «En la búsqueda, GlobalSearch; en los selectores, su
lista con buscador».

## Fallos de la web vistos

- `CommandDialog` trae título y descripción ocultos en inglés: «Command Palette» y «Search for a
  command to run...». Los oye el lector si quien lo usa no los cambia.

## Dudas abiertas

- No comprobé cómo se ve `GlobalSearch` web a 375 px: si sigue siendo la ventana a un tercio, el
  teclado la tapa.
