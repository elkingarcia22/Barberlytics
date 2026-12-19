# OptionTile

Un tile horizontal y compacto con icono, label, descripción y un radio a la derecha, pensado para listas densas. Úsalo cuando hay muchas opciones o poco espacio y las tarjetas grandes serían un exceso.

Familia: Selección · Doc: `/docs#/components/option-tile` · Fuente: `src/components/selection/OptionTile.tsx`

```ts
import { OptionTile } from "@/components/selection"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `option` | `SelectionOption` |  | value, label, description, badge, icon y disabled. El eyebrow no se muestra. |
| `selected` | `boolean` | `false` | Estado elegido: borde primario, ring y radio relleno. |
| `disabled` | `boolean` | `false` | Deshabilita el tile además de option.disabled. |
| `onSelect` | `(value: string) => void` |  | Se llama con option.value al pulsar. |
| `compact` | `boolean` | `false` | Reduce padding e icono y oculta la descripción. |
| `layout` | `"row" \| "stacked"` | `"row"` | row: todo en una fila. stacked: icono arriba, nombre debajo y radio en la esquina, para 2 a 4 opciones lado a lado. |
| `className` | `string` |  | Clases para el botón. |

## Cuándo usarlo

- Se elige una entre 5 o más opciones, o en un espacio angosto: un cajón, un panel lateral.

Es otra pieza si:

- Son pocas y conviene compararlas → `card-selection`
- La fila lleva foto y una acción → `selectable-row`
- El nombre basta → `radio-group`

Trampas:

- El tile se anuncia como opción, pero el grupo lo pones tú: sin `role="radiogroup"` y `aria-label` en el contenedor, no se sabe qué se elige.

## Guías

- Sí: Úsalo en drawers, paneles laterales y listas de 5 o más opciones.
- No: No lo mezcles con SelectableCard en la misma lista.
- No: No uses compact si la descripción es lo que diferencia las opciones.

Relacionados: selectable-card, card-selection, radio-group

## Ejemplos

### Lista de selección única

Los tiles se apilan con space-y-2; el consumidor pone el role=radiogroup.

```tsx
const [value, setValue] = React.useState<string>("team");

<div className="space-y-2" role="radiogroup" aria-label="Visibilidad">
  {options.map((option) => (
    <OptionTile key={option.value} option={option} selected={value === option.value} onSelect={setValue} />
  ))}
</div>
```

### Compacto en grilla, selección múltiple

En modo compacto la descripción se oculta y el padding baja a 8px.

```tsx
<div className="grid grid-cols-2 gap-2">
  {options.map((option) => (
    <OptionTile key={option.value} option={option} compact selected={values.includes(option.value)} onSelect={toggle} />
  ))}
</div>
```

### Apilado, lado a lado

Con layout="stacked" el icono va arriba, el nombre debajo (hasta dos líneas) y el radio en la esquina: pocas opciones caben en una fila, como las formas de pago de la reserva.

```tsx
<div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Cómo pagas">
  {methods.map((option) => (
    <OptionTile key={option.value} option={option} layout="stacked" compact selected={value === option.value} onSelect={setValue} />
  ))}
</div>
```
