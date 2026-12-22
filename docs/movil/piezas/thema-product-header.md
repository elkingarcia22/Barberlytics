# ThemaProductHeader en móvil

## Pieza web actual

`src/components/navigation/ThemaProductHeader.tsx`. Una cabecera de producto como tarjeta: 64 px de
alto, `rounded-xl`, borde y sombra, `px-6`. A la izquierda el logo de Barberlytics (24 px de alto) con
una raya, y el título `h1` de 20 px en negrita; a la derecha, lo que se pase en `children`. No se usa
en ninguna pantalla del producto, solo en la doc.

No hay versión nativa: es solo web.

## Cómo lo resuelven otros

### Apple HIG · Toolbars (barra de navegación)
<https://developer.apple.com/design/human-interface-guidelines/toolbars>
- El título dice dónde estás; menos de 15 caracteres. No titules con el nombre de la app.
- Título grande que se pliega al hacer scroll. Lo más importante a la derecha y el resto en «Más».

### Material 3 · Top app bar (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/TopAppBar.md>
- Barra pequeña o «medium/large flexible», con título y subtítulo. Sin logo en la barra.

### Ant Design Mobile · NavBar
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/nav-bar/index.en.md>
- Barra de 45 px con «atrás», título al centro y acciones a la derecha.

### Polaris · Top bar
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/top-bar.mdx>
- La barra de arriba no navega: lleva búsqueda y el menú de la cuenta, y en pantalla chica el botón
  del menú.

## Decisión para Vaho

En la app no existe: la cabecera es la del sistema (`screen-header`), con el título de la pantalla y
sin logo. La marca va en el arranque y en la pantalla de cuenta, como pide Apple.

- **Medidas.** Web: 64 px de alto, logo de 24, título de 20 y `rounded-xl`. App: la cabecera del
  sistema, con título grande que se pliega en iOS y barra pequeña en Android.
- **Al tocar.** Web: la cabecera no se toca; solo sus `children`. App: «Atrás» del sistema y las
  acciones de `Stack.Toolbar`, con su blanco de 44 pt.
- **Estados.** Web: uno, fija. App: título grande y plegado al bajar; no hay tarjeta flotante.
- **Disposición.** Web: logo, raya, título y acciones en una fila. App: título a la izquierda (o al
  centro en iOS plegado) y como mucho una acción y el «⋯».
- **Lector.** Web: `header` con `h1`; el logo es una imagen. App: el título de la pantalla se lee
  como encabezado; la marca no se anuncia.
- **Solo en la app.** El plegado del título con el scroll y el gesto de volver.
- **Solo en la web.** El logo junto al título y la cabecera como tarjeta con sombra.

## Diferencias con la matriz

Ninguna en la clase («web»). Afino `WEB_COMPACTA`: por debajo de 1024 px no hace falta una versión
compacta, porque la web chica ya usa la cabecera compacta de pantalla (`header`). Propongo «Se
sustituye por la cabecera compacta de pantalla».

## Fallos de la web vistos

- No tiene versión estrecha: a 375 px el logo, la raya, el título y los `children` no caben.
- El `h1` no se corta (`truncate`) y empuja las acciones fuera.

## Dudas abiertas

- ¿Se retira? Sin usos en el producto, es una segunda cabecera junto a `page-header`.
