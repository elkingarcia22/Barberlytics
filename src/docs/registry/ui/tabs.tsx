import * as React from "react";
import { BarChart3 } from "@/icons/glyphs/BarChart3";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { Clock } from "@/icons/glyphs/Clock";
import { NotebookPen } from "@/icons/glyphs/NotebookPen";
import { Wallet } from "@/icons/glyphs/Wallet";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger, type TabsVariant } from "@/components/ui/tabs";
import { defineEntry, definePlayground } from "../types";
import { tabsVisual } from "./visuals/displayVisuals";

const VARIANTS = ["view", "page"] as const;
const TAB_LABELS = ["Resumen", "Citas", "Notas", "Pagos", "Historial"];

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="rounded-lg border border-border/60 bg-surface px-4 py-3 text-[13px] text-text-secondary">{children}</div>;
}

const SECTIONS: Record<TabsVariant, { value: string; label: string; icon: typeof BarChart3; body: string }[]> = {
  view: [
    { value: "hoy", label: "Hoy", icon: Clock, body: "12 citas · $ 540.000 de ingresos." },
    { value: "semana", label: "Semana", icon: CalendarDays, body: "68 citas · $ 3,1 M de ingresos." },
    { value: "mes", label: "Mes", icon: BarChart3, body: "284 citas · $ 12,8 M de ingresos." },
  ],
  page: [
    { value: "resumen", label: "Resumen", icon: BarChart3, body: "Viene cada 3 semanas, casi siempre con Mateo." },
    { value: "visitas", label: "Visitas", icon: CalendarDays, body: "14 visitas desde 2024." },
    { value: "notas", label: "Notas", icon: NotebookPen, body: "Prefiere tijera arriba y degradado bajo." },
    { value: "pagos", label: "Pagos", icon: Wallet, body: "Paga en efectivo; no debe nada." },
  ],
};

function IconTabs({ variant }: { variant: TabsVariant }) {
  const sections = SECTIONS[variant];
  return (
    <Tabs defaultValue={sections[0].value} className="w-full max-w-lg">
      <TabsList variant={variant}>
        {sections.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} value={value}>
            <Icon className="size-4" /> {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {sections.map(({ value, body }) => (
        <TabsContent key={value} value={value}>
          <Panel>{body}</Panel>
        </TabsContent>
      ))}
    </Tabs>
  );
}

const STEPS = ["datos", "servicio", "pago"] as const;

function ControlledTabs() {
  const [step, setStep] = React.useState<string>("datos");
  const index = STEPS.indexOf(step as (typeof STEPS)[number]);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Tabs value={step} onValueChange={setStep}>
        <TabsList variant="page">
          <TabsTrigger value="datos">1. Datos</TabsTrigger>
          <TabsTrigger value="servicio">2. Servicio</TabsTrigger>
          <TabsTrigger value="pago">3. Pago</TabsTrigger>
        </TabsList>
        <TabsContent value="datos">
          <Panel>Nombre y celular del cliente.</Panel>
        </TabsContent>
        <TabsContent value="servicio">
          <Panel>Corte + barba con Mateo, 60 min.</Panel>
        </TabsContent>
        <TabsContent value="pago">
          <Panel>$ 60.000 al terminar la cita.</Panel>
        </TabsContent>
      </Tabs>
      <div className="flex justify-between">
        <Button variant="outline" size="sm" disabled={index === 0} onClick={() => setStep(STEPS[index - 1])}>
          Anterior
        </Button>
        <Button size="sm" disabled={index === STEPS.length - 1} onClick={() => setStep(STEPS[index + 1])}>
          Siguiente
        </Button>
      </div>
    </div>
  );
}

