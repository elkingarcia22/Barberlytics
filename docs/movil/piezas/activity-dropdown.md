# ActivityDropdown en móvil

## Pieza web actual

`src/components/ui/activity-dropdown.tsx`. Tarjeta plegable de hasta 448 px (`max-w-md`), radio de 16
cerrada y 24 abierta. La cabecera es un botón de unos 80 px: icono de 48, título de 16 y chevrón en 32.
Al abrir, las filas (icono de 40, título, detalle en una línea y hora) entran en cascada cada 80 ms.
Sin uso en el producto: solo su demo.

No hay versión nativa. La matriz dice que no se construye y que su papel lo hace `accordion` con filas.

## Cómo lo resuelven otros

### Apple HIG · Disclosure controls
<https://developer.apple.com/design/human-interface-guidelines/disclosure-controls>
- Lo que se usa poco va oculto; lo esencial, visible arriba.

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Las listas expresan la jerarquía y se recorren entrando nivel a nivel.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Filas con icono al inicio, dos líneas y texto final, que es la forma de cada aviso.

### Polaris · Collapsible
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/utilities/collapsible.mdx>
- Plegar solo lo de menos prioridad, con `aria-expanded` en el botón.

## Decisión para Vaho

La matriz acierta: no se construye. Ajusto la pieza que lo sustituye.

- **Medidas.** Web: cabecera de 80 px y filas de 64 con icono de 40. App: un `Collapsible` de 48 pt con
  filas `ListItem` de 56.
- **Al tocar.** Web: clic en la cabecera; las filas con `onClick` son botones. App: tocar la cabecera
  abre; tocar una fila hace `push` a su detalle.
- **Estados.** Web: abierta, cerrada y vacía, con la cascada de entrada. App: abierta, cerrada y vacía;
  sin cascada, porque el sistema ya anima la fila.
- **Disposición.** Web: en un panel lateral o una columna de resumen. App: una sección más de la
  pantalla, a lo ancho.
- **Lector.** Web: botón con `aria-expanded` y `aria-controls`; el panel cerrado es `inert`. App: la
  cabecera dice «Actividad reciente, 5» y cada fila se lee entera.
- **Solo en la app.** No existe pieza: todo lo hacen `Collapsible` y `ListItem`.
- **Solo en la web.** La cascada de filas y el cambio de radio al abrir.

## Diferencias con la matriz

Clase y ola, ninguna. Cambio la dependencia: `collapsible`, no `accordion`. Es una sola sección, y
`Accordion` en la app monta una tarjeta para varias.

## Dudas abiertas

- Si un día se usa en el producto, ¿no es mejor una fila «Actividad» que lleve a su pantalla? En el
  teléfono una lista plegada dentro de otra cuesta alto.
