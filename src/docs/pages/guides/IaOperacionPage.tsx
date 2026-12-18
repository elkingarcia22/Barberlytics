import * as React from "react";
import { toast } from "sonner";
import { AIButton, AILoader, AiGeneratedBadge } from "@/components/ai-interaction";
import { AttentionStrip } from "@/components/feedback";
import { ResourceDayGrid, type ScheduleEvent, type ScheduleResource } from "@/components/scheduling";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../components/CodeBlock";
import { VisualStage } from "../../components/EntryVisuals";
import { DosCompare, type DosCase } from "../dos/DosCompare";
import type { DosGroup } from "../dos/DosDocLayout";
import { DemoScreen, PatternPage, RuleRows, Sketch } from "./patrones/kit";

const at = (hour: number, minute = 0) => new Date(2026, 11, 18, hour, minute);
const DAY = at(0);
const NOW = at(9, 20);
const HOURS = [{ start: "09:00", end: "14:00" }];
const RESOURCES: readonly ScheduleResource[] = [
  { id: "mateo", name: "Mateo Ruiz", workingHours: HOURS },
  { id: "daniela", name: "Daniela Osorio", workingHours: HOURS },
];
const EVENTS: readonly ScheduleEvent[] = [
  { id: "a", resourceId: "mateo", start: at(9), end: at(10), title: "Andrés Gómez", subtitle: "Corte y barba", tone: "info" },
  { id: "b", resourceId: "mateo", start: at(10, 30), end: at(11, 15), title: "Julián Mora", subtitle: "Fade", tone: "primary" },
  { id: "c", resourceId: "daniela", start: at(9, 30), end: at(10, 15), title: "Carlos Rojas", subtitle: "Corte clásico", tone: "primary" },
  { id: "d", resourceId: "daniela", start: at(12), end: at(12, 45), title: "Felipe Moreno", subtitle: "Corte clásico", tone: "primary" },
];
/** A dónde iría cada cita para que Mateo no tenga huecos y Daniela pueda salir antes. */
const MOVES: Readonly<Record<string, { start: Date; end: Date }>> = { b: { start: at(10), end: at(10, 45) }, d: { start: at(10, 15), end: at(11) } };
const MOVED = EVENTS.map((event) => ({ ...event, ...MOVES[event.id] }));
const PROPOSED: readonly ScheduleEvent[] = [
  ...EVENTS.map((event) => ({ ...event, faded: event.id in MOVES })),
  ...MOVED.filter((event) => event.id in MOVES).map((event) => ({ ...event, id: `${event.id}-p`, ghost: true, badge: { label: "Propuesta", tone: "primary" as const } })),
];

type Phase = "idle" | "thinking" | "proposed" | "applied";
const THINKING_MS = 1200;

/** La IA propone sobre la propia agenda; nada se mueve hasta que alguien toca «Aplicar». */
function ProposalDemo() {
  const [phase, setPhase] = React.useState<Phase>("idle");
  React.useEffect(() => {
    if (phase !== "thinking") return;
    const timer = window.setTimeout(() => setPhase("proposed"), THINKING_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);
  const events = phase === "proposed" ? PROPOSED : phase === "applied" ? MOVED : EVENTS;
  return (
    <DemoScreen>
      <div aria-live="polite">
        {phase === "proposed" ? (
          <AttentionStrip label="Propuesta de Clipper" icon={Sparkles} tone="brand" title="Mover 2 citas cierra dos huecos" detail="Julián a las 10:00 y Felipe a las 10:15. Nadie ha sido avisado.">
            <Button size="sm" variant="ghost" onClick={() => setPhase("idle")}>
              Descartar
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setPhase("applied");
                toast.success("2 citas movidas", { action: { label: "Deshacer", onClick: () => setPhase("idle") } });
              }}
            >
              Aplicar
            </Button>
          </AttentionStrip>
        ) : (
          <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-secondary">{phase === "applied" ? "Agenda sin huecos. Falta avisar a los dos clientes." : "Hay huecos entre citas que nadie va a tomar."}</p>
            {phase === "applied" ? (
              <Button size="sm" variant="outline" onClick={() => setPhase("idle")}>
                Volver a empezar
              </Button>
            ) : (
              <AIButton size="sm" variant="secondary" loading={phase === "thinking"} label={phase === "thinking" ? "Buscando…" : "Cerrar huecos"} onClick={() => setPhase("thinking")} />
            )}
          </div>
        )}
      </div>
      <ResourceDayGrid date={DAY} resources={RESOURCES} events={events} now={NOW} startHour={9} endHour={13} height="30rem" />
    </DemoScreen>
  );
}

