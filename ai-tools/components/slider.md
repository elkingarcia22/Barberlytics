# Slider

Control deslizante de Radix con pista fina, rango en color primario y un pulgar que crece al pasar el cursor. Acepta uno o varios pulgares (rango), pasos discretos y orientación vertical.

Familia: Primitivos · Doc: `/docs#/components/slider` · Fuente: `src/components/ui/slider.tsx`

```ts
import { Slider } from "@/components/ui/slider"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value / defaultValue` | `number[]` |  | Uno o más valores; cada uno pinta un pulgar. |
| `onValueChange` | `(value: number[]) => void` |  | Se dispara en cada movimiento. Usa `onValueCommit` para reaccionar solo al soltar. |
| `min / max` | `number` | `0 / 100` | Límites de la escala. |
| `step` | `number` | `1` | Incremento entre valores válidos. |
| `minStepsBetweenThumbs` | `number` | `0` | Separación mínima entre pulgares en un rango. |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | En vertical toma la altura del contenedor. |
| `disabled` | `boolean` | `false` | Baja la opacidad al 50% y bloquea la interacción. |
| `thumbLabels` | `readonly string[]` |  | Un nombre por tirador («Mínimo» y «Máximo»). Sin él, todos comparten el de la raíz. |

## Cuándo usarlo

- Un valor aproximado o un rango, donde moverse importa más que escribir.

Es otra pieza si:

- El número exacto importa, o se usa en el teléfono → `number-field`
- Son pocas opciones con nombre → `segmented-control`

Trampas:

- `onValueChange` se dispara en cada movimiento: para pedir datos, `onValueCommit`.

## Guías

- Sí: Muestra el valor numérico al lado; el pulgar solo no basta para leerlo.
- Sí: Usa `step` acorde a la precisión que importa (1.000 en precios, 1 en porcentajes).
- Sí: Asocia un Label con `htmlFor` al `id` del slider.

Relacionados: range-slider, progress, radio-group

## Ejemplos

### Controlado con etiqueta y valor

`value` es siempre un array; muestra el número al lado para que el ajuste sea preciso.

```tsx
const [value, setValue] = React.useState([65]);

<div className="flex items-center justify-between">
  <Label htmlFor="volume"><Volume2 /> Volumen</Label>
  <span className="text-xs tabular-nums">{value[0]}%</span>
</div>
<Slider id="volume" aria-label="Volumen" value={value} onValueChange={setValue} max={100} step={1} />
```

### Rango (dos pulgares)

Con dos valores se pintan dos pulgares; `minStepsBetweenThumbs` evita que se crucen.

```tsx
const [range, setRange] = React.useState([25000, 60000]);

<Slider thumbLabels={["Precio mínimo", "Precio máximo"]} value={range} onValueChange={setRange} min={0} max={100000} step={1000} minStepsBetweenThumbs={2} />
```

### Escala discreta

Pasos enteros con etiquetas debajo: útil para escalas Likert.

```tsx
const LABELS = ["Nunca", "Rara vez", "A veces", "Seguido", "Siempre"];
const [value, setValue] = React.useState([2]);

<Slider aria-label="¿Cada cuánto?" value={value} onValueChange={setValue} min={0} max={LABELS.length - 1} step={1} />
<div className="flex justify-between text-[11px]">
  {LABELS.map((label, i) => <span key={label} className={i === value[0] ? "font-semibold text-primary" : ""}>{label}</span>)}
</div>
```

### Vertical

Con `orientation="vertical"` el contenedor define la altura (mínimo 160px).

```tsx
<div className="h-48">
  <Slider aria-label={label} orientation="vertical" value={[value]} onValueChange={([v]) => setValue(v)} max={100} step={5} />
</div>
```
