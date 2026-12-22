import { ThemaIcon } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { CopyAction } from "../dos/DosDocLayout";
import { AiContext } from "./trabajo/AiContext";
import { AiHero } from "./trabajo/AiHero";
import { ASKS } from "./trabajo/aiAsks";
import { FromOutside } from "./trabajo/FromOutside";
import { HooksTimeline, SkillsPicker } from "./trabajo/AiScenes";
import { GuideMobilePart, GuideNext, GuidePart } from "./trabajo/GuidePart";

/**
 * «Trabajar con la IA»: qué sabe la IA del proyecto, de dónde lo saca y cómo pedirle una pantalla.
 * No usa el molde de las fichas: es un recorrido de arriba abajo. La portada escribe un pedido y
 * arma la pantalla con las piezas del catálogo; debajo, lo que lee como una pila de capas.
 */

function PromptBubble({ text, tone }: { text: string; tone: "bad" | "good" }) {
  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="rounded-2xl border border-border/60 bg-surface p-4 text-sm leading-relaxed text-text-primary shadow-premium">
        <ThemaIcon name="chat" className={cn("mb-2 size-4", tone === "good" ? "text-primary" : "text-text-muted")} />
        «{text}»
      </div>
    </div>
  );
}

const CASES: readonly DosCase[] = [
  {
    title: "Pedir por lo que se ve",
    bad: {
      node: <PromptBubble tone="bad" text="Hazme un div con fondo azul, un modal con tres inputs y un botón verde que guarde" />,
      note: "Por piezas y colores: la IA obedece y dibuja a mano lo que el sistema ya tiene. Sale un modal donde tocaba un drawer y colores fuera del tema.",
    },
    good: {
      node: <PromptBubble tone="good" text="Que recepción pueda cambiar el horario de Santiago Pérez sin salir de la agenda" />,
      note: "Por la tarea y lo que se ve. La IA busca en el catálogo y elige la pieza que lo resuelve, con su color y su comportamiento.",
    },
  },
  {
    title: "Decir lo que importa",
    bad: {
      node: <PromptBubble tone="bad" text="Mejora la pantalla de clientes" />,
      note: "Sin qué ni para quién: cambia lo que le parece y lo que no se pidió.",
    },
    good: {
      node: <PromptBubble tone="good" text="En Clientes, que Carlos Rojas se vea arriba si lleva más de 45 días sin venir, y deja el resto igual" />,
      note: "Qué cambia, para quién y qué no se toca. Así el cambio es pequeño y se revisa en un momento.",
    },
  },
];

const ALL_PROMPTS = ASKS.map((item) => `«${item.prompt}»`).join("\n");

export function TrabajarConIaPage() {
  return (
    <article className="space-y-24 pb-16">
      <AiHero
        actions={
          <>
            <CopyAction text={ALL_PROMPTS} label="Copiar los ejemplos" />
            <Button asChild variant="ghost">
              <a href="#/guides/como-usar">
                Las reglas <ThemaIcon name="arrowRight" />
              </a>
            </Button>
          </>
        }
      />

      <GuidePart id="lee" n="01 — Lo que lee" title="Seis capas antes de tocar nada" lead="Al fondo, lo que vale siempre; delante, tu pedido. Nada se adivina: todo está en el repo.">
        <AiContext />
      </GuidePart>

      <GuidePart id="pedir" n="02 — Pedir bien" title="Haz y evita" lead="Arrastra la línea o toca «Ver cómo se hace».">
        <DosCompare cases={CASES} />
      </GuidePart>

      <GuidePart id="sola" n="03 — Lo que hace sola" title="Procedimientos" lead="Se activan según lo que pidas: no hay que nombrarlos.">
        <SkillsPicker />
      </GuidePart>

      <GuidePart id="avisos" n="04 — Los avisos" title="No depende de que se acuerde" lead="Hooks de Claude Code en .claude/settings.json.">
        <HooksTimeline />
      </GuidePart>

      <GuidePart id="fuera" n="05 — Desde otro proyecto" title="Usar Vaho desde fuera" lead="Dos puertas al mismo catálogo: una con archivos y otra con preguntas.">
        <FromOutside />
      </GuidePart>

      <GuideMobilePart n="06" />

      <GuideNext
        links={[
          { icon: "book", title: "Cómo usar el sistema", text: "Las seis reglas.", href: "#/guides/como-usar" },
          { icon: "rocket", title: "Flujo de trabajo", text: "Del archivo al enlace.", href: "#/guides/flujo-de-trabajo" },
          { icon: "layers", title: "Los componentes", text: "Las piezas con las que se arma todo.", href: "#/" },
        ]}
      />
    </article>
  );
}
