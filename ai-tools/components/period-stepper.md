# PeriodStepper (beta)

Las flechas y el periodo, sin elegir el grano: moverse un día, una semana o un mes. La usan el calendario, sus cajones y, por dentro, PeriodNavigator. El periodo también puede abrir un calendario para saltar a una fecha.

Familia: Fechas y rangos · Doc: `/docs#/components/period-stepper` · Fuente: `src/components/date/PeriodStepper.tsx`

```ts
import { PeriodStepper } from "@/components/date"
```

## Props

| Prop | Tipo | Default | Qué hace |
|---|---|---|---|
| `size` | `"default" \| "touch"` | `"default"` | `touch` es la fila de control de una pantalla en el teléfono: flechas de 44 px a los extremos y el periodo al centro, que abre el calendario. Va con `variant="spread"` y `picker`. |
| `label` | `string` |  | El periodo, ya escrito: «mié 25 nov». |
| `onStep` | `(direction: 1 \| -1) => void` |  | Retrocede o avanza un periodo. |
| `previousLabel, nextLabel` | `string` |  | El nombre de cada flecha: «Semana anterior». |
| `nextDisabled` | `boolean` | `false` | Frena el avance; útil cuando lo que viene aún no tiene datos. |
| `picker` | `{ selected, onSelect, ariaLabel, locale?, testId?, panel? }` |  | Convierte el periodo en un botón que abre el calendario. Con `panel` (`{ id, open, onOpenChange }`) no flota: lo pintas tú debajo de la fila y empuja el contenido, como en la agenda del teléfono. |
| `today` | `{ label, onSelect, testId? }` |  | «Hoy». Pásalo solo cuando no se esté mirando hoy. |
| `caption, badge` | `string · ReactNode` |  | Una línea encima (en `spread`) y una marca junto al periodo, como un festivo. |
| `variant` | `"chip" \| "toolbar" \| "spread"` | `"chip"` | Barra de tablero, barra de pantalla o ancho de cajón. |
| `testId` | `string` |  | Identificador para pruebas (`data-testid`) del contenedor. |

## Cuándo usarlo

- La pantalla ya sabe si va por días, semanas o meses y solo hay que moverse al anterior o al siguiente.

Es otra pieza si:

- También se elige entre día, semana y mes → `period-navigator`
- Se escoge una fecha en un formulario → `date-picker`
- Se ven varios días a la vez para tocar uno → `day-strip`

Trampas:

- No calcula fechas: `onStep` trae 1 o -1 y tú decides cuánto es un paso.
- El texto llega escrito: tradúcelo y dale formato antes de pasarlo en `label`.

## Guías

- Sí: Nombra las flechas con su periodo: «Semana siguiente», no «Siguiente».
- No: No lo uses si la persona también elige día, semana o mes: eso es PeriodNavigator.
- No: No armes otras flechas a mano para moverte en el tiempo.

Relacionados: period-navigator, date-picker, day-strip

## Ejemplos

### En la barra de una pantalla

Botones sueltos a la altura de los demás, con el calendario en la fecha.

```tsx
<PeriodStepper variant="toolbar" label={label} onStep={step} picker={{ selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha" }} … />
```

### En un cajón

Las flechas a los extremos y el periodo al centro, a todo el ancho.

```tsx
<PeriodStepper variant="spread" caption="Fecha" label={label} onStep={step} … />
```

### En un teléfono

La única fila de control de la pantalla: se maneja con el pulgar y tocar la fecha abre el calendario.

```tsx
<PeriodStepper variant="spread" size="touch" label="Hoy, 25 nov" onStep={step} picker={{ selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha" }} … />
```
