import * as React from "react";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { RuleText } from "../components/RuleText";
import { GlowCard } from "../pages/dos/DosBits";
import { pieceName } from "../mobileOnly";
import { routeToHash } from "../router";
import { NotesDeck } from "./NotesDeck";
import { NOTE_STAGES } from "./stages";
import type { NoteSide } from "./stages/sides";
import type { MobileNote, PageMobileNotes } from "./types";

/** Al elegir una nota se ve primero cómo es en la web y, pasado esto, la app viene al frente. */
const WEB_FIRST_MS = 1100;

/** Qué lámina va delante. Al cambiar de nota se enseña el paso de la web a la app; tocar una lo detiene. */
function useFront() {
  const reduced = useReducedMotion();
  const [front, setFront] = React.useState<NoteSide>("app");
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const bring = (side: NoteSide) => {
    window.clearTimeout(timer.current);
    setFront(side);
  };
  const replay = () => {
    window.clearTimeout(timer.current);
    if (reduced) return setFront("app");
    setFront("web");
    timer.current = window.setTimeout(() => setFront("app"), WEB_FIRST_MS);
  };
  return { front, bring, replay };
}

/** Qué cambia en el teléfono: la lista de temas y, al lado, la misma pieza viva en la web y en la app. */
export function MobileNotesSection({ notes }: { notes: PageMobileNotes }) {
  const [id, setId] = React.useState(notes.items[0].id);
  const { front, bring, replay } = useFront();
  const note = notes.items.find((item) => item.id === id) ?? notes.items[0];
  const Stage = note.stage && NOTE_STAGES[note.stage];
  const choose = (next: string) => {
    if (next === note.id) return;
    setId(next);
    replay();
  };
  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <ul aria-label="Qué cambia" className="flex min-w-0 flex-col justify-center gap-1 p-3 sm:p-4">
        {notes.items.map((item, index) => (
          <NoteRow key={item.id} note={item} number={index + 1} isOpen={item.id === note.id} front={front} onChoose={choose} onFront={bring} />
        ))}
      </ul>
      <div className="min-w-0 border-t border-border/50 max-lg:order-first max-lg:border-b max-lg:border-t-0 lg:border-l lg:border-t-0">
        {Stage ? <Stage key={note.id} side={front} onSide={bring} /> : <NotesDeck note={note} front={front} onFront={bring} />}
      </div>
    </GlowCard>
  );
}

interface NoteRowProps {
  note: MobileNote;
  number: number;
  isOpen: boolean;
  front: NoteSide;
  onChoose: (id: string) => void;
  onFront: (side: NoteSide) => void;
}

function NoteRow({ note, number, isOpen, front, onChoose, onFront }: NoteRowProps) {
  const panelId = React.useId();
  const sheetName = note.piece ? pieceName(note.piece) : undefined;
  return (
    <li className={cn("rounded-2xl border transition-colors duration-300", isOpen ? "border-primary/40 bg-primary/5" : "border-transparent hover:bg-muted")}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => onChoose(note.id)}
        className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className={cn("font-mono text-xs tabular-nums", isOpen ? "text-primary" : "text-text-muted")}>{String(number).padStart(2, "0")}</span>
        <span className={cn("min-w-0 flex-1 text-[15px] font-semibold", isOpen ? "text-text-primary" : "text-text-secondary")}>{note.title}</span>
        <ThemaIcon name="chevronDown" className={cn("size-4 shrink-0 text-text-muted transition-transform duration-300 motion-reduce:transition-none", isOpen && "rotate-180 text-primary")} />
      </button>
      <div id={panelId} inert={!isOpen} className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-out-expo motion-reduce:transition-none", isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <div className="min-h-0 overflow-hidden">
          <div className="flex flex-col gap-1 px-1.5 pb-2.5">
            <Line side="web" text={note.web} isFront={front === "web"} onFront={onFront} />
            <Line side="app" text={note.app} isFront={front === "app"} onFront={onFront} />
            {note.piece && sheetName && (
              <a
                href={routeToHash({ kind: "component", id: note.piece })}
                className="ml-2 mt-1.5 inline-flex items-center gap-1.5 self-start rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Ver ficha de {sheetName}
                <ThemaIcon name="arrowRight" className="size-4" />
              </a>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

/** Lo que pasa en un lado. Tocarlo trae su lámina al frente. */
function Line({ side, text, isFront, onFront }: { side: NoteSide; text: string; isFront: boolean; onFront: (side: NoteSide) => void }) {
  return (
    <button
      type="button"
      aria-pressed={isFront}
      onClick={() => onFront(side)}
      className={cn(
        "flex gap-2.5 rounded-xl px-2 py-2 text-left text-sm leading-relaxed transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isFront ? "bg-primary/10 text-text-primary" : "text-text-secondary hover:bg-muted"
      )}
    >
      <ThemaIcon name={side === "web" ? "globe" : "phone"} className={cn("mt-0.5 size-4 shrink-0", isFront ? "text-primary" : "text-text-muted")} />
      <span className="min-w-0">
        <span className="sr-only">{side === "web" ? "En la web: " : "En la app: "}</span>
        <RuleText text={text} />
      </span>
    </button>
  );
}
