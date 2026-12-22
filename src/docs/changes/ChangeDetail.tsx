import * as React from "react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { RuleText } from "../components/RuleText";
import { WebPiece } from "../pages/mobile/WebPiece";
import { routeToHash } from "../router";
import type { ChangeItem } from "./changeItems";
import type { ChangePiece } from "./changes";
import { KIND_TEXT, KIND_TONE } from "./changeKinds";

/** Un cambio entero: qué pasó, qué hacer si rompe y la pieza como quedó. */
export function ChangeDetail({ item }: { item: ChangeItem }) {
  const [pieceId, setPieceId] = React.useState(item.pieces[0]?.id);
  const piece = item.pieces.find((option) => option.id === pieceId) ?? item.pieces[0];
  return (
    <div className="dos-rise flex min-w-0 flex-col lg:border-l lg:border-border/50">
      <div className="space-y-2 p-5 sm:p-6">
        <p className="flex items-center gap-2 text-xs font-medium text-text-muted">
          <span aria-hidden className={cn("size-2 rounded-full", KIND_TONE[item.kind])} />
          {KIND_TEXT[item.kind].one} · {format(parseISO(item.iso), "d 'de' MMMM", { locale: es })}
        </p>
        <h3 className="font-heading text-2xl font-bold tracking-tight text-text-primary">
          <RuleText text={item.title} />
        </h3>
        {item.body && (
          <p className="max-w-2xl text-[15px] leading-relaxed text-text-secondary">
            <RuleText text={item.body} />
          </p>
        )}
        {item.action && (
          <p className="max-w-2xl pt-1 text-[15px] leading-relaxed text-text-primary">
            <Badge variant="negative" className="mr-2">Qué hacer</Badge>
            <RuleText text={item.action} />
          </p>
        )}
      </div>
      {piece && (
        <div className="flex flex-1 flex-col border-t border-border/50 bg-surface-subtle p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <PieceTabs pieces={item.pieces} selectedId={piece.id} onSelect={setPieceId} />
            <Button asChild size="sm" variant="outline" className="shrink-0">
              <a href={routeToHash({ kind: "component", id: piece.id })}>
                Ver ficha <ThemaIcon name="arrowRight" size="sm" />
              </a>
            </Button>
          </div>
          <div key={piece.id} className="dos-rise flex min-h-72 flex-1 items-center justify-center pt-5">
            <WebPiece id={piece.id} />
          </div>
        </div>
      )}
    </div>
  );
}

function PieceTabs({ pieces, selectedId, onSelect }: { pieces: readonly ChangePiece[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div role="group" aria-label="Piezas del cambio" className="-m-1 flex max-h-28 min-w-0 flex-wrap gap-1.5 overflow-y-auto p-1">
      {pieces.map((piece) => (
        <button
          key={piece.id}
          type="button"
          aria-pressed={piece.id === selectedId}
          onClick={() => onSelect(piece.id)}
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            piece.id === selectedId ? "border-primary/60 bg-primary/15 text-text-primary" : "border-border/60 text-text-secondary hover:bg-muted"
          )}
        >
          {piece.name}
        </button>
      ))}
    </div>
  );
}
