# PageShell en móvil

## Pieza web actual

`src/components/layout/PageShell.tsx`. Un `<main>` con scroll propio (`overflow-y-auto`,
`scroll-smooth`), relleno `p-page` (24 px) y una columna centrada con `space-y-section` (48 px entre
secciones). `maxWidth`: `narrow` 720, `normal` 1140, `wide` y `enterprise` 1600 (por defecto),
`constrained` 1200, `full`. Hoy solo la usa `LegalPage`; el resto lo hace `AdminShell`.

No hay versión nativa propia. `ModuleScreen` ya trae su `ScrollView` con margen de 16 pt (`px-4`).

## Cómo lo resuelven otros

### Apple HIG · Scroll views
<https://developer.apple.com/design/human-interface-guidelines/scroll-views>
- Respeta los gestos de scroll del sistema y su rebote elástico. Deja ver contenido cortado en el
  borde para que se note que hay más.
- El *scroll edge effect* separa las barras del contenido que pasa por detrás.

### Apple HIG · Layout
<https://developer.apple.com/design/human-interface-guidelines/layout>
- Respeta el área segura: la isla, la barra de estado y la de pestañas no tapan nada.

### Android · Pull to refresh
<https://developer.android.com/develop/ui/compose/components/pull-to-refresh>
- `PullToRefreshBox` envuelve el contenido con scroll y pide `isRefreshing` y `onRefresh`.

### Ant Design Mobile · SafeArea y PullToRefresh
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/safe-area/index.en.md>
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/pull-to-refresh/index.en.md>
- En la web móvil el área segura sale de `env(safe-area-inset-*)`. Bajar para actualizar tiene cuatro
  estados: tirando, puede soltar, actualizando y hecho.

### Polaris · Page
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx>
- El marco de la página lleva siempre título y la acción principal en la cabecera; ancho completo o
  estrecho como variantes.

## Decisión para Vaho

La matriz acierta: se transforma. En la app es el scroll de la pantalla (`ScreenScroll`), dentro de
`ModuleScreen`. El título va en la cabecera del sistema, no en el contenido.

- **Medidas.** Web: relleno de 24 px y 48 px entre secciones; ancho tope de 720 a 1600. App: margen de
  16 pt a los lados, área segura arriba y abajo, y el aire entre secciones del token de densidad.
- **Al tocar.** Web: rueda, barra o teclado (flechas, espacio). App: arrastre con rebote, tocar la
  barra de estado sube arriba en iOS, y bajar para actualizar con háptico al soltar.
- **Estados.** Web: con contenido y nada más. App: actualizando, teclado abierto, sin conexión, letra
  grande y iPad.
- **Disposición.** Web: columna centrada con tope de ancho. App: columna a lo ancho; `maxWidth` solo
  vale en iPad, donde la columna se centra.
- **Lector.** Web: `<main>` es un punto de referencia. App: no hay puntos de referencia; el título de
  la cabecera se anuncia al entrar y el scroll lleva el campo enfocado a la vista.
- **Solo en la app.** `onRefresh` con `RefreshControl`, `keyboardAware` y el ajuste automático bajo el
  título grande de iOS (`contentInsetAdjustmentBehavior`).
- **Solo en la web.** `enterprise` y `constrained`, `scroll-smooth` y `className`, que se quedan por
  compatibilidad.

## Diferencias con la matriz

Ninguna en clase ni ola. Un apunte: la API nativa debería tomar solo `narrow`, `normal`, `wide` y
`full`, como propone la ola A.

## Fallos de la web vistos

- `transition-all` en el `<main>` anima cualquier cambio de relleno o tamaño, también los de layout.
- El relleno de 24 px no baja en el teléfono: a 375 px se come 48 de ancho.

## Dudas abiertas

- El margen de 16 pt de la app sale de `ModuleScreen`. No vi en una página de Apple el valor de los
  márgenes de iPhone; lo tomo de memoria y del código.
- ¿Cuánto vale el aire entre secciones en la app? Depende del token `stack` o de uno nuevo de sección.
