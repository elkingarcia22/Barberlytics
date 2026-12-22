# SectionHeader en móvil

## Pieza web actual

`src/components/utility/SectionHeader.tsx`. La cabecera de un grupo dentro de una página. Fila con el
texto a la izquierda y las acciones a la derecha (`gap-2`), alineadas abajo. Antetítulo de 12 en
negrita, título `h3` de 18 en negrita, descripción de 14. Raya abajo y `pb-4` (16 px).

La nativa existe: `apps/mobile/src/vaho/data-display/SectionHeader.tsx`. Sin raya, título de 20 pt
(`Heading` 4), una sola `action` y `pb-2`.

## Cómo lo resuelven otros

### Apple HIG · Lists and tables
<https://developer.apple.com/design/human-interface-guidelines/lists-and-tables>
- El estilo agrupado separa con cabeceras, pies y espacio, no con rayas. Títulos con sustantivos cortos y
  sin punto final.

### Material 3 · Lists (Android)
<https://github.com/material-components/material-components-android/blob/master/docs/components/List.md>
- Las listas con secciones cambian la forma de las filas por sección. No hay una pieza de subtítulo aparte.

### Ant Design Mobile · List
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/list/index.en.md>
- `header` sobre la lista, con letra de 15 frente a 17 de las filas y 12 px a los lados.

### Polaris · Page
<https://github.com/Shopify/polaris/blob/main/polaris.shopify.com/content/components/layout-and-structure/page.mdx>
- En pantalla chica, los grupos de acciones se juntan en una sola para no saltar de línea.

## Decisión para Vaho

La matriz acierta: es la misma cabecera, con dos ajustes del teléfono que la nativa ya tiene.

- **Medidas.** App: antetítulo de 13, título de 20, descripción de 15, `pb-2`. La acción es un `Button`
  `ghost` `sm` que se toca en 44/48.
- **Al tocar.** La cabecera no se toca. Solo su acción («Ver todo»), que hace `push`.
- **Estados.** Con o sin antetítulo, descripción y acción. Ninguna tiene más.
- **Disposición.** Una acción corta a la derecha. Si hay más, van al «⋯» de la pantalla, no a la cabecera.
- **Lector.** Web: `h3` fijo. App: `role="heading"` sin nivel, porque React Native no lo anuncia.
- **Solo en la app.** El tope de crecimiento de la letra del título (`MAX_SCALE.h4`).
- **Solo en la web.** La raya de abajo y `actions` con varios botones.

## Diferencias con la matriz

Clase, ola y esfuerzo bien. Pero «igual» no es exacto en la API: `actions` (varios) pasa a `action`
(uno). Lo dejo anotado en la nota de la matriz, sin cambiar la clase.

Fallo de la web que no arreglé:
- La ola B pedía bajar las acciones bajo la descripción en pantalla chica. La web no lo hace: la fila no
  salta y, a 375 px, un título largo y dos botones se aprietan.
- El `h3` es fijo: dentro de un cajón o de otra sección rompe el orden de títulos.
- El comentario de la pieza está en inglés.

## Dudas abiertas

- El antetítulo va en mayúsculas en la app y no en la web. ¿Cuál se queda?
- ¿Hace falta `level` en la web para no saltar niveles?
