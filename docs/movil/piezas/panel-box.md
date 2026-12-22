# PanelBox en móvil

## Pieza web actual

`src/components/panel/PanelBox.tsx`. La caja neutra del panel: `rounded-xl` (12 px), borde de 1 px,
relleno de 12 y `gap-3`. Cuatro tonos (`default`, `subtle`, `primary`, `warning`). Con `divided`, cada
hijo es una fila con separador y relleno de 12 × 10. `as` cambia la etiqueta: `div`, `section`, `ul`,
`form` o `label`. `PanelBoxHead` es la primera línea: icono, título de 14, detalle de 12 y acción.

No hay versión nativa. La ola G la decide «igual», hecha sobre `Card`.

## Cómo lo resuelven otros

### Apple HIG · Boxes
<https://developer.apple.com/design/human-interface-guidelines/boxes>
- Una caja separa lo relacionado con borde o fondo. No anides cajas: agrupa por dentro con relleno y
  alineación. Un título corto ayuda a VoiceOver a prever lo que hay dentro.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta con borde de 1 dp (estilo *outlined*), sin elevación en reposo y forma de esquina media.

### Polaris · Box
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/box.mdx>
- Caja sin opinión: relleno por lado con tokens y que cambia según el punto de corte.

### Ant Design Mobile · List en modo card
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md>
- El grupo lleva la caja redondeada y las filas solo el separador.

## Decisión para Vaho

Igual, con las mismas props. Lo que cambia es la etiqueta: `as` pasa a un rol de accesibilidad.

- **Medidas.** Web: radio 12, relleno 12, título 14, detalle 12. App: radio 12 para casar con
  `PanelField`, relleno 16, título 17 y detalle 15. Las filas de `divided` miden 44 pt como mínimo.
- **Al tocar.** Web: no se toca; con `as="label"`, un clic en la caja acciona su control. App: igual en
  el fondo; con `as="label"` la caja es un `Pressable` que cambia su interruptor.
- **Estados.** Web: los cuatro tonos, sin encima ni foco propios. App: los cuatro tonos, más pulsado en
  la caja de `label` y letra grande, donde la acción baja bajo el título.
- **Disposición.** Web: apilada en la columna del panel, con 12 entre cajas. App: apilada a lo ancho
  de la pantalla, con el margen de página a los lados.
- **Lector.** Web: la etiqueta HTML habla (`ul` es lista, `label` nombra el control). App: `as="ul"`
  da `role="list"` y `as="label"` junta la caja en un elemento con el rol del control.
- **Solo en la app.** El estado pulsado de la caja `label`, porque el dedo necesita ver que tocó.
- **Solo en la web.** `as="form"` y los atributos HTML libres, porque la app no tiene formularios HTML.

## Diferencias con la matriz

Ninguna. Igual, ola G, esfuerzo S.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `as` pasa a `onPress` y `checked`. En nativo no hay `label` ni `form`.

## Dudas abiertas

- ¿Relleno de 16 o de 12 en la app? Con letra de 17, el 12 de la web se ve apretado. Lo decido a ojo,
  no lo vi en una página.
- La regla de siempre: si una `PanelBox` va dentro de una `PanelCard`, la de dentro pone el borde y la
  de fuera se descarga.
