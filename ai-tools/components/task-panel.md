# TaskPanel (beta)

Hacer una cosa al lado de la página. Una tarjeta que va diciendo cómo queda, unas preguntas y un solo botón fijo al pie. Ese botón dice lo que va a pasar. TaskCard es lo mismo sin el panel.

Familia: Bloques · Doc: `/docs#/components/task-panel` · Fuente: `src/components/blocks/TaskPanel.tsx`

```ts
import { TaskCard, TaskPanel } from "@/components/blocks"
```

## Props

### Abrir

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open` | `boolean` |  | Si el panel está abierto. |
| `onOpenChange` | `(open: boolean) => void` |  | Al cerrarlo. |
| `size` | `SidePanelShellProps["size"]` | `"lg"` | El ancho del panel. |
| `loading` | `boolean` | `false` | La cabecera se queda y el cuerpo es la silueta. |

### La tarjeta

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | El nombre del panel, en su cabecera. |
| `head` | `{ eyebrow, title, lead?, aside? }` |  | Qué se hace, cómo va quedando y qué falta. |
| `tone` | `"primary" \| "info" \| "success" \| "warning" \| "danger"` | `"primary"` | El color de la tarjeta, según el momento. |
| `children` | `ReactNode` |  | Las preguntas, con PanelQuestion. |
| `subpage` | `ReactNode` |  | Una página que ocupa el panel en lugar de la tarea. Con PanelSubpage. |

### Total y botón

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `summary` | `{ label, value, quiet?, testId? } \| null` |  | El total, encima del botón. `quiet` lo deja pequeño: un impuesto. |
| `action` | `{ label, icon?, onClick, disabled?, pending?, variant?, testId? } \| null` |  | El único botón principal. Sin él, el panel solo se lee. |
| `secondary` | `{ label, icon?, onClick, disabled?, pending?, testId? } \| null` |  | Otra forma de terminar lo mismo, debajo del principal y en contorno: «Agendar y cobrar». |

### En pantalla chica

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `compactAs` | `"fit" \| "full" \| "page"` | `"fit"` | Su forma por debajo de 1024 px: `full` si se llena (una venta), `page` si se mira (los huecos del día). |
| `compactCancelLabel` | `string` |  | En pantalla chica, el texto que cierra en vez de la X. Va con `full`. |
| `closeDisabled` | `boolean` |  | «Cancelar» no responde: se está guardando. |
| `confirmDiscard` | `boolean` |  | Hay algo elegido sin guardar: en pantalla chica pregunta antes de cerrar. |

### Pruebas

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `testId` | `string` |  | `data-testid` del cuerpo. En TaskCard, el de la tarjeta. |
| `cardTestId` | `string` |  | El de la tarjeta, dentro de TaskPanel. |

## Cuándo usarlo

- Armar algo mirando la página: una cita, una venta, un bloqueo.
- Repasar algo corto y hacer lo que sigue: la fila, los cobros del día.

Es otra pieza si:

- Unos campos que no dependen de la página → `form-drawer`
- Explicar una cifra → `detail-drawer`
- Solo el panel, con un contenido propio → `side-panel-shell`
- Varias salidas para un mismo caso → `action-footer`

Trampas:

- Dentro de un panel el pie se va al borde de abajo; suelto, TaskCard lo pinta al final de la tarjeta.
- `summary` sin `action` también pinta el pie.

## Guías

- Sí: Cambia `head` con cada elección: es la confirmación de lo que se va armando.
- No: No pongas un botón principal dentro del cuerpo.

Relacionados: side-panel-shell, panel-card, panel-question, picker-field

## Ejemplos

### Una venta sin cita

Ábrelo y marca un servicio: cambian la línea de arriba y el botón.

```tsx
<TaskPanel
  open={open}
  onOpenChange={setOpen}
  title="Venta sin cita"
  head={{ eyebrow: "Venta sin cita", title: cuando, lead: falta ? "Elige qué se hizo" : `Con ${barbero}` }}
  summary={total > 0 ? { label: "2 servicios", value: formatMoney(total) } : null}
  action={{ label: falta ? "Elige un servicio" : "Registrar y cobrar", disabled: falta, onClick: registrar }}
>
  <PanelQuestion title="¿Qué se hizo?">
    <PickerField … />
  </PanelQuestion>
</TaskPanel>
```
