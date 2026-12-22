# PaginationShell en móvil

## Pieza web actual

`src/components/navigation/PaginationShell.tsx`. Resumen de 14 px («Mostrando 21–40 de 120») y la
paginación de shadcn: botones de página de 32 px, que crecen a 44 con el dedo, y «Anterior» y
«Siguiente». Bajo 640 px se apila. Ninguna pantalla lo usa directo.

En la app ya existe como la prop `server` de `DataList`: carga al llegar al final.

## Cómo lo resuelven otros

### Polaris · Pagination
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/navigation/pagination.mdx>
- En la web, botones; en iOS y Android, scroll infinito.

### Ant Design Mobile · InfiniteScroll
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/infinite-scroll/index.en.md>
- Llama a `loadMore` a 250 px del final y ofrece reintentar si falla.

### Android · Listas perezosas
<https://developer.android.com/develop/ui/compose/lists>
- Solo se pinta lo visible; se pagina al desplazar.

### Apple HIG · Scroll views
<https://developer.apple.com/design/human-interface-guidelines/scroll-views>
- Que se note que hay más: contenido parcial en el borde.

## Decisión para Vaho

Confirmo la ola D: no hay pieza móvil, es el pie de la lista.

- **Medidas.** Dos filas skeleton de 56 pt cargando, o una fila de 44 con «Intentar de nuevo».
- **Al tocar.** Nada: pide más a media pantalla del final (`onEndReachedThreshold` 0,5).
- **Estados.** Cargando más, falló y fin.
- **Disposición.** `ListFooterComponent` de `DataList`.
- **Lector.** Se anuncia «Cargando más clientes».
- **Solo en la app.** La carga al final.
- **Solo en la web.** Saltar a una página y el resumen.

## Fallos de la web que vi

- `aria-label="pagination"`, «Go to previous page», «Go to next page» y «More pages» están en inglés
  (`src/components/ui/pagination.tsx`).

## Diferencias con la matriz

Ninguna. Falta en la app el estado «son todos» que pide la ola D: hoy el pie no dice nada al acabar.

## Dudas abiertas

- ¿El fin de lista dice «Son todos: 120 clientes» o no dice nada, como Mail?
