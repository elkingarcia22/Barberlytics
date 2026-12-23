import * as React from "react";
import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { Measure, MorphDevice, StageBackdrop, StageFrame } from "./StageFrame";
import { MORPH, type StageProps } from "./sides";

const HATCH = "bg-[repeating-linear-gradient(135deg,hsl(var(--primary)/0.35)_0_2px,transparent_2px_7px)]";

export function MarginStage(props: StageProps) {
  const margin = props.side === "app" ? 16 : 24;
  return (
    <StageFrame {...props} footer={<Measure side={props.side} label="Margen" web="24 px" app="16 pt" />}>
      <MorphDevice side={props.side}>
        {(["left", "right"] as const).map((edge) => (
          <span key={edge} aria-hidden className={cn("absolute inset-y-0", HATCH, MORPH)} style={{ [edge]: 0, width: margin }} />
        ))}
        <div className={cn("grid gap-2.5 py-4", MORPH, props.side === "app" ? "grid-cols-1" : "grid-cols-2")} style={{ paddingInline: margin }}>
          {["Citas de hoy", "Por cobrar", "Clientes nuevos", "Ocupación"].map((label) => (
            <div key={label} className="rounded-xl border border-border bg-card p-3">
              <p className="truncate text-sm font-semibold text-text-primary">{label}</p>
              <span className="mt-2 block h-2 w-2/3 rounded-full bg-muted" />
            </div>
          ))}
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

type ListForm = "block" | "edge" | "cards";

const LIST_FORMS: readonly { value: ListForm; label: string; note: string }[] = [
  { value: "block", label: "Así", note: "Un bloque a 16 del borde. El título empieza donde empieza el texto." },
  { value: "edge", label: "Pegada", note: "Así no: las filas tocan el borde y nada se alinea con el buscador." },
  { value: "cards", label: "Sueltas", note: "Así no: una tarjeta por fila son diez bordes para leer cinco nombres." },
];

/** La misma lista con la forma buena y las dos que había. Se compara tocando. */
export function ListsStage() {
  const [form, setForm] = React.useState<ListForm>("block");
  const isBlock = form === "block";
  const isCards = form === "cards";
  const current = LIST_FORMS.find((option) => option.value === form);
  return (
    <StageBackdrop>
      <div className="flex h-full flex-col items-center gap-3 p-4">
        <SegmentedControl ariaLabel="Forma de la lista" size="sm" value={form} onChange={(next) => setForm(next as ListForm)} options={LIST_FORMS.map(({ value, label }) => ({ value, label }))} />
        <div className="grid min-h-0 w-full flex-1 grid-cols-[minmax(0,1fr)] place-items-center">
          <MorphDevice side="app">
            <div className="grid gap-3 py-3">
              <div className="mx-4 flex h-9 items-center gap-2 rounded-xl bg-muted px-3 text-xs text-text-secondary">
                <ThemaIcon name="search" className="size-3.5" />
                Buscar cliente
              </div>
              <div>
                <p className={cn("pb-1.5 text-xs font-medium text-text-secondary", MORPH)} style={{ paddingInline: isBlock ? 32 : 16 }}>
                  Vienen hoy
                </p>
                <div className={cn("flex flex-col overflow-hidden", MORPH, isBlock && "border border-border bg-card")} style={{ marginInline: form === "edge" ? 0 : 16, gap: isCards ? 8 : 0, borderRadius: isBlock ? "var(--radius-2xl)" : 0 }}>
                  {["Andrés Gómez", "Carlos Rojas", "Julián Mora", "Mateo Ruiz"].map((name, index) => (
                    <div key={name} className={cn("flex h-11 shrink-0 items-center gap-3 px-4 text-sm text-text-primary", MORPH, isCards ? "rounded-xl border border-border bg-card" : index > 0 && "border-t border-border/60")}>
                      <span aria-hidden className="size-6 shrink-0 rounded-full bg-primary/20" />
                      {name}
                    </div>
                  ))}
                </div>
              </div>
              <span aria-hidden className={cn("absolute inset-y-0 left-0 w-4 transition-opacity duration-500", HATCH, form === "edge" ? "opacity-30" : "opacity-100")} />
            </div>
          </MorphDevice>
        </div>
        <p role="status" className="flex min-h-9 max-w-xs items-center text-center text-xs text-text-secondary">
          {current?.note}
        </p>
      </div>
    </StageBackdrop>
  );
}

export function TouchStage(props: StageProps) {
  const isApp = props.side === "app";
  return (
    <StageFrame {...props} footer={<Measure side={props.side} label="Alto a la vista" web="32 px" app="44 pt" />}>
      <div className="relative grid scale-150 place-items-center sm:scale-[2]">
        <span aria-hidden className="absolute h-11 w-36 rounded-2xl border border-dashed border-primary" />
        <span className={cn("grid w-32 place-items-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground", MORPH, isApp && "w-36")} style={{ height: isApp ? 44 : 32 }}>
          Cobrar
        </span>
        <span aria-hidden className={cn("absolute left-1/2 top-1/2 size-11 rounded-full border-2 border-primary-foreground/70 bg-foreground/20", MORPH, isApp ? "translate-x-1 -translate-y-1/2" : "translate-x-3 -translate-y-1/4")} />
        <span className="absolute left-1/2 top-full mt-3 -translate-x-1/2 whitespace-nowrap text-[8px] text-text-secondary">{isApp ? "El dedo cae dentro del botón" : "La zona punteada también responde"}</span>
      </div>
    </StageFrame>
  );
}

export function RowStage(props: StageProps) {
  const isApp = props.side === "app";
  const height = isApp ? 56 : 40;
  return (
    <StageFrame {...props} footer={<Measure side={props.side} label="Alto de la fila" web="40 px" app="56 pt" />}>
      <MorphDevice side={props.side}>
        {["Andrés Gómez", "Carlos Rojas", "Julián Mora", "Mateo Ruiz"].map((name, index) => (
          <div key={name} className={cn("relative flex items-center gap-3 border-b border-border/60 px-4", MORPH, index === 0 && "bg-primary/10")} style={{ height }}>
            <span className={cn("shrink-0 rounded-full bg-primary/20", MORPH)} style={{ width: isApp ? 36 : 24, height: isApp ? 36 : 24 }} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-text-primary">{name}</span>
              <span className={cn("block overflow-hidden text-xs text-text-secondary", MORPH)} style={{ height: isApp ? 16 : 0, opacity: isApp ? 1 : 0 }}>
                Corte clásico
              </span>
            </span>
            <span className={cn("text-xs text-text-secondary", isApp && "hidden")}>Corte clásico</span>
            {index === 0 && <span aria-hidden className="absolute inset-y-1 right-1.5 w-1.5 border-y-2 border-r-2 border-primary" />}
          </div>
        ))}
      </MorphDevice>
    </StageFrame>
  );
}

export function SafeAreaStage(props: StageProps) {
  const isApp = props.side === "app";
  return (
    <StageFrame {...props} footer={<Measure side={props.side} label="Libre abajo" web="0 px" app="34 pt" />}>
      <MorphDevice side={props.side}>
        <div className="flex-1 space-y-2 p-4">
          {[80, 60, 70].map((width) => (
            <span key={width} className="block h-3 rounded-full bg-muted" style={{ width: `${width}%` }} />
          ))}
        </div>
        <div className={cn("flex border-t border-border/60 p-3", isApp ? "justify-stretch" : "justify-end")}>
          <span className={cn("flex items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground", MORPH, isApp && "flex-1")} style={{ height: isApp ? 44 : 32 }}>
            <ThemaIcon name="check" size="sm" tone="inverse" />
            Guardar
          </span>
        </div>
        <div aria-hidden className={cn("relative shrink-0", HATCH, MORPH)} style={{ height: isApp ? 34 : 0 }}>
          <span className="absolute bottom-2 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-foreground/60" />
        </div>
      </MorphDevice>
    </StageFrame>
  );
}
