import * as React from "react";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { ThumbsDown } from "@/icons/glyphs/ThumbsDown";
import { ThumbsUp } from "@/icons/glyphs/ThumbsUp";
import { MagicCard } from "@/components/ui/magic-card";
import { ThemaIcon } from "@/icons";
import type { Tone } from "@/lib/tone";
import { defineEntry, definePlayground } from "../types";
import { magicCardVisual } from "./visuals/brandVisuals";

const VARIANTS = ["primary", "ai"] as const;
const TONES = ["ninguno", "brand", "positive", "warning", "negative", "neutral"] as const;

interface ToneOption {
  id: string;
  tone: Tone;
  icon: React.ReactNode;
  title: string;
  hint: string;
}

const TONE_OPTIONS: ToneOption[] = [
  { id: "return", tone: "brand", icon: <ThemaIcon name="loyalClients" className="size-4" />, title: "Que vuelvan", hint: "Clientes que pasaron su ritmo." },
  { id: "birthday", tone: "positive", icon: <ThemaIcon name="award" className="size-4" />, title: "Cumpleaños", hint: "Un detalle la semana de su día." },
  { id: "review", tone: "warning", icon: <ThemaIcon name="star" className="size-4" />, title: "Reseña", hint: "Pedirla al día siguiente." },
];

function ToneOptions() {
  const [selected, setSelected] = React.useState("return");
  return (
    <div className="grid w-full max-w-xl gap-3 sm:grid-cols-3">
      {TONE_OPTIONS.map((option) => (
        <MagicCard
          key={option.id}
          tone={option.tone}
          isSelected={selected === option.id}
          onClick={() => setSelected(option.id)}
          contentClassName="flex-col items-start gap-2"
        >
          <span className="tone-reveal-chip flex size-8 items-center justify-center rounded-lg">{option.icon}</span>
          <span className="text-sm font-semibold">{option.title}</span>
          <span className="text-xs text-text-secondary">{option.hint}</span>
        </MagicCard>
      ))}
    </div>
  );
}

/** La del banco de pruebas: el control la pone elegida o no, y tocarla la cambia. */
function PressableCard({ isSelected = false, ...props }: React.ComponentProps<typeof MagicCard>) {
  const [selected, setSelected] = React.useState(isSelected);
  return <MagicCard {...props} isSelected={selected} aria-pressed={selected} onClick={() => setSelected((value) => !value)} />;
}

function YesNoPair() {
  const [answer, setAnswer] = React.useState<"yes" | "no" | null>(null);
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-3">
      <MagicCard isSelected={answer === "yes"} onClick={() => setAnswer("yes")} contentClassName="items-center gap-2">
        <ThumbsUp className="size-4" />
        <span className="text-sm font-medium">Sí</span>
      </MagicCard>
      <MagicCard isSelected={answer === "no"} onClick={() => setAnswer("no")} contentClassName="items-center gap-2">
        <ThumbsDown className="size-4" />
        <span className="text-sm font-medium">No</span>
      </MagicCard>
    </div>
  );
}

function AiCard() {
  const [selected, setSelected] = React.useState(false);
  return (
    <MagicCard variant="ai" isSelected={selected} onClick={() => setSelected((value) => !value)} className="w-72" contentClassName="flex-col gap-1.5">
      <span className="flex items-center gap-2 text-sm font-semibold">
        <Sparkles className="size-4" /> Generar con Clipper
      </span>
      <span className="text-xs text-text-secondary">Escribe la campaña a partir de tu meta.</span>
    </MagicCard>
  );
}

