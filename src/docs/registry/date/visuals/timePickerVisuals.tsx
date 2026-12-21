import * as React from "react";
import { TimePicker, timeToMinutes } from "@/components/date";
import { Field } from "@/components/forms/Field";
import { Input } from "@/components/ui/input";
import type { DocVisual } from "../../types";
import { CARD, Pinned } from "./kit";

/** La ficha de TimePicker, con los horarios de la barbería. */

function Picker({ initial = "09:30", ...props }: { initial?: string } & Omit<React.ComponentProps<typeof TimePicker>, "value" | "onChange">) {
  const [value, setValue] = React.useState(initial);
  return <TimePicker aria-label="Hora" {...props} value={value} onChange={setValue} className="w-44" />;
}

const DAYS = ["Viernes", "Sábado"] as const;

function OpeningHours() {
  const [hours, setHours] = React.useState({ Viernes: { open: "09:00", close: "20:00" }, Sábado: { open: "08:30", close: "18:00" } });
  const set = (day: (typeof DAYS)[number], edge: "open" | "close") => (value: string) => setHours((current) => ({ ...current, [day]: { ...current[day], [edge]: value } }));
  const total = DAYS.reduce((sum, day) => sum + Math.max(0, (timeToMinutes(hours[day].close) ?? 0) - (timeToMinutes(hours[day].open) ?? 0)), 0) / 60;
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Horario de la sucursal Chapinero</p>
      <ul className="mt-4 space-y-3">
        {DAYS.map((day) => (
          <li key={day} className="grid grid-cols-[4.5rem_1fr_1fr] items-center gap-2 text-sm text-text-primary">
            {day}
            <TimePicker size="sm" min="05:00" value={hours[day].open} onChange={set(day, "open")} aria-label={`${day} · abre`} />
            <TimePicker size="sm" min="05:00" value={hours[day].close} onChange={set(day, "close")} aria-label={`${day} · cierra`} aria-invalid={hours[day].close <= hours[day].open} />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm tabular-nums text-text-secondary">Abierta {total.toLocaleString("es-CO", { maximumFractionDigits: 2 })} horas entre los dos días.</p>
    </div>
  );
}

export const timePickerVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Un campo donde se escribe o se elige. Lo que cambia es qué horas ofrece. Toca uno.",
    items: [
      { id: "half", label: "Cada media hora", note: "Lo normal en un horario. Escribiendo cabe cualquier minuto.", code: '<TimePicker value={open} onChange={setOpen} aria-label="Abre" />', render: () => <Picker /> },
      { id: "quarter", label: "Cada cuarto de hora", note: "Para turnos, que se ajustan más fino.", code: "<TimePicker step={15} … />", render: () => <Picker step={15} initial="09:15" /> },
      { id: "bounds", label: "Con límites", note: "La lista va de min a max, las dos incluidas.", code: '<TimePicker min="08:00" max="12:00" … />', render: () => <Picker min="08:00" max="12:00" /> },
      { id: "taken", label: "Con horas ocupadas", note: "Se ven tachadas, para saber que existen y no están libres.", code: 'isTimeDisabled={(hour) => taken.includes(hour)}', render: () => <Picker min="08:00" max="12:00" isTimeDisabled={(hour) => hour === "10:00" || hour === "10:30"} /> },
    ],
  },
  anatomy: {
    lead: "Un campo de texto con su lista. La etiqueta la pone Field.",
    render: () => (
      <Pinned className="w-56" pins={[{ n: 1, at: "-left-7 top-0" }, { n: 2, at: "-left-7 top-8" }, { n: 3, at: "-right-7 top-8" }]}>
        <Field label="Abre">
          <TimePicker value="09:30" onChange={() => undefined} />
        </Field>
      </Pinned>
    ),
    marks: ["La etiqueta, de Field.", "La hora escrita como la escribe el idioma. Al entrar se selecciona entera: se teclea encima.", "El reloj abre la lista sin sacar el teclado del celular."],
  },
  sizes: {
    items: [
      { id: "default", label: "default", note: "En un formulario, junto a otros campos.", render: () => <Picker /> },
      { id: "sm", label: "sm", note: "En una fila por día o dentro de una tabla.", code: '<TimePicker size="sm" … />', render: () => <Picker size="sm" /> },
    ],
  },
  states: {
    items: [
      { id: "filled", label: "Con hora", render: () => <Picker /> },
      { id: "empty", label: "Vacío", note: "Dice qué falta.", render: () => <Picker initial="" /> },
      { id: "error", label: "Error", note: "Field pinta el borde y deja el mensaje.", render: () => <Field label="Cierra" error="Tiene que cerrar después de abrir." className="w-56"><TimePicker value="08:00" onChange={() => undefined} /></Field> },
      { id: "disabled", label: "Deshabilitado", render: () => <Picker disabled /> },
    ],
  },
  inAction: { lead: "El horario de una sucursal: dos horas por día y el total que se recalcula.", hint: "Escribe «1830» en cualquiera", render: () => <OpeningHours /> },
  rules: [
    {
      title: "La hora del sistema, no la del navegador",
      bad: { note: "El campo nativo se ve distinto en cada navegador y sigue su idioma, no el de la app.", render: () => <Input type="time" defaultValue="09:30" aria-label="Hora" className="w-44" /> },
      good: { note: "El mismo campo en todas partes, en el idioma de la app.", render: () => <Picker /> },
    },
    {
      title: "Lo ocupado se ve",
      bad: { note: "Las horas tomadas desaparecen: parece que la lista está rota.", render: () => <Picker min="08:00" max="09:30" /> },
      good: { note: "Siguen en la lista, tachadas.", render: () => <Picker min="08:00" max="12:00" isTimeDisabled={(hour) => hour >= "10:00"} /> },
    },
  ],
  keyboard: [
    { key: "Cifras", does: "escriben la hora: «930», «9:30», «9 pm» y «21:30» valen" },
    { key: "↑ ↓", does: "abren la lista y recorren las horas que se pueden elegir" },
    { key: "Enter", does: "confirma la hora sin enviar el formulario" },
    { key: "Escape", does: "deshace lo escrito y cierra la lista" },
    { key: "Tab", does: "confirma lo escrito y pasa al siguiente campo" },
  ],
  checks: [
    { id: "label", title: "Tiene nombre", detail: "Dentro de Field, o con aria-label si va en una fila.", code: 'aria-label="Sábado · abre"' },
    { id: "order", title: "El final va después", detail: "El campo no compara dos horas: la pantalla valida y lo dice.", code: 'error="Tiene que cerrar después de abrir."' },
    { id: "server", title: "El servidor acepta cualquier minuto", detail: "La lista va de 30 en 30, pero se puede escribir 9:10.", code: '"09:10"' },
  ],
  history: [{ date: "18 dic 2026", title: "Nace TimePicker", body: "Sustituye las listas de medias horas y los campos de hora del navegador en sucursales, negocio, turnos, cierres y calendario." }],
};
