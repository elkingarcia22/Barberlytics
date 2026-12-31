# NavRow (beta)

Una fila que lleva a otra parte —otra página del panel o una pestaña—: icono, qué es, un resumen y la flecha. NavRowLink es su versión de enlace discreto.

Familia: Layout y shell · Doc: `/docs#/components/nav-row` · Fuente: `src/components/panel/NavRow.tsx`

```ts
import { NavRow, NavRowLink } from "@/components/panel"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `icon / leading` | `IconName / ReactNode` |  | El icono, o lo que vaya a la izquierda. |
| `title` | `string` |  | A dónde lleva. |
| `description` | `ReactNode` |  | Un resumen de lo que hay allá. |
| `onClick` | `() => void` |  | Lo que abre. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`) de la fila. |

## Cuándo usarlo

- Una fila lleva a otra página o a otra pestaña y resume lo que hay allí.

Es otra pieza si:

- Tocarla elige una opción → `selectable-row`
- Es un elemento de una lista de datos → `list-item`

## Guías

- Sí: Úsala cuando tocar lleva a otra vista, no cuando elige.
- No: No la uses para elegir: eso es SelectableRow.

Relacionados: panel-subpage, selectable-row

## Ejemplos

### Fila y enlace

```tsx
<NavRow icon="calendar" title="Sus citas" description="2 próximas" onClick={open} />
```
