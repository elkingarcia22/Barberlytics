# GlobalSearch en móvil

## Pieza web actual

`src/components/search/GlobalSearch.tsx`. Disparador de 32 px en la cabecera (⌘K). Abre un `Dialog` a
12 % del alto, de ancho la pantalla menos 32 px. Dentro: campo, grupos con `role="tab"`, lista cmdk con
filas de unos 52 px (icono de 36 y letra de 13,5) y un pie de atajos de teclado.

En la app ya existe: `apps/mobile/src/vaho/search/GlobalSearch.tsx`, una pantalla en `/buscar`.

## Cómo lo resuelven otros

### Apple HIG · Searching
<https://developer.apple.com/design/human-interface-guidelines/searching>
- Un solo lugar para buscar todo. Recientes antes de escribir, y que se puedan borrar.

### Apple HIG · Search fields
<https://developer.apple.com/design/human-interface-guidelines/search-fields>
- En iOS: como pestaña, en una barra arriba o abajo, o en línea. Abajo si hay sitio.

### Material 3 · Search
<https://github.com/material-components/material-components-android/blob/master/docs/components/Search.md>
- `SearchBar` y `SearchView` a pantalla completa, con atrás predictivo.

### Ant Design Mobile · SearchBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/search-bar/index.en.md>
- «Cancelar» y tecla «Buscar» con `enterkeyhint`.

## Decisión para Vaho

Confirmo la matriz y lo construido: pantalla propia con la barra del sistema.

- **Medidas.** Filas `ListItem` de 56 pt con letra de 17.
- **Al tocar.** Lupa de la cabecera; tocar abre; deslizar un reciente lo borra.
- **Estados.** Recientes, escribiendo, cargando, sin resultados, con error (deja reintentar) y sin conexión.
- **Más de cinco.** El grupo dice «5 de 12».
- **Disposición.** Barra arriba y un bloque por tipo, con su título alineado con el texto de las filas.
- **Lector.** Cada fila dice su tipo; el número de resultados se anuncia.
- **Solo en la app.** Borrar recientes deslizando; recientes guardados en el teléfono.
- **Solo en la web.** ⌘K, pie de atajos y Tab entre grupos.

## Fallos de la web que vi

- Bajo 1024 px sigue siendo un diálogo flotante, no la pantalla completa que pide la ola D.
- El pie de atajos (↑↓, ↵, ⇥) se ve en el teléfono, donde no hay teclado físico.
- Los grupos son `role="tab"` sueltos, sin `tablist` que los contenga.
- El número de resultados se ve pero no se anuncia.

## Diferencias con la matriz

Ninguna.

## Dudas abiertas

- ¿Pestaña de búsqueda en iOS o lupa en la cabecera en los dos? Sigue abierta en la ola A.
