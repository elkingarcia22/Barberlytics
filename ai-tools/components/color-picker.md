# ColorPicker (beta)

Elegir un color dentro del espectro: área de saturación y brillo, barra de matiz y el HEX escrito, con una fila opcional de muestras sugeridas (los colores de un logo, la paleta de la marca). Se maneja con ratón, dedo o teclado; entra y sale HEX `#RRGGBB`.

Familia: Formularios · Doc: `/docs#/components/color-picker` · Fuente: `src/components/forms/ColorPicker.tsx`

```ts
import { ColorPicker } from "@/components/forms"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `string` |  | Color actual en HEX `#RRGGBB` (controlado). |
| `onChange` | `(color: string) => void` |  | Se llama con el HEX en mayúsculas al arrastrar, teclear (al salir del campo o con Enter) o elegir una muestra. |
| `label` | `string` | `"Color"` | Nombre accesible; de él salen los del área, la barra de matiz y el campo HEX. |
| `swatches` | `{ color: string; label?: string }[]` |  | Muestras sugeridas encima del espectro. |
| `swatchesLabel` | `string` | `"Sugeridos"` | Título de la fila de muestras. |
| `spectrum` | `boolean` | `true` | `false` deja solo las muestras: se elige uno de una lista cerrada y `value` puede ir vacío. |
| `className` | `string` |  | Se aplica al contenedor externo. |

## Cuándo usarlo

- El color es un dato que la persona decide: su marca, una categoría.

Es otra pieza si:

- Se elige entre dos o tres tonos fijos → `segmented-control`
- Se elige el tema de la app → `settings`

Trampas:

- El color elegido puede no contrastar como texto o fondo: ajústalo antes de pintar con él.

## Guías

- Sí: Úsalo cuando el color es un dato que la persona decide (su marca, una categoría), no para elegir entre dos o tres tonos fijos.
- Sí: Si los colores son una lista cerrada (los 30 de un servicio), pásalos en `swatches` y quita el resto con `spectrum={false}`.
- Sí: Ofrece `swatches` cuando hay colores que probablemente quiere (los de su logo, los ya usados): casi nadie atina un color de marca a mano.
- Sí: Si el color se usa como texto o fondo de interfaz, ajústalo después para que contraste (el tema «Personalizado» lo hace con `fitToMode`) y dilo.
- No: No lo uses para elegir entre los colores del sistema: para eso están los presets y los tonos semánticos.

Relacionados: field, single-select

## Ejemplos

### Color de marca con los colores del logo

Es lo que usa el tema «Personalizado» de Personalización: arriba los colores que se leyeron del logo, debajo el espectro para afinarlos. Las muestras se marcan cuando coinciden con el color elegido.

```tsx
<ColorPicker
  value={color}
  onChange={setColor}
  label="Color primario"
  swatches={logoColors.map((color) => ({ color, label: `Del logo: ${color}` }))}
  swatchesLabel="Colores de tu logo"
/>
```

### Dentro de un formulario

Con `Field` para la etiqueta y la ayuda; el selector ya trae sus propios nombres accesibles a partir de `label`.

```tsx
<Field label="Color de la categoría" description="Se ve en la agenda y en los reportes.">
  <ColorPicker value={color} onChange={setColor} label="Color de la categoría" />
</Field>
```

### De una lista cerrada

Con `spectrum={false}` quedan solo las muestras: es como se elige el color de un servicio para la agenda. Con `value` vacío no hay ninguno elegido.

```tsx
<ColorPicker
  spectrum={false}
  value={color ?? ""}
  onChange={setColor}
  swatches={SERVICE_COLORS.map(({ hex, label }) => ({ color: hex, label }))}
  swatchesLabel="Elige un color"
/>
```

### Detrás de un botón

El selector es alto: si el color es un dato más del formulario, ábrelo en un Popover y enseña la muestra en el botón.

```tsx
<Popover>
  <PopoverTrigger asChild>
    <Button variant="outline">
      <span aria-hidden className="size-4 rounded-full border border-border" style={{ backgroundColor: color }} />
      Color de la etiqueta
    </Button>
  </PopoverTrigger>
  <PopoverContent align="start">
    <ColorPicker value={color} onChange={setColor} label="Color de la etiqueta" />
  </PopoverContent>
</Popover>
```
