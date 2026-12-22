# AppSidebar en móvil

## Pieza web actual

`src/components/app-shell/AppSidebar.tsx`. El menú lateral: 240 px de ancho o rail de 64, con filas de
14 px y unos 36 de alto, hijos de 13 px y unos 32, insignias de 16 y niveles que se recorren hacia
dentro. Bajo 1024 px es un cajón fijo de 240 con velo, que abren «Menú» y «Más».

**Fallos de la web:** el cajón no es un diálogo: no cierra con Escape, no atrapa el foco y no lleva
`aria-modal`. Las filas no llegan a 44 con el dedo. El botón de borrar una conversación es invisible salvo
con hover (`opacity-0`), así que con el dedo no se descubre.

## Cómo lo resuelven otros

### Apple HIG · Sidebars
<https://developer.apple.com/design/human-interface-guidelines/sidebars>
- Pide mucho espacio. Con poco, una barra de pestañas navega mejor, o una que se vuelve lateral en iPad.

### Apple HIG · Tab bars
<https://developer.apple.com/design/human-interface-guidelines/tab-bars>
- En iPhone, pestañas abajo; si no caben, la última es «Más» con el resto en una lista.

### Material 3 · Navigation drawer (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/NavigationDrawer.md>
- Cajón modal de 280 dp como máximo, con filas de iconos de 24 y relleno de 28 a los lados.

### Polaris · Navigation
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/deprecated/navigation.mdx>
- En pantalla chica, la navegación sale desde la barra de arriba; cada fila admite `accessibilityLabel`.

## Decisión para Vaho

La matriz acierta: solo web. En la app lo sustituyen las pestañas por rol y la pantalla «Más».

- **Medidas.** Web: 240 de ancho, filas de unos 36. App: no hay menú; «Más» es una lista de `NavRow` de
  44 pt / 48 dp con icono de 24.
- **Al tocar.** Web: clic en una fila y en las flechas de los niveles. App: tocar una fila de «Más» hace
  `push` a su pantalla; los niveles son pantallas de la pila.
- **Estados.** Web: abierto, plegado en rail, cajón abierto y nivel abierto. App: «Más» no se pliega ni
  se cierra; solo marca nada, porque la pestaña ya dice dónde estás.
- **Disposición.** Web: columna a la izquierda. App: pestañas abajo y «Más» como pantalla, con los
  grupos del menú como secciones.
- **Lector.** Web: `nav` con `aria-current="page"`. App: las pestañas dicen «seleccionada» y las filas
  de «Más» son botones con su nombre.
- **Solo en la app.** No existe la pieza: la app usa `NativeTabs` y la lista de «Más».
- **Solo en la web.** El rail plegado, el modo IA con conversaciones y el menú de sección.

## Diferencias con la matriz

Ninguna en clase. `WEB_COMPACTA` dice «lo sustituyen ThemaMobileTabBar y Más», pero hoy «Más» abre este
mismo cajón. Propongo que «Más» abra una lista en hoja, como la app, o que el cajón sea un diálogo de
verdad.

## Dudas abiertas

- ¿Dónde viven las conversaciones del modo IA en la app? Lo decide la ola H con `chat-screen`.
