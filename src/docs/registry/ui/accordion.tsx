import * as React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { defineEntry, definePlayground } from "../types";
import { accordionVisual } from "./visuals/structureVisuals";

const FAQ = [
  { id: "cancel", question: "¿Puedo cancelar?", answer: "Hasta 2 horas antes de la cita." },
  { id: "late", question: "¿Y si llego tarde?", answer: "Te esperamos 10 minutos." },
  { id: "payment", question: "¿Cómo pago?", answer: "Efectivo, tarjeta o transferencia." },
] as const;

function FaqItems() {
  return (
    <>
      {FAQ.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </>
  );
}

function ControlledAccordion() {
  const [open, setOpen] = React.useState<string[]>(["cancel"]);
  return (
    <div className="w-full space-y-3">
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen(FAQ.map((item) => item.id))}>
          Abrir todo
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen([])}>
          Cerrar todo
        </Button>
      </div>
      <Accordion type="multiple" value={open} onValueChange={setOpen}>
        <FaqItems />
      </Accordion>
    </div>
  );
}

export const accordionEntry = defineEntry({
  id: "accordion",
  name: "Accordion",
  group: "ui",
  description:
    "Lista de secciones plegables con un encabezado que muestra u oculta su contenido. Úsalo para preguntas frecuentes, ajustes agrupados o cualquier contenido largo que no hace falta ver de golpe.",
  importPath: 'import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion"',
  sourcePath: "src/components/ui/accordion.tsx",
  status: "stable",
  tags: ["radix"],
  playground: definePlayground({
    controls: {
      type: { type: "select", options: ["single", "multiple"], default: "single" },
      collapsible: { type: "boolean", label: "Colapsable (solo single)", default: true },
      disabled: { type: "boolean", default: false },
    },
    layout: "stretch",
    render: ({ type, collapsible, disabled }) =>
      type === "multiple" ? (
        <Accordion type="multiple" disabled={disabled} defaultValue={["cancel"]}>
          <FaqItems />
        </Accordion>
      ) : (
        <Accordion type="single" collapsible={collapsible} disabled={disabled} defaultValue="cancel">
          <FaqItems />
        </Accordion>
      ),
    code: ({ type, collapsible, disabled }) => {
      const attrs = [
        `type="${type}"`,
        type === "single" && collapsible ? "collapsible" : "",
        disabled ? "disabled" : "",
        type === "multiple" ? 'defaultValue={["cancel"]}' : 'defaultValue="cancel"',
      ]
        .filter(Boolean)
        .join(" ");
      return `<Accordion ${attrs}>
  <AccordionItem value="cancel">
    <AccordionTrigger>¿Puedo cancelar?</AccordionTrigger>
    <AccordionContent>Hasta 2 horas antes de la cita.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="late">…</AccordionItem>
  <AccordionItem value="payment">…</AccordionItem>
</Accordion>`;
    },
  }),
  examples: [
    {
      id: "single",
      title: "Una sección a la vez",
      description: "`type=\"single\"` con `collapsible` permite cerrar la sección abierta.",
      layout: "stretch",
      code: `<Accordion type="single" collapsible defaultValue="payment">
  <AccordionItem value="cancel">
    <AccordionTrigger>¿Puedo cancelar?</AccordionTrigger>
    <AccordionContent>Hasta 2 horas antes de la cita.</AccordionContent>
  </AccordionItem>
  <AccordionItem value="payment">
    <AccordionTrigger>¿Cómo pago?</AccordionTrigger>
    <AccordionContent>Efectivo, tarjeta o transferencia.</AccordionContent>
  </AccordionItem>
</Accordion>`,
      render: () => (
        <Accordion type="single" collapsible defaultValue="payment">
          <FaqItems />
        </Accordion>
      ),
    },
    {
      id: "multiple",
      title: "Varias abiertas",
      description: "Con `type=\"multiple\"` cada sección se abre y cierra de forma independiente.",
      layout: "stretch",
      code: `<Accordion type="multiple" defaultValue={["cancel", "payment"]}>
  <AccordionItem value="cancel">…</AccordionItem>
  <AccordionItem value="late">…</AccordionItem>
  <AccordionItem value="payment">…</AccordionItem>
</Accordion>`,
      render: () => (
        <Accordion type="multiple" defaultValue={["cancel", "payment"]}>
          <FaqItems />
        </Accordion>
      ),
    },
    {
      id: "controlled",
      title: "Controlado",
      description: "El estado vive fuera: útil para botones de «abrir todo» o para sincronizar con la URL.",
      layout: "stretch",
      code: `const [open, setOpen] = React.useState<string[]>(["cancel"]);

<Button size="sm" variant="outline" onClick={() => setOpen(["cancel", "late", "payment"])}>Abrir todo</Button>
<Button size="sm" variant="ghost" onClick={() => setOpen([])}>Cerrar todo</Button>

<Accordion type="multiple" value={open} onValueChange={setOpen}>
  …
</Accordion>`,
      render: () => <ControlledAccordion />,
    },
  ],
  props: [
    { name: "type", type: '"single" | "multiple"', description: "Si solo una sección puede estar abierta o varias a la vez." },
    { name: "collapsible", type: "boolean", default: "false", description: "En modo single, permite cerrar la sección abierta haciendo clic de nuevo." },
    { name: "value / defaultValue", type: "string | string[]", description: "La sección abierta, o las abiertas con `multiple`. Usa `value` + `onValueChange` para controlarlo." },
    { name: "onValueChange", type: "(value) => void", description: "Se dispara cuando cambia la sección abierta." },
    { name: "disabled", type: "boolean", default: "false", description: "Desactiva todos los triggers." },
    { name: "AccordionItem.value", type: "string", description: "Identificador único de la sección (obligatorio)." },
  ],
  choose: {
    when: ["Varias secciones seguidas que se leen de a una: preguntas, ajustes."],
    instead: [
      { need: "Es un solo bloque que se pliega", use: "collapsible" },
      { need: "Se cambia entre vistas", use: "thema-tabs" },
      { need: "Es una sección de un cajón: usa `collapsible`", use: "drawer-section" },
    ],
  },
  guidelines: {
    do: ["Redacta los encabezados como preguntas o títulos cortos que anticipen el contenido.", "Abre por defecto la sección más relevante si quien entra la necesita de inmediato.", "Usa `multiple` cuando la persona compara información entre secciones."],
    dont: ["No escondas en un acordeón contenido crítico o acciones primarias.", "No anides acordeones dentro de acordeones."],
  },
  related: ["tabs", "card"],
  visual: accordionVisual,
});
