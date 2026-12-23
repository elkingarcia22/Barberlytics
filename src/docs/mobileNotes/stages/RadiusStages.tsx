import { motion } from "framer-motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import { Measure, MorphDevice, StageFrame } from "./StageFrame";
import { MORPH, type StageProps } from "./sides";

export function TouchRadiusStage(props: StageProps) {
  const isApp = props.side === "app";
  return (
    <StageFrame
      {...props}
      footer={
        <>
          <Measure side={props.side} label="Botón" web="lg" app="xl" />
          <Measure side={props.side} label="Campo" web="md" app="xl" />
        </>
      }
    >
      <div className="grid w-40 scale-[1.6] gap-2.5 sm:w-44 sm:scale-[1.9]">
        <span className={cn("flex items-center border-2 border-border-strong bg-popover px-3 text-xs text-text-secondary", MORPH)} style={{ height: isApp ? 44 : 32, borderRadius: isApp ? "var(--radius-xl)" : "var(--radius-md)" }}>
          Nombre
        </span>
        <span className={cn("grid place-items-center bg-primary text-xs font-semibold text-primary-foreground", MORPH)} style={{ height: isApp ? 44 : 32, borderRadius: isApp ? "var(--radius-xl)" : "var(--radius-lg)" }}>
          Guardar
        </span>
      </div>
    </StageFrame>
  );
}

export function ListRadiusStage(props: StageProps) {
  const isApp = props.side === "app";
  return (
    <StageFrame {...props} footer={<Measure side={props.side} label="Bloque" web="tarjeta con margen" app="filas a sangre" />}>
      <MorphDevice side={props.side}>
        <div className={cn("p-4", isApp && "px-3")}>
          <div className={cn("border border-border bg-card", MORPH)} style={{ padding: isApp ? 0 : 14, borderRadius: isApp ? "var(--radius-2xl)" : "var(--radius-xl)" }}>
            {["Corte clásico", "Barba", "Corte y barba", "Cejas"].map((name, index) => (
              <div key={name} className={cn("flex items-center justify-between text-sm text-text-primary", MORPH, index > 0 && "border-t border-border/70")} style={{ height: isApp ? 50 : 38, paddingInline: isApp ? 14 : 4 }}>
                {name}
                <span className="h-2 w-8 rounded-full bg-muted" />
              </div>
            ))}
          </div>
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

export function SheetRadiusStage(props: StageProps) {
  const isApp = props.side === "app";
  return (
    <StageFrame {...props} footer={<Measure side={props.side} label="Radio" web="12 px" app="24 pt arriba" />}>
      <MorphDevice side={props.side}>
        <div aria-hidden className="space-y-2 p-4">
          {[70, 90, 50].map((width) => (
            <span key={width} className="block h-3 rounded-full bg-muted" style={{ width: `${width}%` }} />
          ))}
        </div>
        <span aria-hidden className="absolute inset-0 bg-black/40" />
        <div
          className={cn("absolute flex flex-col gap-3 border-2 border-primary/60 bg-popover p-4", MORPH)}
          style={{ left: isApp ? 0 : "18%", right: isApp ? 0 : "18%", bottom: isApp ? 0 : 50, borderRadius: isApp ? "24px 24px 0 0" : "12px 12px 12px 12px", paddingBottom: isApp ? 34 : 16 }}
        >
          <p className="text-sm font-semibold text-text-primary">Cobrar cita</p>
          <span className="h-2.5 w-3/4 rounded-full bg-muted" />
          <span className={cn("grid place-items-center rounded-xl bg-primary text-xs font-semibold text-primary-foreground", MORPH)} style={{ height: isApp ? 44 : 32 }}>
            Cobrar
          </span>
        </div>
      </MorphDevice>
    </StageFrame>
  );
}

/** En la app la tarjeta está plana hasta que se toma: arrástrala y se levanta. */
export function ShadowStage(props: StageProps) {
  const isApp = props.side === "app";
  const reduced = useReducedMotion();
  return (
    <StageFrame {...props} footer={<p className="text-sm text-text-secondary">{isApp ? "Arrastra una: solo esa levanta sombra." : "Cada nivel tiene su sombra."}</p>}>
      <div className="grid w-full max-w-[280px] gap-4">
        {["Tarjeta", "Cajón", "Barra flotante"].map((name, index) => (
          <motion.div
            key={name}
            drag={isApp}
            dragSnapToOrigin
            dragElastic={0.4}
            dragTransition={{ bounceStiffness: 300, bounceDamping: 26 }}
            whileDrag={{ scale: reduced ? 1 : 1.05, zIndex: 5, boxShadow: "var(--shadow-drawer)" }}
            className={cn("flex h-16 items-center justify-between rounded-2xl border border-border bg-popover px-5 text-sm font-semibold text-text-primary transition-shadow duration-700", isApp ? "cursor-grab touch-none active:cursor-grabbing" : ["shadow-card", "shadow-drawer", "shadow-rail"][index])}
          >
            {name}
            <span aria-hidden className={cn("grid gap-1", MORPH, !isApp && "opacity-0")}>
              {[0, 1, 2].map((line) => (
                <span key={line} className="block h-0.5 w-4 rounded-full bg-text-muted" />
              ))}
            </span>
          </motion.div>
        ))}
      </div>
    </StageFrame>
  );
}
