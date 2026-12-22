import * as React from "react";
import { cn } from "@/lib/utils";
import { allMobileInfo, CLASE_LABEL } from "../../mobile/mobilePlatform";
import { findEntry } from "../../registry";
import { routeToHash } from "../../router";
import { GlowCard } from "../dos/DosBits";
import { CLASSES } from "./mobileData";

/** Las cinco maneras de llegar, a escala: el ancho de cada franja es cuántas piezas la usan. */
export function ClassExplorer() {
  const all = allMobileInfo();
  const counts = CLASSES.map((item) => all.filter((info) => info.clase === item.clase).length);
  const [open, setOpen] = React.useState(1);
  const current = CLASSES[open];
  return (
    <GlowCard className="p-6">
      <div role="group" aria-label="Maneras de llegar" className="flex h-20 gap-1.5">
        {CLASSES.map((item, index) => (
          <button
            key={item.clase}
            type="button"
            aria-pressed={index === open}
            aria-label={`${CLASE_LABEL[item.clase]}: ${counts[index]} piezas`}
            onClick={() => setOpen(index)}
            style={{ flexGrow: counts[index], flexBasis: 0 }}
            className={cn(
              "relative min-w-11 overflow-hidden rounded-xl transition-opacity duration-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none",
              item.tone,
              index === open ? "opacity-100" : "opacity-40 hover:opacity-70"
            )}
          />
        ))}
      </div>
      <div className="mt-2 flex gap-1.5" aria-hidden>
        {CLASSES.map((item, index) => (
          <span key={item.clase} style={{ flexGrow: counts[index], flexBasis: 0 }} className={cn("min-w-11 font-mono text-xs tabular-nums", index === open ? "font-semibold text-text-primary" : "text-text-muted")}>
            {counts[index]}
          </span>
        ))}
      </div>
      <div key={current.clase} className="dos-rise mt-6 flex flex-col gap-4">
        <div>
          <h3 className="font-heading text-2xl font-bold text-text-primary">{CLASE_LABEL[current.clase]}</h3>
          <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-text-secondary">{current.body}</p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {current.sample.map((id) => {
            const entry = findEntry(id);
            return (
              <li key={id}>
                <a
                  href={routeToHash({ kind: "component", id })}
                  className="inline-block rounded-full border border-border/60 bg-background px-3 py-1.5 text-sm font-medium text-text-primary transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {entry?.name ?? id}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </GlowCard>
  );
}
