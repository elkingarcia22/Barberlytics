import type { GlyphIcon } from "@/icons/glyphs";
import { Ban } from "@/icons/glyphs/Ban";
import { Crown } from "@/icons/glyphs/Crown";
import { Flame } from "@/icons/glyphs/Flame";
import { Globe } from "@/icons/glyphs/Globe";
import { MegaphoneOff } from "@/icons/glyphs/MegaphoneOff";
import { MessageSquareOff } from "@/icons/glyphs/MessageSquareOff";
import { Repeat } from "@/icons/glyphs/Repeat";
import { Sparkles } from "@/icons/glyphs/Sparkles";
import { Store } from "@/icons/glyphs/Store";
import { Undo2 } from "@/icons/glyphs/Undo2";
import { UserCheck } from "@/icons/glyphs/UserCheck";
import { UserPlus } from "@/icons/glyphs/UserPlus";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { CONDITION_HINT_KEYS, CONDITION_KEYS, STAGE_HINT_KEYS, STAGE_KEYS } from "./bookModel";
import { CONDITION_STYLE, type BadgeVariant } from "./bookStyle";
import type { BookConditionKind, BookRestriction, BookRow, BookStage } from "./types";

/**
 * Las piezas chicas de «Clientes 2»: una insignia por cada dato del cliente —etapa, relación, condición— y
 * las marcas que van encima (recuperado, nuevo para el barbero, restricciones). Cada una lleva su
 * explicación en un tooltip: las reglas del motor no se escriben en pantalla (DEC-013).
 */


const STAGE_STYLE: Readonly<Record<BookStage, { icon: GlyphIcon; variant: BadgeVariant }>> = {
  none: { icon: UserPlus, variant: "outline" },
  new: { icon: Sparkles, variant: "neutral" },
  retained: { icon: Repeat, variant: "info" },
  repeat: { icon: Flame, variant: "positive" },
  vip: { icon: Crown, variant: "default" },
};


const RESTRICTION_STYLE: Readonly<Record<BookRestriction, { icon: GlyphIcon; key: AppMessageKey; variant: BadgeVariant }>> = {
  blocked: { icon: Ban, key: "book.restriction.blocked", variant: "destructive" },
  onlineOnly: { icon: Globe, key: "book.restriction.onlineOnly", variant: "outline" },
  smsStop: { icon: MessageSquareOff, key: "book.restriction.smsStop", variant: "outline" },
  noPromotions: { icon: MegaphoneOff, key: "book.restriction.noPromotions", variant: "outline" },
};

function HintBadge({ icon: Icon, variant, label, hint }: { icon: GlyphIcon; variant: BadgeVariant; label: string; hint?: string }) {
  const badge = (
    <Badge variant={variant}>
      <Icon className="size-3" aria-hidden /> {label}
    </Badge>
  );
  if (!hint) return badge;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex" tabIndex={0}>
          {badge}
        </span>
      </TooltipTrigger>
      <TooltipContent>{hint}</TooltipContent>
    </Tooltip>
  );
}

export function StageBadge({ stage }: { stage: BookStage }) {
  const t = useAppT();
  const { icon, variant } = STAGE_STYLE[stage];
  return <HintBadge icon={icon} variant={variant} label={t(STAGE_KEYS[stage])} hint={t(STAGE_HINT_KEYS[stage])} />;
}

export function ConditionBadge({ kind }: { kind: BookConditionKind }) {
  const t = useAppT();
  const { icon, variant } = CONDITION_STYLE[kind];
  return <HintBadge icon={icon} variant={variant} label={t(CONDITION_KEYS[kind])} hint={t(CONDITION_HINT_KEYS[kind])} />;
}


/** De la barbería o del barbero que se la ganó; con el nombre de pila para que quepa en la fila. */
export function RelationshipBadge({ row, nameOf }: { row: BookRow; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const full = nameOf(row.state.relationship.barberId);
  if (row.state.relationship.kind === "shop" || !full) return <HintBadge icon={Store} variant="outline" label={t("book.relationship.shop")} hint={t("book.relationship.shopHint")} />;
  return <HintBadge icon={UserCheck} variant="secondary" label={t("book.relationship.barber", { name: full.split(" ")[0] })} hint={t("book.relationship.barberHint", { name: full })} />;
}

/** Lo que va encima de los tres datos: recuperado, nuevo para el barbero de su próxima cita y las restricciones. */
export function StateMarks({ row, nameOf, withRestrictions = true }: { row: BookRow; nameOf: (id: string | null) => string | null; withRestrictions?: boolean }) {
  const t = useAppT();
  const next = row.state.nextAppointment;
  const nextBarber = next?.newToBarber ? nameOf(next.barberId) : null;
  return (
    <>
      {row.state.wonBackAt && <HintBadge icon={Undo2} variant="positive" label={t("book.wonBack")} hint={t("book.wonBackHint")} />}
      {nextBarber && <HintBadge icon={UserPlus} variant="info" label={t("book.newToBarber", { name: nextBarber.split(" ")[0] })} />}
      {withRestrictions &&
        row.restrictions
          .filter((item) => item !== "noPromotions")
          .map((item) => {
            const style = RESTRICTION_STYLE[item];
            return <HintBadge key={item} icon={style.icon} variant={style.variant} label={t(style.key)} />;
          })}
    </>
  );
}

/** Todas las restricciones, promociones incluidas: el vistazo y la ficha las dicen enteras. */
export function RestrictionBadges({ restrictions }: { restrictions: readonly BookRestriction[] }) {
  const t = useAppT();
  return (
    <>
      {restrictions.map((item) => {
        const style = RESTRICTION_STYLE[item];
        return <HintBadge key={item} icon={style.icon} variant={style.variant} label={t(style.key)} />;
      })}
    </>
  );
}

/** Un valor del filtro de una columna con cuántos lo tienen, alineado a la derecha. */
export function CountedOption({ label, count }: { label: string; count: string }) {
  return (
    <span className="flex w-full items-center justify-between gap-3">
      {label}
      <span className="tabular-nums text-text-muted">{count}</span>
    </span>
  );
}

/** Una insignia que, si su columna se estrecha, corta el texto con elipsis en vez de ensancharla (el tooltip global lo enseña entero). */
export function TruncatedBadge({ variant, label }: { variant: React.ComponentProps<typeof Badge>["variant"]; label: string }) {
  return (
    <Badge variant={variant} className="max-w-full">
      <span className="min-w-0 truncate">{label}</span>
    </Badge>
  );
}
