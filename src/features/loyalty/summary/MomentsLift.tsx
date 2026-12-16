import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { REASON_KEYS } from "@/features/customers2/bookModel";
import { RetentionCard } from "@/features/customers2/retention/retentionShared";
import type { MomentGoalId, MomentImpact } from "@/features/customers2/touches";
import { FieldAction } from "@/features/customers2/v2/profileActions";
import { pct } from "@/features/marketing/campaignsModel";
import { cn } from "@/lib/utils";
import { MIN_HELD_SAMPLE, liftOfMoment, loyaltyMomentsOf, verdictOf } from "./momentsModel";

const TICKS = [0, 50, 100] as const;

interface MomentsLiftProps {
  /** `undefined` mientras llega. */
  items: readonly MomentImpact[] | undefined;
  /** Abre el detalle; con un momento, en su pestaña. */
  onMoment: (reason?: MomentGoalId) => void;
  className?: string;
}

/**
 * Qué momento funciona: cada uno en su renglón, con el punto lleno donde cumplieron su meta los que recibieron el
 * mensaje y el hueco donde la cumplieron los apartados, sin mensaje. La distancia entre los dos es lo que hace el
 * mensaje; si casi se tocan, vendrían igual. En rojo, si los apartados cumplen más. Tocar un renglón abre su detalle.
 */
export function MomentsLift({ items, onMoment, className }: MomentsLiftProps) {
  const t = useAppT();
  const shown = items ? loyaltyMomentsOf(items) : [];
  const sent = shown.some((item) => item.sent > 0);
  return (
    <RetentionCard
      className={className}
      title={t("loyalty.dash.moments")}
      description={t("loyalty.dash.momentsHint")}
      aside={sent ? <FieldAction label={t("book.act.seeDetail")} onClick={() => onMoment()} testId="loyalty-moments-detail" /> : undefined}
      testId="loyalty-moments"
    >
      {!items ? (
        <LoadingRegion>
          <SkeletonList rows={5} avatar={false} />
        </LoadingRegion>
      ) : !sent ? (
        <p className="text-sm text-text-muted">{t("loyalty.dash.momentsEmpty")}</p>
      ) : (
        <div className="flex flex-col gap-1">
          <Legend />
          <ul className="flex flex-col">
            {shown.map((item) => (
              <MomentRow key={item.reason} item={item} onOpen={() => onMoment(item.reason)} />
            ))}
          </ul>
          <Axis />
        </div>
      )}
    </RetentionCard>
  );
}

/**
 * La columna del nombre y la de la diferencia: la escala de abajo se alinea con la pista. En el celular la pista baja a
 * su propia línea, a lo ancho, con el nombre y la diferencia encima.
 */
const ROW = "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_4rem]";
const TRACK = "col-span-2 row-start-2 sm:col-span-1 sm:col-start-2 sm:row-start-1";
const END = "col-start-2 row-start-1 sm:col-start-3";

function MomentRow({ item, onOpen }: { item: MomentImpact; onOpen: () => void }) {
  const t = useAppT();
  const { formatNumber } = useLocale();
  const name = t(REASON_KEYS[item.reason]);
  if (item.sent === 0 || item.measured === 0) {
    return (
      <li className={cn(ROW, "min-h-11 px-2")} data-testid={`loyalty-moment-${item.reason}`}>
        <span className="line-clamp-2 text-sm text-text-secondary">{name}</span>
        <span className={cn(TRACK, "text-xs text-text-muted")}>{item.sent === 0 ? t("loyalty.verdict.none") : t("loyalty.moments.measuring", { count: formatNumber(item.measuring) })}</span>
      </li>
    );
  }
  const withRate = pct(item.met, item.measured);
  const heldRate = item.heldOutMeasured > 0 ? pct(item.heldOutMet, item.heldOutMeasured) : null;
  const lift = liftOfMoment(item);
  const worse = verdictOf(item) === "worse";
  const tone = worse ? "var(--color-negative)" : "var(--color-brand)";
  const low = heldRate === null ? withRate : Math.min(withRate, heldRate);
  const high = heldRate === null ? withRate : Math.max(withRate, heldRate);
  const label = t("loyalty.dash.momentRow", { moment: name, with: withRate, without: heldRate === null ? t("loyalty.moments.noHeld") : `${heldRate} %` });
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        aria-label={label}
        className={cn(ROW, "min-h-11 w-full rounded-lg px-2 py-1 text-left transition-colors duration-fast hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
        data-testid={`loyalty-moment-${item.reason}`}
      >
        <span className="line-clamp-2 text-sm text-text-primary">{name}</span>
        <span className={cn(TRACK, "relative h-5")} aria-hidden>
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
          <span className={cn("absolute top-1/2 h-1 -translate-y-1/2 rounded-full", lift === null ? "opacity-15" : "opacity-40")} style={{ left: `${low}%`, width: `${high - low}%`, backgroundColor: tone }} />
          {/* Con pocos apartados el hueco se apaga: se ve, pero no se compara. */}
          {heldRate !== null && <span className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface", lift === null && "opacity-50")} style={{ left: `${heldRate}%`, borderColor: tone }} />}
          <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-sm" style={{ left: `${withRate}%`, backgroundColor: tone }} />
        </span>
        <span className={cn(END, "text-right text-sm font-semibold tabular-nums", worse ? "text-status-negative" : "text-text-primary")}>
          {lift === null ? <span className="font-normal text-text-muted">—</span> : t("loyalty.moments.points", { points: `${lift > 0 ? "+" : ""}${lift}` })}
        </span>
      </button>
    </li>
  );
}

function Legend() {
  const t = useAppT();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 pb-2 text-xs text-text-muted">
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-brand" aria-hidden />
        {t("loyalty.moments.withMessage")}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full border-2 border-brand" aria-hidden />
        {t("loyalty.moments.withoutMessage")}
      </span>
      <span className="ml-auto">{t("loyalty.dash.momentsDiff", { count: MIN_HELD_SAMPLE })}</span>
    </div>
  );
}

function Axis() {
  return (
    <div className={cn(ROW, "px-2 pt-1 text-xs text-text-muted")} aria-hidden>
      <span />
      <span className={cn(TRACK, "relative h-4")}>
        {TICKS.map((tick) => (
          <span key={tick} className={cn("absolute top-0 tabular-nums", tick === 0 ? "left-0" : tick === 100 ? "right-0" : "left-1/2 -translate-x-1/2")}>
            {`${tick} %`}
          </span>
        ))}
      </span>
    </div>
  );
}
