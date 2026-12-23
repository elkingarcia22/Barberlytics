# RowActionsMenu

El botón de acciones de una fila: lo que se puede hacer con ese registro sin pasar por marcarlo. Va en la columna «Acciones» de toda tabla de DataListBlock con acciones de registro, con casillas o sin ellas. Es el «⋮» si hay varias acciones, o la acción misma si es una sola.

Familia: Datos · Doc: `/docs#/components/row-actions-menu` · Fuente: `src/components/data-display/RowActionsMenu.tsx`

```ts
import { RowActionsMenu } from "@/components/data-display"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `actions` | `RowAction[]` |  | Lo que se puede hacer con la fila. Con la lista vacía el botón no se pinta: un menú sin nada dentro es peor que no tenerlo. |
| `RowAction` | `{ id; label; icon?; tone?; blockedReason?; onSelect? }` |  | Mismo contrato que las acciones de la barra flotante, para declarar una vez y pintar en los dos sitios. |
| `rowLabel` | `string` |  | Qué fila se opera. Entra en el `aria-label` del botón para que no sea un «⋮» sin dueño. |
| `className` | `string` |  | Clases del botón disparador. |
| `onOpenChange` | `(open: boolean) => void` |  | Avisa al abrirse y al cerrarse; sirve para marcar la fila sobre la que caerá la acción. |

## Cuándo usarlo

- Cada fila de una lista tiene sus propias acciones.

Es otra pieza si:

- La acción afecta a toda la pantalla → `data-list-action-rail`
- Se abre desde un botón que no es de una fila → `dropdown-menu`
- Quieres además el atajo del clic derecho → `row-context-menu`

## Guías

- Sí: Pasa `rowLabel` siempre: es lo único que distingue un botón de otro para quien navega con lector de pantalla.
- Sí: Pon `tone: "danger"` en lo destructivo y déjalo al final de la lista.
- Sí: Usa `blockedReason` en vez de quitar la acción cuando no aplica en ese estado.
- Sí: Con varias acciones pinta el «⋮»; con una sola pinta esa acción como botón, sin menú de por medio. DataListBlock lo pone en la columna «Acciones» de toda tabla con acciones de registro, junto a las casillas.

Relacionados: data-list-block, data-list-action-rail, table-config, list-item

## Ejemplos

### Una fila, sus acciones

El botón nombra la fila que opera: «Acciones de Santiago Pérez · 10:30 a. m.». Un «⋮» anónimo repetido en cada línea no le dice nada a un lector de pantalla.

```tsx
<RowActionsMenu rowLabel={row.name} actions={acciones} />
```

### Lo que no se puede ahora

Con `blockedReason` la acción se queda a la vista y apagada, con el motivo en el título. Esconderla deja preguntándose si existe; explicarla contesta.

```tsx
{ id: "delete", label: "Cancelar cita", tone: "danger",
  blockedReason: "Ya está en la silla: no se cancela." }
```

### Una sola acción

Con una, el menú sobra: la fila enseña el botón directo y se ahorra un clic. No hay que pedirlo.

```tsx
<RowActionsMenu rowLabel={row.name} actions={[{ id: "export", label: "Enviar recordatorio", icon: <MessageSquare className="size-4" /> }]} />
```