export const magicCardEntry = defineEntry({
  id: "magic-card",
  name: "MagicCard",
  group: "ui",
  description:
    "Tarjeta seleccionable con barrido de luz al pasar el cursor, leve elevación y un estado seleccionado que no mueve el contenido. Úsala cuando la persona elige una opción entre varias tarjetas (tipos de campaña, formas de avisar) o en pares sí/no.",
  importPath: 'import { MagicCard } from "@/components/ui/magic-card"',
  sourcePath: "src/components/ui/magic-card.tsx",
  status: "stable",
  tags: ["tone", "css-sweep"],
  playground: definePlayground({
    controls: {
      variant: { type: "select", options: VARIANTS, default: "primary" },
      tone: { type: "select", options: TONES, default: "ninguno" },
      isSelected: { type: "boolean", label: "Seleccionada", default: false },
      title: { type: "text", label: "Título", default: "Cumpleaños" },
    },
    render: ({ variant, tone, isSelected, title }) => (
      <PressableCard
        key={String(isSelected)}
        variant={variant as (typeof VARIANTS)[number]}
        tone={tone === "ninguno" ? undefined : (tone as Tone)}
        isSelected={isSelected}
        className="w-64"
        contentClassName="flex-col gap-1"
      >
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-xs text-text-secondary">Un detalle la semana de su día.</span>
      </PressableCard>
    ),
    code: ({ variant, tone, isSelected, title }) => {
      const attrs = [
        variant !== "primary" ? `variant="${variant}"` : "",
        tone !== "ninguno" ? `tone="${tone}"` : "",
        isSelected ? "isSelected" : "",
      ]
        .filter(Boolean)
        .join(" ");
      return `<MagicCard ${attrs ? `${attrs} ` : ""}onClick={select} contentClassName="flex-col gap-1">
  <span className="text-sm font-semibold">${title}</span>
  <span className="text-xs text-text-secondary">Un detalle la semana de su día.</span>
</MagicCard>`;
    },
  }),
  examples: [
    {
      id: "toned-set",
      title: "Conjunto con tonos",
      description: "Cada tarjeta se selecciona en su propio color; el chip revela el tono al pasar el cursor.",
      code: `const [selected, setSelected] = React.useState("return");

<MagicCard tone="brand" isSelected={selected === "return"} onClick={() => setSelected("return")} contentClassName="flex-col items-start gap-2">
  <span className="tone-reveal-chip flex size-8 items-center justify-center rounded-lg"><ThemaIcon name="loyalClients" className="size-4" /></span>
  <span className="text-sm font-semibold">Que vuelvan</span>
  <span className="text-xs text-text-secondary">Clientes que pasaron su ritmo.</span>
</MagicCard>
<MagicCard tone="positive" isSelected={selected === "birthday"} onClick={() => setSelected("birthday")}>…</MagicCard>
<MagicCard tone="warning" isSelected={selected === "review"} onClick={() => setSelected("review")}>…</MagicCard>`,
      render: () => <ToneOptions />,
    },
    {
      id: "yes-no",
      title: "Par sí / no",
      description: "Sin tono: la selección se pinta en azul de marca.",
      code: `const [answer, setAnswer] = React.useState<"yes" | "no" | null>(null);

<MagicCard isSelected={answer === "yes"} onClick={() => setAnswer("yes")} contentClassName="items-center gap-2">
  <ThumbsUp className="size-4" /> <span className="text-sm font-medium">Sí</span>
</MagicCard>
<MagicCard isSelected={answer === "no"} onClick={() => setAnswer("no")} contentClassName="items-center gap-2">
  <ThumbsDown className="size-4" /> <span className="text-sm font-medium">No</span>
</MagicCard>`,
      render: () => <YesNoPair />,
    },
    {
      id: "ai",
      title: "Variante IA",
      description: "Malla de color y anillo degradado al seleccionar. Reservada a la superficie de IA del producto.",
      code: `<MagicCard variant="ai" isSelected={selected} onClick={toggle} contentClassName="flex-col gap-1.5">
  <span className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="size-4" /> Generar con Clipper</span>
  <span className="text-xs text-text-secondary">Escribe la campaña a partir de tu meta.</span>
</MagicCard>`,
      render: () => <AiCard />,
    },
  ],
  props: [
    { name: "isSelected", type: "boolean", default: "false", description: "Pinta el borde, el fondo y el texto en el acento; el borde de 1.5px ya está reservado, así que el contenido no salta." },
    { name: "variant", type: '"primary" | "ai"', default: '"primary"', description: "La variante `ai` usa la malla degradada y el anillo de IA; ignora `tone`." },
    { name: "tone", type: "Tone", description: "Acento con el que se selecciona y hace hover (`brand`, `positive`, `warning`, `negative`, `neutral`, `ai`). Sin tono, azul de marca." },
    { name: "contentClassName", type: "string", description: "Clases del contenedor interno (`flex w-full`). Útil para apilar en columna." },
    { name: "...props", type: "React.HTMLAttributes<HTMLButtonElement>", description: "Se renderiza como <button type=\"button\">; acepta onClick, aria-*, etc." },
  ],
  choose: {
    when: ["Se elige entre pocas tarjetas y la elección merece destacarse."],
    instead: [
      { need: "Son opciones de un formulario normal", use: "radio-card-group" },
      { need: "La tarjeta solo informa", use: "card" },
      { need: "Son filas de una lista", use: "selectable-row" },
    ],
  },
  guidelines: {
    do: ["Usa `tone` cuando cada opción ya tiene su propio color en el producto.", "Deja el contenido corto: un icono, un título y una línea de ayuda.", "Mantén un solo elemento seleccionado por grupo (o usa un par sí/no)."],
    dont: ["No la uses como tarjeta informativa sin acción: para eso está Card.", "No combines `variant=\"ai\"` con `tone`; la variante lo ignora.", "No metas controles interactivos dentro: ya es un botón."],
  },
  related: ["card", "button", "radio-group"],
  visual: magicCardVisual,
});
