# Popover

Panel flotante anclado a un disparador, con entrada suave (fade + zoom + deslizamiento según el lado) y salida rápida. Úsalo para filtros, selectores y microformularios que no justifican un diálogo.

Familia: Primitivos · Doc: `/docs#/components/popover` · Fuente: `src/components/ui/popover.tsx`

```ts
import { Popover, PopoverTrigger, PopoverContent, PopoverHeader, PopoverTitle, PopoverDescription, PopoverAnchor } from "@/components/ui/popover"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `side` | `"top" \| "right" \| "bottom" \| "left"` | `"bottom"` | Lado del disparador por el que sale; también decide la dirección del deslizamiento. |
| `align` | `"start" \| "center" \| "end"` | `"center"` | Alineación respecto al disparador. |
| `sideOffset` | `number` | `4` | Separación en px respecto al disparador. |
| `collisionPadding` | `number` | `16` | Margen mínimo con los bordes del viewport antes de recolocarse. |
| `container` | `HTMLElement` |  | Nodo donde se monta el portal (por defecto, body). |
| `liquid` | `boolean` | `false` | Reservado a los paneles del header del shell: sustituye el zoom por un clip-path circular desde `--reveal-x`/`--reveal-y`. |
| `open / onOpenChange` | `boolean / (open) => void` |  | Estado controlado, en `Popover`. |
| `Popover.anchored` | `boolean` | `false` | Bajo 1024 px se queda como globo en vez de abrirse como hoja. Solo para una pista de una línea. |
| `sheetTitle` | `string` |  | El título de la hoja bajo 1024 px. Sin él usa el `PopoverTitle` de dentro o el nombre del botón que lo abre. |
| `sheetClassName` | `string` |  | Clases de la hoja bajo 1024 px, para un globo con otra superficie, como los de la barra de acciones. |

## Cuándo usarlo

- Una tarea pequeña pegada al botón que la abre: un filtro, un ajuste.

Es otra pieza si:

- Es una lista de acciones → `dropdown-menu`
- Solo informa en una línea → `tooltip`
- Es larga o necesita scroll → `drawer-shell`
- Se elige un valor de una lista → `single-select`

Trampas:

- Bajo 1024 px es una hoja con título y cierre. Con `anchored` sigue junto a su botón: solo para una pista de una línea.

## Guías

- Sí: Usa `asChild` en el disparador para que el botón conserve su semántica.
- Sí: Mantén el contenido a una tarea: un filtro, un ajuste, una confirmación ligera.
- Sí: Cierra desde dentro con estado controlado cuando hay acciones.
- No: No actives `liquid` fuera del header del shell.

Relacionados: tooltip, dialog, sheet, hover-card, dropdown-menu

## Ejemplos

### Microformulario

Encabezado más un par de campos; el ancho se ajusta con `className`.

```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline"><Settings2 /> Duración y precio</Button>
  </PopoverTrigger>
  <PopoverContent className="w-64 gap-3">
    <PopoverHeader>
      <PopoverTitle>Corte + barba</PopoverTitle>
      <PopoverDescription>Cambia lo que dura y lo que cuesta.</PopoverDescription>
    </PopoverHeader>
    <div className="grid grid-cols-[64px_1fr] items-center gap-2">
      <Label htmlFor="duration">Minutos</Label>
      <Input id="duration" className="h-8" value={duration} onChange={(e) => setDuration(e.target.value)} />
      <Label htmlFor="price">Precio</Label>
      <Input id="price" className="h-8" value={price} onChange={(e) => setPrice(e.target.value)} />
    </div>
  </PopoverContent>
</Popover>
```

### Controlado

Con `open` y `onOpenChange` los botones internos pueden cerrarlo.

```tsx
const [open, setOpen] = React.useState(false);

<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger asChild><Button variant="outline">Archivar servicio</Button></PopoverTrigger>
  <PopoverContent align="start">
    <PopoverHeader>
      <PopoverTitle>Archivar servicio</PopoverTitle>
      <PopoverDescription>Deja de salir en la reserva. Las citas hechas no cambian.</PopoverDescription>
    </PopoverHeader>
    <div className="flex justify-end gap-2">
      <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button>
      <Button size="sm" onClick={() => setOpen(false)}>Archivar</Button>
    </div>
  </PopoverContent>
</Popover>
```

### El detalle de una cifra

Se abre al tocar, así que sirve en el celular; un tooltip no. Con `side="right"` no tapa la fila de abajo.

```tsx
<Popover>
  <PopoverTrigger asChild><Button variant="link">$ 52.000</Button></PopoverTrigger>
  <PopoverContent side="right" align="start" className="w-56">
    <PopoverHeader><PopoverTitle>Cómo sale el cobro</PopoverTitle></PopoverHeader>
    <dl className="grid grid-cols-[1fr_auto] gap-y-1 text-sm tabular-nums">
      <dt>Corte + barba</dt><dd>$ 45.000</dd>
      <dt>Propina</dt><dd>$ 7.000</dd>
    </dl>
  </PopoverContent>
</Popover>
```
