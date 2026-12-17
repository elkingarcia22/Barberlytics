import * as React from "react";
import { Heading, Text } from "@/components/typography";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { ThemaIcon } from "@/icons";
import { useElementWidth } from "@/lib/useElementWidth";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";

/* ── Anatomía: una cita, pieza a pieza ─────────────────────────────────────────────────── */

const PARTS = [
  { id: "eyebrow", label: "Eyebrow", code: 'text-[11px] uppercase tracking-[0.16em]', note: "Solo en el marco y la doc; 11 px en mayúsculas con aire." },
  { id: "title", label: "Título", code: "<Heading level={5}>", note: "18 / 26 px, semibold. El nombre que se busca con los ojos." },
  { id: "body", label: "Cuerpo", code: "<Text>", note: "14 / 20 px, el tamaño por defecto de la interfaz." },
  { id: "meta", label: "Meta", code: '<Text size="xs" tone="muted">', note: "12 px: el mínimo legible para algo que se lee." },
  { id: "figure", label: "Cifra", code: '<Text size="xl" weight="semibold" tabular>', note: "20 px con cifras de ancho fijo: no baila al cambiar." },
] as const;
type PartId = (typeof PARTS)[number]["id"];

/** Una tarjeta de cita con sus textos etiquetados: pasa por una etiqueta para encender su pieza. */
export function TypeAnatomy() {
  const [part, setPart] = React.useState<PartId | null>(null);
  const on = (id: PartId) => (part === null || part === id ? "opacity-100" : "opacity-25");
  const ring = (id: PartId) => (part === id ? "ring-2 ring-primary/60 ring-offset-4 ring-offset-card rounded-sm" : "");
  const active = PARTS.find((item) => item.id === part);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
      <GlowCard className="p-6 sm:p-8">
        <p className={cn("text-[11px] font-semibold uppercase tracking-[0.16em] text-primary transition-opacity", on("eyebrow"), ring("eyebrow"))}>Próxima cita · 10:30</p>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Heading level={5} className={cn("transition-opacity", on("title"), ring("title"))}>
              Andrés Gómez
            </Heading>
            <Text className={cn("mt-1 transition-opacity", on("body"), ring("body"))}>Corte clásico y barba con Mateo Ruiz</Text>
          </div>
          <Badge variant="positive">Confirmada</Badge>
        </div>
        <div className="mt-6 flex items-end justify-between gap-4 border-t border-border/60 pt-4">
          <Text size="xs" tone="muted" className={cn("transition-opacity", on("meta"), ring("meta"))}>
            Recordatorio enviado por SMS ayer
          </Text>
          <Text size="xl" weight="semibold" tabular className={cn("transition-opacity", on("figure"), ring("figure"))}>
            $45.000
          </Text>
        </div>
      </GlowCard>
      <div className="space-y-3">
        <ul className="flex flex-wrap gap-1.5">
          {PARTS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onPointerEnter={() => setPart(item.id)}
                onPointerLeave={() => setPart(null)}
                onFocus={() => setPart(item.id)}
                onBlur={() => setPart(null)}
                className={cn("rounded-full border px-3 py-1 text-xs font-medium transition-colors", part === item.id ? "border-primary/60 bg-primary/10 text-primary" : "border-border/70 text-text-secondary")}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="min-h-[72px]">
          {active ? (
            <>
              <code className="block font-mono text-xs text-primary">{active.code}</code>
              <p className="mt-1 text-sm leading-relaxed text-text-secondary">{active.note}</p>
            </>
          ) : (
            <p className="text-sm text-text-muted">Pasa por una pieza para ver qué componente y tamaño lleva.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Cifras tabulares ──────────────────────────────────────────────────────────────────── */

const CHARGES = [
  { who: "Andrés Gómez", what: "Corte clásico", amount: "$30.000" },
  { who: "Carlos Rojas", what: "Barba", amount: "$15.000" },
  { who: "Julián Mora", what: "Corte y barba", amount: "$45.000" },
  { who: "Total del día", what: "3 cobros", amount: "$90.000" },
];

/** La caja del día con y sin `tabular`: con cifras proporcionales las columnas no cuadran. */
export function TabularFigures() {
  const [tabular, setTabular] = React.useState(true);
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-center">
      <GlowCard className="p-2">
        <ul className="divide-y divide-border/50">
          {CHARGES.map((row, i) => (
            <li key={row.who} className="flex items-center justify-between gap-4 px-4 py-3">
              <span className="min-w-0">
                <span className={cn("block truncate text-sm text-text-primary", i === CHARGES.length - 1 && "font-semibold")}>{row.who}</span>
                <span className="block text-xs text-text-muted">{row.what}</span>
              </span>
              <span className={cn("text-xl font-semibold text-text-primary", tabular && "tabular-nums", i === CHARGES.length - 1 && "text-primary")}>{row.amount}</span>
            </li>
          ))}
        </ul>
      </GlowCard>
      <div className="space-y-3">
        <label className="flex items-center gap-3">
          <Switch checked={tabular} onCheckedChange={setTabular} />
          <span className="text-sm font-medium text-text-primary">Cifras tabulares</span>
        </label>
        <code className="block font-mono text-xs text-primary">{tabular ? "<Text tabular> · tabular-nums" : "sin tabular"}</code>
        <p className="text-sm leading-relaxed text-text-secondary">
          Apágalo y mira la columna: el 1 es más estrecho que el 0 y los totales dejan de alinearse. Toda cifra que se compara (cobros, nómina, métricas) lleva tabular.
        </p>
      </div>
    </div>
  );
}

/* ── Largo de línea ────────────────────────────────────────────────────────────────────── */

const PARAGRAPH =
  "Si un cliente no confirma su cita dos horas antes, el sistema le manda un segundo recordatorio por SMS. Si tampoco responde, la cita queda marcada como en riesgo y el barbero lo ve en su agenda, para ofrecer el hueco a quien está en la lista de espera.";

/** Un párrafo que se estira y se mide: caracteres por línea con el ancho actual. */
export function LineLength() {
  const [width, setWidth] = React.useState(62);
  const box = React.useRef<HTMLParagraphElement>(null);
  const measured = useElementWidth(box);
  // Un carácter medio de la fuente de cuerpo a 16 px ronda los 7,6 px de ancho.
  const perLine = Math.round(measured / 7.6);
  const verdict = perLine < 45 ? { text: "Corto: se lee a saltos", tone: "text-warning" } : perLine > 80 ? { text: "Largo: el ojo se pierde al volver", tone: "text-destructive" } : { text: "Cómodo", tone: "text-success" };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4">
        <Slider min={30} max={100} step={1} value={[width]} onValueChange={([next]) => setWidth(next)} aria-label="Ancho del párrafo" className="max-w-xs" />
        <span className="text-sm tabular-nums text-text-primary">≈ {perLine} caracteres por línea</span>
        <span className={cn("inline-flex items-center gap-1 text-sm font-medium", verdict.tone)}>
          <ThemaIcon name={verdict.tone === "text-success" ? "check" : "warning"} className="size-4" />
          {verdict.text}
        </span>
      </div>
      <p ref={box} className="text-base leading-relaxed text-text-secondary" style={{ width: `${width}%` }}>
        {PARAGRAPH}
      </p>
      <p className="text-xs text-text-muted">Entre 45 y 80 caracteres. Para eso existe el ancho «Angosto» del marco (720 px) en formularios y textos largos.</p>
    </div>
  );
}
