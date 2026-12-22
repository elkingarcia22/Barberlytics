# SearchableSelect en móvil

## Pieza web actual

`src/components/forms/SearchableSelect.tsx`. Campo de 40 px con letra de 14 y foto (`leading`) a la
izquierda. Abre un popover de hasta 384 px con el `CommandInput` de `cmdk` y una lista de hasta 300.
`keywords` deja buscar por correo o celular sin mostrarlos. `defaultOpen` lo abre al aparecer.

Nativa: es `Select` con `searchable` (`apps/mobile/src/vaho/selection/Select.tsx`, beta). Siempre la
pantalla de selección con el buscador enfocado al abrir; tocar una fila elige, vibra y vuelve.

## Cómo lo resuelven otros

### Apple HIG · Pickers
<https://developer.apple.com/design/human-interface-guidelines/pickers>
- Para un conjunto muy grande, una lista o tabla, que crece y puede tener índice.

### Apple HIG · Search fields
<https://developer.apple.com/design/human-interface-guidelines/search-fields>
- Buscar mientras se escribe, con un texto de ayuda que dice qué se busca.

### Polaris · Autocomplete
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/autocomplete.mdx>
- Campo que filtra una lista de opciones mientras se escribe.

### Ant Design Mobile · SearchBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/search-bar/index.en.md>
- «Cancelar» a la derecha mientras el buscador tiene el foco.

## Decisión para Vaho

La matriz acierta: pantalla de selección con búsqueda.

- **Medidas.** Campo de 44 pt (48 dp), letra de 17; buscador de 44; filas de 48 como mínimo.
- **Al tocar.** Empuja la pantalla con el teclado abierto; tocar elige y vuelve.
- **Estados.** Sin elegir, elegido, buscando, sin resultados con lo escrito, desactivado.
- **Disposición.** Pantalla propia, u hoja grande dentro de una hoja.
- **Lector.** Nombre y valor; el foco cae en el buscador.
- **Solo en la app.** Grupos con `section` y búsqueda sin tildes.
- **Solo en la web.** `defaultOpen`, `onOpenChange` y `keywords`.

## Diferencias con la matriz

Ninguna en clase. Falta en la app `keywords` (buscar un cliente por celular) y la búsqueda en el servidor
que pide la ola C para listas de miles.

## Fallos de la web vistos

- Pantalla chica: popover pegado al campo; con el teclado abierto apenas quedan filas a la vista.
- Zoom en iOS: el `CommandInput` usa `text-sm` (14 px).
- Texto: «Buscar...» con tres puntos y «No se encontraron resultados.» como vacío genérico.

## Dudas abiertas

- ¿La app pone «Cancelar» junto al buscador de la pantalla de selección? Hoy solo tiene la ✕ de vaciar.
