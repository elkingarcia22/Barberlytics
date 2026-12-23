# DropdownMenu

Menú contextual anclado a un botón con ítems, grupos, atajos, casillas, radios y submenús; el resaltado se desliza entre ítems con FluidHighlight. Úsalo para acciones secundarias sobre un elemento o para menús de cuenta.

Familia: Primitivos · Doc: `/docs#/components/dropdown-menu` · Fuente: `src/components/ui/dropdown-menu.tsx`

```ts
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuGroup, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } from "@/components/ui/dropdown-menu"
```

## Props

### `DropdownMenu`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `open / onOpenChange` | `boolean / (open) => void` |  | Estado de apertura controlado. |
| `modal` | `boolean` | `true` | Con `false` el resto de la página sigue respondiendo mientras el menú está abierto. |

### `DropdownMenuContent`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `align` | `"start" \| "center" \| "end"` | `"start"` | Alineación respecto al trigger. |
| `side` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | Lado preferido; cambia si no cabe. |
| `sideOffset` | `number` | `4` | Separación con el trigger en px. |

### `DropdownMenuItem`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `variant` | `"default" \| "destructive"` | `"default"` | Tiñe el ítem y la píldora de resaltado en rojo. |
| `inset` | `boolean` |  | Añade sangría izquierda para alinear con ítems que tienen indicador. |
| `onSelect` | `(event) => void` |  | Se dispara al elegir; `event.preventDefault()` mantiene el menú abierto. |

### `DropdownMenuCheckboxItem`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `checked / onCheckedChange` | `boolean / (checked) => void` |  | Estado de la casilla. |

### `DropdownMenuRadioGroup`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value / onValueChange` | `string / (value) => void` |  | Valor activo del grupo de radios. |

## Cuándo usarlo

- Un botón abre varias acciones secundarias.

Es otra pieza si:

- Son las acciones de una fila → `row-actions-menu`
- Se elige un valor → `single-select`
- Hay más de 10 y conviene buscar → `command`
- Lleva campos dentro → `popover`

Trampas:

- Bajo 1024 px es una hoja de acciones con filas de 48 px. Sale encima de otra hoja y se cierra al elegir.

## Guías

- Sí: Ordena los ítems por frecuencia y separa lo destructivo al final.
- Sí: Usa `align="end"` cuando el trigger está en el borde derecho.
- Sí: Añade `aria-label` al trigger si es solo un icono.
- No: No uses el menú para navegación principal.
- No: No anides más de un nivel de submenú.

Relacionados: command, popover, select, fluid-highlight

## Ejemplos

### Menú de cuenta con submenú

Grupos, separadores y un `DropdownMenuSub` para acciones anidadas.

```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon" aria-label="Más opciones"><EllipsisVertical /></Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end" className="min-w-56">
    <DropdownMenuLabel>Ana Torres</DropdownMenuLabel>
    <DropdownMenuGroup>
      <DropdownMenuItem><User /> Perfil <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut></DropdownMenuItem>
      <DropdownMenuItem><Settings /> Ajustes <DropdownMenuShortcut>⌘,</DropdownMenuShortcut></DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuSub>
      <DropdownMenuSubTrigger><UserPlus /> Invitar</DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <DropdownMenuItem>Por correo</DropdownMenuItem>
        <DropdownMenuItem>Por enlace</DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive"><LogOut /> Cerrar sesión</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

### Casillas

`DropdownMenuCheckboxItem` mantiene el menú abierto entre cambios; ideal para visibilidad de columnas.

```tsx
const [columns, setColumns] = React.useState({ progress: true, manager: false, deadline: true });

<DropdownMenuContent className="min-w-48">
  <DropdownMenuLabel>Mostrar columnas</DropdownMenuLabel>
  <DropdownMenuCheckboxItem checked={columns.progress} onCheckedChange={(on) => setColumns((c) => ({ ...c, progress: on }))}>
    Progreso
  </DropdownMenuCheckboxItem>
  …
</DropdownMenuContent>
```

### Radio group

Una sola opción activa; el trigger refleja el valor elegido.

```tsx
const [sort, setSort] = React.useState("recent");

<DropdownMenuContent className="min-w-48">
  <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
    <DropdownMenuRadioItem value="recent">Más recientes</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="name">Nombre</DropdownMenuRadioItem>
    <DropdownMenuRadioItem value="progress">Progreso</DropdownMenuRadioItem>
  </DropdownMenuRadioGroup>
</DropdownMenuContent>
```
