# PeriodSelector

Select de periodos predefinidos (hoy, últimos 7 días, este mes…) con etiqueta, ayuda y error. Acepta opciones propias con descripción secundaria para temporadas o quincenas de pago.

Familia: Fechas y rangos · Doc: `/docs#/components/period-selector` · Fuente: `src/components/date/PeriodSelector.tsx`

```ts
import { PeriodSelector } from "@/components/date"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `string` |  | `value` de la opción seleccionada. |
| `onChange` | `(value: string) => void` |  | Se dispara al elegir una opción. |
| `options` | `PeriodSelectorOption[]` | `9 periodos, en el idioma activo` | Lista de `{ label, value, description? }`. |
| `label` | `string` |  | Etiqueta visible. |
| `description` | `string` |  | Ayuda bajo el campo; se oculta si hay error. |
| `error` | `string` |  | Mensaje de error; activa el estado destructivo. |
| `placeholder` | `string` | `"Select period"` | Texto del trigger sin valor. |
| `disabled` | `boolean` | `false` | Desactiva el select. |
| `className` | `string` |  | Clases extra para el contenedor y el trigger. |
| `aria-labelledby` | `string` |  | El id de una etiqueta que está fuera del componente. |

## Cuándo usarlo

- Se escoge entre periodos ya hechos: hoy, últimos 7 días, este mes.

Es otra pieza si:

- El rango lo decide la persona → `date-range-picker`
- Se avanza y se retrocede en el tiempo → `period-navigator`

## Guías

- Sí: Ofrece siempre una opción `custom` que abra un DateRangePicker.
- Sí: Resuelve el `value` a fechas reales en un solo lugar (un helper) para que todos los informes coincidan.
- No: No mezcles periodos relativos (últimos 7 días) con fechas fijas en la misma lista sin separarlos visualmente.
- No: Si pasas `options` propias, no las dejes en otro idioma que el de la pantalla.

Relacionados: select, date-range-picker, date-filter-bar, quarter-selector

## Ejemplos

### Periodos habituales

Las opciones por defecto salen en el idioma activo; con `options` pasas las tuyas, ya traducidas.

```tsx
const PERIODOS: PeriodSelectorOption[] = [
  { label: "Hoy", value: "today" },
  { label: "Últimos 7 días", value: "last_7_days" },
  { label: "Últimos 30 días", value: "last_30_days" },
  { label: "Este mes", value: "this_month" },
  { label: "Rango personalizado", value: "custom" },
]
const [value, setValue] = React.useState<string>("last_30_days")

<PeriodSelector value={value} onChange={setValue} options={PERIODOS} label="Periodo" />
```

### Opciones con descripción

```tsx
const TEMPORADAS: PeriodSelectorOption[] = [
  { label: "Temporada alta", value: "high", description: "Noviembre – enero" },
  { label: "Temporada media", value: "mid", description: "Febrero – junio" },
  { label: "Temporada baja", value: "low", description: "Julio – octubre" },
]

<PeriodSelector value={value} onChange={setValue} options={TEMPORADAS} label="Temporada" />
```

### Error y deshabilitado

```tsx
<PeriodSelector options={PERIODOS} label="Con error" error="Selecciona un periodo." />
<PeriodSelector options={PERIODOS} label="Deshabilitado" value="this_month" disabled />
```
