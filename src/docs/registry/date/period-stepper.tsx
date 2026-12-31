import * as React from "react";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { PeriodStepper, type PeriodStepperVariant } from "@/components/date";
import { defineEntry, definePlayground } from "../types";
import { periodStepperVisual } from "./visuals/periodStepperVisuals";

const START = new Date(2026, 10, 25);

function Demo({ variant = "chip", size, withPicker = false }: { variant?: PeriodStepperVariant; size?: "default" | "touch"; withPicker?: boolean }) {
  const [date, setDate] = React.useState(START);
  return (
    <div className="w-full max-w-md">
      <PeriodStepper
        variant={variant}
        size={size}
        label={format(date, "EEE d MMM", { locale: es })}
        caption={variant === "spread" && size !== "touch" ? "Fecha" : undefined}
        onStep={(direction) => setDate((current) => addDays(current, direction))}
        previousLabel="Día anterior"
        nextLabel="Día siguiente"
        picker={withPicker ? { selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha", locale: es } : undefined}
        today={date.getTime() === START.getTime() ? undefined : { label: "Hoy", onSelect: () => setDate(START) }}
      />
    </div>
  );
}

export const periodStepperEntry = defineEntry({
  id: "period-stepper",
  name: "PeriodStepper",
  group: "date",
  description:
    "Las flechas y el periodo, sin elegir el grano: moverse un día, una semana o un mes. La usan el calendario, sus cajones y, por dentro, PeriodNavigator. El periodo también puede abrir un calendario para saltar a una fecha.",
  importPath: 'import { PeriodStepper } from "@/components/date"',
  sourcePath: "src/components/date/PeriodStepper.tsx",
  status: "beta",
  tags: ["controlled", "navigation"],
  playground: definePlayground({
    layout: "start",
    controls: {
      variant: { type: "select", label: "Variante", options: ["chip", "toolbar", "spread"], default: "chip" },
      withPicker: { type: "boolean", label: "Con calendario", default: false },
    },
    render: ({ variant, withPicker }) => <Demo variant={variant as PeriodStepperVariant} withPicker={withPicker} />,
    code: ({ variant, withPicker }) => `<PeriodStepper
  variant="${variant}"
  label={label}
  onStep={(direction) => setDate((current) => addDays(current, direction))}
  previousLabel="Día anterior"
  nextLabel="Día siguiente"${withPicker ? '\n  picker={{ selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha" }}' : ""}
/>`,
  }),
  examples: [
    {
      id: "toolbar",
      title: "En la barra de una pantalla",
      description: "Botones sueltos a la altura de los demás, con el calendario en la fecha.",
      layout: "start",
      code: `<PeriodStepper variant="toolbar" label={label} onStep={step} picker={{ selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha" }} … />`,
      render: () => <Demo variant="toolbar" withPicker />,
    },
    {
      id: "spread",
      title: "En un cajón",
      description: "Las flechas a los extremos y el periodo al centro, a todo el ancho.",
      layout: "start",
      code: `<PeriodStepper variant="spread" caption="Fecha" label={label} onStep={step} … />`,
      render: () => <Demo variant="spread" />,
    },
    {
      id: "touch",
      title: "En un teléfono",
      description: "La única fila de control de la pantalla: se maneja con el pulgar y tocar la fecha abre el calendario.",
      layout: "start",
      code: `<PeriodStepper variant="spread" size="touch" label="Hoy, 25 nov" onStep={step} picker={{ selected: date, onSelect: setDate, ariaLabel: "Ir a una fecha" }} … />`,
      render: () => <Demo variant="spread" size="touch" withPicker />,
    },
  ],
  props: [
    { name: "size", type: '"default" | "touch"', default: '"default"', description: "`touch` es la fila de control de una pantalla en el teléfono: flechas de 44 px a los extremos y el periodo al centro, que abre el calendario. Va con `variant=\"spread\"` y `picker`." },
    { name: "label", type: "string", description: "El periodo, ya escrito: «mié 25 nov»." },
    { name: "onStep", type: "(direction: 1 | -1) => void", description: "Retrocede o avanza un periodo." },
    { name: "previousLabel, nextLabel", type: "string", description: "El nombre de cada flecha: «Semana anterior»." },
    { name: "nextDisabled", type: "boolean", default: "false", description: "Frena el avance; útil cuando lo que viene aún no tiene datos." },
    { name: "picker", type: "{ selected, onSelect, ariaLabel, locale?, testId?, panel? }", description: "Convierte el periodo en un botón que abre el calendario. Con `panel` (`{ id, open, onOpenChange }`) no flota: lo pintas tú debajo de la fila y empuja el contenido, como en la agenda del teléfono." },
    { name: "today", type: "{ label, onSelect, testId? }", description: "«Hoy». Pásalo solo cuando no se esté mirando hoy." },
    { name: "caption, badge", type: "string · ReactNode", description: "Una línea encima (en `spread`) y una marca junto al periodo, como un festivo." },
    { name: "variant", type: '"chip" | "toolbar" | "spread"', default: '"chip"', description: "Barra de tablero, barra de pantalla o ancho de cajón." },
    { name: "testId", type: "string", description: "Identificador para pruebas (`data-testid`) del contenedor." },
  ],
  choose: {
    when: ["La pantalla ya sabe si va por días, semanas o meses y solo hay que moverse al anterior o al siguiente."],
    instead: [
      { need: "También se elige entre día, semana y mes", use: "period-navigator" },
      { need: "Se escoge una fecha en un formulario", use: "date-picker" },
      { need: "Se ven varios días a la vez para tocar uno", use: "day-strip" },
    ],
    pitfalls: ["No calcula fechas: `onStep` trae 1 o -1 y tú decides cuánto es un paso.", "El texto llega escrito: tradúcelo y dale formato antes de pasarlo en `label`."],
  },
  guidelines: {
    do: ["Nombra las flechas con su periodo: «Semana siguiente», no «Siguiente»."],
    dont: ["No lo uses si la persona también elige día, semana o mes: eso es PeriodNavigator.", "No armes otras flechas a mano para moverte en el tiempo."],
  },
  visual: periodStepperVisual,
  related: ["period-navigator", "date-picker", "day-strip"],
});
