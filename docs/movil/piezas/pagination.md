# Pagination en móvil

## Pieza web actual

`src/components/ui/pagination.tsx`. La paginación de shadcn: botones de página de 32 px (`icon`), que con
dedo se tocan en 44; la actual va en `outline`. «Previous» y «Next» pierden el texto bajo 640 px. Solo la
usa `PaginationShell`, y ninguna pantalla usa ese envoltorio.

No hay versión nativa. La clase es «solo web».

## Cómo lo resuelven otros

### Polaris · Pagination
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/pagination.mdx>
- En la web, botones al pie. En iOS y Android, scroll infinito: pide más a unas cinco filas del final y
  muestra un giro.

### Ant Design Mobile · InfiniteScroll
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/infinite-scroll/index.en.md>
- Llama a `loadMore` a 250 px del final y deja reintentar si falla.

### Apple HIG · Page controls
<https://developer.apple.com/design/human-interface-guidelines/page-controls>
- Los puntos son para pocas páginas hermanas; más de 10 ya no se cuentan. No sirve para listas.

### Android · Paging 3
<https://developer.android.com/topic/libraries/architecture/paging/v3-overview>
- Carga los datos por páginas a medida que la lista se desplaza.

## Decisión para Vaho

Solo web. En la app, la lista carga al llegar al final con `server` de `DataList`.

- **Medidas.** Web: 32 px, 44 con dedo. App: pie de 44 pt con el giro.
- **Al tocar.** Web: clic o Intro. App: deslizar; la siguiente página se pide sola.
- **Estados.** Web: página actual y puntos. App: cargando más, sin más y falló con «Reintentar».
- **Disposición.** Web: fila al pie. App: pie de la lista.
- **Lector.** Web: `nav` y `aria-current`. App: «Cargando más» y las filas nuevas.
- **Solo en la app.** La carga al bajar.
- **Solo en la web.** Saltar a una página.

## Diferencias con la matriz

Ninguna. La nota «no se usa en el producto» es cierta en pantallas, pero `PaginationShell` sí la usa.

## Fallos de la web vistos

- Textos en inglés: `aria-label="pagination"`, «Go to previous page», «Go to next page», «Previous»,
  «Next» y «More pages». Deberían salir de `i18n`.
- `role="navigation"` sobra en un `nav`.

## Dudas abiertas

- Ninguna sobre la pieza. Si una pantalla web la usa algún día, bajo 1024 px va la carga al bajar.
