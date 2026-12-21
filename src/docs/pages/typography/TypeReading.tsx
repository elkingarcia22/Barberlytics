import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ThemaIcon } from "@/icons";
import { useElementWidth } from "@/lib/useElementWidth";
import { cn } from "@/lib/utils";
import { GlowCard } from "../dos/DosBits";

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
  "Si un cliente no confirma su cita dos horas antes, el sistema le manda un segundo recordatorio por SMS. Si tampoco responde, la cita queda marcada como en riesgo y el barbero lo ve en su agenda. Así puede ofrecer el hueco a quien está en la lista de espera.";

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
