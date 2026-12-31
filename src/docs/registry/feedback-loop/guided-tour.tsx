import * as React from "react";
import { Button } from "@/components/ui/button";
import { GuidedTour, type TourStep } from "@/components/feedback-loop";
import { guidedTourVisual } from "./visuals";
import { defineEntry, definePlayground } from "../types";

const STEPS: TourStep[] = [
  { id: "hola", icon: "rocket", title: "La agenda cambió", description: "Tres cosas nuevas en un minuto. Sal cuando quieras con Escape." },
  { id: "filtros", icon: "filter", target: '[data-tour="demo-filtros"]', title: "Filtra lo que ves", description: "Los filtros recuerdan tu última elección." },
  {
    id: "crear",
    icon: "pointer",
    target: '[data-tour="demo-crear"]',
    advanceOnTargetClick: true,
    title: "Pruébalo tú",
    description: "Pulsa «Crear cita» para seguir: este paso avanza al tocar lo resaltado.",
  },
  { id: "fin", icon: "feedback", title: "¡Listo!", description: "Si algo no te convence, cuéntanoslo con el botón de comentarios." },
];

function TourDemo() {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" data-tour="demo-filtros">
          Filtros
        </Button>
        <Button data-tour="demo-crear">Crear cita</Button>
      </div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Lanzar el recorrido
      </Button>
      <GuidedTour steps={STEPS} open={open} onOpenChange={setOpen} />
    </div>
  );
}

const PLAYGROUND_STEPS: readonly TourStep[] = [
  { id: "hola", icon: "rocket", title: "La agenda cambió", description: "Tres cosas nuevas en un minuto." },
  { id: "barberos", icon: "filter", target: '[data-tour="pruebalo-barberos"]', title: "Filtra por barbero", description: "Kevin, Brayan o Jhon: la agenda recuerda tu elección." },
  { id: "cobrar", icon: "cashRegister", target: '[data-tour="pruebalo-cobrar"]', title: "Cobra desde la cita", description: "Sin salir del calendario." },
  { id: "crear", icon: "pointer", target: '[data-tour="pruebalo-crear"]', title: "Crea la siguiente", description: "Pulsa «Crear cita» cuando quieras." },
];

interface TourPlaygroundOptions {
  steps: number;
  withTargets: boolean;
  advanceOnTargetClick: boolean;
  next: string;
  finish: string;
}

/** Los pasos que piden los controles: cuántos, si señalan y si el último avanza al tocarlo. */
function playgroundSteps({ steps, withTargets, advanceOnTargetClick }: TourPlaygroundOptions): TourStep[] {
  const chosen = PLAYGROUND_STEPS.slice(0, steps).map((step) => (withTargets ? { ...step } : { ...step, target: undefined }));
  const last = chosen[chosen.length - 1];
  if (advanceOnTargetClick && last?.target) chosen[chosen.length - 1] = { ...last, advanceOnTargetClick: true };
  return chosen;
}

function TourPlayground(options: TourPlaygroundOptions) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="outline" data-tour="pruebalo-barberos">Kevin · Brayan · Jhon</Button>
        <Button size="sm" variant="outline" data-tour="pruebalo-cobrar">Cobrar</Button>
        <Button size="sm" data-tour="pruebalo-crear">Crear cita</Button>
      </div>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Lanzar el recorrido
      </Button>
      <GuidedTour
        steps={playgroundSteps(options)}
        open={open}
        onOpenChange={setOpen}
        labels={{ ...(options.next ? { next: options.next } : {}), ...(options.finish ? { finish: options.finish } : {}) }}
      />
    </div>
  );
}

