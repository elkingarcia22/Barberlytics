# Tree

Árbol jerárquico con expansión y selección: barbería → sucursales → personas, o cualquier estructura anidada que haya que recorrer o elegir. Implementa el patrón ARIA `tree` completo (foco itinerante, `aria-level`, indeterminado en la selección múltiple) para navegarse entero con el teclado.

Familia: Datos · Doc: `/docs#/components/tree` · Fuente: `src/components/data-display/Tree.tsx`

```ts
import { Tree } from "@/components/data-display/Tree"
```

## Props

### `Tree`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `nodes` | `TreeNode[]` |  | La jerarquía completa; cada nodo puede traer sus propios `children`. |
| `selectable` | `"none" \| "single" \| "multiple"` | `"none"` | `multiple` añade casilla por nodo con propagación e indeterminado. |
| `size` | `"default" \| "sm"` | `"default"` | Alto de fila e íconos. Usa `sm` solo con dos niveles como máximo. |
| `expandedIds / defaultExpandedIds` | `string[]` |  | Ids abiertos, en modo controlado o inicial. |
| `onExpandedChange` | `(ids: string[]) => void` |  | Se dispara al abrir o cerrar un nodo. |
| `selectedIds / defaultSelectedIds` | `string[]` |  | Ids marcados, en modo controlado o inicial. |
| `onSelectedChange` | `(ids: string[]) => void` |  | Nueva selección completa, ya con los ancestros recalculados. |
| `emptyLabel` | `string` | `"Sin elementos"` | Texto cuando `nodes` viene vacío. |

### `TreeNode`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `id` | `string` |  | Identificador estable del nodo. |
| `label` | `string` |  | Etiqueta visible y accesible del nodo. |
| `icon` | `React.ReactNode` |  | Icono de 16px a la izquierda de la etiqueta. |
| `count` | `number` |  | Contador a la derecha, p. ej. cuántos clientes tiene. |
| `disabled` | `boolean` |  | El nodo (y su rama) no se enfoca, no se selecciona y no cuenta para sus ancestros. |
| `children` | `TreeNode[]` |  | Nodos hijos; su presencia añade el chevron de expandir. |

## Cuándo usarlo

- Hay una jerarquía real de dos niveles o más que se recorre o se elige.

Es otra pieza si:

- La lista es plana → `list-item`
- Son unas pocas secciones que se pliegan → `accordion`

## Guías

- Sí: Úsalo para jerarquías reales de al menos dos niveles; una lista plana no necesita `role="tree"`.
- Sí: Deja que el estado indeterminado comunique una selección parcial: no lo tapes con `className`.
- Sí: Marca `disabled` los nodos que no aplican en vez de quitarlos; la jerarquía se ve completa igual.
- No: No actives `selectable="multiple"` sin mostrar en algún lugar cuántos elementos quedaron seleccionados.
- No: No uses `size="sm"` en árboles de más de tres niveles: la indentación se vuelve ilegible.
- No: No dupliques la navegación con clics obligatorios; el árbol ya cubre flechas, Home, End y Espacio.

Relacionados: list-item, checkbox, badge

## Ejemplos

### Elegir a quién le llega un mensaje

Marcar «Sucursal Centro» selecciona a sus tres barberos y deja a «El Corte» indeterminado. El nodo deshabilitado (Sergio) no cuenta ni se puede marcar.

```tsx
const [selectedIds, setSelectedIds] = React.useState(["mateo", "daniela"]);

<Tree
  nodes={nodes}
  selectable="multiple"
  defaultExpandedIds={["corte", "centro", "norte"]}
  selectedIds={selectedIds}
  onSelectedChange={setSelectedIds}
/>
```

### Selección única

`selectable="single"` quita la casilla y marca un solo nodo a la vez; útil para elegir quién atiende.

```tsx
const [selected, setSelected] = React.useState(["mateo"]);

<Tree nodes={nodes} selectable="single" selectedIds={selected} onSelectedChange={setSelected} />
```

### Con iconos y un nodo deshabilitado

El icono va a 16px a la izquierda de la etiqueta. «Sergio» está `disabled`: no se enfoca, no se selecciona y no cuenta para el indeterminado de su padre.

```tsx
<Tree
  nodes={[
    { id: "corte", label: "El Corte", icon: <Building2 />, children: [
      { id: "norte", label: "Sucursal Norte", icon: <Boxes />, children: [
        { id: "felipe", label: "Felipe", icon: <Users />, count: 4 },
        { id: "sergio", label: "Sergio (de vacaciones)", icon: <Users />, count: 3, disabled: true },
      ]},
    ]},
  ]}
  defaultExpandedIds={["corte", "norte"]}
/>
```

### Sin elementos

Con `nodes` vacío se muestra `emptyLabel` en lugar de un árbol en blanco.

```tsx
<Tree nodes={[]} emptyLabel="Aún no hay sucursales" />
```
