# Select

Desplegable de una sola opción con chevron que gira al abrir, píldora de resaltado que se desliza entre ítems y entrada en cascada. Úsalo para listas de 5 a ~30 opciones conocidas; para buscar entre muchas, usa Command.

Familia: Primitivos · Doc: `/docs#/components/select` · Fuente: `src/components/ui/select.tsx`

```ts
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, SelectGroup, SelectLabel, SelectSeparator } from "@/components/ui/select"
```

## Props

### `Select`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value / defaultValue` | `string` |  | Opción elegida (controlado / inicial), en `Select`. |
| `onValueChange` | `(value: string) => void` |  | Se dispara al elegir. |
| `disabled` | `boolean` | `false` | En `Select` desactiva el control; en `SelectItem`, esa opción. |

### `SelectTrigger`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `size` | `"sm" \| "default"` | `"default"` | Marca `data-size`; combina con `h-8 text-xs` para la versión compacta. |

### `SelectValue`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `placeholder` | `string` |  | Texto cuando no hay valor. |

### `SelectContent`

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `position` | `"item-aligned" \| "popper"` | `"item-aligned"` | Alineado al ítem activo (nativo) o colgando del disparador. |
| `collisionPadding` | `number` | `16` | Margen con los bordes del viewport. |

## Cuándo usarlo

- Se arma una pieza propia que necesita un desplegable sencillo, sin buscador.

Es otra pieza si:

- Es un campo de una pantalla → `single-select`
- Se eligen varias → `multi-select`
- Son 2 a 4 opciones que caben a la vista → `radio-group`
- Son acciones, no valores → `dropdown-menu`

## Guías

- Sí: Pon un placeholder que diga qué se elige, no «Seleccionar».
- Sí: Agrupa con SelectLabel cuando hay más de ~8 opciones.
- Sí: Asocia un Label con `htmlFor` al id del SelectTrigger.

Relacionados: radio-group, command, dropdown-menu, input, label

## Ejemplos

### Controlado con Label

```tsx
const [barber, setBarber] = React.useState("daniela");

<Label htmlFor="barber">Barbero</Label>
<Select value={barber} onValueChange={setBarber}>
  <SelectTrigger id="barber"><SelectValue placeholder="Elige un barbero" /></SelectTrigger>
  <SelectContent>
    {barbers.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
  </SelectContent>
</Select>
```

### Grupos y separador

SelectLabel titula cada grupo; SelectSeparator dibuja la línea entre ellos.

```tsx
<Select defaultValue="camilo">
  <SelectTrigger aria-label="Barbero" className="w-64"><SelectValue /></SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>Sucursal Norte</SelectLabel>
      <SelectItem value="daniela">Daniela Osorio</SelectItem>
      <SelectItem value="camilo">Camilo Vargas</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Sucursal Centro</SelectLabel>
      <SelectItem value="mateo">Mateo Ruiz</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>
```

### Posición popper y opción deshabilitada

`position="popper"` cuelga el panel bajo el disparador con su mismo ancho, en vez de alinear el ítem activo.

```tsx
<Select>
  <SelectTrigger aria-label="Mensaje" className="w-64"><SelectValue placeholder="Elige un mensaje" /></SelectTrigger>
  <SelectContent position="popper">
    <SelectItem value="reminder">Recordatorio</SelectItem>
    <SelectItem value="comeback">Te extrañamos</SelectItem>
    <SelectItem value="birthday" disabled>Cumpleaños</SelectItem>
  </SelectContent>
</Select>
```
