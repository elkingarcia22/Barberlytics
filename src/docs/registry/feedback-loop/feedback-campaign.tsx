import * as React from "react";
import { Button } from "@/components/ui/button";
import { FeedbackCampaign, FEEDBACK_LAUNCHER_TARGET, campaignKey, type FeedbackCampaignConfig } from "@/components/feedback-loop";
import { feedbackCampaignVisual } from "./visuals";
import { defineEntry, definePlayground } from "../types";

const DEMO: FeedbackCampaignConfig = {
  id: "demo-doc",
  name: "Calendario nuevo",
  sections: [
    { value: "general", label: "Impresión general" },
    { value: "falta", label: "Algo que falta" },
  ],
  tour: [
    { id: "hola", icon: "rocket", title: "Lanzamos algo nuevo", description: "Recórrelo y dinos qué cambiarías." },
    { id: "boton", icon: "feedback", target: FEEDBACK_LAUNCHER_TARGET, title: "Tu opinión, aquí", description: "Este botón te acompaña en todas las páginas." },
  ],
};

function CampaignDemo() {
  const [mounted, setMounted] = React.useState(false);
  const reset = () => {
    try {
      window.localStorage.removeItem(campaignKey(DEMO.id, "tour"));
      window.localStorage.removeItem(campaignKey(DEMO.id, "opened"));
    } catch {
      /* sin almacenamiento no hay nada que borrar */
    }
    setMounted(false);
    window.setTimeout(() => setMounted(true), 0);
  };
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={() => setMounted((value) => !value)} variant={mounted ? "outline" : "default"}>
        {mounted ? "Quitar la campaña" : "Montar la campaña"}
      </Button>
      <Button variant="ghost" onClick={reset}>
        Empezar como nuevo
      </Button>
      {mounted && <FeedbackCampaign campaign={DEMO} context="Calendario" onSubmit={() => new Promise((resolve) => window.setTimeout(resolve, 600))} />}
    </div>
  );
}

const PLAYGROUND_ID = "doc-pruebalo-campana";

interface CampaignPlaygroundOptions {
  name: string;
  context: string;
  withTour: boolean;
  autoStartTour: boolean;
  sections: number;
}

const PLAYGROUND_SECTIONS = [
  { value: "agenda", label: "Calendario y agenda" },
  { value: "cobro", label: "Cobro" },
  { value: "clientes", label: "Clientes" },
  { value: "falta", label: "Algo que falta" },
];

function playgroundCampaign({ name, withTour, sections }: CampaignPlaygroundOptions): FeedbackCampaignConfig {
  return {
    id: PLAYGROUND_ID,
    name: name || "Campaña",
    sections: PLAYGROUND_SECTIONS.slice(0, sections),
    tour: withTour
      ? [
          { id: "hola", icon: "rocket", title: `Estrenamos: ${name || "algo nuevo"}`, description: "Recórrelo y dinos qué cambiarías." },
          { id: "boton", icon: "feedback", target: FEEDBACK_LAUNCHER_TARGET, title: "Tu opinión, aquí", description: "Este botón te acompaña en todas las páginas." },
        ]
      : undefined,
  };
}

/** Lanza la campaña con los valores elegidos, siempre como la primera vez. */
function CampaignPlayground(options: CampaignPlaygroundOptions) {
  const [round, setRound] = React.useState(0);
  const startTour = React.useRef<(() => void) | null>(null);
  const launch = () => {
    try {
      window.localStorage.removeItem(campaignKey(PLAYGROUND_ID, "tour"));
      window.localStorage.removeItem(campaignKey(PLAYGROUND_ID, "opened"));
    } catch {
      /* sin almacenamiento no hay nada que borrar */
    }
    setRound((value) => value + 1);
  };
  const mounted = round > 0;
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={launch}>{mounted ? "Lanzar de nuevo" : "Lanzar la campaña"}</Button>
        {mounted && options.withTour && !options.autoStartTour && (
          <Button variant="secondary" onClick={() => startTour.current?.()}>
            Ver el recorrido
          </Button>
        )}
        {mounted && (
          <Button variant="ghost" onClick={() => setRound(0)}>
            Quitar
          </Button>
        )}
      </div>
      {mounted && <span className="text-xs text-text-muted">El botón está en la esquina de la ventana.</span>}
      {mounted && (
        <FeedbackCampaign
          key={round}
          campaign={playgroundCampaign(options)}
          context={options.context || undefined}
          autoStartTour={options.autoStartTour}
          startTourRef={startTour}
          onSubmit={() => new Promise<void>((resolve) => window.setTimeout(resolve, 600))}
        />
      )}
    </div>
  );
}

