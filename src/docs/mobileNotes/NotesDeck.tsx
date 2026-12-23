import * as React from "react";
import { ThemaIcon } from "@/icons";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { FitToBox } from "../components/FitToBox";
import { RuleText } from "../components/RuleText";
import { NativeSample } from "../mobile/NativeSample";
import { nativeDemoId } from "../mobile/nativePreview";
import { findEntry } from "../registry";
import { StageBackdrop } from "./stages/StageFrame";
import { SIDES, type NoteSide } from "./stages/sides";
import type { MobileNote } from "./types";
import { WebSample } from "./WebSample";

/** Lo que cabe de alto en una lámina, sin su cabecera. */
const PIECE_HEIGHT = 350;
/** Dónde queda cada una: la de delante, al ras; la otra asoma por detrás, arriba y a la derecha. */
const FRONT = "translate3d(-5%, 14px, 0)";
const BACK = "translate3d(9%, -46px, -120px)";

/** Dos láminas vivas, la web y la app: la de delante se usa y la de atrás, al tocarla, viene al frente. */
export function NotesDeck({ note, front, onFront }: { note: MobileNote; front: NoteSide; onFront: (side: NoteSide) => void }) {
  const webEntry = note.webPiece ? findEntry(note.webPiece) : note.piece ? findEntry(note.piece) : undefined;
  const demo = note.piece ? nativeDemoId(note.piece) : undefined;
  return (
    <StageBackdrop className="flex items-center [perspective:1200px]">
      {/* Las dos miden lo que la más alta: así la de atrás siempre asoma y al cambiar no hay salto. */}
      <div className="grid w-full grid-cols-[minmax(0,1fr)] justify-items-center [transform-style:preserve-3d]">
      <Sheet side="web" isFront={front === "web"} onFront={onFront}>
        <div key={note.id} className="dos-rise w-full min-w-0">
          {webEntry ? <WebSample entry={webEntry} scene={note.webPiece ? note.webScene : note.scene} maxHeight={PIECE_HEIGHT} /> : <Statement text={note.web} />}
        </div>
      </Sheet>
      <Sheet side="app" isFront={front === "app"} onFront={onFront}>
        {demo ? (
          <FitToBox maxHeight={PIECE_HEIGHT} widen={false}>
            <NativeSample piece={demo} scene={note.scene} title={`${note.title}, en la app`} />
          </FitToBox>
        ) : (
          <Statement key={note.id} text={note.app} />
        )}
      </Sheet>
      </div>
    </StageBackdrop>
  );
}

/** Lo que no tiene pieza que enseñar se dice en grande. */
function Statement({ text }: { text: string }) {
  return (
    <p className="dos-rise px-2 py-8 font-heading text-xl font-semibold leading-snug text-text-primary">
      <RuleText text={text} />
    </p>
  );
}

function Sheet({ side, isFront, onFront, children }: { side: NoteSide; isFront: boolean; onFront: (side: NoteSide) => void; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const { icon, label } = SIDES[side];
  return (
    <section
      aria-label={label}
      data-front={isFront}
      className={cn(
        "col-start-1 row-start-1 flex min-w-0 flex-col w-[min(86%,430px)] rounded-3xl border bg-popover transition-[transform,border-color,box-shadow] duration-700 ease-out-expo",
        reduced && "transition-none",
        isFront ? "z-10 border-primary/50 shadow-2xl" : "border-border shadow-lg"
      )}
      style={{ transform: isFront ? FRONT : BACK }}
    >
      <p className={cn("flex items-center gap-2 border-b border-border/60 px-4 py-2.5 text-xs font-semibold", isFront ? "text-primary" : "text-text-secondary")}>
        <ThemaIcon name={icon} className="size-4" />
        {label}
      </p>
      <div inert={!isFront} className={cn("flex min-h-40 min-w-0 flex-1 items-center justify-center p-4 transition-opacity duration-500", !isFront && "opacity-40")}>
        {children}
      </div>
      {!isFront && (
        <button
          type="button"
          aria-label={`Traer al frente: ${label.toLowerCase()}`}
          onClick={() => onFront(side)}
          className="absolute inset-0 rounded-3xl transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      )}
    </section>
  );
}
