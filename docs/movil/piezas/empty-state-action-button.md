# EmptyStateActionButton en móvil

## Pieza web actual

`src/components/feedback/EmptyStateActionButton.tsx`. La acción secundaria de un estado vacío
(«Crear el primero tú»), junto a la alternativa de IA. Es un `button` de 44 px de alto (`h-11`), relleno
de 16 a los lados, letra de 13 seminegrita, `rounded-xl` y borde fino. Al pasar el puntero, borde y fondo
toman el primario; al pulsar, encoge a 0,98. Se usa en 2 archivos.

No hay versión nativa. En la app no hace falta una pieza: es `Button` `outline`.

## Cómo lo resuelven otros

### Apple HIG · Buttons
<https://developer.apple.com/design/human-interface-guidelines/buttons>
- Blanco de 44 × 44 pt como mínimo. Uno o dos botones destacados por vista; el resto, menos marcado.
- Tamaños del sistema: 28, 32, 44, 52 y 64 pt.

### Material 3 · Buttons (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/CommonButton.md>
- El botón con contorno (*outlined*) es la acción de peso medio, al lado de la principal rellena.

### Polaris · Empty state
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/empty-state.mdx>
- Un solo botón principal por estado vacío. Lo secundario va con menos peso.

### Ant Design Mobile · ErrorBlock
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/error-block/index.en.md>
- El bloque vacío o de error trae imagen, título y descripción; la acción la pone quien lo usa.

## Decisión para Vaho

La clase «igual» acierta en el propósito, pero en la app no se construye una pieza aparte. La acción es
`Button variant="outline"`, dentro del `action` de `EmptyState`.

- **Medidas.** Web: 44 px, letra de 13 y `rounded-xl`. App: el `Button` `default`, de 44 pt (48 dp en
  Android), letra de 17 y `rounded-xl`.
- **Al tocar.** Web: clic, Intro o espacio; hover en primario y encoge al pulsar. App: `onPress`, con el
  oscurecido de iOS o el ripple de Android. Sin háptico: no cambia nada todavía.
- **Estados.** Web: reposo, encima, foco, pulsado y desactivado. App: reposo, pulsado, cargando y
  desactivado; no hay «encima».
- **Disposición.** Web: en fila junto a la alternativa de IA. App: apilados a lo ancho, la IA arriba y
  este debajo, bajo el pulgar.
- **Lector.** Web: `button` nativo, el nombre es su texto y el icono no se lee. App: `role="button"` con
  el texto; el icono es decorativo.
- **Solo en la app.** `fullWidth` y `loading`, que ya trae `Button`.
- **Solo en la web.** El hover que pinta el borde en primario y el encogido al pulsar.

## Diferencias con la matriz

Clase y ola, ninguna. Matiz: no se construye como pieza en `apps/mobile`. La ficha de la app documenta
`Button variant="outline" fullWidth` dentro de `EmptyState`.

## Dudas abiertas

- ¿La web en pantalla chica apila los dos botones a lo ancho como la app? Hoy van en fila y a 375 px
  pueden partirse en dos líneas.
