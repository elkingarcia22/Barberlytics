import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { SegmentedControl } from "@/components/selection";
import { cn } from "@/lib/utils";
import { buildThemeTokens, useTheme } from "@/themes";
import { VisualStage } from "../../../components/EntryVisuals";

/**
 * «Mírala»: la lista de revisión manda sobre la muestra. Marcar una casilla la pone en ese modo, en ese ancho o con los
 * textos más largos, para revisarla; desmarcarla la devuelve. Los segmentados de abajo cambian la muestra sin marcar nada.
 */

type Mode = "light" | "dark";
type CheckId = Mode | "narrow" | "fit";

const CHECKS: readonly { id: CheckId; label: string }[] = [
  { id: "light", label: "Modo claro" },
  { id: "dark", label: "Modo oscuro" },
  { id: "narrow", label: "Celular, 375 px" },
  { id: "fit", label: "Sin desbordes ni textos cortados" },
];

const MODES = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Oscuro" },
];
const WIDTHS = [
  { value: "narrow", label: "375 px" },
  { value: "wide", label: "Ancho" },
];

const ROWS = [
  { who: "Andrés Gómez", long: "Andrés Felipe Gómez Villavicencio de la Espriella", how: "SMS · 24 h antes", longHow: "SMS y correo · 24 h antes y otra vez 2 h antes de la cita", on: true },
  { who: "Carlos Rojas", long: "Carlos Alberto Rojas Santamaría", how: "Correo · 2 h antes", longHow: "Correo · 2 h antes, y la noche anterior si la cita es temprano", on: true },
  { who: "Julián Mora", long: "Julián Mora", how: "SMS · 2 h antes", longHow: "SMS · 2 h antes", on: false },
];

/** Los textos de estado se calculan en `:root`; dentro de la muestra se vuelven a calcular con los colores de su modo. */
const STATUS_TEXT: Readonly<Record<Mode, Record<string, string>>> = {
  light: { "--status-text-mix": "45%" },
  dark: { "--status-text-mix": "62%" },
};
const SUCCESS_TEXT = "color-mix(in oklab, hsl(var(--success)) var(--status-text-mix), hsl(var(--foreground)))";

export function ReviewChecklist() {
  const { preset, resolvedMode } = useTheme();
  const [done, setDone] = React.useState<readonly CheckId[]>([]);
  // `null` = el modo en el que se está leyendo la doc.
  const [picked, setPicked] = React.useState<Mode | null>(null);
  const [narrow, setNarrow] = React.useState(false);
  const mode = picked ?? resolvedMode;
  const isLong = done.includes("fit");
  // El fondo va aquí y no solo en la clase: el vidrio de la página pinta las tarjetas con el color de su propio modo.
  const scope = React.useMemo(
    () => ({ ...buildThemeTokens(preset, mode), ...STATUS_TEXT[mode], "--success-text": SUCCESS_TEXT, backgroundColor: "var(--color-surface)", colorScheme: mode }) as React.CSSProperties,
    [preset, mode]
  );

  const toggle = (id: CheckId) => {
    const marked = !done.includes(id);
    const next = marked ? [...done, id] : done.filter((item) => item !== id);
    setDone(next);
    if (id === "narrow") setNarrow(marked);
    if (id === "light" || id === "dark") {
      const other: Mode = id === "light" ? "dark" : "light";
      setPicked(marked ? id : next.includes(other) ? other : null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:items-center">
      <VisualStage className="min-h-[300px] flex-col gap-4">
        <div
          data-testid="review-sample"
          data-mode={mode}
          data-width={narrow ? "narrow" : "wide"}
          style={scope}
          className={cn("w-full rounded-2xl border border-border/60 bg-surface p-4 text-text-primary shadow-premium transition-colors", mode === "dark" && "dark", narrow ? "max-w-[375px]" : "max-w-lg")}
        >
          <p className="text-sm font-semibold text-text-primary">Recordatorios</p>
          {/* Con «sin desbordes» se ven los márgenes: ningún texto puede pasar de la línea. */}
          <ul className={cn("mt-3 divide-y divide-border/60 outline-1 outline-offset-4", isLong && "outline-dashed outline-primary/60")}>
            {ROWS.map((row) => (
              <li key={row.who} className={cn("flex gap-2 py-2.5", narrow ? "flex-col" : "items-center justify-between")}>
                <span className="min-w-0">
                  <span className="block break-words text-sm text-text-primary">{isLong ? row.long : row.who}</span>
                  <span className="block break-words text-xs text-text-muted">{isLong ? row.longHow : row.how}</span>
                </span>
                <Badge className={narrow ? "self-start" : undefined} variant={row.on ? "positive" : "neutral"}>
                  {row.on ? "Activo" : "Pausado"}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <SegmentedControl className="w-auto" size="sm" ariaLabel="Modo de la muestra" options={MODES} value={mode} onChange={(value) => setPicked(value as Mode)} />
          <SegmentedControl className="w-auto" size="sm" ariaLabel="Ancho de la muestra" options={WIDTHS} value={narrow ? "narrow" : "wide"} onChange={(value) => setNarrow(value === "narrow")} />
        </div>
      </VisualStage>
      <div className="space-y-3">
        {CHECKS.map(({ id, label }) => (
          <label key={id} className="flex cursor-pointer items-center gap-3 text-[15px] text-text-secondary">
            <Checkbox checked={done.includes(id)} onCheckedChange={() => toggle(id)} />
            <span className={cn(done.includes(id) && "text-text-primary")}>{label}</span>
          </label>
        ))}
        <p role="status" className="min-h-5 text-sm font-medium text-success-text">
          {done.length === CHECKS.length && "Lista para entregar."}
        </p>
        <p className="text-xs text-text-muted">Con piezas y clases del tema casi siempre sale solo. Revísalo igual: con el navegador integrado, resize_window a 375.</p>
      </div>
    </div>
  );
}