const DRAFT = "Hola, Julián. Hace seis semanas que no te vemos. Mateo tiene el viernes a las 10:00. ¿Te lo aparto?";

function DraftDemo() {
  const [phase, setPhase] = React.useState<"empty" | "thinking" | "draft">("empty");
  const [text, setText] = React.useState("");
  React.useEffect(() => {
    if (phase !== "thinking") return;
    const timer = window.setTimeout(() => {
      setText(DRAFT);
      setPhase("draft");
    }, THINKING_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);
  return (
    <VisualStage className="min-h-[340px]">
      <div className="w-full max-w-lg space-y-4 rounded-2xl border border-border/60 bg-surface p-5 shadow-premium">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-semibold text-text-primary">
            Mensaje para Julián Mora
            {phase === "draft" && <AiGeneratedBadge />}
          </p>
          {phase === "draft" && <AIButton size="xs" variant="secondary" label="Otra versión" onClick={() => setPhase("thinking")} />}
        </div>
        {phase === "thinking" ? <AILoader label="Escribiendo el borrador" /> : <Textarea rows={4} value={text} onChange={(event) => setText(event.target.value)} aria-label="Mensaje" placeholder="Escribe el mensaje o pide un borrador" />}
        <div className="flex flex-wrap justify-end gap-2">
          {phase !== "draft" && <AIButton size="sm" variant="secondary" label="Escribir borrador" disabled={phase === "thinking"} onClick={() => setPhase("thinking")} />}
          <Button size="sm" disabled={phase === "thinking" || text.trim() === ""} onClick={() => toast.success("Mensaje enviado")}>
            Aprobar y enviar
          </Button>
        </div>
      </div>
    </VisualStage>
  );
}

const CHOOSE = [
  { name: "Cambia algo que ya se ve", text: "Propuesta fantasma, pintada en su sitio: mover citas, llenar un hueco, repartir turnos." },
  { name: "Escribe algo para alguien", text: "Borrador que se edita y se aprueba: un mensaje, una respuesta a una reseña." },
  { name: "Señala algo del día", text: "Un aviso con su acción, en Por atender. Si sale de una regla, no se marca como IA." },
  { name: "Una pregunta abierta", text: "El chat de Clipper, en su panel al lado. No se mete en medio de la pantalla." },
];

const PRINCIPLES = [
  { name: "Propone, no ejecuta", text: "Nada cambia ni sale hacia un cliente hasta que una persona lo acepta." },
  { name: "Se ve distinto de lo real", text: "Borde discontinuo y translúcido. Lo que se movería se apaga, no desaparece." },
  { name: "Dice qué cambia", text: "Cuántas citas, a qué hora y si alguien fue avisado. No «optimicé tu agenda»." },
  { name: "Descartar pesa igual", text: "Los dos botones juntos y sin pedir motivos." },
  { name: "La marca se queda", text: "El orbe de Clipper junto a lo que escribió la IA, aunque después se edite." },
];

function GhostSketch({ real }: { real: boolean }) {
  return (
    <Sketch>
      <div className="rounded-xl border border-border/60 bg-muted/60 p-3 text-sm text-text-primary">10:00 · Andrés Gómez</div>
      <div className={cn("rounded-xl border p-3 text-sm text-text-primary", real ? "border-border/60 bg-muted/60" : "border-dashed border-primary/60 bg-primary/5")}>
        11:00 · Julián Mora
        {!real && <span className="ml-2 text-xs font-medium text-primary">Propuesta</span>}
      </div>
      {!real && (
        <div className="flex justify-end gap-2">
          <Button size="sm" variant="ghost">Descartar</Button>
          <Button size="sm">Aplicar</Button>
        </div>
      )}
    </Sketch>
  );
}

const RULES: readonly DosCase[] = [
  {
    title: "Primero se propone",
    bad: { note: "La cita ya se movió y parece una más: nadie sabe qué tocó la IA.", node: <GhostSketch real /> },
    good: { note: "Discontinua y con su nombre; se aplica o se descarta.", node: <GhostSketch real={false} /> },
  },
  {
    title: "Se dice qué cambia",
    bad: {
      note: "Promete sin contar qué va a pasar.",
      node: <div className="w-[560px]"><AttentionStrip label="Propuesta" icon={Sparkles} tone="brand" title="¡Agenda optimizada con IA!" detail="Mejoramos tu día."><Button size="sm">Genial</Button></AttentionStrip></div>,
    },
    good: {
      note: "Cuántas, a qué hora y qué falta.",
      node: <div className="w-[560px]"><AttentionStrip label="Propuesta" icon={Sparkles} tone="brand" title="Mover 2 citas cierra dos huecos" detail="Nadie ha sido avisado todavía."><Button size="sm" variant="ghost">Descartar</Button><Button size="sm">Aplicar</Button></AttentionStrip></div>,
    },
  },
];

const CODE = `// La propuesta se pinta en la misma agenda: ghost lo que entraría, faded lo que se movería
const eventos = propuesta
  ? [...citas.map((c) => ({ ...c, faded: propuesta.mueve.has(c.id) })), ...propuesta.citas.map((c) => ({ ...c, ghost: true }))]
  : citas;

{propuesta && (
  <AttentionStrip icon={Sparkles} tone="brand" label="Propuesta de Clipper"
    title="Mover 2 citas cierra dos huecos" detail="Nadie ha sido avisado.">
    <Button size="sm" variant="ghost" onClick={descartar}>Descartar</Button>
    <Button size="sm" onClick={aplicar}>Aplicar</Button>
  </AttentionStrip>
)}
<ResourceDayGrid events={eventos} … />

// Borrador: se pide, se edita y lo envía una persona
<AIButton variant="secondary" size="sm" label="Escribir borrador" onClick={pedir} />
{pidiendo ? <AILoader label="Escribiendo el borrador" /> : <Textarea value={texto} onChange={…} />}
{esBorrador && <AiGeneratedBadge />}`;

const BRIEF =
  "IA en la operación en Vaho: la IA propone y una persona decide. Si cambia algo que ya se ve, propuesta fantasma en su sitio (ResourceDayGrid con ghost para lo que entraría y faded para lo que se movería) y una AttentionStrip tone=\"brand\" con Descartar y Aplicar; después, toast con Deshacer. Si escribe para alguien, borrador editable: AIButton para pedirlo, AILoader mientras, AiGeneratedBadge en el resultado y «Aprobar y enviar». El texto dice qué cambia, cuántas y si alguien fue avisado. Lo calculado con una regla no se marca como IA.";

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "propuesta", title: "La propuesta fantasma", lead: "Toca «Cerrar huecos». La propuesta aparece en la agenda, en discontinuo, y espera.", content: <ProposalDemo /> },
      { id: "borrador", title: "El borrador para aprobar", lead: "Clipper escribe, la persona lo cambia si quiere y lo envía.", content: <DraftDemo /> },
      { id: "cual", title: "Cuál de las formas", content: <RuleRows rows={CHOOSE} /> },
      { id: "principios", title: "Lo que siempre se cumple", content: <RuleRows rows={PRINCIPLES} /> },
    ],
  },
  { id: "reglas", label: "Qué hacer y qué no", sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <DosCompare cases={RULES} /> }] },
  { id: "codigo", label: "Código", sections: [{ id: "codigo-ia", title: "Propuesta y borrador", content: <CodeBlock code={CODE} language="tsx" /> }] },
];

/** Cómo ayuda la IA dentro del trabajo diario: propone en su sitio y una persona decide. */
export function IaOperacionPage() {
  return <PatternPage title="IA en la operación" lead="La IA propone donde se trabaja; una persona decide." pieces="AIButton · AttentionStrip · AiGeneratedBadge" brief={BRIEF} groups={GROUPS} link={{ href: "#/guides/trabajar-con-ia", label: "Diseñar con la IA" }} />;
}
