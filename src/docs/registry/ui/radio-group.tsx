import * as React from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { defineEntry, definePlayground } from "../types";
import { radioGroupVisual } from "./visuals/selectionVisuals";

const LAYOUTS = ["vertical", "horizontal"] as const;

const REMINDERS = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Correo" },
  { value: "none", label: "No avisar" },
];

function ReminderPicker() {
  const [value, setValue] = React.useState("sms");
  return (
    <div className="flex flex-col gap-3">
      <RadioGroup value={value} onValueChange={setValue}>
        {REMINDERS.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem id={`reminder-${option.value}`} value={option.value} />
            <Label htmlFor={`reminder-${option.value}`}>{option.label}</Label>
          </div>
        ))}
      </RadioGroup>
      <p className="text-xs text-text-secondary">Seleccionado: {value}</p>
    </div>
  );
}

const PAYMENTS = [
  { value: "cash", title: "Efectivo", hint: "Se cobra en la caja" },
  { value: "card", title: "Tarjeta", hint: "Con el datáfono" },
  { value: "transfer", title: "Transferencia", hint: "Revisa el comprobante" },
];

function PaymentCards() {
  const [value, setValue] = React.useState("card");
  return (
    <RadioGroup value={value} onValueChange={setValue} className="max-w-sm">
      {PAYMENTS.map((option) => (
        <Label
          key={option.value}
          htmlFor={`pay-${option.value}`}
          className={cn(
            "flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors",
            value === option.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"
          )}
        >
          <RadioGroupItem id={`pay-${option.value}`} value={option.value} className="mt-0.5" />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium">{option.title}</span>
            <span className="text-xs font-normal text-text-secondary">{option.hint}</span>
          </span>
        </Label>
      ))}
    </RadioGroup>
  );
}

export const radioGroupEntry = defineEntry({
  id: "radio-group",
  name: "RadioGroup",
  group: "ui",
  description:
    "Grupo de opciones excluyentes con navegación por flechas y un punto de 16px que se rellena en primario. Úsalo cuando hay de dos a cinco opciones que deben verse todas a la vez; con más, prefiere un Select.",
  importPath: 'import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"',
  sourcePath: "src/components/ui/radio-group.tsx",
  status: "stable",
  tags: ["radix", "formulario"],
  playground: definePlayground({
    controls: {
      layout: { type: "select", options: LAYOUTS, default: "vertical" },
      disabled: { type: "boolean", default: false },
    },
    render: ({ layout, disabled }) => (
      <RadioGroup defaultValue="sms" disabled={disabled} className={layout === "horizontal" ? "flex w-auto gap-4" : undefined}>
        {REMINDERS.map((option) => (
          <div key={option.value} className="flex items-center gap-2">
            <RadioGroupItem id={`pg-${option.value}`} value={option.value} />
            <Label htmlFor={`pg-${option.value}`}>{option.label}</Label>
          </div>
        ))}
      </RadioGroup>
    ),
    code: ({ layout, disabled }) => {
      const attrs = [disabled ? " disabled" : "", layout === "horizontal" ? ' className="flex w-auto gap-4"' : ""].join("");
      return `<RadioGroup defaultValue="sms"${attrs}>
  <div className="flex items-center gap-2">
    <RadioGroupItem id="sms" value="sms" />
    <Label htmlFor="sms">SMS</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem id="email" value="email" />
    <Label htmlFor="email">Correo</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem id="none" value="none" />
    <Label htmlFor="none">No avisar</Label>
  </div>
</RadioGroup>`;
    },
  }),
  examples: [
    {
      id: "controlled",
      title: "Controlado",
      description: "`value` + `onValueChange`; cada ítem se asocia a su Label por id.",
      code: `const [value, setValue] = React.useState("sms");

<RadioGroup value={value} onValueChange={setValue}>
  {options.map((option) => (
    <div key={option.value} className="flex items-center gap-2">
      <RadioGroupItem id={option.value} value={option.value} />
      <Label htmlFor={option.value}>{option.label}</Label>
    </div>
  ))}
</RadioGroup>`,
      render: () => <ReminderPicker />,
    },
    {
      id: "cards",
      title: "Opciones como tarjetas",
      description: "El Label envuelve toda la fila, así la tarjeta completa es clicable.",
      code: `<RadioGroup value={value} onValueChange={setValue}>
  {options.map((option) => (
    <Label key={option.value} htmlFor={option.value}
      className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3",
        value === option.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/40")}>
      <RadioGroupItem id={option.value} value={option.value} className="mt-0.5" />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{option.title}</span>
        <span className="text-xs font-normal text-text-secondary">{option.hint}</span>
      </span>
    </Label>
  ))}
</RadioGroup>`,
      render: () => <PaymentCards />,
    },
    {
      id: "disabled-item",
      title: "Opción deshabilitada",
      code: `<RadioGroup defaultValue="cash">
  <div className="flex items-center gap-2">
    <RadioGroupItem id="cash" value="cash" />
    <Label htmlFor="cash">Efectivo</Label>
  </div>
  <div className="flex items-center gap-2">
    <RadioGroupItem id="online" value="online" disabled />
    <Label htmlFor="online">En línea (conecta tu cuenta)</Label>
  </div>
</RadioGroup>`,
      render: () => (
        <RadioGroup defaultValue="cash" className="w-auto">
          <div className="flex items-center gap-2">
            <RadioGroupItem id="method-cash" value="cash" />
            <Label htmlFor="method-cash">Efectivo</Label>
          </div>
          <div className="flex items-center gap-2">
            <RadioGroupItem id="method-online" value="online" disabled />
            <Label htmlFor="method-online">En línea (conecta tu cuenta)</Label>
          </div>
        </RadioGroup>
      ),
    },
  ],
  props: [
    { name: "value / defaultValue", type: "string", description: "Opción seleccionada (controlado / inicial), en `RadioGroup`." },
    { name: "onValueChange", type: "(value: string) => void", description: "Se dispara al elegir otra opción." },
    { name: "disabled", type: "boolean", default: "false", description: "En el grupo desactiva todo; en un ítem, solo esa opción." },
    { name: "orientation", type: '"horizontal" | "vertical"', description: "Solo afecta a la navegación por teclado; la disposición se cambia con `className`." },
    { name: "RadioGroupItem.value", type: "string", description: "Valor del ítem. Requerido." },
  ],
  choose: {
    when: ["Se elige una entre 2 y 5 opciones y conviene verlas todas."],
    instead: [
      { need: "Cada opción necesita una descripción", use: "radio-card-group" },
      { need: "Hay más de 5", use: "single-select" },
      { need: "Es encender o apagar", use: "switch" },
      { need: "El cambio se ve al instante, como un periodo", use: "segmented-control" },
    ],
  },
  guidelines: {
    do: ["Asocia cada ítem a un Label con `htmlFor`.", "Elige una opción por defecto cuando exista una razonable.", "Ordena las opciones de forma predecible (frecuencia, tamaño, alfabético)."],
  },
  related: ["checkbox", "switch", "select", "label", "magic-card"],
  visual: radioGroupVisual,
});
