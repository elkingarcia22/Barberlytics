import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { RuleText } from "../components/RuleText";
import { NativePiece } from "../mobile/NativePiece";
import { nativeDemoId } from "../mobile/nativePreview";
import { GlowCard } from "../pages/dos/DosBits";
import { findEntry } from "../registry";
import { routeToHash } from "../router";
import type { MobileNote, PageMobileNotes } from "./types";

/** Qué cambia en el teléfono: se elige un tema y se ve en la web, en la app y en la pieza viva. */
export function MobileNotesSection({ notes }: { notes: PageMobileNotes }) {
  const [id, setId] = React.useState(notes.items[0].id);
  const note = notes.items.find((item) => item.id === id) ?? notes.items[0];
  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="Qué cambia" className="flex flex-wrap gap-2">
        {notes.items.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === note.id}
            onClick={() => setId(item.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              item.id === note.id ? "border-primary/60 bg-primary/10 text-primary" : "border-border/60 bg-card/70 text-text-secondary hover:border-border-strong hover:text-text-primary"
            )}
          >
            {item.title}
          </button>
        ))}
      </div>
      <NoteCard note={note} />
    </div>
  );
}

function NoteCard({ note }: { note: MobileNote }) {
  const demo = note.piece ? nativeDemoId(note.piece) : undefined;
  const entry = note.piece ? findEntry(note.piece) : undefined;
  return (
    <GlowCard className={cn("grid", demo && "lg:grid-cols-2 lg:divide-x lg:divide-border/50")}>
      <div key={note.id} className={cn("dos-rise flex min-w-0 flex-col justify-center gap-6 p-6", !demo && "sm:grid sm:grid-cols-2")}>
        <Side icon="globe" label="En la web" text={note.web} />
        <Side icon="phone" label="En la app" text={note.app} strong />
        {entry && (
          <a
            href={routeToHash({ kind: "component", id: entry.id })}
            className="inline-flex items-center gap-1.5 self-start rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Ver ficha de {entry.name}
            <ThemaIcon name="arrowRight" className="size-4" />
          </a>
        )}
      </div>
      {demo && (
        <div className="flex min-w-0 items-center justify-center border-t border-border/50 bg-surface-subtle p-5 sm:p-8 lg:border-t-0">
          <NativePiece id={demo} name={entry?.name ?? note.title} />
        </div>
      )}
    </GlowCard>
  );
}

function Side({ icon, label, text, strong = false }: { icon: "globe" | "phone"; label: string; text: string; strong?: boolean }) {
  return (
    <div>
      <p className={cn("flex items-center gap-2 text-sm font-semibold", strong ? "text-primary" : "text-text-muted")}>
        <ThemaIcon name={icon} className="size-4" />
        {label}
      </p>
      <p className={cn("mt-1.5 text-[15px] leading-relaxed", strong ? "text-text-primary" : "text-text-secondary")}>
        <RuleText text={text} />
      </p>
    </div>
  );
}
