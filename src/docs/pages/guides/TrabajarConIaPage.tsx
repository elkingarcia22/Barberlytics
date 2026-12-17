import * as React from "react";
import { ThemaIcon, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { VisualStage } from "../../components/EntryVisuals";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { FileExplorer, PromptCard, type TreeEntry } from "./trabajo/WorkBits";
import { HooksTimeline, SkillsPicker, SourcesHub } from "./trabajo/AiScenes";

/**
 * Qué sabe la IA de este proyecto y de dónde lo saca. Todo está dentro del repo: las reglas, el
 * catálogo y los procedimientos. La página enseña cómo pedirle, qué hace sola y dónde vive cada cosa.
 */

/* ── Pedirle ───────────────────────────────────────────────────────────────────────────── */

const PROMPTS: readonly { prompt: string; note: string; pieces: string[] }[] = [
  {
    prompt: "Una tabla de los clientes que no vuelven hace dos meses, con filtro por barbero y selección para mandarles un SMS",
    note: "Una lista con filtros y acciones en lote",
    pieces: ["PageHeader", "TableShell", "FilterBar", "StatusBadge"],
  },
  {
    prompt: "Un panel para ver la cita de Andrés Gómez, cobrarla y pasar a la siguiente",
    note: "Un detalle que no saca de la agenda",
    pieces: ["SidePanelShell", "StatusBadge", "Button"],
  },
  {
    prompt: "El alta de un barbero nuevo en tres pasos: datos, horario y comisión",
    note: "Un formulario largo partido en pasos",
    pieces: ["DrawerShell", "Stepper", "Field"],
  },
  {
    prompt: "Las ventas de la semana de Mateo Ruiz, con cuántos cortes y cuántas barbas",
    note: "Cifras y una gráfica",
    pieces: ["PeriodNavigator", "MetricCard", "ChartShell"],
  },
];

function AskDemo() {
  const [index, setIndex] = React.useState(0);
  const current = PROMPTS[index];
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid gap-3">
        {PROMPTS.map((item, i) => (
          <PromptCard key={item.prompt} prompt={item.prompt} note={item.note} active={i === index} onSelect={() => setIndex(i)} />
        ))}
      </div>
      <VisualStage className="min-h-[320px] items-start lg:sticky lg:top-24 lg:self-start">
        <ol key={index} className="w-full space-y-4">
          {[
            { icon: "book" as IconName, text: "Lee AGENTS.md: las reglas." },
            { icon: "search" as IconName, text: "Lee entero ai-tools/CATALOG.md, una línea por componente." },
            { icon: "file" as IconName, text: "Abre solo las fichas que va a usar:" },
          ].map((row, i) => (
            <li key={row.text} className="dos-rise flex items-center gap-3 text-sm text-text-secondary" style={{ "--i": i * 2 } as React.CSSProperties}>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-surface text-primary shadow-premium">
                <ThemaIcon name={row.icon} className="size-4" />
              </span>
              {row.text}
            </li>
          ))}
          <li className="flex flex-wrap gap-1.5 pl-11">
            {current.pieces.map((piece, i) => (
              <code key={piece} className="dos-pop rounded-md bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] text-primary" style={{ animationDelay: `${600 + i * 160}ms` }}>
                {piece}
              </code>
            ))}
          </li>
          <li className="dos-rise flex items-center gap-3 text-sm font-medium text-text-primary" style={{ "--i": 9 } as React.CSSProperties}>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ThemaIcon name="check" className="size-4" />
            </span>
            Arma la pantalla y corre npm run check.
          </li>
        </ol>
      </VisualStage>
    </div>
  );
}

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
      node: <PromptBubble tone="good" text="Que el recepcionista pueda cambiar el horario de Santiago Pérez sin salir de la agenda" />,
      note: "Por la tarea y lo que se ve: la IA busca en el catálogo y elige la pieza que lo resuelve, con su color y su comportamiento.",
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
      note: "Qué cambia, para quién y qué no se toca. Así el cambio es pequeño y se revisa fácil.",
    },
  },
];

/* ── Dónde vive ────────────────────────────────────────────────────────────────────────── */

