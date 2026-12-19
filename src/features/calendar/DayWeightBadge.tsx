import type { GlyphIcon } from "@/icons/glyphs";
import { Feather } from "@/icons/glyphs/Feather";
import { Flame } from "@/icons/glyphs/Flame";
import { Minus } from "@/icons/glyphs/Minus";
import { useAppT, type AppMessageKey } from "@/app/i18n";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { DayWeight, DayWeightLevel } from "./dayWeight";

/**
 * La píldora de «día pesado» / «día suave»: sale en la cabecera de la semana,
 * en el mes, en la lista y en el panel del día. Lo de por qué (cuántas citas
 * suele tener ese día frente a uno cualquiera) va en su tooltip. Un día normal
 * no se marca, salvo donde se pide con `showNormal`.
 */

const LEVEL: Record<DayWeightLevel, { icon: GlyphIcon; label: AppMessageKey; tone: "warning" | "info" | "neutral" }> = {
  heavy: { icon: Flame, label: "calendar.weight.heavy", tone: "warning" },
  light: { icon: Feather, label: "calendar.weight.light", tone: "info" },
  normal: { icon: Minus, label: "calendar.weight.normal", tone: "neutral" },
};

export interface DayWeightBadgeProps {
  weight: DayWeight | null;
  /** Cuántas citas lleva ya el día, para decirlo en el tooltip. */
  booked?: number;
  /** Solo el icono en su círculo (para la celda del mes, que es estrecha). */
  compact?: boolean;
  /** Solo el icono, en tono secundario y sin círculo: dentro de otro control (el campo de la fecha). */
  bare?: boolean;
  showNormal?: boolean;
  className?: string;
}

export function DayWeightBadge({ weight, booked, compact = false, bare = false, showNormal = false, className }: DayWeightBadgeProps) {
  const t = useAppT();
  if (!weight || (weight.level === "normal" && !showNormal)) return null;
  const level = LEVEL[weight.level];
  const Icon = level.icon;
  const label = t(level.label);
  const detail = t("calendar.weight.hint", { expected: weight.expected, average: weight.average });
  const shared = { role: "img", "aria-label": `${label}. ${detail}`, "data-testid": `day-weight-${weight.level}` } as const;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {bare ? (
          <span {...shared} className={cn("inline-flex shrink-0 items-center justify-center text-text-secondary", className)}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
        ) : (
          <Badge {...shared} variant={level.tone} className={cn(compact && "w-5 px-0", className)}>
            <Icon className="size-3" aria-hidden="true" />
            {!compact && label}
          </Badge>
        )}
      </TooltipTrigger>
      <TooltipContent className="max-w-64">
        <span className="flex flex-col gap-0.5 text-left">
          <Text as="span" size="xs" weight="semibold" className="block text-inherit">
            {label}
          </Text>
          <Text as="span" size="xs" className="block text-inherit">
            {detail}
          </Text>
          {booked !== undefined && (
            <Text as="span" size="xs" className="mt-1 block text-inherit opacity-80">
              {t("calendar.weight.booked", { booked, expected: weight.expected })}
            </Text>
          )}
        </span>
      </TooltipContent>
    </Tooltip>
  );
}
