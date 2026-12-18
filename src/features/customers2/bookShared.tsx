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
import { StatusBadge, type StatusVocabulary } from "@/components/data-display";
import { CONDITION_HINT_KEYS, CONDITION_KEYS, STAGE_HINT_KEYS, STAGE_KEYS } from "./bookModel";
import { CONDITION_STYLE } from "./bookStyle";
import type { BookConditionKind, BookRestriction, BookRow, BookStage } from "./types";

/**
 * Las piezas chicas de «Clientes 2»: una insignia por cada dato del cliente —etapa, relación, condición— y
 * las marcas que van encima (recuperado, nuevo para el barbero, restricciones). Cada una lleva su
 * explicación en un tooltip: las reglas del motor no se escriben en pantalla (DEC-013).
 */


const STAGE_STYLE: StatusVocabulary<BookStage> = {
  none: { icon: UserPlus, variant: "outline" },
  new: { icon: Sparkles, variant: "neutral" },
  retained: { icon: Repeat, variant: "info" },
  repeat: { icon: Flame, variant: "positive" },
  vip: { icon: Crown, variant: "default" },
};

const RELATIONSHIP_STYLE: StatusVocabulary<"shop" | "barber"> = {
  shop: { icon: Store, variant: "outline" },
  barber: { icon: UserCheck, variant: "secondary" },
};

const MARK_STYLE: StatusVocabulary<"wonBack" | "newToBarber"> = {
  wonBack: { icon: Undo2, variant: "positive" },
  newToBarber: { icon: UserPlus, variant: "info" },
};

const RESTRICTION_STYLE: StatusVocabulary<BookRestriction> = {
  blocked: { icon: Ban, variant: "destructive" },
  onlineOnly: { icon: Globe, variant: "outline" },
  smsStop: { icon: MessageSquareOff, variant: "outline" },
  noPromotions: { icon: MegaphoneOff, variant: "outline" },
};

const RESTRICTION_LABEL: Readonly<Record<BookRestriction, AppMessageKey>> = {
  blocked: "book.restriction.blocked",
  onlineOnly: "book.restriction.onlineOnly",
  smsStop: "book.restriction.smsStop",
  noPromotions: "book.restriction.noPromotions",
};

export function StageBadge({ stage }: { stage: BookStage }) {
  const t = useAppT();
  return <StatusBadge vocabulary={STAGE_STYLE} status={stage} label={t(STAGE_KEYS[stage])} hint={t(STAGE_HINT_KEYS[stage])} />;
}

export function ConditionBadge({ kind }: { kind: BookConditionKind }) {
  const t = useAppT();
  return <StatusBadge vocabulary={CONDITION_STYLE} status={kind} label={t(CONDITION_KEYS[kind])} hint={t(CONDITION_HINT_KEYS[kind])} />;
}


/** De la barbería o del barbero que se la ganó; con el nombre de pila para que quepa en la fila. */
export function RelationshipBadge({ row, nameOf }: { row: BookRow; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const full = nameOf(row.state.relationship.barberId);
  if (row.state.relationship.kind === "shop" || !full) return <StatusBadge vocabulary={RELATIONSHIP_STYLE} status="shop" label={t("book.relationship.shop")} hint={t("book.relationship.shopHint")} />;
  return <StatusBadge vocabulary={RELATIONSHIP_STYLE} status="barber" label={t("book.relationship.barber", { name: full.split(" ")[0] })} hint={t("book.relationship.barberHint", { name: full })} />;
}

/** Lo que va encima de los tres datos: recuperado, nuevo para el barbero de su próxima cita y las restricciones. */
export function StateMarks({ row, nameOf, withRestrictions = true }: { row: BookRow; nameOf: (id: string | null) => string | null; withRestrictions?: boolean }) {
  const t = useAppT();
  const next = row.state.nextAppointment;
  const nextBarber = next?.newToBarber ? nameOf(next.barberId) : null;
  return (
    <>
      {row.state.wonBackAt && <StatusBadge vocabulary={MARK_STYLE} status="wonBack" label={t("book.wonBack")} hint={t("book.wonBackHint")} />}
      {nextBarber && <StatusBadge vocabulary={MARK_STYLE} status="newToBarber" label={t("book.newToBarber", { name: nextBarber.split(" ")[0] })} />}
      {withRestrictions &&
        row.restrictions
          .filter((item) => item !== "noPromotions")
          .map((item) => <StatusBadge key={item} vocabulary={RESTRICTION_STYLE} status={item} label={t(RESTRICTION_LABEL[item])} />)}
    </>
  );
}

/** Todas las restricciones, promociones incluidas: el vistazo y la ficha las dicen enteras. */
export function RestrictionBadges({ restrictions }: { restrictions: readonly BookRestriction[] }) {
  const t = useAppT();
  return (
    <>
      {restrictions.map((item) => <StatusBadge key={item} vocabulary={RESTRICTION_STYLE} status={item} label={t(RESTRICTION_LABEL[item])} />)}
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
