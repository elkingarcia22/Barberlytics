import * as React from "react";
import { motion } from "framer-motion";
import { ThemaIcon, type IconName } from "@/icons";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cascadeContainer, cascadeItem } from "@/lib/cascadeAnimation";
import { cn } from "@/lib/utils";
import { CodeBlock } from "../../components/CodeBlock";
import { useCopy } from "../../hooks/useCopy";
import { CATALOG } from "./motionData";

/**
 * Las animaciones del sistema en su trabajo real, en la barbería. Cada escena se repite con su
 * botón: una clave nueva vuelve a montar el bloque y la animación de entrada corre otra vez.
 */

/** El lienzo de una escena: el fondo de la app, sin borde; las piezas que entran ponen el suyo. */
function Replay({ children, label = "Repetir", className }: { children: (key: number) => React.ReactNode; label?: string; className?: string }) {
  const [key, setKey] = React.useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className={cn("relative rounded-3xl bg-surface-subtle p-4 sm:p-6", className)}>{children(key)}</div>
      <div>
        <Button size="sm" variant="outline" onClick={() => setKey((value) => value + 1)}>
          <ThemaIcon name="refresh" /> {label}
        </Button>
      </div>
    </div>
  );
}

const DAY: readonly { label: string; value: string; icon: IconName }[] = [
  { label: "Citas de hoy", value: "18", icon: "appointment" },
  { label: "Cobrado", value: "$540.000", icon: "cashRegister" },
  { label: "En la silla", value: "3", icon: "barberChair" },
  { label: "Recordatorios", value: "12 por SMS", icon: "smsCode" },
  { label: "Clientes nuevos", value: "2", icon: "userAdd" },
  { label: "Sugerencias de la IA", value: "4", icon: "sparkles" },
];

