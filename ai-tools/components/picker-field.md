# PickerField (beta)

Elegir dentro de un panel sin abrir otra ventana: un campo con foto que dice qué hay elegido y, al tocarlo, su lista en la misma tarjeta. Una o varias opciones, con buscador y con lo que va sumando. PickerList es la lista sola.

Familia: Bloques · Doc: `/docs#/components/picker-field` · Fuente: `src/components/blocks/PickerField.tsx`

```ts
import { PickerField, PickerList } from "@/components/blocks"
```

## Props

### El campo

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `field` | `Omit<PanelFieldProps, "open" \| "onOpen" \| "children">` |  | El campo cerrado: `eyebrow`, `value`, `placeholder`, `detail`, `leading` o `icon`, `round`, `locked` y `lockedHint`. |
| `open` | `boolean` |  | Si la lista está abierta. Con varios campos, deja abierto uno solo. |
| `onOpenChange` | `(open: boolean) => void` |  | Al tocar el campo o cerrar la lista. |
| `children` | `ReactNode` |  | Lo que se abre cuando no es una lista de opciones. Sustituye a `list`. |

### La lista

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `list` | `Omit<PickerListProps, "onClose">` |  | La lista. Sus props son las de PickerList, debajo. |
| `options` | `{ id, label, detail?, leading?, disabled? }[]` |  | De PickerList: entre qué se elige. |
| `multiple` | `boolean` | `false` | De PickerList: se pueden marcar varias. `value` pasa a ser una lista. |
| `value` | `string \| null \| readonly string[]` |  | De PickerList: la elegida o las elegidas. |
| `onPick` | `(id: string) => void` |  | De PickerList: al tocar una. No cierra la lista. |
| `search` | `{ placeholder, empty, filter?, testId? }` |  | De PickerList: el buscador. Sin `filter` busca en el nombre y el detalle, sin tildes. Con `filter`, la lista es lo que devuelva. |
| `summary` | `{ label, value? }` |  | De PickerList: en el pie, lo que va sumando. |

### La página

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `title` | `string` |  | De PickerList: la pregunta. |
| `description` | `string` |  | De PickerList: una línea bajo la pregunta. Dentro del campo solo la lee el lector de pantalla. |
| `note` | `string` |  | De PickerList: lo que hay que saber antes de elegir. Se ve siempre. |
| `done` | `{ label, onClick, disabled?, testId? }` |  | De PickerList: el botón que termina cuando se eligen varias. |
| `footer` | `ReactNode \| (query: string) => ReactNode` |  | De PickerList: algo propio en el pie, como «Crear cliente». Como función recibe lo buscado, para crearlo con eso ya puesto. |
| `onClose` | `() => void` |  | De PickerList, cuando se usa sola: cerrar sin cambiar nada. |

## Cuándo usarlo

- Dentro de un panel o un cajón, elegir entre opciones con foto o con un dato que decide.

Es otra pieza si:

- Un formulario, con opciones de solo texto → `single-select`
- Cientos de opciones en un formulario → `searchable-select`
- Dos a cuatro opciones que conviene ver siempre → `radio-card-group`
- Solo mostrar el dato, sin cambiarlo → `panel-field`

Trampas:

- `onPick` no cierra la lista: ciérrala tú o abre el campo que sigue.
- Con `search.filter` las `options` no se usan: la función decide qué sale, también sin buscar.

## Guías

- Sí: Escribe el título de la lista como una pregunta corta.
- No: No lo uses para ajustes de encendido y apagado.

Relacionados: panel-field, inline-list, selectable-row, task-panel

## Ejemplos

### Un dato lleva al siguiente

Cliente con buscador, servicios con su total y barbero.

```tsx
const campo = (id) => ({ open: abierto === id, onOpenChange: (open) => setAbierto(open ? id : null) });

<PickerField
  field={{ eyebrow: "Cliente", value: cliente?.name ?? "", placeholder: "Elige al cliente", round: true }}
  {...campo("cliente")}
  list={{
    title: "¿Quién viene?",
    options: clientes,
    value: clienteId,
    search: { placeholder: "Nombre, celular o correo", empty: (q) => `Nadie coincide con «${q}»` },
    onPick: (id) => { setCliente(id); setAbierto("servicios"); },
    footer: <Button variant="outline">Crear cliente</Button>,
  }}
/>
<PickerField
  field={{ eyebrow: "Servicios", value: nombres, icon: "scissors" }}
  {...campo("servicios")}
  list={{ multiple: true, title: "¿Qué se va a hacer?", options: servicios, value: elegidos, onPick: marcar, summary, done }}
/>
```
