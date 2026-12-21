# InlineList (beta)

La lista que se abre en su sitio, bajo su campo (PanelField) o su fila. Trae cabecera con título y cierre, la lista con su propio scroll y un pie con la acción que confirma. Reemplaza al modal o al drawer cuando lo que se elige es parte de lo que se está viendo.

Familia: Selección · Doc: `/docs#/components/inline-list` · Fuente: `src/components/panel/InlineList.tsx`

```ts
import { InlineList } from "@/components/panel"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Qué se elige, como pregunta o nombre. |
| `description` | `string` |  | Una línea de ayuda. |
| `onClose` | `() => void` |  | La cruz de la cabecera. |
| `footer` | `ReactNode` |  | La acción que confirma, con el verbo y lo elegido. |

## Cuándo usarlo

- Lo que se elige es parte de lo que ya se está viendo: el barbero de una cita, un servicio más.

Es otra pieza si:

- Es un campo de un formulario normal → `single-select`
- La tarea pide su propio espacio → `drawer-shell`
- Son acciones, no valores → `dropdown-menu`

## Guías

- Sí: Ábrela bajo lo que la abrió: se lleva a la vista sola.
- No: No anides una dentro de otra.

Relacionados: panel-field, selectable-row

## Ejemplos

### Con su acción al pie

```tsx
<InlineList title="¿Qué se va a hacer?" onClose={close} footer={<Button className="flex-1">Listo</Button>}>…</InlineList>
```