export const feedbackCampaignEntry = defineEntry({
  id: "feedback-campaign",
  name: "FeedbackCampaign",
  group: "feedback-loop",
  description:
    "El circuito completo para pedir feedback masivo sobre algo recién lanzado: recorrido guiado la primera vez, botón flotante en todas las páginas y panel de comentarios. Recuerda por campaña —en el navegador— si ya se vio el recorrido y si ya se abrió el panel; una campaña con otro `id` empieza de cero. En la app lo monta `FeedbackHost` (src/features/feedback), que añade página, campaña y persona y lo envía a `POST /feedback`, donde una función de Vercel lo guarda en la hoja de Google de la campaña y un cron semanal lo resume con Claude (docs/FEEDBACK_LOOP.md).",
  importPath: 'import { FeedbackCampaign, type FeedbackCampaignConfig } from "@/components/feedback-loop"',
  sourcePath: "src/components/feedback-loop/FeedbackCampaign.tsx",
  status: "beta",
  tags: ["feedback", "campaña", "onboarding", "composición"],
  playground: definePlayground({
    controls: {
      name: { type: "text", label: "Nombre", default: "Agenda nueva" },
      context: { type: "text", label: "Página (context)", default: "Calendario" },
      withTour: { type: "boolean", label: "Con recorrido", default: true },
      autoStartTour: { type: "boolean", label: "autoStartTour", default: true },
      sections: { type: "number", label: "Secciones", default: 3, min: 1, max: 4, step: 1 },
    },
    render: (values) => <CampaignPlayground {...values} />,
    code: (values) => {
      const campaign = playgroundCampaign(values);
      const sections = campaign.sections.map((section) => `{ value: "${section.value}", label: "${section.label}" }`).join(", ");
      const tour = campaign.tour
        ? `,
  tour: [
    { id: "hola", icon: "rocket", title: "Estrenamos: ${values.name}", description: "…" },
    { id: "boton", icon: "feedback", target: FEEDBACK_LAUNCHER_TARGET, title: "Tu opinión, aquí", description: "…" },
  ]`
        : "";
      return `const campana: FeedbackCampaignConfig = {
  id: "agenda-2026-12",
  name: "${values.name}",
  sections: [${sections}]${tour},
};

<FeedbackCampaign
  campaign={campana}
  context="${values.context}"${values.autoStartTour ? "" : "\n  autoStartTour={false}\n  startTourRef={startTour}"}
  onSubmit={enviar}
/>`;
    },
  }),
  examples: [
    {
      id: "live",
      title: "Campaña montada",
      description: "Al montarla sale el recorrido y el botón aparece en la esquina de la ventana (es fijo, no vive en este marco).",
      code: `const campana: FeedbackCampaignConfig = {
  id: "rediseno-2026-09",
  name: "Rediseño",
  sections: [{ value: "general", label: "Impresión general" }],
  tour: [
    { id: "hola", icon: "rocket", title: "Lanzamos algo nuevo", description: "…" },
    { id: "boton", icon: "feedback", target: FEEDBACK_LAUNCHER_TARGET, title: "Tu opinión, aquí", description: "…" },
  ],
}

<FeedbackCampaign campaign={campana} context="Métricas" onSubmit={enviar} />`,
      render: () => <CampaignDemo />,
    },
  ],
  props: [
    { name: "campaign", type: "FeedbackCampaignConfig", description: "`{ id, name, sections, tour? }`. El `id` separa respuestas y memoria." },
    { name: "context", type: "string", description: "La página actual; se enseña en el panel." },
    { name: "onSubmit", type: "(values) => Promise<void> | void", description: "Recibe sección y comentario; quien monta añade lo demás." },
    { name: "autoStartTour", type: "boolean", default: "true", description: "Lanza el recorrido la primera vez." },
    { name: "tourDelayMs", type: "number", default: "700", description: "Espera antes del recorrido, para que la pantalla termine de pintarse." },
    { name: "startTourRef", type: "Ref<(() => void) | null>", description: "Recibe una función para relanzar el recorrido desde otro sitio." },
    { name: "dialogOpen", type: "boolean", description: "El diálogo, controlado desde fuera: deja que otra entrada abra este mismo diálogo." },
    { name: "onDialogOpenChange", type: "(open: boolean) => void", description: "Avisa al abrirse y al cerrarse. Va junto a `dialogOpen`." },
    { name: "dialogLabels", type: "Partial<FeedbackDialogLabels>", description: "Textos del diálogo que quieras cambiar." },
    { name: "tourLabels", type: "Partial<GuidedTourLabels>", description: "Textos del recorrido que quieras cambiar." },
  ],
  choose: {
    when: ["Se lanzó algo nuevo y se pide opinión a todo el equipo."],
    instead: [
      { need: "Solo se explica cómo funciona", use: "guided-tour" },
      { need: "Basta con el formulario", use: "feedback-dialog" },
    ],
  },
  guidelines: {
    // voz-ignora: nombre propio (FEEDBACK_LAUNCHER_TARGET es una constante del código)
    do: ["Cambia el `id` al lanzar otra cosa: así todos ven el nuevo recorrido.", "Apunta el último paso al botón con `FEEDBACK_LAUNCHER_TARGET`."],
    dont: ["No montes dos campañas a la vez: habría dos botones en la misma esquina."],
  },
  related: ["guided-tour", "feedback-launcher", "feedback-dialog"],
  visual: feedbackCampaignVisual,
});
