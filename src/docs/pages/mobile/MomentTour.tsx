import * as React from "react";
import { ThemaIcon } from "@/icons";
import { findEntry } from "../../registry";
import { routeToHash } from "../../router";
import { GlowCard } from "../dos/DosBits";
import { PhoneScreen } from "./PhoneScreen";
import { StopList } from "./StopList";
import { MOMENTS } from "./usageData";

/** Los momentos del día a un lado y, al otro, el celular con la pantalla en la que se resuelve cada uno. */
export function MomentTour() {
  const [openId, setOpenId] = React.useState(MOMENTS[0].id);
  const open = MOMENTS.find((moment) => moment.id === openId) ?? MOMENTS[0];
  const entry = open.entry ?? open.piece;
  return (
    <GlowCard className="grid lg:grid-cols-2">
      <div className="flex min-w-0 flex-col">
        <StopList label="Momentos del día" stops={MOMENTS} openId={open.id} onOpen={setOpenId} />
        <div aria-live="polite" className="mt-auto flex flex-col gap-3 border-t border-border/50 p-6">
          <p className="text-[15px] leading-relaxed text-text-secondary lg:hidden">{open.scene}</p>
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-heading text-lg font-bold text-text-primary">{open.name}</h3>
            {findEntry(entry) && (
              <a href={routeToHash({ kind: "component", id: entry })} className="shrink-0 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Ver ficha
              </a>
            )}
          </div>
          <ul className="flex flex-col gap-2 text-sm leading-relaxed text-text-secondary">
            {open.does.map((line) => (
              <li key={line} className="flex gap-2.5">
                <ThemaIcon name="check" className="mt-0.5 size-4 shrink-0 text-success" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative flex min-w-0 items-center justify-center overflow-hidden border-t border-border/50 bg-surface-subtle px-3 py-8 lg:border-l lg:border-t-0">
        <span aria-hidden className="absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,hsl(var(--primary)/0.28),transparent)]" />
        <PhoneScreen piece={open.piece} sample={open.sample} title={open.screen} hasOwnHeader={open.hasOwnHeader} tab={open.tab} />
      </div>
    </GlowCard>
  );
}
