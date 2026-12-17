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
import { FieldAction } from "./profileActions";
import { PROFILE_SECTIONS, useProfileActions } from "./profileActionsModel";
import { SatisfactionChairField } from "./ProfileSatisfaction";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * «Para atenderlo» del Resumen, en un solo panel con los campos del panel de la cita: todo lo que hay que tener presente
 * antes de sentarlo. Arriba quién es (su etapa, de quién es cliente, su condición y sus marcas); luego su actitud
 * reportada (en rojo si hay), cómo vive sus visitas (lo que calificó; en rojo con una mala sin atender), su salud (en ámbar; solo con permiso de contacto), su último corte con la fórmula y la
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
  const act = useProfileActions();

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
              action={
                conduct ? (
                  <FieldAction label={t("book.act.seeHistory")} onClick={() => act.openTab("perfil", PROFILE_SECTIONS.conduct)} testId="profile-summary-conduct-history" />
                ) : (
                  <FieldAction kind="add" label={t("book.act.report")} onClick={act.reportConduct} testId="profile-summary-conduct-report" />
                )
              }
              testId="profile-summary-conduct"
            />
            <SatisfactionChairField clientId={item.id} onSee={() => act.openTab("metricas", PROFILE_SECTIONS.satisfaction)} />
            {showContact && (
              <PanelField
                eyebrow={t("book.v2.summary.health")}
                value={health.map((note) => `${t(NOTE_KIND_KEYS[note.kind])}: ${note.text}`).join(" · ")}
                placeholder={t("book.v2.summary.healthNone")}
                leading={<IconTile size="md" tone={health.length > 0 ? "warning" : "neutral"} icon={<ThemaIcon name="warning" />} />}
                action={
                  health.length > 0 ? (
                    <FieldAction label={t("book.act.seeNotes")} onClick={() => act.openTab("perfil", PROFILE_SECTIONS.notes)} />
                  ) : (
                    <FieldAction kind="add" label={t("book.act.add")} onClick={() => act.addNote("allergy")} testId="profile-summary-health-add" />
                  )
                }
              />
            )}
            <PanelField
              eyebrow={t("book.v2.person.lastCut")}
              value={lastCut ? formulaLine(lastCut.formula) : ""}
              placeholder={t("book.v2.person.noCut")}
              detail={lastCut ? [formatDate(new Date(lastCut.date), DATE), lastCut.barber ?? nameOf(lastCut.barberId)].filter(Boolean).join(" · ") : undefined}
              imageUrl={lastCut?.photos[0]}
              icon="scissors"
              action={
                lastCut ? (
                  <FieldAction label={t("book.act.seeFormulas")} onClick={() => act.openTab("cortes")} />
                ) : (
                  <FieldAction kind="add" label={t("book.act.addFormula")} onClick={act.addFormula} testId="profile-summary-formula-add" />
                )
              }
            />
            <PanelField
              eyebrow={t("book.v2.summary.lastNote")}
              value={lastNote?.text ?? ""}
              placeholder={t("book.v2.summary.noNotes")}
              detail={lastNote ? [formatDate(new Date(lastNote.createdAt), DATE), t("book.v2.summary.notesTotal", { count: notes.length })].join(" · ") : undefined}
              icon="file"
              action={
                lastNote ? (
                  <FieldAction label={t("book.act.seeNotes")} onClick={() => act.openTab("perfil", PROFILE_SECTIONS.notes)} testId="profile-summary-notes-see" />
                ) : (
                  <FieldAction kind="add" label={t("book.act.addNote")} onClick={() => act.addNote()} testId="profile-summary-note-add" />
                )
              }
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-text-muted">{t("book.v2.summary.tagsNone")}</p>
              <FieldAction kind="add" label={t("book.act.addTags")} onClick={() => act.openTab("perfil", PROFILE_SECTIONS.tags)} />
            </div>
          )}
        </PanelQuestion>
      </div>
    </InfoCard>
  );
}
