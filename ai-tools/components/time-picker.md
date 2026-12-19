# TimePicker (beta)

Elegir una hora escribiéndola («930», «9:30 pm») o de una lista, con pasos, primera y última hora y horas que no se pueden elegir. Se lee en el idioma de la app y por dentro siempre es «HH:mm».

Familia: Fechas y rangos · Doc: `/docs#/components/time-picker` · Fuente: `src/components/date/TimePicker.tsx`

```ts
import { TimePicker } from "@/components/date"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `value` | `string \| null` |  | La hora, «HH:mm» de 24 horas. Vacía o nula si no hay. |
| `onChange` | `(value: string) => void` |  | Recibe «HH:mm»; la cadena vacía solo si se borra con `clearable`. No se llama si la hora no cambió. |
| `step` | `number` | `30` | Cada cuántos minutos hay una hora en la lista. Escribiendo se puede poner cualquiera. |
| `min` | `string` |  | La primera hora que se puede elegir, incluida. La lista empieza ahí. |
| `max` | `string` |  | La última hora que se puede elegir, incluida. |
| `isTimeDisabled` | `(value: string) => boolean` |  | Las que no se pueden elegir aunque estén entre `min` y `max`. |
| `clearable` | `boolean` | `false` | Deja borrar la hora. Sin él, un campo vacío recupera la que tenía. |
| `placeholder` | `string` |  | El texto sin hora. Por defecto «Elige la hora», en el idioma activo. |
| `size` | `"default" \| "sm"` | `"default"` | 40 px en formularios; 32 px en filas. |
| `disabled` | `boolean` | `false` | Desactiva el campo y su lista. |
| `className` | `string` |  | Clases del campo. Ocupa el ancho disponible. |
| `data-testid` | `string` |  | Identificador de prueba, en el campo de texto. |
| `id / aria-label / aria-invalid / aria-describedby` | `string` |  | Los pone `Field`. Sin él, pasa al menos `aria-label`. |

## Cuándo usarlo

- Poner una hora cualquiera: cuándo abre la sede, cuándo entra alguien, cuándo empieza un bloqueo.

Es otra pieza si:

- Elegir entre las horas libres para agendar una cita → `time-slot-picker`
- Elegir un día → `date-picker`

Trampas:

- `step` solo ordena la lista: escribiendo se puede guardar 9:10. Si el dato exige pasos, dilo con `isTimeDisabled`.
- Sin «a. m.» ni «p. m.», «9» es las nueve de la mañana y «21» las nueve de la noche.
- No llega a las 24:00: la última es 23:59.

## Guías

- Sí: Pon `min` donde empieza el día de la barbería: la lista abre cerca de lo que se busca.
- Sí: Valida en la pantalla que la hora final vaya después de la inicial.
- No: No vuelvas a `<input type="time">`: cada navegador lo pinta y lo escribe a su manera.

Relacionados: date-picker, time-slot-picker, field

## Ejemplos

### En un formulario

Field pone la etiqueta y el error. Prueba a escribir «1830».

```tsx
const [open, setOpen] = React.useState("09:30")

<Field label="Abre">
  <TimePicker value={open} onChange={setOpen} />
</Field>
```

### Horas que no se pueden elegir

Salen tachadas en la lista y tampoco valen escribiéndolas.

```tsx
<TimePicker
  value={time}
  onChange={setTime}
  min="08:00"
  max="12:00"
  isTimeDisabled={(hour) => taken.includes(hour)}
/>
```
