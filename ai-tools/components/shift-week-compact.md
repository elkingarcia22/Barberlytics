# ShiftWeekCompact (beta)

La semana del equipo en lo angosto de un cajón: una fila por persona y un cuadro por día con sus horas. Tocar un cuadro abre ese turno; el punto marca el que se cambió solo ese día.

Familia: Agenda · Doc: `/docs#/components/shift-week-compact` · Fuente: `src/components/scheduling/ShiftWeekCompact.tsx`

```ts
import { ShiftWeekCompact } from "@/components/scheduling"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `days, rows` | `Date[] · ShiftRow[]` |  | Los siete días y las personas con sus turnos; la misma forma que ShiftWeekGrid. |
| `cellValue` | `(day: ShiftDay) => string \| null` |  | Lo que dice el cuadro; `null` si no trabaja. |
| `cellLabel` | `(row, day) => string` |  | Cómo se anuncia el cuadro: persona, día y horas. |
| `onSelect` | `(row, day) => void` |  | Abre el turno de ese día. |
| `isDisabled` | `(row: ShiftRow) => boolean` |  | Las personas que no se pueden editar. |
| `dayNote` | `(date: Date) => { name?, closed? } \| undefined` |  | Los días con cierre o festivo. |
| `today` | `Date` | `new Date()` | El día que se resalta. |
| `locale` | `Locale` |  | Idioma de las fechas (date-fns). Por defecto, el de la aplicación. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`) de el contenedor. |
| `cellTestId` | `(row: ShiftRow, day: ShiftDay) => string` |  | Identificador para pruebas de cada cuadro. |

## Guías

- Sí: Da en `cellLabel` la frase completa: el cuadro solo muestra un número.
- No: No lo uses a pantalla completa: ahí cabe ShiftWeekGrid, con entrada y salida.

Relacionados: day-strip, resource-day-grid, period-stepper

## Ejemplos

### La semana de tres barberos

```tsx
<ShiftWeekCompact days={days} rows={rows} cellValue={hoursOf} cellLabel={labelOf} onSelect={(row, day) => edit(row.id, day.date)} />
```
