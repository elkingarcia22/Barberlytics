import * as React from "react";
import { Link } from "react-router";
import { useAppT } from "@/app/i18n";
import { LoadingRegion, SkeletonList } from "@/components/feedback";
import { ListItemGroup } from "@/components/data-display/ListItem";
import { Badge } from "@/components/ui/badge";
import { useAccess } from "@/features/access";
import { InfoCard } from "@/features/team/teamShared";
import { Text } from "@/components/typography";
import { REASON_KEYS } from "../bookModel";
import { followUpLinkOf } from "../nextAction";
import { useClientTouchesQuery, useOpenMomentsQuery } from "../queries";
import { SatisfactionDrawer, type SatisfactionDrawerPage } from "../satisfaction/SatisfactionDrawer";
import { useClientSatisfaction } from "../satisfaction/useClientSatisfaction";
import { touchLogOf, type AttributableVisit } from "../touches";
import { EmptyLine } from "./profileActions";
import { ResponseList } from "./ProfileSatisfaction";
import { TouchRow } from "./ProfileTouches";

/**
 * El marco de cada bloque: su tarjeta propia o, dentro de las pestañas de «Lo que ha vivido con la barbería»
 * (`embedded`), solo su explicación y sus acciones encima del contenido: el título ya lo dice la pestaña.
 */
export function LoyaltyFrame({ embedded, title, description, actions, children }: { embedded: boolean; title: string; description: string; actions?: React.ReactNode; children: React.ReactNode }) {
  if (!embedded) {
    return (
      <InfoCard title={title} description={description} actions={actions}>
        {children}
      </InfoCard>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Text size="sm" tone="muted">
          {description}
        </Text>
        {actions}
      </div>
      {children}
    </div>
  );
}

/**
 * «Sus calificaciones» en Fidelidad: lo que respondió en la encuesta después de cada visita (Fidelización ›
 * Satisfacción), de la más nueva a la más vieja, con en qué va cada mala. Cada una abre el mismo cajón de Satisfacción,
 * donde se atiende. Las de ejemplo lo dicen: nunca se mezclan con las reales.
 */
export function LoyaltyRatings({ clientId, embedded = false }: { clientId: string; embedded?: boolean }) {
  const t = useAppT();
  const view = useClientSatisfaction(clientId);
  const [stack, setStack] = React.useState<SatisfactionDrawerPage[]>([]);
  const items = React.useMemo(() => [...view.items].sort((a, b) => b.answeredAt.localeCompare(a.answeredAt)), [view.items]);
  return (
    <LoyaltyFrame
      embedded={embedded}
      title={t("book.v2.loyalty.ratingsTitle")}
      description={t("book.v2.loyalty.ratingsHint")}
      actions={view.sample && items.length > 0 ? <Badge variant="outline">{t("book.sat.sample.title")}</Badge> : undefined}
    >
      <div data-testid="profile-loyalty-ratings">
        {view.pending ? (
          <LoadingRegion>
            <SkeletonList rows={3} />
          </LoadingRegion>
        ) : view.failed ? (
          <EmptyLine text={t("book.sat.profile.error")} />
        ) : items.length === 0 ? (
          <EmptyLine text={`${t("book.sat.profile.none")}. ${t("book.sat.profile.noneHint")}`} />
        ) : (
          <ResponseList items={items} onOpen={(item) => setStack([{ kind: "response", id: item.id }])} testId="profile-loyalty-ratings-list" />
        )}
      </div>
      <SatisfactionDrawer stack={stack} items={view.items} onNavigate={setStack} readOnly={view.readOnly} respondHours={view.respondHours} fromProfile />
    </LoyaltyFrame>
  );
}

/**
 * «Momentos y campañas» en Fidelidad: lo que le dio Fidelización en el último año —gracias, cumpleaños, aniversarios,
 * campañas— y si volvió por eso (la misma regla de Métricas). Arriba, si tiene un momento abierto hoy, con su enlace a
 * Momentos (solo dueño y administrador). El seguimiento para que vuelva no va aquí: es de Clientes.
 */
export function LoyaltyTouches({ clientId, visits, now, embedded = false }: { clientId: string; visits: readonly (AttributableVisit & { start: string })[]; now: Date; embedded?: boolean }) {
  const t = useAppT();
  const access = useAccess();
  const manager = access.role === "owner" || access.role === "admin";
  const touches = useClientTouchesQuery(clientId);
  const moments = useOpenMomentsQuery(manager);
  const moment = moments.data?.items.find((entry) => entry.clientId === clientId)?.reason ?? null;
  const rows = React.useMemo(() => {
    if (!touches.data) return null;
    const log = touchLogOf(visits, touches.data.touches, now);
    return log.rows.filter((row) => row.touch.kind !== "followUp");
  }, [touches.data, visits, now]);
  return (
    <LoyaltyFrame embedded={embedded} title={t("book.v2.loyalty.touchesTitle")} description={t("book.v2.loyalty.touchesHint")}>
      <div className="flex flex-col gap-4" data-testid="profile-loyalty-touches">
        {moment && (
          <p className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-primary/10 px-3 py-2.5 text-sm text-text-primary" data-testid="profile-loyalty-open-moment">
            <span>{t("book.v2.loyalty.openMoment", { moment: t(REASON_KEYS[moment]) })}</span>
            <Link to={followUpLinkOf(moment).path} className="text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {t("book.peek.fact.momentGo")}
            </Link>
          </p>
        )}
        {rows === null ? (
          <LoadingRegion>
            <SkeletonList rows={3} />
          </LoadingRegion>
        ) : rows.length === 0 ? (
          <EmptyLine text={t("book.v2.loyalty.touchesEmpty")} />
        ) : (
          <ListItemGroup className="max-h-[28rem] overflow-y-auto overscroll-contain">
            {rows.map((row) => (
              <TouchRow key={row.touch.id} row={row} visits={visits} />
            ))}
          </ListItemGroup>
        )}
      </div>
    </LoyaltyFrame>
  );
}
