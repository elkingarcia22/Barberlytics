import * as React from "react";
import { ThemaIcon } from "@/icons";
import { NativePiece } from "../../mobile/NativePiece";
import { routeToHash } from "../../router";
import { pieceName } from "../../mobileOnly";
import { GlowCard } from "../dos/DosBits";
import { StopList } from "./StopList";
import type { PieceStop } from "./usageData";

interface PieceTourProps {
  label: string;
  stops: readonly PieceStop[];
}

/** Casos de la barbería a un lado y, al otro, la pieza de la app que resuelve cada uno, viva. */
export function PieceTour({ label, stops }: PieceTourProps) {
  const [openId, setOpenId] = React.useState(stops[0].id);
  const open = stops.find((stop) => stop.id === openId) ?? stops[0];
  return (
    <GlowCard className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <StopList label={label} stops={stops} openId={open.id} onOpen={setOpenId} />
      <div className="flex min-w-0 flex-col gap-5 border-t border-border/50 bg-surface-subtle p-6 lg:border-l lg:border-t-0">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-heading text-lg font-bold text-text-primary">{open.name}</h3>
          {pieceName(open.piece) && (
            <a href={routeToHash({ kind: "component", id: open.piece })} className="shrink-0 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Ver ficha
            </a>
          )}
        </div>
        <p className="text-[15px] leading-relaxed text-text-secondary lg:hidden">{open.scene}</p>
        <div className="flex min-h-60 flex-1 items-center justify-center">
          <NativePiece id={open.piece} name={open.name} />
        </div>
        <ul aria-live="polite" className="flex flex-col gap-2 text-sm leading-relaxed text-text-secondary">
          {open.does.map((line) => (
            <li key={line} className="flex gap-2.5">
              <ThemaIcon name="check" className="mt-0.5 size-4 shrink-0 text-success" />
              {line}
            </li>
          ))}
        </ul>
      </div>
    </GlowCard>
  );
}
