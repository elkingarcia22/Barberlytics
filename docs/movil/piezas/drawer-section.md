# DrawerSection en móvil

## Pieza web actual

`src/components/overlays/DrawerSection.tsx`. Un grupo dentro de un cajón, como tarjeta:
`rounded-2xl`, relleno de 14 y sombra. Arriba, chip de 32 px con el icono en su tono, título de 13,5,
línea de ayuda de 12 y un dato al vuelo (`badge`, 11 px). Bajo una raya, el contenido. Puede tener una
acción a la derecha, quedarse arriba al bajar (`stickyHeader`) o abrirse y cerrarse (`collapsible`).
Se usa en 12 archivos.

No hay versión nativa todavía. Está decidida en la ola G, con `Card`.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- Listas agrupadas con encabezado de sección; el contenido largo se ordena en grupos con título.

### Material 3 · Cards (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta elevada, rellena o con borde (1 dp), con la forma de esquina media.

### Polaris · Card
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/card.mdx>
- `roundedAbove`: la tarjeta pierde las esquinas bajo un ancho. La acción opcional va arriba a la
  derecha; la siguiente, abajo.

### Ant Design Mobile · Collapse
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/collapse/index.en.md>
- Agrupa y esconde lo complejo para que la página quede ordenada.

## Decisión para Vaho

La matriz acierta: es la misma tarjeta. Cambian la letra y el blanco táctil.

- **Medidas.** Web: relleno de 14, chip de 32, título de 13,5 y ayuda de 12. App: relleno de 16,
  chip de 36, título de 17 y ayuda de 15; la cabecera plegable mide 44 pt como mínimo.
- **Al tocar.** Web: clic, Intro o espacio en la cabecera abre y cierra. App: tocar la cabecera abre
  y cierra con un fundido corto; la acción de la derecha tiene su propio blanco.
- **Estados.** Web: fija, plegable abierta o cerrada y con cabecera pegada. App: fija y plegable. La
  cabecera pegada no existe: la hoja de la app es corta.
- **Disposición.** Web: tarjetas apiladas en el cuerpo del cajón. App: apiladas en una columna; con
  letra grande, la acción baja bajo el título.
- **Lector.** Web: `section` con `h3`; plegable con `role="button"` y `aria-expanded`. App: título
  como encabezado; plegable como botón con «expandido» o «contraído».
- **Solo en la app.** Que la acción baje bajo el título con letra grande, para que no se corte.
- **Solo en la web.** `stickyHeader` y `className` para repartir el alto del panel.

## Diferencias con la matriz

Ninguna en clase, ola ni esfuerzo.

## Fallos de la web vistos

- La cabecera plegable es un `header` con `role="button"`: el `::after` de 44 px del dedo no la
  cubre. Por su tamaño no se nota, pero la ayuda de 12 px es chica en el teléfono.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- El dato (`badge`) va tras la ayuda, en la misma línea.

## Dudas abiertas

- El relleno y el chip de la app (16 y 36) son propuesta mía; no salen de ninguna página que vi.
