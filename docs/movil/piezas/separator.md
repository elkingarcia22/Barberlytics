# Separator en móvil

## Pieza web actual

`src/components/ui/separator.tsx`, sobre Radix. Una línea de 1 px (`h-px`, o `w-px` en vertical) con el
color `bg-border`. Por defecto es decorativa: no tiene rol y el lector la salta. Se usa en seis archivos
del producto.

En la app existe: `Separator` en `apps/mobile/src/vaho/data-display/Card.tsx`. Una `View` de `h-px`
(o `w-px` con `vertical`) con `role="separator"`.

## Cómo lo resuelven otros

### Apple HIG · Layout
<https://developer.apple.com/design/human-interface-guidelines/layout>
- Agrupa con espacio, formas de contenedor o líneas separadoras. La línea es una de tres herramientas.

### Apple HIG · Menus
<https://developer.apple.com/design/human-interface-guidelines/menus>
- Un separador entre grupos de órdenes relacionadas.

### Material 3 · Divider (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Divider.md>
- Grosor de 1 dp, u 8 dp el divisor grueso. Sangría de inicio y fin, 0 por defecto; el ejemplo usa 16 dp.

### Ant Design Mobile · Divider
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/divider/index.en.md>
- Horizontal o vertical, con texto opcional en el centro o a un lado.

### Polaris · Divider
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/divider.mdx>
- Para separar o agrupar contenido; el color sale de los tokens.

## Decisión para Vaho

La matriz acierta: igual. La misma línea, del color del borde.

- **Medidas.** Web: 1 px. App: la línea más fina de la pantalla (`StyleSheet.hairlineWidth`), como pidió
  la ola B. En las filas de lista empieza donde empieza el texto.
- **Al tocar.** No aplica en ninguna: la línea no se toca, solo ordena.
- **Estados.** Uno solo en las dos. La app no cambia con el modo oscuro más que por el token.
- **Disposición.** Web: entre bloques, a lo ancho o en vertical dentro de una fila. App: sobre todo entre
  filas; entre tarjetas sobra, porque las separa el espacio.
- **Lector.** Web: decorativa por defecto, sin rol. App: debe callarse igual; hoy lleva `role="separator"`.
- **Solo en la app.** La sangría que alinea la línea con el texto de la fila.
- **Solo en la web.** `decorative={false}` para que el lector la anuncie.

## Diferencias con la matriz

Ninguna en clase. Dos ajustes al código de la app:
- Hoy pinta `h-px` (1 pt, dos o tres píxeles físicos). La ola B decidió `hairlineWidth`.
- Lleva `role="separator"` siempre. En la web es decorativa: la app debería serlo también, salvo que la pidas.

## Dudas abiertas

- No vi si VoiceOver anuncia una `View` con `role="separator"`. Hay que probarlo en un teléfono.
- ¿Sangría como prop (`inset`) o la pone la lista? Material la deja en la pieza.