export const guidedTourEntry = defineEntry({
  id: "guided-tour",
  name: "GuidedTour",
  group: "feedback-loop",
  description:
    "Recorrido de coachmarks: una tarjeta por paso con «Paso N de M», barra de progreso y el elemento del paso recortado del velo. Un anillo lo rodea. El recorte también deja pasar los clics, así que un paso puede avanzar cuando se pulsa lo resaltado. La tarjeta se coloca debajo, encima o acoplada abajo según el sitio, y vuelve a medirse con scroll y cambios de tamaño.",
  importPath: 'import { GuidedTour, type TourStep } from "@/components/feedback-loop"',
  sourcePath: "src/components/feedback-loop/GuidedTour.tsx",
  status: "beta",
  tags: ["onboarding", "coachmarks", "tour", "a11y"],
  playground: definePlayground({
    controls: {
      steps: { type: "number", label: "Pasos", default: 3, min: 1, max: 4, step: 1 },
      withTargets: { type: "boolean", label: "Señalan su objetivo", default: true },
      advanceOnTargetClick: { type: "boolean", label: "El último avanza al tocarlo", default: false },
      next: { type: "text", label: "labels.next", default: "Continuar" },
      finish: { type: "text", label: "labels.finish", default: "Finalizar" },
    },
    render: (values) => <TourPlayground {...values} />,
    code: (values) => {
      const steps = playgroundSteps(values)
        .map((step) => {
          const extra = `${step.target ? `, target: '${step.target}'` : ""}${step.advanceOnTargetClick ? ", advanceOnTargetClick: true" : ""}`;
          return `  { id: "${step.id}", icon: "${step.icon}", title: "${step.title}", description: "…"${extra} },`;
        })
        .join("\n");
      const labels = [values.next !== "Continuar" && `next: "${values.next}"`, values.finish !== "Finalizar" && `finish: "${values.finish}"`].filter(Boolean);
      return `const pasos: TourStep[] = [
${steps}
];

<GuidedTour steps={pasos} open={open} onOpenChange={setOpen}${labels.length ? ` labels={{ ${labels.join(", ")} }}` : ""} />`;
    },
  }),
  examples: [
    {
      id: "basic",
      title: "Recorrido con objetivos",
      description: "El segundo paso señala «Filtros»; el tercero espera a que pulses «Crear cita».",
      layout: "start",
      code: `const pasos: TourStep[] = [
  { id: "hola", icon: "rocket", title: "La agenda cambió", description: "…" },
  { id: "filtros", target: '[data-tour="filtros"]', title: "Filtra lo que ves", description: "…" },
  { id: "crear", target: '[data-tour="crear"]', advanceOnTargetClick: true, title: "Pruébalo tú", description: "…" },
]

<GuidedTour steps={pasos} open={open} onOpenChange={setOpen} onComplete={marcarVisto} />`,
      render: () => <TourDemo />,
    },
  ],
  props: [
    { name: "steps", type: "TourStep[]", description: "`{ id, title, description, icon?, target?, advanceOnTargetClick? }`. `target` es un selector CSS; admite una lista y gana el primero visible." },
    { name: "open / onOpenChange", type: "boolean / (open) => void", description: "Controlado. Cada apertura empieza en el primer paso." },
    { name: "onComplete", type: "() => void", description: "Solo al pulsar «Finalizar»; ✕, Escape o el velo cierran sin completar." },
    { name: "labels", type: "Partial<GuidedTourLabels>", description: "Textos de los botones y el formato de «Paso N de M»." },
  ],
  choose: {
    when: ["Se enseña por pasos algo nuevo sobre la propia pantalla."],
    instead: [
      { need: "Es una sola pista", use: "tooltip" },
      { need: "También se pide opinión", use: "feedback-campaign" },
      { need: "Son los pasos de una tarea", use: "stepper" },
    ],
  },
  guidelines: {
    do: [
      "Marca los objetivos con `data-tour` en vez de depender de clases de estilo.",
      "Cuatro o cinco pasos como mucho; el último, hacia la acción que quieres (el botón de feedback).",
      "Da objetivos alternativos (`nav, aside`) cuando el elemento cambia entre escritorio y móvil.",
    ],
    dont: ["No lo relances en cada visita: recuerda que se vio (ver FeedbackCampaign).", "No escondas información imprescindible solo en el recorrido."],
  },
  related: ["feedback-campaign", "feedback-launcher", "popover"],
  visual: guidedTourVisual,
});
