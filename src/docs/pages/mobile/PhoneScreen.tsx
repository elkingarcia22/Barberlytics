import * as React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { MOBILE_TABS, type MobileTabId } from "@/features/access/mobileTabs";
import { DeviceFrame } from "@/features/booking/preview/DeviceFrame";
import { resolveLocalized, useLocale } from "@/i18n";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { useFrameTurn } from "../../mobile/frameQueue";
import { nativePreviewUrl } from "../../mobile/nativePreview";
import { useNativeFrame } from "../../mobile/useNativeFrame";

/** Las pestañas de quien administra el local. */
const TABS: readonly MobileTabId[] = ["inicio", "agenda", "clientes", "caja", "mas"];
/** El teléfono mide 390 × 844 por dentro; en la página se enseña más pequeño, todo a la vez. */
const PHONE = { width: 390, height: 844 } as const;
const SCALE = 0.78;
/** Silencio y volumen a la izquierda; bloqueo a la derecha. */
const SIDE_BUTTONS = ["-left-1.5 top-28 h-8", "-left-1.5 top-44 h-14", "-left-1.5 top-60 h-14", "-right-1.5 top-48 h-20"] as const;

export interface PhoneView {
  /** La demo de la app que llena la pantalla. */
  piece: string;
  /** Una muestra concreta de esa demo, «sección.nombre». */
  sample?: string;
  /** Para el lector y, si la pantalla no trae su propia cabecera, el título de arriba. */
  title: string;
  hasOwnHeader?: boolean;
  /** La pestaña en la que se está. Sin ella es una tarea abierta encima: lleva «Atrás» y no hay pestañas. */
  tab?: MobileTabId;
}

/**
 * Un celular negro con una pantalla de la app, viva. Lo que se abre al tocarla sale dentro del propio teléfono.
 * El título y las pestañas los pone el sistema del teléfono, no la app: aquí los pone este marco.
 */
export function PhoneScreen({ piece, sample, title, hasOwnHeader = false, tab }: PhoneView) {
  const wanted = sample ? `${piece}/${sample}` : piece;
  const [src] = React.useState(() => nativePreviewUrl(piece, sample));
  const { frame, ready, painted, size, theme, send } = useNativeFrame({ height: PHONE.height });
  const holder = React.useRef<HTMLDivElement>(null);
  const asked = React.useRef(wanted);
  React.useEffect(() => {
    if (!ready || asked.current === wanted) return;
    asked.current = wanted;
    send({ type: "vaho:pieza", piece, scene: sample });
  }, [ready, wanted, piece, sample, send]);
  // La app espera a que la doc coloque el marco al cambiar de pantalla; aquí nunca se mueve.
  React.useEffect(() => {
    if (painted) send({ type: "vaho:puesto" });
  }, [painted, size.open, size.screen, send]);
  const isShown = painted && (size.sample ?? size.piece) === wanted;
  const isMyTurn = useFrameTurn(holder, isShown);
  const isAway = isShown && size.open && size.screen;
  const isDimmed = isShown && size.open && !size.screen;
  return (
    <div ref={holder} className="relative shrink-0" style={{ width: PHONE.width * SCALE, height: PHONE.height * SCALE }} aria-busy={!isShown}>
      <div className="absolute left-0 top-0 h-[844px] w-[390px] origin-top-left" style={{ transform: `scale(${SCALE})` }}>
        {/* El canto y los botones: sin ellos, un teléfono negro se pierde sobre el fondo oscuro. */}
        {SIDE_BUTTONS.map((place) => (
          <span key={place} aria-hidden className={cn("absolute w-1 rounded-full bg-foreground/60 dark:bg-foreground/35", place)} />
        ))}
        <span aria-hidden className="absolute -inset-[3px] rounded-[3.2rem] bg-foreground/60 dark:bg-foreground/35" />
        <DeviceFrame device="phone">
          {/* Dentro de una tarjeta de vidrio `bg-background` se transparenta: la pantalla de un teléfono, no. */}
          <span aria-hidden className="absolute inset-0 bg-[hsl(var(--background))]" />
          <span aria-hidden className="absolute left-9 top-2.5 text-sm font-semibold tabular-nums text-text-primary">10:20</span>
          <span aria-hidden className="absolute right-8 top-3.5 h-3 w-6 rounded-sm border border-text-primary p-0.5">
            <span className="block h-full w-3/4 rounded-[1px] bg-text-primary" />
          </span>
          <div className="relative flex h-full flex-col">
            {!isAway && !hasOwnHeader && <TitleBar title={title} isTask={!tab} isDimmed={isDimmed} />}
            {/* Una pantalla entera trae sus márgenes; una pieza suelta los toma de aquí. */}
            <div className={cn("relative min-h-0 flex-1", isShown && !size.fullScreen && !isAway && "px-2 pt-2")}>
              <div aria-hidden className={cn("absolute inset-0 flex flex-col gap-3 p-4 transition-opacity duration-300 motion-reduce:transition-none", isShown && "opacity-0")}>
                {[0, 1, 2, 3, 4].map((row) => (
                  <Skeleton key={row} className={cn("h-16 rounded-2xl", isShown && "animate-none")} />
                ))}
              </div>
              <iframe
                ref={frame}
                src={isMyTurn ? src : undefined}
                title={`${title}, en la app`}
                style={{ colorScheme: theme.mode }}
                className={cn("relative block size-full border-0 bg-transparent transition-opacity duration-300 motion-reduce:transition-none", isShown ? "opacity-100" : "opacity-0")}
              />
            </div>
            {tab && !isAway && <TabStrip active={tab} isDimmed={isDimmed} />}
            <span aria-hidden className="mx-auto mb-2 mt-1.5 h-1 w-32 shrink-0 rounded-full bg-text-primary" />
          </div>
        </DeviceFrame>
      </div>
    </div>
  );
}

function TitleBar({ title, isTask, isDimmed }: { title: string; isTask: boolean; isDimmed: boolean }) {
  return (
    <div className={cn("flex shrink-0 items-center px-4 pb-2 pt-3 transition-opacity motion-reduce:transition-none", isTask && "justify-center", isDimmed && "opacity-40")}>
      {isTask && <ThemaIcon name="chevronLeft" tone="primary" className="absolute left-4 size-6" />}
      <p className={cn("font-heading font-bold text-text-primary", isTask ? "text-lg" : "text-3xl")}>{title}</p>
    </div>
  );
}

function TabStrip({ active, isDimmed }: { active: MobileTabId; isDimmed: boolean }) {
  const { locale } = useLocale();
  return (
    <div aria-hidden className={cn("flex shrink-0 border-t border-border bg-surface pt-2 transition-opacity motion-reduce:transition-none", isDimmed && "opacity-40")}>
      {TABS.map((id) => {
        const isActive = id === active;
        return (
          <span key={id} className={cn("flex flex-1 flex-col items-center gap-1 text-[11px] font-medium", isActive ? "text-primary" : "text-text-muted")}>
            <ThemaIcon name={MOBILE_TABS[id].icon as IconName} tone={isActive ? "primary" : "muted"} className="size-6" />
            {resolveLocalized(MOBILE_TABS[id].label, locale)}
          </span>
        );
      })}
    </div>
  );
}
