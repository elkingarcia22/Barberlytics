import * as React from "react";
import { ThemaIcon } from "@/icons";
import { GlowCard } from "../pages/dos/DosBits";
import { findEntry } from "../registry";
import type { DocAlternative, DocChoose } from "../registry/types";
import { routeToHash } from "../router";
import { SHOWCASE_COMPONENT_IDS, useShowcaseMode } from "../showcase";
import { RuleText } from "./EntryVisuals";

/**
 * La ayuda para decidir: a la izquierda los casos en que es esta pieza; a la derecha, la necesidad
 * y la pieza que la resuelve, a un clic. Debajo, lo que sorprende aunque se haya elegido bien.
 */
export function ChooseGuide({ choose }: { choose: DocChoose }) {
  return (
    <GlowCard>
      <div className="grid xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:divide-x xl:divide-border/50">
        <div className="min-w-0 p-5">
          <ColumnTitle>Es esta si…</ColumnTitle>
          <ul className="mt-3 space-y-3">
            {choose.when.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-text-primary">
                <ThemaIcon name="check" className="mt-1 size-4 shrink-0 text-success-text" />
                <span className="min-w-0">
                  <RuleText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 border-t border-border/50 pt-5 xl:border-t-0">
          <ColumnTitle className="px-5">Es otra si…</ColumnTitle>
          <ul className="mt-1 divide-y divide-border/50">
            {choose.instead.map((item) => (
              <li key={`${item.use}-${item.need}`}>
                <AlternativeRow item={item} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {choose.pitfalls?.length ? (
        <div className="border-t border-border/50 bg-gradient-to-b from-warning/10 to-transparent p-5">
          <ColumnTitle>Ojo con esto</ColumnTitle>
          <ul className="mt-3 space-y-3">
            {choose.pitfalls.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-text-primary">
                <ThemaIcon name="warning" className="mt-1 size-4 shrink-0 text-warning-text" />
                <span className="min-w-0">
                  <RuleText text={item} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </GlowCard>
  );
}

function ColumnTitle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <h3 className={`text-sm font-bold text-text-primary ${className}`}>{children}</h3>;
}

/** En la vitrina solo se enlazan las fichas que están en ella; las demás se nombran. */
function AlternativeRow({ item }: { item: DocAlternative }) {
  const showcase = useShowcaseMode();
  const name = findEntry(item.use)?.name ?? item.use;
  const layout = "flex flex-col gap-x-4 gap-y-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between";
  const need = (
    <span className="min-w-0 text-[15px] leading-relaxed text-text-secondary">
      <RuleText text={item.need} />
    </span>
  );
  if (showcase && !SHOWCASE_COMPONENT_IDS.includes(item.use)) {
    return (
      <div className={layout}>
        {need}
        <span className="shrink-0 text-sm font-semibold text-text-primary">{name}</span>
      </div>
    );
  }
  return (
    <a
      href={routeToHash({ kind: "component", id: item.use })}
      className={`group/alt ${layout} transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring`}
    >
      {need}
      <span className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary">
        {name}
        <ThemaIcon name="arrowRight" className="size-4 transition-transform duration-200 group-hover/alt:translate-x-0.5 motion-reduce:transition-none" />
      </span>
    </a>
  );
}
