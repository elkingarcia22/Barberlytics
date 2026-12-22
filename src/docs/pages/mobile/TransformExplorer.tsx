import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { NativePiece } from "../../mobile/NativePiece";
import { nativeDemoId } from "../../mobile/nativePreview";
import { routeToHash } from "../../router";
import { GlowCard } from "../dos/DosBits";
import { TRANSFORMATIONS } from "./mobileData";
import { WebPiece } from "./WebPiece";

const OPTIONS = TRANSFORMATIONS.map((item) => ({ value: item.id, label: item.label }));

/** Una pieza, dos formas: la de la web y la de la app, las dos vivas, y por qué cambia. */
export function TransformExplorer() {
  const [id, setId] = React.useState(TRANSFORMATIONS[0].id);
  const item = TRANSFORMATIONS.find((option) => option.id === id) ?? TRANSFORMATIONS[0];
  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <SegmentedControl ariaLabel="Qué se transforma" size="sm" options={OPTIONS} value={id} onChange={setId} className="w-max" />
      </div>
      <GlowCard key={item.id} className="dos-rise">
        <div className="grid lg:grid-cols-2 lg:divide-x lg:divide-border/50">
          <Side icon="globe" label="Web" name={item.web.name} piece={item.web.piece}>
            <WebPiece id={item.web.piece} />
          </Side>
          <Side icon="phone" label="App" name={item.app.name} piece={item.app.piece} className="border-t border-border/50 bg-surface-subtle lg:border-t-0">
            <NativePiece id={nativeDemoId(item.app.piece) ?? item.app.piece} name={item.app.name} />
          </Side>
        </div>
        <p className="border-t border-border/50 p-6 text-[15px] leading-relaxed text-text-secondary">
          <span className="font-semibold text-text-primary">Por qué cambia. </span>
          {item.why}
        </p>
      </GlowCard>
    </div>
  );
}

function Side({ icon, label, name, piece, className, children }: { icon: "globe" | "phone"; label: string; name: string; piece: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-5 p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
            <ThemaIcon name={icon} className="size-3.5" />
            {label}
          </p>
          <h3 className="mt-1 font-heading text-lg font-bold text-text-primary">{name}</h3>
        </div>
        <a href={routeToHash({ kind: "component", id: piece })} className="shrink-0 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Ver ficha
        </a>
      </div>
      <div className="flex min-h-64 flex-1 items-center justify-center">{children}</div>
    </div>
  );
}
