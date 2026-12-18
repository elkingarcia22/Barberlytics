import * as React from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../../dos/DosDocLayout";
import { initials, money, type DemoClient } from "./data";

/** Lo que comparten las páginas de patrón: la cabecera, la superficie de las demos y los bocetos de «Haz y evita». */

export function PatternPage({ title, lead, pieces, brief, groups, link }: { title: string; lead: string; pieces: string; brief: string; groups: DosGroup[]; link?: { href: string; label: string } }) {
  return (
    <DosDocLayout
      title={title}
      lead={lead}
      chips={
        <>
          <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>{pieces}</DosChip>
          <DosChip>Patrón</DosChip>
        </>
      }
      actions={
        <>
          {link && (
            <Button variant="outline" asChild>
              <a href={link.href}>
                {link.label}
                <ThemaIcon name="arrowRight" />
              </a>
            </Button>
          )}
          <CopyAction text={brief} label="Copiar para IA" variant="ghost" />
        </>
      }
      groups={groups}
    />
  );
}

/** La pantalla donde vive una demo: el fondo de la app, no otra tarjeta. */
export function DemoScreen({ url, children, className }: { url?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-background">
      {url && (
        <p className="flex items-center gap-2 border-b border-border/60 bg-surface px-5 py-2.5 font-mono text-xs text-text-secondary" aria-live="polite">
          <ThemaIcon name="lock" className="size-3.5 shrink-0 text-text-muted" />
          <span className="min-w-0 break-all">{url}</span>
        </p>
      )}
      <div className={cn("flex flex-col gap-5 p-5 sm:p-6", className)}>{children}</div>
    </div>
  );
}

export function PersonAvatar({ name }: { name: string }) {
  return (
    <Avatar size="sm">
      <AvatarFallback>{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

export function PeopleList({ people, onOpen }: { people: readonly DemoClient[]; onOpen?: (client: DemoClient) => void }) {
  return (
    <ListItemGroup>
      {people.map((client) => (
        <ListItem
          key={client.id}
          size="sm"
          leading={<PersonAvatar name={client.name} />}
          title={client.name}
          description={`${client.barber} · hace ${client.days} días`}
          meta={<span className="tabular-nums">{money(client.perYear)} al año</span>}
          onClick={onOpen ? () => onOpen(client) : undefined}
        />
      ))}
    </ListItemGroup>
  );
}

export interface AnatomyPart {
  id: string;
  title: string;
  text: string;
  /** El hueco que ocupa en el boceto (alto y columnas). */
  className: string;
}

/** Un boceto de la pantalla con sus partes numeradas: se toca una, en el dibujo o en la lista, y se marca en los dos. */
export function ScreenAnatomy({ parts, label }: { parts: readonly AnatomyPart[]; label: string }) {
  const [active, setActive] = React.useState(parts[0]?.id);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div aria-hidden className="grid grid-cols-12 content-start gap-2.5 rounded-3xl border border-border/60 bg-background p-5">
        {parts.map((part, index) => (
          <div
            key={part.id}
            onClick={() => setActive(part.id)}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors",
              part.className,
              part.id === active ? "border-primary/60 bg-primary/10 text-text-primary" : "border-border/60 bg-surface text-text-muted"
            )}
          >
            <PartNumber value={index + 1} active={part.id === active} />
            <span className="truncate max-sm:hidden">{part.title}</span>
          </div>
        ))}
      </div>
      <div role="radiogroup" aria-label={label} className="flex flex-col gap-1">
        {parts.map((part, index) => (
          <button
            key={part.id}
            type="button"
            role="radio"
            aria-checked={part.id === active}
            onClick={() => setActive(part.id)}
            className={cn("flex items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", part.id === active ? "bg-primary/10" : "hover:bg-muted")}
          >
            <PartNumber value={index + 1} active={part.id === active} />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-text-primary">{part.title}</span>
              <span className="block text-sm text-text-secondary">{part.text}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function PartNumber({ value, active }: { value: number; active: boolean }) {
  return <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums", active ? "bg-primary text-primary-foreground" : "bg-muted text-text-secondary")}>{value}</span>;
}

/** Filas «esto → aquello»: una tabla corta que en el celular se apila. */
export function RuleRows({ rows }: { rows: readonly { name: React.ReactNode; text: React.ReactNode }[] }) {
  return (
    <dl className="divide-y divide-border/60">
      {rows.map((row, index) => (
        <div key={index} className="grid gap-x-6 gap-y-1 py-3.5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
          <dt className="text-sm font-semibold text-text-primary">{row.name}</dt>
          <dd className="text-sm text-text-secondary">{row.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[13px] text-text-primary">{children}</code>;
}

/* ── Bocetos para «Haz y evita» ─────────────────────────────────────────────────────────── */

export function Sketch({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("relative flex w-[440px] flex-col gap-3 overflow-hidden rounded-2xl border border-border/60 bg-surface p-4 shadow-premium", className)}>{children}</div>;
}

export function SketchRows({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="h-7 rounded-lg bg-border/40" />
      ))}
    </div>
  );
}
