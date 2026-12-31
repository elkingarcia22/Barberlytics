# TimeSlotGroups

Las horas libres de un día repartidas por franja —mañana, tarde, noche—, cada una una pastilla que se toca para elegirla. La elegida se queda a la vista con su check y cada hora puede llevar algo a la derecha, como las caras de los barberos que pueden atender. Quien llama arma las franjas; el componente solo las pinta.

Familia: Agenda · Doc: `/docs#/components/time-slot-groups` · Fuente: `src/components/scheduling/TimeSlotGroups.tsx`

```ts
import { TimeSlotGroups } from "@/components/scheduling"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `groups` | `TimeSlotGroup[]` |  | Las franjas: `id`, `label` y sus `options`. |
| `groups[].options` | `TimeSlotOption[]` |  | Cada hora: `time` (lo que vuelve), `label` (lo que se lee), `selected`, `disabled`, `ariaLabel` y `trailing`. |
| `onPick` | `(time: string) => void` |  | Se llama con el `time` de la hora tocada. |
| `size` | `"default" \| "lg"` | `"default"` | `lg` para el dedo (tablet, kiosco). |

## Cuándo usarlo

- El día ya está elegido y se muestran sus horas libres por mañana, tarde y noche.

Es otra pieza si:

- Falta elegir el día → `day-strip`
- Se necesitan día y hora en una sola pieza → `time-slot-picker`
- La hora es libre y no depende de huecos → `time-picker`

## Guías

- Sí: Pásale solo las franjas que tienen horas: una franja vacía no se dibuja.
- Sí: Usa `ariaLabel` cuando la hora necesita contexto («9:00 a. m. con Emilio»).
- No: No lo uses para elegir fecha: para eso, DayStrip.
- No: No pongas texto largo en `trailing`: es para caras o iconos.

Relacionados: day-strip, time-slot-picker

## Ejemplos

### Solo horas

Sin `trailing`, la pastilla es solo la hora.

```tsx
<TimeSlotGroups groups={groups} onPick={setPicked} />
```

### Para el dedo, con quién atiende

`size="lg"` en tablet o kiosco. `trailing` enseña qué barberos tienen libre esa hora; la de las 10:00 está ocupada.

```tsx
<TimeSlotGroups
  size="lg"
  groups={[
    {
      id: "morning",
      label: "Mañana",
      options: [
        { time: "09:00", label: "9:00 a. m.", trailing: <AvatarGroup>…</AvatarGroup>, ariaLabel: "9:00 a. m. con Esteban o Samuel" },
        { time: "10:00", label: "10:00 a. m.", disabled: true },
      ],
    },
  ]}
  onPick={setPicked}
/>
```
