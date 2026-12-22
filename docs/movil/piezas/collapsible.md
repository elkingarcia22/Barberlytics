# Collapsible en móvil

## Pieza web actual

`src/components/ui/collapsible.tsx`. Radix sin estilo: el disparador lo pone quien lo usa (`asChild`).
El contenido entra con fundido y 4 px de desplazamiento en 200 ms (sale en 150); quieto con
`motion-reduce`. 6 archivos.

Nativa: `apps/mobile/src/vaho/data-display/Collapsible.tsx`. Recibe `title` y `summary`; la fila mide
48 (`min-h-12`), el chevrón gira 180°, el contenido entra en 180 ms con Reanimated y vibra «selección».

## Cómo lo resuelven otros

### Apple HIG · Disclosure controls
<https://developer.apple.com/design/human-interface-guidelines/disclosure-controls>
- Ocultar el detalle hasta que importe, con una etiqueta que diga qué se abre. En iOS, `DisclosureGroup`.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- La fila tiene el blanco táctil como alto mínimo.

### Ant Design Mobile · Collapse
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md>
- Paneles con flecha que gira y modo acordeón.

## Decisión para Vaho

La nativa está bien y la confirmo: en el teléfono el disparador es siempre una fila completa.

- **Medidas.** Fila de 48 pt; chevrón pequeño a la derecha.
- **Al tocar.** Toda la fila; vibra.
- **Estados.** Abierto y cerrado; el resumen solo cerrado.
- **Disposición.** A lo ancho; el contenido empuja lo de abajo.
- **Lector.** `button` con `expanded`; dice título y resumen.
- **Solo en la app.** `title`, `summary`, la fila hecha y la vibración.
- **Solo en la web.** Disparador libre, `disabled` y `forceMount`.

## Diferencias con la matriz

- **Clase: «igual» → «transforma».** La API cambia: la web recibe un disparador libre y la app,
  `title` y `summary`. Mismo propósito, otra forma. Ola y esfuerzo, igual.

## Dudas abiertas

- La nativa no tiene `disabled`. ¿Hace falta? No vi un uso que lo pida.
