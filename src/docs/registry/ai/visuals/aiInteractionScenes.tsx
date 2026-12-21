import * as React from "react";
import { AIButton, AILoader, AiGeneratedBadge, AiSparkGlyph, ClipperOrb, type AILoaderStatus } from "@/components/ai-interaction";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SCENE_CARD } from "./kit";

/**
 * Las escenas «En acción» y la anatomía de AILoader, AiGeneratedBadge y AiSparkGlyph: cada una en
 * el panel de Clipper, aparte de la agenda o de la ficha, con datos de la barbería.
 */

/** La cabecera del panel de Clipper: la marca quieta y quién responde. */
function ClipperHeader({ subtitle }: { subtitle: string }) {
  return (
    <div className="flex items-center gap-2.5 border-b border-border/60 pb-3">
      <ClipperOrb size={22} bare />
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-text-primary">Clipper</span>
        <span className="text-xs text-text-muted">{subtitle}</span>
      </div>
    </div>
  );
}

/* ── AILoader: buscar huecos el sábado ─────────────────────────────────────────────────── */

const SLOTS_TOTAL = 12;
const SLOT_TICK_MS = 380;
const SLOT_TICK_REDUCED_MS = 900;
const SLOTS_PER_TICK = 2;
const FOUND_SLOTS = [
  { time: "9:00 a. m.", barber: "Camilo" },
  { time: "11:30 a. m.", barber: "Mateo" },
  { time: "3:00 p. m.", barber: "Camilo" },
] as const;

type SlotPhase = "idle" | "running" | "done";

function loaderStatus(read: number): AILoaderStatus {
  if (read >= SLOTS_TOTAL) return "complete";
  return read >= SLOTS_TOTAL - SLOTS_PER_TICK * 2 ? "generating" : "analyzing";
}

