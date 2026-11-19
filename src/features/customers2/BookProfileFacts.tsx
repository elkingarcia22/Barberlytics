import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { CONDITION_HINT_KEYS, STAGE_HINT_KEYS } from "./bookModel";
import { ConditionBadge, RelationshipBadge, RestrictionBadges, StageBadge, StateMarks } from "./bookShared";
import type { BookRow } from "./types";

/**
 * Los cuatro datos del cliente arriba de su ficha, cada uno con su pregunta y una línea que dice qué significa:
 * cuántas veces vino (etapa), de quién es cliente (relación), cómo va contra su ritmo (condición) y, si hay, lo que
 * además hay que saber (recuperado, nuevo para el barbero, restricciones). Sueltos como etiquetas no se entendían.
 */
export function BookProfileFacts({ row, nameOf }: { row: BookRow; nameOf: (id: string | null) => string | null }) {
  const t = useAppT();
  const { state } = row;
  const barber = nameOf(state.relationship.barberId);
  const hasMarks = state.wonBackAt !== null || state.nextAppointment?.newToBarber === true || row.restrictions.length > 0;
  return (
    <dl className={hasMarks ? "grid gap-2 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-2 sm:grid-cols-3"} data-testid="book-profile-chips">
      <Fact label={t("book.facts.stage")} hint={t(STAGE_HINT_KEYS[state.stage])}>
        <StageBadge stage={state.stage} />
      </Fact>
      <Fact label={t("book.facts.relationship")} hint={state.relationship.kind === "barber" && barber ? t("book.facts.relationshipBarber", { name: barber }) : t("book.facts.relationshipShop")}>
        <RelationshipBadge row={row} nameOf={nameOf} />
      </Fact>
      <Fact label={t("book.facts.condition")} hint={state.condition ? t(CONDITION_HINT_KEYS[state.condition.kind]) : t("book.facts.conditionNone")}>
        {state.condition ? <ConditionBadge kind={state.condition.kind} /> : <span className="text-sm text-text-muted">—</span>}
      </Fact>
      {hasMarks && (
        <Fact label={t("book.facts.marks")}>
          <span className="flex flex-wrap gap-1">
            <StateMarks row={row} nameOf={nameOf} withRestrictions={false} />
            <RestrictionBadges restrictions={row.restrictions} />
          </span>
        </Fact>
      )}
    </dl>
  );
}

function Fact({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-lg bg-surface-subtle p-3">
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="flex flex-col items-start gap-1">
        {children}
        {hint && <span className="line-clamp-2 text-xs text-text-secondary">{hint}</span>}
      </dd>
    </div>
  );
}
