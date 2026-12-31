# ActionFab

La acción principal de una pantalla chica que lo llena todo, como la agenda: un botón redondo abajo a la derecha. Tocarlo la hace; no despliega nada. En las demás pantallas la principal va en la fila de acciones (CompactActionsRow). Con filas marcadas el botón se va y sale la barra de selección. Se esconde con el teclado y con una hoja abierta. No hace falta montarlo a mano: DataListActionRail lo pone por debajo de 1024px con `roundPrimary`.

Familia: Action rail · Doc: `/docs#/components/action-fab` · Fuente: `src/components/action-rail/ActionFab.tsx`

```ts
import { ActionFab } from "@/components/action-rail"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `actions` | `RailActionSpec[]` |  | Las mismas que recibe la barra, con su `scope`. El botón enseña la `primary`; sin ella no se pinta. Las demás las enseña la pantalla: en la agenda, los botones junto a la fecha. |
| `selectedCount` | `number` |  | Cuántos registros hay marcados. Con uno o más, la barra de selección sustituye al botón. |
| `onClearSelection` | `() => void` |  | La ✕ de la barra de selección: suelta las marcas. |
| `gender` | `"f" \| "m"` | `"m"` | Concordancia del recuento: «3 seleccionadas» frente a «3 seleccionados». |
| `className` | `string` |  | Clases del contenedor anclado. |

## Cuándo usarlo

- En el celular, el contenido llena la pantalla y no deja sitio a una fila de acciones: la agenda.

Es otra pieza si:

- Una lista, una ficha o un tablero → `compact-actions-row`
- Es escritorio → `button`

## Guías

- Sí: Déjalo dentro del ancla del rail del shell: se posiciona solo abajo a la derecha, sobre el contenido.
- Sí: Elige un icono que diga qué hace: el botón no lleva texto. El nombre lo lee el lector de pantalla.
- Sí: Marca la acción principal con `primary`: es la única que sale en el botón. Sin ella no hay botón.
- Sí: Si no se puede hacer, di por qué en `blockedReason`: se ve apagada y al tocarla un aviso cuenta el motivo.
- No: No lo montes a la vez que la barra: `DataListActionRail` ya elige uno u otro según el ancho.
- No: No lo uses para abrir un menú: hace una sola cosa.

Relacionados: data-list-action-rail, action-rail-shell, rail-button

## Ejemplos

### Con filas marcadas

Marca una fila y luego otra: el botón deja su sitio a la barra de selección, con el recuento, la salida y hasta tres acciones. El resto va en su «⋮». El reparto es el mismo de la barra de escritorio.

```tsx
<ActionFab actions={acciones} selectedCount={selected.size} onClearSelection={clear} gender="f" />
```
