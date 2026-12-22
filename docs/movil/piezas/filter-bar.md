# FilterBar en móvil

## Pieza web actual

`src/components/filters/FilterBar.tsx`. Una tarjeta (`p-5`, `rounded-2xl`) con buscador de 40 px, selects
y acciones en fila desde `md`. Debajo, los chips puestos (`Badge` de 28 px, «Sucursal: Norte») con una ✕
de 12 px de icono y 16 de área, más «Limpiar filtros» (`Button` `xs`). Variantes `card`, `inset` y `plain`;
con `title` hace de alcance de un tablero y con `summary` dice de cuánto salen las cifras.

Nativa: `apps/mobile/src/vaho/filters/FilterChips.tsx` (beta). Solo los chips: 32 pt, letra de 15, tocables
en 44 con `hitSlop`, en una fila con scroll lateral. Sin filtros no pinta nada.

## Cómo lo resuelven otros

### Apple HIG · Search fields
<https://developer.apple.com/design/human-interface-guidelines/search-fields>
- Los *tokens* encapsulan un término que se toca y se edita como una pieza. Mail filtra por contacto y
  Mensajes por fotos. Empezar amplio y dejar acotar.

### Material 3 · Chips (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Chip.md>
- Filter chip de 32 dp de alto mínimo y blanco táctil de 48 dp (`ensureMinTouchTargetSize`).
- `singleLine` dentro de un `HorizontalScrollView` cuando no caben. Separación de 8 dp.

### Polaris · Filters e IndexFilters
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/filters.mdx>
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/selection-and-input/index-filters.mdx>
- El chip lleva el valor solo («Fulfilled»), no «Categoría: valor», salvo que el valor sea ambiguo.
- Dos o tres filtros promovidos como mucho; pensar en la pantalla chica.

## Decisión para Vaho

La matriz acierta: la barra se reparte. Búsqueda a la cabecera (`useScreenSearch`), selects a la hoja
(`FilterSheet`) y en la pantalla solo quedan los chips.

- **Medidas.** Chips de 32 pt, `rounded-full`, letra de 15, separados 8; blanco de 44 (48 dp en Android).
- **Al tocar.** El chip entero quita el filtro y vibra «selección». No hay ✕ suelta que apuntar.
- **Estados.** Sin filtros no ocupa alto; con uno, el chip; con dos o más, «Quitar todos».
- **Disposición.** Una fila con scroll lateral bajo la cabecera, nunca partida en varias líneas.
- **Lector.** Grupo «Filtros puestos»; cada chip, botón «Quitar Sucursal Norte».
- **Solo en la app.** El chip entero como botón y la vibración.
- **Solo en la web.** `summary`, `title`, `actions` y las variantes: en la app la cuenta va al pie de la
  hoja («Ver 12 clientes») y el alcance de un tablero es otra pieza.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo. Dos avisos:
- La ola D dice «Web en pantalla chica: igual que en la app». Hoy no lo es: bajo 1024 la web apila
  buscador y selects dentro de la tarjeta y deja los chips con la ✕ de 16 px.
- El chip de la app dice solo el valor («Sucursal Norte»), como pide Polaris. La web dice «Sucursal: Norte».

## Fallos de la web vistos

- Área táctil: la ✕ del chip mide 16 px (`p-0.5` + icono de 12) y no crece con dedo.
- Texto: el nombre por defecto de la ✕ es «Remover filtro X»; el glosario de Vaho dice «Quitar».
- Texto: `searchPlaceholder` por defecto es «Buscar...» con tres puntos, no «…».

## Dudas abiertas

- ¿La web en pantalla chica pasa ya a chips de la app con el chip entero tocable, o espera a la ola D?
- ¿«Quitar todos» con dos chips o con tres? Hoy aparece desde dos; no lo medí con gente.