export const tabsEntry = defineEntry({
  id: "tabs",
  name: "Tabs",
  group: "ui",
  description:
    "Pestañas de Radix con un indicador que se desliza entre triggers gracias a `layoutId` de framer-motion. Dos variantes. `view` (por defecto, píldora blanca sobre la pista, texto primario) cambia de vista dentro de una sección. `page` (relleno primario, 40px) para las secciones principales de una página.",
  importPath: 'import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"',
  sourcePath: "src/components/ui/tabs.tsx",
  status: "stable",
  tags: ["radix", "framer-motion"],
  playground: definePlayground({
    controls: {
      variant: { type: "select", options: VARIANTS, default: "view" },
      count: { type: "number", label: "Pestañas", default: 3, min: 2, max: 5, step: 1 },
      disableLast: { type: "boolean", label: "Última deshabilitada", default: false },
    },
    render: ({ variant, count, disableLast }) => {
      const labels = TAB_LABELS.slice(0, count);
      return (
        <Tabs key={`${variant}-${count}`} defaultValue={labels[0]} className="w-full max-w-lg">
          <TabsList variant={variant as TabsVariant}>
            {labels.map((label, index) => (
              <TabsTrigger key={label} value={label} disabled={disableLast && index === labels.length - 1}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
          {labels.map((label) => (
            <TabsContent key={label} value={label}>
              <Panel>Contenido de «{label}».</Panel>
            </TabsContent>
          ))}
        </Tabs>
      );
    },
    code: ({ variant, count, disableLast }) => {
      const labels = TAB_LABELS.slice(0, count);
      const triggers = labels
        .map((label, index) => `    <TabsTrigger value="${label.toLowerCase()}"${disableLast && index === labels.length - 1 ? " disabled" : ""}>${label}</TabsTrigger>`)
        .join("\n");
      const contents = labels.map((label) => `  <TabsContent value="${label.toLowerCase()}">…</TabsContent>`).join("\n");
      return `<Tabs defaultValue="${labels[0].toLowerCase()}">
  <TabsList${variant !== "view" ? ` variant="${variant}"` : ""}>
${triggers}
  </TabsList>
${contents}
</Tabs>`;
    },
  }),
  examples: [
    {
      id: "view",
      title: "Variante view (por defecto)",
      description: "Píldora blanca con sombra sobre la pista; el texto activo se pinta en primario. Para alternar vistas dentro de una sección.",
      code: `<Tabs defaultValue="hoy">
  <TabsList>
    <TabsTrigger value="hoy"><Clock /> Hoy</TabsTrigger>
    <TabsTrigger value="semana"><CalendarDays /> Semana</TabsTrigger>
    <TabsTrigger value="mes"><BarChart3 /> Mes</TabsTrigger>
  </TabsList>
  <TabsContent value="hoy">…</TabsContent>
  …
</Tabs>`,
      render: () => <IconTabs variant="view" />,
    },
    {
      id: "page",
      title: "Variante page",
      description: "Relleno primario y 40px de alto, a juego con Input y Select. Para las secciones principales de una página.",
      code: `<Tabs defaultValue="resumen">
  <TabsList variant="page">
    <TabsTrigger value="resumen"><BarChart3 /> Resumen</TabsTrigger>
    <TabsTrigger value="visitas"><CalendarDays /> Visitas</TabsTrigger>
    …
  </TabsList>
  …
</Tabs>`,
      render: () => <IconTabs variant="page" />,
    },
    {
      id: "controlled",
      title: "Controlado desde fuera",
      description: "Con `value` y `onValueChange` los botones Anterior/Siguiente mueven el indicador igual que un clic.",
      code: `const [step, setStep] = React.useState("datos");

<Tabs value={step} onValueChange={setStep}>
  <TabsList variant="page">
    <TabsTrigger value="datos">1. Datos</TabsTrigger>
    <TabsTrigger value="servicio">2. Servicio</TabsTrigger>
    <TabsTrigger value="pago">3. Pago</TabsTrigger>
  </TabsList>
  …
</Tabs>
<Button onClick={() => setStep("servicio")}>Siguiente</Button>`,
      render: () => <ControlledTabs />,
    },
  ],
  props: [
    { name: "value / defaultValue", type: "string", description: "En `Tabs`. Pestaña activa controlada o inicial." },
    { name: "onValueChange", type: "(value: string) => void", description: "En `Tabs`. Se dispara al cambiar de pestaña." },
    { name: "variant", type: '"view" | "page"', default: '"view"', description: "En `TabsList`. Cambia la altura (36/40px), el radio y el estilo del indicador; los triggers lo leen por contexto." },
    { name: "value", type: "string", description: "En `TabsTrigger` y `TabsContent`. Debe coincidir entre ambos." },
    { name: "disabled", type: "boolean", description: "En `TabsTrigger`. Opacidad al 50% y sin eventos." },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "En `Tabs`. Cambia la navegación por teclado; los estilos están pensados para horizontal." },
  ],
  choose: {
    when: ["Se arma una pieza propia con pestañas y paneles."],
    instead: [
      { need: "Son las pestañas de una pantalla", use: "thema-tabs" },
      { need: "Elige un valor, no un panel", use: "segmented-control" },
    ],
  },
  guidelines: {
    do: ["Una sola `page` por pantalla; dentro de cada sección usa `view`.", "Mantén las etiquetas cortas (1–2 palabras) y, si llevan icono, en todas.", "Renderiza un `TabsContent` por cada trigger, con el mismo `value`."],
    dont: ["No anides dos niveles de Tabs con la misma variante.", "No pongas más de 5–6 pestañas; agrupa o usa Select."],
  },
  related: ["thema-tabs", "tabs-nav", "segmented-control"],
  visual: tabsVisual,
});