export function SlotSearchScene() {
  const reduced = useReducedMotion();
  const [phase, setPhase] = React.useState<SlotPhase>("idle");
  const [read, setRead] = React.useState(0);
  React.useEffect(() => {
    if (phase !== "running") return;
    const timer = window.setInterval(() => {
      setRead((value) => {
        const next = Math.min(SLOTS_TOTAL, value + SLOTS_PER_TICK);
        if (next === SLOTS_TOTAL) setPhase("done");
        return next;
      });
    }, reduced ? SLOT_TICK_REDUCED_MS : SLOT_TICK_MS);
    return () => window.clearInterval(timer);
  }, [phase, reduced]);
  const start = () => {
    setRead(0);
    setPhase("running");
  };
  return (
    <div className={SCENE_CARD}>
      <ClipperHeader subtitle="Panel de la agenda · Chapinero" />
      <p className="mt-3 rounded-2xl bg-muted px-3 py-2 text-sm text-text-primary">¿Qué huecos quedan el sábado?</p>
      <div className="mt-3 min-h-[132px]">
        {phase === "idle" && <p className="text-sm text-text-muted">Pídeselo y Clipper revisa la agenda de Mateo y Camilo.</p>}
        {phase !== "idle" && (
          <AILoader
            variant="card"
            status={loaderStatus(read)}
            label={phase === "done" ? "3 huecos el sábado" : undefined}
            description={phase === "done" ? "Revisadas las 12 franjas de la tarde y la mañana" : `Franjas revisadas: ${read} de ${SLOTS_TOTAL}`}
            progress={Math.round((read / SLOTS_TOTAL) * 100)}
          />
        )}
        {phase === "done" && (
          <ul className="dos-rise mt-3 flex flex-col gap-1.5 text-sm text-text-secondary">
            {FOUND_SLOTS.map((slot) => (
              <li key={slot.time} className="flex justify-between">
                <span className="tabular-nums text-text-primary">{slot.time}</span>
                <span>{slot.barber}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Button size="sm" variant={phase === "done" ? "outline" : "default"} className="mt-3" disabled={phase === "running"} onClick={start}>
        {phase === "done" ? "Buscar otra vez" : "Buscar huecos"}
      </Button>
    </div>
  );
}

/* ── AiGeneratedBadge: el borrador que se edita ────────────────────────────────────────── */

const AI_DRAFT = "Hola Julián, hace 6 semanas de tu último fade. ¿Te guardo el sábado a las 9 con Mateo?";

export function DraftEditScene() {
  const [text, setText] = React.useState(AI_DRAFT);
  const edited = text !== AI_DRAFT;
  return (
    <div className={SCENE_CARD}>
      <ClipperHeader subtitle="Seguimiento · clientes que se pasaron" />
      <div className="mt-3 flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">WhatsApp a Julián Torres</span>
          <AiGeneratedBadge />
        </div>
        <Textarea aria-label="Mensaje para Julián Torres" value={text} onChange={(event) => setText(event.target.value)} rows={3} className="resize-none text-sm" />
        <p className="text-xs text-text-muted">{edited ? "Lo editaste: la marca se queda, el texto salió de Clipper." : "Propuesto por Clipper. Edítalo antes de enviar."}</p>
      </div>
      <div className="mt-4 flex flex-col gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">Nota de Daniela</span>
        <p className="text-sm text-text-primary">Prefiere la máquina en el 1 a los lados.</p>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        {edited && <Button size="sm" variant="ghost" onClick={() => setText(AI_DRAFT)}>Volver al borrador</Button>}
        <Button size="sm">Enviar</Button>
      </div>
    </div>
  );
}

/* ── AiSparkGlyph: el resumen que se rehace ────────────────────────────────────────────── */

const REDO_MS = 1800;
const SUMMARIES = [
  "Viene cada 3 semanas por corte clásico con Camilo. Paga en efectivo y suele pedir la primera hora.",
  "Lleva 11 visitas; las tres últimas sumó arreglo de barba. Buen momento para ofrecerle el combo.",
] as const;

export function SummaryRedoScene() {
  const [index, setIndex] = React.useState(0);
  const [working, setWorking] = React.useState(false);
  React.useEffect(() => {
    if (!working) return;
    const timer = window.setTimeout(() => {
      setIndex((value) => (value + 1) % SUMMARIES.length);
      setWorking(false);
    }, REDO_MS);
    return () => window.clearTimeout(timer);
  }, [working]);
  return (
    <div className={SCENE_CARD}>
      <ClipperHeader subtitle="Ficha de Andrés Gómez" />
      <div className="mt-3 flex items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-text-muted">Sobre Andrés</span>
        {!working && <AiGeneratedBadge />}
      </div>
      <div className="mt-1.5 min-h-[64px]">
        {working ? (
          <span className="flex items-center gap-2 text-sm font-semibold text-ai-gradient" role="status">
            <AiSparkGlyph size={18} />
            Rehaciendo el resumen de Andrés
          </span>
        ) : (
          <p key={index} className="dos-rise text-sm text-text-primary">{SUMMARIES[index]}</p>
        )}
      </div>
      <AIButton className="mt-3" size="sm" variant="subtle" label="Rehacer el resumen" disabled={working} onClick={() => setWorking(true)} />
    </div>
  );
}

/* ── AiSparkGlyph: anatomía ────────────────────────────────────────────────────────────── */

export const SPARK_ANATOMY_PARTS = [".clipper-orb__sphere", ".clipper-orb__halo", null, null] as const;

export function SparkAnatomy() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-3">
        <AiSparkGlyph size={64} />
        <div className="flex flex-col items-center gap-0.5" data-anatomy-part="3">
          <span className="text-sm font-semibold text-ai-gradient">Buscando huecos el sábado</span>
          <span className="text-xs text-text-muted">Agenda de Mateo y Camilo</span>
        </div>
      </div>
      <span className="flex items-center gap-2 text-sm text-text-secondary" data-anatomy-part="4">
        <AiSparkGlyph size={18} />
        Rehaciendo el resumen
      </span>
    </div>
  );
}
