import * as React from "react";
import { TimePicker } from "@/components/date";
import { Field } from "@/components/forms/Field";
import { defineEntry, definePlayground } from "../types";
import { timePickerRecipe } from "../recipes/formRecipes";
import { PICKER_FRAME, ValueReadout } from "./_shared";
import { timePickerVisual } from "./visuals/timePickerVisuals";

function Demo({ initial = "09:30", label = "Abre", ...props }: { initial?: string; label?: string } & Omit<React.ComponentProps<typeof TimePicker>, "value" | "onChange">) {
  const [value, setValue] = React.useState(initial);
  return (
    <div className="w-56 space-y-3">
      <Field label={label}>
        <TimePicker {...props} value={value} onChange={setValue} />
      </Field>
      <ValueReadout value={value} />
    </div>
  );
}

export const timePickerEntry = defineEntry({
  id: "time-picker",
  name: "TimePicker",
  group: "date",
  description:
    "Elegir una hora escribiéndola («930», «9:30 pm») o de una lista, con pasos, primera y última hora y horas que no se pueden elegir. Se lee en el idioma de la app y por dentro siempre es «HH:mm».",
  importPath: 'import { TimePicker } from "@/components/date"',
  sourcePath: "src/components/date/TimePicker.tsx",
  status: "beta",
  tags: ["controlado", "combobox", "hora"],
  playground: definePlayground({
    layout: "start",
    controls: {
      step: { type: "select", label: "Cada cuántos minutos", options: ["15", "30", "60"], default: "30" },
      min: { type: "text", label: "Primera hora", default: "08:00" },
      max: { type: "text", label: "Última hora", default: "20:00" },
      size: { type: "select", label: "Tamaño", options: ["default", "sm"], default: "default" },
      clearable: { type: "boolean", label: "Se puede borrar", default: false },
      disabled: { type: "boolean", label: "Deshabilitado", default: false },
    },
    render: ({ step, min, max, size, clearable, disabled }) => <Demo step={Number(step)} min={min} max={max} size={size as "default" | "sm"} clearable={clearable} disabled={disabled} />,
    code: ({ step, min, max, size, clearable, disabled }) =>
      `<Field label="Abre">\n  <TimePicker value={open} onChange={setOpen}${step === "30" ? "" : ` step={${step}}`} min="${min}" max="${max}"${size === "sm" ? ' size="sm"' : ""}${clearable ? " clearable" : ""}${disabled ? " disabled" : ""} />\n</Field>`,
  }),
  examples: [
    {
      id: "basic",
      title: "En un formulario",
      description: "Field pone la etiqueta y el error. Prueba a escribir «1830».",
      layout: "start",
      frameClassName: PICKER_FRAME,
      code: `const [open, setOpen] = React.useState("09:30")

<Field label="Abre">
  <TimePicker value={open} onChange={setOpen} />
</Field>`,
      render: () => <Demo />,
    },
    {
      id: "taken",
      title: "Horas que no se pueden elegir",
      description: "Salen tachadas en la lista y tampoco valen escribiéndolas.",
      layout: "start",
      frameClassName: PICKER_FRAME,
      code: `<TimePicker
  value={time}
  onChange={setTime}
  min="08:00"
  max="12:00"
  isTimeDisabled={(hour) => taken.includes(hour)}
/>`,
      render: () => <Demo label="Hora de la cita" min="08:00" max="12:00" isTimeDisabled={(hour) => hour === "10:00" || hour === "10:30"} />,
    },
  ],
  recipes: [timePickerRecipe],
  props: [
    { name: "value", type: "string | null", description: "La hora, «HH:mm» de 24 horas. Vacía o nula si no hay." },
    { name: "onChange", type: "(value: string) => void", description: "Recibe «HH:mm»; la cadena vacía solo si se borra con `clearable`. No se llama si la hora no cambió." },
    { name: "step", type: "number", default: "30", description: "Cada cuántos minutos hay una hora en la lista. Escribiendo se puede poner cualquiera." },
    { name: "min", type: "string", description: "La primera hora que se puede elegir, incluida. La lista empieza ahí." },
    { name: "max", type: "string", description: "La última hora que se puede elegir, incluida." },
    { name: "isTimeDisabled", type: "(value: string) => boolean", description: "Las que no se pueden elegir aunque estén entre `min` y `max`." },
    { name: "clearable", type: "boolean", default: "false", description: "Deja borrar la hora. Sin él, un campo vacío recupera la que tenía." },
    { name: "placeholder", type: "string", description: "El texto sin hora. Por defecto «Elige la hora», en el idioma activo." },
    { name: "size", type: '"default" | "sm"', default: '"default"', description: "40 px en formularios; 32 px en filas." },
    { name: "disabled", type: "boolean", default: "false", description: "Desactiva el campo y su lista." },
    { name: "className", type: "string", description: "Clases del campo. Ocupa el ancho disponible." },
    { name: "data-testid", type: "string", description: "Identificador de prueba, en el campo de texto." },
    { name: "id / aria-label / aria-invalid / aria-describedby", type: "string", description: "Los pone `Field`. Sin él, pasa al menos `aria-label`." },
  ],
  choose: {
    when: ["Poner una hora cualquiera: cuándo abre la sucursal, cuándo entra alguien, cuándo empieza un bloqueo."],
    instead: [
      { need: "Elegir entre las horas libres para agendar una cita", use: "time-slot-picker" },
      { need: "Elegir un día", use: "date-picker" },
    ],
    pitfalls: [
      "`step` solo ordena la lista: escribiendo se puede guardar 9:10. Si el dato exige pasos, dilo con `isTimeDisabled`.",
      "Sin «a. m.» ni «p. m.», «9» es las nueve de la mañana y «21» las nueve de la noche.",
      "No llega a las 24:00: la última es 23:59.",
    ],
  },
  guidelines: {
    do: ["Pon `min` donde empieza el día de la barbería: la lista abre cerca de lo que se busca.", "Valida en la pantalla que la hora final vaya después de la inicial."],
    dont: ["No vuelvas a `<input type=\"time\">`: cada navegador lo pinta y lo escribe a su manera."],
  },
  visual: timePickerVisual,
  related: ["date-picker", "time-slot-picker", "field"],
});