const TREE: readonly TreeEntry[] = [
  { path: "AGENTS.md", depth: 0, tag: "Reglas", tagTone: "info", detail: "Las reglas: qué librería, qué iconos, qué colores, qué no se toca y cómo se entrega. Las leen Cursor, Codex, Gemini y Claude." },
  { path: "CLAUDE.md", depth: 0, tag: "Mapa", tagTone: "info", detail: "Además, para Claude: el mapa del repo, dónde está cada cosa, las trampas conocidas y cómo cerrar un trabajo." },
  { path: "ai-tools/", depth: 0, folder: true, tag: "Generado", tagTone: "warn", detail: "El catálogo generado. Nunca se edita a mano: npm run catalog y npm run codemap." },
  { path: "ai-tools/CATALOG.md", depth: 1, detail: "El índice: una línea por componente, con para qué sirve y de dónde se importa. Lo único que se lee entero." },
  { path: "ai-tools/components/", depth: 1, folder: true, detail: "Una ficha por componente (<id>.md) con sus props, guías y ejemplos." },
  { path: "ai-tools/catalog.json", depth: 1, detail: "Lo mismo, para scripts. npm run check compara su huella con el registro y falla con «catalogo-viejo»." },
  { path: "ai-tools/CODEMAP.md", depth: 1, detail: "El mapa del producto: qué ruta monta qué pantalla, qué endpoints existen y qué exporta cada archivo." },
  { path: ".claude/", depth: 0, folder: true, detail: "Lo propio de Claude Code en este proyecto." },
  { path: ".claude/skills/", depth: 1, folder: true, tag: "Procedimientos", tagTone: "ok", detail: "Elegir componentes, nueva pantalla, revisar contra el sistema y documentar un componente." },
  { path: ".claude/settings.json", depth: 1, tag: "Avisos", tagTone: "ok", detail: "Los hooks: bloquear escrituras fuera de las reglas, avisar de trabajo pendiente y repasar al terminar." },
  { path: "scripts/check-design-system.mjs", depth: 0, detail: "La validación (npm run check)." },
  { path: "docs/", depth: 0, folder: true, detail: "Arquitectura, contrato de API (API_CONTRACT.md), theming, despliegue y las decisiones de diseño." },
];

/* ── Página ────────────────────────────────────────────────────────────────────────────── */

const ALL_PROMPTS = PROMPTS.map((item) => `«${item.prompt}»`).join("\n");

export function TrabajarConIaPage() {
  const groups: DosGroup[] = [
    {
      id: "pedir",
      label: "Pedirle",
      sections: [
        { id: "como-pedir", title: "Cómo pedirle", lead: "En español y por lo que se ve, no por el nombre de la pieza. Toca un pedido para ver qué hace con él.", content: <AskDemo /> },
        { id: "pedir-bien", title: "Pedir bien", lead: "Arrastra la línea o toca «Ver cómo se hace».", content: <DosCompare cases={CASES} /> },
      ],
    },
    {
      id: "sabe",
      label: "Lo que ya sabe",
      sections: [
        {
          id: "procedimientos",
          title: "Cuatro procedimientos",
          lead: "Escritos en .claude/skills/. Se activan solos según lo que pidas: no hay que nombrarlos.",
          content: <SkillsPicker />,
        },
      ],
    },
    {
      id: "fuentes",
      label: "De dónde lo saca",
      sections: [
        { id: "fuentes-mapa", title: "Sus fuentes", lead: "La IA no adivina: todo lo que sabe está en el repo. Toca una fuente.", content: <SourcesHub /> },
        { id: "avisos", title: "Los avisos automáticos", lead: "Hooks de Claude Code en .claude/settings.json. No dependen de que la IA se acuerde.", content: <HooksTimeline /> },
      ],
    },
    {
      id: "donde",
      label: "Dónde vive",
      sections: [{ id: "repo", title: "En el repositorio", lead: "Por si alguien de ingeniería lo busca. Toca un archivo.", content: <FileExplorer label="Archivos de la IA" entries={TREE} /> }],
    },
  ];

  return (
    <DosDocLayout
      title="Trabajar con la IA"
      lead="Qué sabe la IA del proyecto, de dónde lo saca y cómo pedirle una pantalla."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="sparkles" className="size-3.5" />}>Empezar</DosChip>
          <DosChip>Claude · Cursor · Codex · Gemini</DosChip>
        </>
      }
      actions={
        <>
          <CopyAction text={ALL_PROMPTS} label="Copiar los ejemplos" />
          <Button asChild>
            <a href="#/guides/como-usar">
              Las reglas <ThemaIcon name="arrowRight" />
            </a>
          </Button>
        </>
      }
      groups={groups}
    />
  );
}
