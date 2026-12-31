# CompactActionsRow (beta)

Las acciones de una pantalla por debajo de 1024 px, juntas, en iconos y a la derecha del título. De derecha a izquierda van la principal, «⋮» con las demás, los filtros y el buscador. Una pantalla no la monta a mano: declara sus acciones y la ponen DataListBlock, ModuleShell o PageHeader.

Familia: Action rail · Doc: `/docs#/components/compact-actions-row` · Fuente: `src/components/action-rail/CompactActionsRow.tsx`

```ts
import { CompactActionsRow } from "@/components/action-rail"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `actions` | `RailActionSpec[]` |  | Las de la pantalla. La `primary` cierra la fila, a la derecha y con color; las demás van en «⋮», por `group`. Si solo hay una más, va directa. |
| `filters` | `ReactNode` |  | El botón de filtros, entre buscar y «⋮». |
| `search` | `{ label, isActive, onClear, field }` |  | El buscador: un icono que abre su campo debajo. `field` recibe `onClose` y `autoFocus`; con `isActive` el campo se queda a la vista. |
| `className` | `string` |  | Clases del contenedor. Con `contents`, los iconos se colocan en la fila de quien la monta, como el título de una lista. |

## Cuándo usarlo

- Una pantalla propia, fuera de ModuleShell y DataListBlock, tiene acciones en el celular.

Es otra pieza si:

- Una lista con sus acciones → `data-list-block`
- Una pantalla con pestañas o ficha → `module-shell`
- Una pantalla que lo llena todo, como la agenda → `action-fab`
- El pie de un caso o de una hoja → `action-footer`

Trampas:

- No mira el ancho: quien la monta decide cuándo sale.
- Con DataListBlock no la pongas a mano: usa `hostsScreenActions`.

## Guías

- Sí: Elige un icono que se entienda solo: el nombre lo lee el lector, pero en el teléfono no se ve.
- Sí: Marca una sola acción con `primary`.
- Sí: Di por qué no se puede en `blockedReason`: se ve apagada y al tocarla lo explica.
- No: No pongas acciones en la cabecera del teléfono: ahí van el título y la cuenta.

Relacionados: data-list-action-rail, action-fab, data-list-block, module-shell

## Ejemplos

### En una lista de verdad

La pantalla publica sus acciones con ScreenActions y la lista las recibe con hostsScreenActions.

```tsx
<ScreenActions actions={[
  { id: "create", label: "Crear cliente", icon: <UserPlus />, scope: ["screen"], primary: true, onSelect: crear },
  { id: "export", label: "Exportar", icon: <Download />, scope: ["screen"], onSelect: exportar },
]} />
<DataListBlock hostsScreenActions … />
```
