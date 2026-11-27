import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerTags } from "@/features/customers/CustomerLoyalty";
import { CustomerNotes } from "@/features/customers/CustomerOverview";
import { SOURCE_KEYS, branchName } from "@/features/customers/customersUtils";
import { ConditionBadge, RelationshipBadge, StageBadge } from "../bookShared";
import { ProfileNextAction } from "./ProfileNextAction";
import { ProfilePersonContact } from "./ProfilePersonContact";
import { ProfileServe } from "./ProfileServe";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";

const SINCE: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };

const Pending = ({ className = "h-40" }: { className?: string }) => <Skeleton className={`w-full rounded-2xl ${className}`} />;

/**
 * «Perfil»: quién es el cliente, en la versión de la ficha con las cifras juntas en el Resumen. Arriba quién es —etapa,
 * relación y condición, y desde cuándo y por dónde llegó—; debajo, a la izquierda lo que se hace
 * con él (qué toca), cómo atenderlo (actitud, sus gustos y su último corte) y sus notas; a la derecha cómo se le
 * escribe, de dónde es y sus etiquetas. Aquí no hay cifras: viven en el Resumen.
 */
export function ProfilePerson({ detail, customer, nameOf, showMoney, showContact, formatMoney, now, canTag, onAddNote }: ProfileV2TabProps & { canTag: boolean; onAddNote: () => void }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { item } = detail;
  const { state } = item;
  const since = state.firstVisitAt ?? customer?.createdAt ?? null;
  const origin = [
    since ? t("book.v2.person.since", { date: formatDate(new Date(since), SINCE) }) : null,
    customer?.source ? t("book.v2.client.cameFrom", { source: t(SOURCE_KEYS[customer.source]).toLocaleLowerCase() }) : null,
    customer?.referral?.referredBy ? t("book.v2.person.broughtBy", { name: customer.referral.referredBy.name }) : null,
    branchName(item.branchId),
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-person">
      {/* Quién es, en una línea: su etapa, su relación y su condición, y de dónde viene (la foto y el nombre ya están arriba). */}
      <section className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-surface p-card shadow-card md:flex-row md:items-center md:justify-between" aria-labelledby="person-who">
        <div className="flex flex-col gap-2">
          <h3 id="person-who" className="flex items-center gap-inline text-sm font-semibold text-text-primary">
            <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
            {t("book.v2.person.who")}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {state.stage !== "none" && <StageBadge stage={state.stage} />}
            <RelationshipBadge row={item} nameOf={nameOf} />
            {state.condition && <ConditionBadge kind={state.condition.kind} />}
          </div>
        </div>
        <p className="text-sm text-text-secondary md:text-right">{origin.join(" · ")}</p>
      </section>

      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-stack">
          <ProfileNextAction detail={detail} customer={customer} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} barbers={detail.barbers} />
          <ProfileServe detail={detail} customer={customer} nameOf={nameOf} now={now} />
          {customer ? <CustomerNotes customer={customer} onAddNote={onAddNote} showMedical={showContact} /> : <Pending />}
        </div>
        <aside className="flex min-w-0 flex-col gap-stack">
          {customer ? <ProfilePersonContact customer={customer} showContact={showContact} /> : <Pending />}
          {customer && <CustomerTags customer={customer} canEdit={canTag} />}
        </aside>
      </div>
    </div>
  );
}
