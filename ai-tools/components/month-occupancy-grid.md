# MonthOccupancyGrid (beta)

El mes de un barbero (o del equipo) día por día: cuánta de la jornada está reservada, en porcentaje y en barra, y cuántas citas hay. Un día sin jornada se atenúa y lo dice; a partir del 80 % el porcentaje avisa en naranja. Cada día es un botón para abrir esa fecha en la rejilla.

Familia: Agenda · Doc: `/docs#/components/month-occupancy-grid` · Fuente: `src/components/scheduling/MonthOccupancyGrid.tsx`

```ts
import { MonthOccupancyGrid } from "@/components/scheduling"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `month` | `Date` |  | Cualquier día del mes a mostrar. |
| `days` | `{ date: Date; occupancy: number \| null; count: number; marker?: ReactNode; alert?: boolean; figure?: { value: string; caption?: string; share: number \| null; spoken: string; empty?: boolean } }[]` |  | Un elemento por día: `occupancy` de 0 a 1, o `null` si no trabaja; `count` de citas; `marker`, una marca pequeña en la esquina (en la agenda, «día pesado» o «día suave» con su tooltip); `alert`, el día pide atención: el porcentaje va en rojo con su icono y el botón lo dice; `figure`, otra cifra en lugar del porcentaje (con un filtro, cuántas citas lo cumplen). |
| `selected` | `Date \| null` |  | El día marcado. |
| `onSelectDay` | `(date: Date) => void` |  | Se llama al tocar un día del mes. |
| `today` | `Date` |  | Qué día lleva el círculo de «hoy». Inyectable para la doc y las pruebas. |
| `fill` | `boolean` | `false` | Llena el alto de su contenedor (una columna flex): las semanas se lo reparten. |
| `edgeToEdge` | `boolean` | `false` | Va de borde a borde de la pantalla: sin caja, solo con sus líneas. |
| `locale` | `Locale` |  | Locale de date-fns; sin él, el idioma de la aplicación. |

## Cuándo usarlo

- Se mira qué tan lleno está el mes y se entra en un día.

Es otra pieza si:

- Se elige una fecha → `date-picker`
- Interesa qué citas hay → `event-calendar`
- Es un solo día por barbero → `resource-day-grid`

## Guías

- Sí: Calcula la ocupación como minutos reservados sobre minutos de jornada, no sobre 24 horas.
- Sí: Al tocar un día, cambia a la vista Día en esa fecha: es lo que quien mira espera.
- Sí: Manda `occupancy: null` para los días sin jornada; un 0 % se lee como «libre», no como «no trabaja».
- No: No lo uses como selector de fecha: para eso están `DatePicker` y `Calendar`.
- No: No pintes aquí las citas una a una; para eso está la vista de mes de `EventCalendar`.

Relacionados: resource-day-grid, event-calendar, progress, kpi-card

## Ejemplos

### Septiembre de un barbero

Descansa los domingos y estuvo de vacaciones del 7 al 11: esos días no tienen jornada. Los sábados van más llenos y el porcentaje lo avisa.

```tsx
const [selected, setSelected] = React.useState<Date | null>(hoy);

<MonthOccupancyGrid month={hoy} days={dias} selected={selected} onSelectDay={setSelected} />
```

### Con un filtro puesto

Al filtrar por estado, cada día cambia el porcentaje por cuántas citas lo cumplen. Los días sin ninguna van atenuados.

```tsx
<MonthOccupancyGrid
  month={mes}
  days={dias.map((d) => ({ ...d, figure: { value: String(d.cumplen), caption: `de ${d.count}`, share: d.cumplen / d.count, spoken: `${d.cumplen} de ${d.count} citas` } }))}
/>
```