export function CascadeScene() {
  return (
    <div className="flex flex-col gap-4">
      <Replay>
        {(key) => (
          <div key={key} className="cascade-enter grid gap-2 sm:grid-cols-3">
            {DAY.map((item) => (
              <div key={item.label} className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card px-4 py-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary">
                  <ThemaIcon name={item.icon} size="sm" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs text-text-muted">{item.label}</span>
                  <span className="block truncate text-sm font-semibold text-text-primary">{item.value}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </Replay>
      <CodeBlock code={`<div key={activeTab} className="cascade-enter">\n  {/* cada hijo directo entra 90ms después del anterior */}\n</div>`} />
    </div>
  );
}

const APPOINTMENTS = [
  { time: "9:00", client: "Andrés Gómez", service: "Corte clásico", barber: "Mateo Ruiz", status: "completed", label: "Pagada" },
  { time: "9:45", client: "Carlos Rojas", service: "Barba", barber: "Daniela Osorio", status: "info", label: "En la silla" },
  { time: "10:30", client: "Julián Mora", service: "Corte y barba", barber: "Santiago Pérez", status: "pending", label: "Por confirmar" },
  { time: "11:15", client: "Andrés Gómez", service: "Barba", barber: "Mateo Ruiz", status: "neutral", label: "Agendada" },
  { time: "12:00", client: "Carlos Rojas", service: "Corte clásico", barber: "Daniela Osorio", status: "neutral", label: "Agendada" },
] as const;

export function TableScene() {
  return (
    <Replay>
      {(key) => (
        <div key={key} className="overflow-x-auto rounded-2xl border border-border/60 bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hora</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead className="hidden sm:table-cell">Servicio</TableHead>
                <TableHead className="hidden md:table-cell">Barbero</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {APPOINTMENTS.map((row) => (
                <TableRow key={`${row.time}-${row.client}`}>
                  <TableCell className="font-mono text-xs">{row.time}</TableCell>
                  <TableCell className="font-medium">{row.client}</TableCell>
                  <TableCell className="hidden sm:table-cell">{row.service}</TableCell>
                  <TableCell className="hidden md:table-cell">{row.barber}</TableCell>
                  <TableCell>
                    <StatusBadge status={row.status} label={row.label} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Replay>
  );
}

const CHECKOUT = ["Corte clásico · $30.000", "Barba · $15.000", "Propina · $5.000", "Total · $50.000", "Recibo por correo a Julián Mora"] as const;

const FRAMER_CODE = `import { motion } from "framer-motion";
import { cascadeContainer, cascadeItem } from "@/lib/cascadeAnimation";

<motion.ul initial="hidden" animate="show" variants={cascadeContainer} custom={0}>
  {items.map((item) => (
    <motion.li key={item.id} variants={cascadeItem}>{item.label}</motion.li>
  ))}
</motion.ul>`;

export function FramerScene() {
  return (
    <div className="flex flex-col gap-4">
      <Replay label="Cobrar otra vez">
        {(key) => (
          <motion.ul key={key} initial="hidden" animate="show" variants={cascadeContainer} custom={0} className="mx-auto max-w-md space-y-1.5">
            {CHECKOUT.map((step, index) => (
              <motion.li
                key={step}
                variants={cascadeItem}
                className={cn("flex items-center gap-3 rounded-xl border border-border/60 bg-card px-3 py-2 text-sm text-text-primary", index === 3 && "font-semibold")}
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">{index + 1}</span>
                {step}
              </motion.li>
            ))}
          </motion.ul>
        )}
      </Replay>
      <CodeBlock code={FRAMER_CODE} />
    </div>
  );
}

const HOVERS = [
  { label: "Barrido y elevación", sweep: true, lift: true },
  { label: "Solo barrido", sweep: true, lift: false },
  { label: "Solo elevación", sweep: false, lift: true },
] as const;

export function HoverScene() {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {HOVERS.map((item) => (
        <div
          key={item.label}
          className={cn("relative overflow-hidden rounded-2xl border border-border/60 bg-card p-5", item.sweep && "magic-card-sweep", item.lift && "magic-card-lift")}
        >
          <span className="relative z-raised flex flex-col gap-1">
            <ThemaIcon name="barberChair" tone="primary" />
            <span className="mt-2 text-sm font-semibold text-text-primary">{item.label}</span>
            <code className="font-mono text-[11px] text-text-muted">
              {[item.sweep && ".magic-card-sweep", item.lift && ".magic-card-lift"].filter(Boolean).join(" ")}
            </code>
          </span>
        </div>
      ))}
    </div>
  );
}

function CatalogRow({ name, use }: { name: string; use: string }) {
  const { copied, copy } = useCopy();
  return (
    <li>
      <button
        type="button"
        onClick={() => void copy(name)}
        className="group flex w-full items-start gap-3 rounded-2xl border border-border/60 bg-card p-4 text-left transition-colors duration-fast hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words font-mono text-[12.5px] font-semibold text-primary">{name}</span>
          <span className="mt-1 block text-[13px] text-text-secondary">{use}</span>
        </span>
        <ThemaIcon name={copied ? "check" : "copy"} size="sm" tone={copied ? "positive" : "muted"} className="mt-0.5 opacity-60 group-hover:opacity-100" />
      </button>
    </li>
  );
}

/** Todo lo que el sistema deja a mano, por archivo. Toca una animación para copiar su nombre. */
export function CatalogBrowser() {
  const [sourceId, setSourceId] = React.useState(CATALOG[0].id);
  const source = CATALOG.find((item) => item.id === sourceId) ?? CATALOG[0];
  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Origen de la animación" className="flex flex-wrap gap-2">
        {CATALOG.map((item) => {
          const active = item.id === source.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSourceId(item.id)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active ? "border-primary bg-primary text-primary-foreground" : "border-border/60 bg-card text-text-secondary hover:text-text-primary"
              )}
            >
              {item.label}
              <span className={cn("font-mono text-[11px]", active ? "text-primary-foreground/80" : "text-text-muted")}>{item.file}</span>
            </button>
          );
        })}
      </div>
      <ul key={source.id} className="cascade-enter grid gap-2 md:grid-cols-2">
        {source.items.map((item) => (
          <CatalogRow key={item.name} {...item} />
        ))}
      </ul>
      {source.id === "atmosphere" && (
        <a href="#/group/atmosphere" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
          Ver la familia Atmósfera y marca
        </a>
      )}
    </div>
  );
}

const REDUCED_CSS = `@media (prefers-reduced-motion: reduce) {
  [data-slot="sheet-content"], [data-slot="dialog-content"], /* … */ {
    animation-duration: 1ms !important;
  }
  .cascade-enter > *, tbody > tr { animation: none; }
  .magic-card-lift:hover { transform: none; }
}`;

const REDUCED_TS = `import { useReducedMotion } from "@/hooks/useReducedMotion";

const reduced = useReducedMotion();
<div style={{ transitionDuration: reduced ? "0ms" : "var(--duration-normal)" }} />`;

/**
 * Lo mismo con y sin movimiento. El interruptor simula la preferencia del sistema en este bloque;
 * si tu equipo ya la pide, la escena arranca quieta.
 */
export function ReducedScene() {
  const system = useReducedMotion();
  const [simulated, setSimulated] = React.useState(false);
  const reduced = system || simulated;
  const [key, setKey] = React.useState(0);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-3 text-sm text-text-primary">
          <Switch checked={reduced} disabled={system} onCheckedChange={setSimulated} />
          Menos movimiento {system ? "(lo pide tu sistema)" : "(simulado)"}
        </label>
        <Button size="sm" variant="outline" onClick={() => setKey((value) => value + 1)}>
          <ThemaIcon name="refresh" /> Abrir el día otra vez
        </Button>
      </div>
      <div className="rounded-3xl bg-surface-subtle p-4 sm:p-6">
        <div key={key} className={cn("grid gap-2 sm:grid-cols-3", !reduced && "cascade-enter")}>
          {DAY.slice(0, 3).map((item) => (
            <div key={item.label} className="rounded-2xl border border-border/60 bg-card px-4 py-3">
              <span className="block text-xs text-text-muted">{item.label}</span>
              <span className="block text-sm font-semibold text-text-primary">{item.value}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-text-secondary">
          {reduced
            ? "Las tarjetas aparecen de una vez. Los drawers y diálogos siguen abriéndose, pero en 1ms: queda el cambio de estado, no el recorrido."
            : "Las tarjetas entran en cascada, 90ms una tras otra."}
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <CodeBlock language="css" code={REDUCED_CSS} />
        <CodeBlock code={REDUCED_TS} />
      </div>
    </div>
  );
}
