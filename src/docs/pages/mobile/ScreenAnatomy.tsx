import * as React from "react";
import { SegmentedControl } from "@/components/selection";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";
import { READER_ROWS } from "./accessibilityData";
import { SCREEN_KINDS, SCREEN_PARTS, type ScreenKind } from "./usageData";

/** Las partes de una pantalla: al elegir una se destaca en el dibujo y se cuenta qué va ahí. */
const TABS: readonly IconName[] = ["home", "calendar", "users", "cashRegister", "more"];

export function ScreenAnatomy() {
  const [kind, setKind] = React.useState<ScreenKind>("list");
  const parts = SCREEN_PARTS[kind];
  const [active, setActive] = React.useState(parts[1].id);
  const change = (value: string) => {
    const next: ScreenKind = value === "sheet" ? "sheet" : "list";
    setKind(next);
    setActive(SCREEN_PARTS[next][1].id);
  };
  return (
    <GlowCard className="grid md:grid-cols-[300px_minmax(0,1fr)]">
      <div aria-hidden className="flex items-center justify-center bg-surface-subtle p-6">
        <div className="relative flex h-[460px] w-56 flex-col overflow-hidden rounded-[2rem] border border-border bg-background">
          {kind === "list" ? <ListScreen active={active} onPick={setActive} /> : <SheetScreen active={active} onPick={setActive} />}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-4 border-t border-border/50 p-5 md:border-l md:border-t-0">
        <SegmentedControl ariaLabel="Tipo de pantalla" size="sm" options={[...SCREEN_KINDS]} value={kind} onChange={change} className="self-start" />
        <div role="group" aria-label="Partes" className="flex flex-col">
          {parts.map((part, index) => {
            const isActive = part.id === active;
            return (
              <button
                key={part.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(part.id)}
                className="flex gap-3 rounded-2xl p-3 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs tabular-nums transition-colors", isActive ? "bg-primary text-primary-foreground" : "bg-muted text-text-secondary")}>{index + 1}</span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-text-primary">{part.name}</span>
                  {isActive && (
                    <>
                      <span className="mt-1 block text-[15px] leading-relaxed text-text-secondary">{part.body}</span>
                      <code className="mt-2 inline-block rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-text-secondary">{part.code}</code>
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </GlowCard>
  );
}

interface ScreenProps {
  active: string;
  onPick: (id: string) => void;
}

/** Un trozo del dibujo: el elegido lleva el borde y los demás se atenúan. */
function Part({ id, active, onPick, className, children }: ScreenProps & { id: string; className?: string; children?: React.ReactNode }) {
  const isActive = id === active;
  return (
    <div
      onClick={() => onPick(id)}
      className={cn("cursor-pointer rounded-xl outline outline-2 -outline-offset-2 transition-opacity duration-normal motion-reduce:transition-none", isActive ? "bg-primary/10 opacity-100 outline-primary" : "opacity-40 outline-transparent hover:opacity-70", className)}
    >
      {children}
    </div>
  );
}

const StatusStrip = () => (
  <div className="flex h-9 items-center justify-between px-4 text-[10px] font-semibold text-text-primary">
    9:41
    <span className="h-4 w-14 rounded-full bg-foreground" />
    <span className="h-2 w-4 rounded-sm bg-foreground" />
  </div>
);
const HomeBar = () => (
  <div className="flex h-6 items-center justify-center">
    <span className="h-1 w-20 rounded-full bg-foreground" />
  </div>
);

function ListScreen(props: ScreenProps) {
  return (
    <>
      <Part id="top" {...props}><StatusStrip /></Part>
      <Part id="header" {...props} className="flex items-center gap-2 px-3 py-2">
        <span className="flex-1 font-heading text-xl font-bold text-text-primary">Hoy</span>
        <span className="text-xs font-semibold text-primary">Nueva</span>
        <ThemaIcon name="more" className="size-4" />
      </Part>
      <Part id="content" {...props} className="flex-1 px-3 py-1">
        {[...READER_ROWS, { id: "row-3", name: "Julián Mora", service: "Barba", time: "12:00" }].map((row) => (
          <span key={row.id} className="flex items-center gap-2 border-b border-border/60 py-3 text-xs">
            <span className="size-7 rounded-full bg-foreground/15" />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-text-primary">{row.name}</span>
              <span className="block truncate text-text-muted">{row.service}</span>
            </span>
            <span className="tabular-nums text-text-secondary">{row.time}</span>
          </span>
        ))}
      </Part>
      <Part id="tabs" {...props} className="flex justify-around border-t border-border/60 py-3">
        {TABS.map((icon, index) => (
          <ThemaIcon key={icon} name={icon} className={cn("size-5", index === 1 ? "text-primary" : "text-text-muted")} />
        ))}
      </Part>
      <Part id="bottom" {...props}><HomeBar /></Part>
    </>
  );
}

function SheetScreen(props: ScreenProps) {
  return (
    <>
      <Part id="behind" {...props} className="h-28 rounded-none bg-foreground/20"><StatusStrip /></Part>
      <div className="-mt-5 flex min-h-0 flex-1 flex-col rounded-t-3xl border-t border-border bg-card">
        <Part id="grabber" {...props} className="flex h-7 items-center justify-center"><span className="h-1 w-9 rounded-full bg-text-muted" /></Part>
        <Part id="content" {...props} className="flex flex-1 flex-col gap-3 px-4 py-2 text-xs">
          <span className="font-heading text-lg font-bold text-text-primary">Cobrar cita</span>
          {[["Corte y barba", "$40.000"], ["Propina", "$5.000"], ["Total", "$45.000"]].map(([label, value]) => (
            <span key={label} className="flex justify-between border-b border-border/60 pb-3 text-text-secondary">
              {label}
              <span className="tabular-nums text-text-primary">{value}</span>
            </span>
          ))}
        </Part>
        <Part id="footer" {...props} className="p-3">
          <span className="flex h-11 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">Cobrar $45.000</span>
        </Part>
        <Part id="bottom" {...props}><HomeBar /></Part>
      </div>
    </>
  );
}
