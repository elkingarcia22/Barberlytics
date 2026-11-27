import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField, PanelQuestion } from "@/components/panel";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { CONDUCT_REASON_KEYS, NOTE_KIND_KEYS } from "@/features/calendar/types";
import { formulaLine } from "@/features/customers/loyalty";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { ConditionBadge, RelationshipBadge, StageBadge, StateMarks } from "../bookShared";
import type { BookDetail } from "../types";
import { SummarySeeTab, type SummaryTabLink } from "./summaryShared";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * «Para atenderlo» del Resumen, en un solo panel con los campos del panel de la cita: todo lo que hay que tener presente
 * antes de sentarlo. Arriba quién es (su etapa, de quién es cliente, su condición y sus marcas); luego su actitud
 * reportada (en rojo si hay), su salud (en ámbar; solo con permiso de contacto), su último corte con la fórmula y la
 * foto, y la última nota del equipo; al pie, sus etiquetas. Gustos, contacto, todas las notas y editar etiquetas siguen en Perfil.
 */
export function SummaryChair({ detail, customer, nameOf, showContact, openTab }: { detail: BookDetail; customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; showContact: boolean; openTab: SummaryTabLink }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { item } = detail;
  const { state } = item;
  const conduct = customer?.conduct[0];
  const health = (customer?.notes ?? []).filter((note) => note.kind !== "note");
  const notes = [...(customer?.notes ?? [])].filter((note) => note.kind === "note").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const lastNote = notes[0];
  const lastCut = customer?.lastCut ?? null;
  const tags = customer?.tags ?? [];

  return (
    <InfoCard title={t("book.v2.summary.chairTitle")} description={t("book.v2.summary.chairHint")} actions={<SummarySeeTab tab="perfil" openTab={openTab} />}>
      <div className="flex flex-col gap-4" data-testid="profile-summary-chair">
        <PanelQuestion title={t("book.v2.person.who")}>
          <div className="flex flex-wrap items-center gap-2" data-testid="profile-summary-who">
            {state.stage !== "none" && <StageBadge stage={state.stage} />}
            <RelationshipBadge row={item} nameOf={nameOf} />
            {state.condition && <ConditionBadge kind={state.condition.kind} />}
            <StateMarks row={item} nameOf={nameOf} />
          </div>
        </PanelQuestion>

        <PanelQuestion title={t("book.v2.summary.keepInMind")}>
          <div className="flex flex-col gap-2">
            <PanelField
              eyebrow={t("customers.overview.conduct")}
              value={conduct ? conduct.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · ") : ""}
              placeholder={t("book.v2.summary.conductNone")}
              detail={conduct ? [conduct.by, formatDate(new Date(conduct.createdAt), DATE)].join(" · ") : undefined}
              leading={<IconTile size="md" tone={conduct ? "negative" : "neutral"} icon={<ThemaIcon name="flag" />} />}
              testId="profile-summary-conduct"
            />
            {showContact && (
              <PanelField
                eyebrow={t("book.v2.summary.health")}
                value={health.map((note) => `${t(NOTE_KIND_KEYS[note.kind])}: ${note.text}`).join(" · ")}
                placeholder={t("book.v2.summary.healthNone")}
                leading={<IconTile size="md" tone={health.length > 0 ? "warning" : "neutral"} icon={<ThemaIcon name="warning" />} />}
              />
            )}
            <PanelField
              eyebrow={t("book.v2.person.lastCut")}
              value={lastCut ? formulaLine(lastCut.formula) : ""}
              placeholder={t("book.v2.person.noCut")}
              detail={lastCut ? [formatDate(new Date(lastCut.date), DATE), lastCut.barber ?? nameOf(lastCut.barberId)].filter(Boolean).join(" · ") : undefined}
              imageUrl={lastCut?.photos[0]}
              icon="scissors"
            />
            <PanelField
              eyebrow={t("book.v2.summary.lastNote")}
              value={lastNote?.text ?? ""}
              placeholder={t("book.v2.summary.noNotes")}
              detail={lastNote ? [formatDate(new Date(lastNote.createdAt), DATE), t("book.v2.summary.notesTotal", { count: notes.length })].join(" · ") : undefined}
              icon="file"
            />
          </div>
        </PanelQuestion>

        <PanelQuestion title={t("customers.tags.title")}>
          {tags.length > 0 ? (
            <div className="flex flex-wrap gap-1.5" data-testid="profile-summary-tags">
              {tags.map((tag) => (
                <Badge key={tag} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-text-muted">{t("book.v2.summary.tagsNone")}</p>
          )}
        </PanelQuestion>
      </div>
    </InfoCard>
  );
}
