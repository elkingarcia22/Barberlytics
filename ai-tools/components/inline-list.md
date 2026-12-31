# InlineList (beta)

La lista que se abre en su sitio, dentro de su campo (PanelField) o bajo su fila. En un campo sigue la misma tarjeta, sin otra cabecera. Suelta, trae título y cierre. El pie, con la acción que confirma, queda siempre a la vista. Reemplaza al modal o al drawer cuando lo que se elige es parte de lo que se está viendo.

Familia: Selección · Doc: `/docs#/components/inline-list` · Fuente: `src/components/panel/InlineList.tsx`

```ts
import { InlineList } from "@/components/panel"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | Qué se elige, como pregunta o nombre. |
| `description` | `string` |  | Una línea de ayuda. Dentro de un PanelField no se pinta: la lee el lector de pantalla. |
| `note` | `string` |  | Lo que hay que saber antes de elegir. Se ve siempre, también dentro de un campo. |
| `onClose` | `() => void` |  | La cruz de la cabecera. Dentro de un campo, se cierra tocando el campo. |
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
- No: No le pongas un scroll propio: con el del panel basta.

Relacionados: panel-field, selectable-row

## Ejemplos

### Con su acción al pie

```tsx
<InlineList title="¿Qué se va a hacer?" onClose={close} footer={<Button className="flex-1">Listo</Button>}>…</InlineList>
```
