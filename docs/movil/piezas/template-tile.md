# TemplateTile en móvil

## Pieza web actual

`src/components/templates/TemplateTile.tsx`. La ficha de una plantilla de tablero: miniatura dibujada
con divs (48 × 40 px en `sm`, 68 × 56 en `lg`), insignia de 22 px y su nombre. Tres variantes:
`compact` (fila, nombre de 13 y medida de 11), `card` (portada degradada de 92 px, nombre de 13,5,
descripción de 12) y `row` (una línea a lo ancho). `rounded-2xl`. Al pasar el puntero la miniatura se
inclina y entra la flecha. 2 usos, en Inicio y en el catálogo de plantillas.

No hay versión nativa todavía. Está decidida en la ola G como «igual».

## Cómo lo resuelven otros

### Apple HIG · Collections
<https://developer.apple.com/design/human-interface-guidelines/collections>
- Rejilla o fila horizontal estándar; mejor para imágenes. Para texto, una lista.

### Apple HIG · Accessibility
<https://developer.apple.com/design/human-interface-guidelines/accessibility>
- Controles de 44 × 44 pt por defecto y 28 × 28 como mínimo.

### Material 3 · Card
<https://github.com/material-components/material-components-android/blob/master/docs/components/Card.md>
- Tarjeta tocable con estado pulsado; el contenido sigue sus propias reglas de accesibilidad.

### Ant Design Mobile · Selector
<https://github.com/ant-design/ant-design-mobile/blob/master/src/components/selector/index.en.md>
- Opciones en bloque en `columns` columnas, con título y descripción.

## Decisión para Vaho

- **Medidas.** `compact` mide 72 pt de alto, `card` crece con su portada de 92 y `row`, 64. Nombre de 15,
  medida de 13. `rounded-2xl`. Toda la ficha es el blanco.
- **Al tocar.** Tocar abre la plantilla (`push`). Estado pulsado con fondo, sin escala ni inclinación.
- **Estados.** Reposo, pulsado y `dashed` («ver más»). No hay «encima» ni la flecha que entra.
- **Disposición.** Estante de `compact` en scroll horizontal en Inicio; en el catálogo, `row` en una
  columna. `card` solo en tableta.
- **Lector.** Web: `button` con su texto y `title` con nombre y medida. App: `accessibilityRole="button"`
  con «Plantilla: nombre, medida».
- **Solo en la app.** El estante con scroll horizontal y el estado pulsado.
- **Solo en la web.** La inclinación y la flecha con el puntero, el barrido `magic-card` y el `title`.

## Diferencias con la matriz

Pequeña. La matriz dice «igual · Misma ficha». La ficha sí es igual, pero en el teléfono `card` no
cabe en dos columnas y la flecha deja de esconderse. Lo dejo en **igual** con esas notas. La ola G ya
bajó de prioridad el catálogo: esta ficha va con él.

## Fallos de la web vistos

- En `card` y `row`, la flecha tiene `opacity-0` y solo aparece con el puntero. Con el dedo nunca se ve
  que la ficha se abre.
- `title` no lo lee el lector en móvil ni aparece al tocar.
- En `row` la medida se oculta bajo 640 px (`hidden sm:block`) y se pierde ese dato en el teléfono.

## Al construirla (22 dic 2026)

Esto manda sobre la decisión de arriba.

- `card` se usa en el teléfono para la recomendada.

## Dudas abiertas

- ¿Inicio con plantillas llega al teléfono? Si no, la ficha es solo web y la app no la construye.
- Los altos de la app salen del contenido de la web, no de una guía.
