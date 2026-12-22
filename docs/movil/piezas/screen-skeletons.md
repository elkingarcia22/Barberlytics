# ScreenSkeletons en móvil

## Pieza web actual

`src/components/feedback/ScreenSkeletons.tsx`. Tres siluetas de trozos de pantalla:
- `SkeletonAttentionCenter`: una `Card` con una fila del kit (chip, dos líneas y «Ver»).
- `SkeletonFilterRow`: hasta cuatro barras de 36 px de alto (`h-9`), de 160, 208, 208 y 176 px de ancho,
  `rounded-lg`. Bajo 640 px cada barra ocupa todo el ancho y se apilan.
- `SkeletonTabbedDrawer`: pestañas de 36 × 112 px y debajo una lista o un formulario.
Envuelven en `LoadingRegion` (`role="status"`, `aria-busy`, «Cargando» oculto). La fila de filtros va
con `aria-hidden`.

En la app existen `Skeleton` (late a 900 ms, quieto con «Reducir movimiento») y `SkeletonRow`. Estas tres
siluetas no.

## Cómo lo resuelven otros

### Apple HIG · Loading
<https://developer.apple.com/design/human-interface-guidelines/loading>
- Mostrar algo cuanto antes: texto, gráficos o marcadores en su sitio, que se reemplazan al llegar.

### Material 3 · Loading indicator (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/LoadingIndicator.md>
- Material no tiene skeleton. Para esperas de menos de cinco segundos usa su indicador de carga.

### Polaris · Skeleton page
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/feedback-indicators/skeleton-page.mdx>
- Una versión de baja fidelidad de la página, armada con piezas de skeleton. Baja la espera percibida.

### Ant Design Mobile · Skeleton
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/skeleton/skeleton.en.md>
- Marcadores con título y párrafo; la animación va apagada por defecto (`animated`).

## Decisión para Vaho

Las mismas tres siluetas, con la forma de la pantalla del teléfono, no la de escritorio.

- **Medidas.** Web: barras de 36 px, pestañas de 112 px y la fila de la `Card`. App: tarjeta de 64 pt
  como la de `AttentionCenter`, chips de 32 pt y filas de 56.
- **Al tocar.** No se tocan en ninguna. En la app la pantalla sí se puede arrastrar para actualizar
  mientras carga.
- **Estados.** Web: late o, con movimiento reducido, quieto. App: lo mismo, más el paso a «sin conexión»
  si la carga no llega.
- **Disposición.** Web en escritorio, filtros en fila. App: los filtros son una fila de chips con scroll
  lateral, nunca apilados; el cajón con pestañas es una hoja.
- **Lector.** Web: `LoadingRegion` dice «Cargando» una vez. App: las formas van ocultas y la pantalla
  anuncia «Cargando» con `announceForAccessibility`.
- **Solo en la app.** La silueta de la hoja con su asa y el scroll lateral de los chips.
- **Solo en la web.** Los anchos fijos de cada filtro y la `Card` con su borde.

## Diferencias con la matriz

Ninguna en clase ni ola. Un arreglo en la web: bajo 640 px, `SkeletonFilterRow` apila barras a lo ancho.
Debe pintar la misma fila de chips que la app, porque los filtros reales en el teléfono van así.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- Son `SkeletonAttentionCenter`, `SkeletonFilterRow` y `SkeletonTabbedDrawer`. `LoadingRegion` dice «Cargando» una vez y sirve para las siluetas propias.

## Dudas abiertas

- El alto de las pestañas de la hoja depende de `segmented-control` nativo; no lo medí.
- ¿Hace falta `SkeletonFilterRow` en la app, o la fila de chips llega ya hecha con las opciones locales?
