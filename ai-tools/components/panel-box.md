# PanelBox (beta)

La caja neutra de un panel: lo que va junto dentro de una página o una pregunta. Por ejemplo, el contacto, las visitas, el descuento de una venta o la cuenta. Comparte borde y radio con PanelField, y con `divided` es una lista de filas. PanelBoxHead es su primera línea: icono, título, detalle y la acción a la derecha.

Familia: Layout y shell · Doc: `/docs#/components/panel-box` · Fuente: `src/components/panel/PanelBox.tsx`

```ts
import { PanelBox, PanelBoxHead } from "@/components/panel"
```

## Props

### `PanelBox`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `as` | `"div" \| "section" \| "ul" \| "form" \| "label"` | `"div"` | La etiqueta: `ul` para una lista, `form` si se envía, `label` si toda la caja acciona su control. |
| `tone` | `"default" \| "subtle" \| "primary" \| "warning"` | `"default"` | `subtle` para un resumen que no se edita, `primary` para lo que hay a favor, `warning` para lo que falta. |
| `divided` | `boolean` | `false` | Cada hijo es una fila con su separador y su relleno. |

### `PanelBoxHead`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `leading` | `ReactNode` |  | Un IconTile o una foto. |
| `title / description` | `ReactNode` |  | De qué es y su detalle. |
| `action` | `ReactNode` |  | A la derecha: quitarlo, un interruptor, un botón. |

## Cuándo usarlo

- En un cajón o un panel hay datos que se leen juntos y necesitan un marco: el contacto, la cuenta, un descuento.

Es otra pieza si:

- Es lo principal del panel → `panel-card`
- Es un campo que se abre para elegir → `panel-field`
- Son opciones para escoger una → `inline-list`
- Está en una pantalla, no en un panel → `info-card`

Trampas:

- Con `divided` la caja no pone relleno: lo pone cada hijo directo, así que no los envuelvas en otro `div`.

## Guías

- Sí: Úsala dentro de PanelQuestion o de una página del panel, para lo que se lee junto.
- No: No la metas dentro de otra caja ni dentro de InlineList: el borde lo pone la pieza pequeña.
- No: No la uses para lo principal del panel (PanelCard) ni en una pantalla (InfoCard).

Relacionados: panel-card, panel-field, info-card, list-item

## Ejemplos

### Una lista

`divided` pone el separador y el relleno de cada fila. Para filas que se tocan está ListItem.

```tsx
<PanelBox as="ul" divided>
  <li><PanelBoxHead title="Corte clásico" description="29 nov · Mateo" action="$ 45.000" /></li>
</PanelBox>
```

### Con un interruptor

`as="label"`: tocar cualquier parte de la caja lo enciende.

```tsx
<PanelBox as="label">
  <PanelBoxHead title="Agendar también a su hijo" description="La misma hora, con otro barbero" action={<Switch />} />
</PanelBox>
```
