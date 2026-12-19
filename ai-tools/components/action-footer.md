# ActionFooter (beta)

El pie de un caso con varias salidas: la recomendada es el botón principal, caben una o dos más y lo demás va en «⋮», con lo que no se deshace al final y en rojo. ActionMenu es solo el «⋮».

Familia: Bloques · Doc: `/docs#/components/action-footer` · Fuente: `src/components/blocks/ActionFooter.tsx`

```ts
import { ActionFooter, ActionMenu } from "@/components/blocks"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `actions` | `{ id, label, icon?, onSelect?, options?, tone?, menuOnly?, disabled?, testId? }[]` |  | En orden de importancia. Con `options` abre un menú; `menuOnly` y `tone: "danger"` van en «⋮». |
| `maxVisible` | `number` | `3` | Cuántas se ven como botón, contando la principal. |
| `layout` | `"end" \| "stretch"` | `"end"` | A la derecha (un cajón) o con la principal a todo el ancho (un panel). |
| `busy` | `boolean` | `false` | Una acción está en curso: ninguna responde. |
| `moreLabel` | `string` | `"Más acciones"` | El nombre de «⋮» para el lector de pantalla. En ActionMenu se llama `label`. |
| `testId` | `string` |  | `data-testid` del pie. El de «⋮» es el mismo con `-more`. |
| `className` | `string` |  | Clases del pie o del botón del menú. |
| `label` | `string` | `"Más acciones"` | De ActionMenu: el nombre de «⋮». |
| `single` | `"button" \| "menu"` | `"button"` | De ActionMenu: con una sola acción, sale como botón. `menu` la deja detrás de «⋮». |
| `variant` | `"outline" \| "ghost"` | `"outline"` | De ActionMenu: `ghost` al lado de un botón grande. |
| `align` | `"start" \| "end"` | `"end"` | De ActionMenu: de qué lado se alinea el menú. |

## Cuándo usarlo

- Un caso o un registro abierto con tres o más cosas que hacer.

Es otra pieza si:

- Cancelar y enviar → `form-drawer`
- Las acciones de una fila de la tabla → `row-actions-menu`
- Un solo botón que cierra una tarea → `task-panel`
- Un menú cualquiera → `dropdown-menu`

Trampas:

- En `end` los botones se pintan al revés de como se pasan: la primera queda a la derecha.
- No pide confirmar: lo irreversible lo confirma quien lo usa.

## Guías

- Sí: Cambia la primera según en qué va el caso.
- No: No subas `maxVisible` para que quepan todas: si todo se ve, nada manda.

Relacionados: detail-drawer, row-actions-menu, dropdown-menu, confirm-action-popover

## Ejemplos

### Un caso de seguimiento

Agendar es lo recomendado. «Dejar para luego» pregunta hasta cuándo.

```tsx
<ActionFooter
  busy={accion.isPending}
  actions={[
    { id: "agendar", label: "Agendar", icon: <CalendarPlus />, onSelect: agendar },
    { id: "escribir", label: "Escribir", icon: <Send />, onSelect: escribir },
    { id: "luego", label: "Dejar para luego", icon: <Clock />, options: plazos },
    { id: "hecho", label: "Marcar como hecho", menuOnly: true, onSelect: cerrar },
    { id: "no", label: "No insistir más", tone: "danger", onSelect: confirmar },
  ]}
/>
```
