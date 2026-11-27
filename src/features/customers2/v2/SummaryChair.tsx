import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField } from "@/components/panel";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import { NOTE_KIND_KEYS } from "@/features/calendar/types";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { SummarySeeTab, type SummaryTabLink } from "./summaryShared";

const DATE: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "long",
  year: "numeric",
};

/**
 * «Para la silla» del Resumen, de Perfil: lo que no cuenta la tarjeta de su momento y cambia el trato hoy. Sus alergias
 * y medicamentos (solo con permiso de contacto) y la última nota del equipo. Su actitud y su último corte ya van en la
 * tarjeta de su momento; gustos, contacto, etiquetas y todas las notas siguen en Perfil.
 */
export function SummaryChair({
  customer,
  showContact,
  openTab,
}: {
  customer: CustomerDetail | undefined;
  showContact: boolean;
  openTab: SummaryTabLink;
}) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const health = (customer?.notes ?? []).filter((note) => note.kind !== "note");
  const lastNote = [...(customer?.notes ?? [])]
    .filter((note) => note.kind === "note")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  return (
    <InfoCard
      title={t("book.v2.summary.chairTitle")}
      description={t("book.v2.summary.chairHint")}
    >
      <div className="flex flex-col gap-2" data-testid="profile-summary-chair">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {showContact && (
            <PanelField
              eyebrow={t("book.v2.summary.health")}
              value={health
                .map((note) => `${t(NOTE_KIND_KEYS[note.kind])}: ${note.text}`)
                .join(" · ")}
              placeholder={t("book.v2.summary.healthNone")}
              leading={
                <IconTile
                  size="md"
                  tone={health.length > 0 ? "warning" : "neutral"}
                  icon={<ThemaIcon name="warning" />}
                />
              }
              testId="profile-summary-health"
            />
          )}
          <PanelField
            eyebrow={t("book.v2.summary.lastNote")}
            value={lastNote?.text ?? ""}
            placeholder={t("book.v2.summary.noNotes")}
            detail={
              lastNote
                ? formatDate(new Date(lastNote.createdAt), DATE)
                : undefined
            }
            icon="file"
          />
        </div>
        <SummarySeeTab tab="perfil" openTab={openTab} />
      </div>
    </InfoCard>
  );
}
