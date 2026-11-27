import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { CONDUCT_REASON_KEYS, NOTE_KIND_KEYS } from "@/features/calendar/types";
import { formulaLine } from "@/features/customers/loyalty";
import type { CustomerDetail } from "@/features/customers/types";
import { FactCard, SummarySection, type SummaryTabLink } from "./summaryShared";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * «Para atenderlo» del Resumen, de Perfil y Cortes: lo que cambia el trato hoy, en cuatro tarjetas. Su actitud reportada
 * (en rojo si hay), sus alergias y medicamentos (en ámbar; solo con permiso de contacto), su último corte con la fórmula
 * para repetirlo y la última nota del equipo. Gustos, contacto, etiquetas y todas las notas siguen en Perfil.
 */
export function SummaryChair({ customer, nameOf, showContact, openTab }: { customer: CustomerDetail | undefined; nameOf: (id: string | null) => string | null; showContact: boolean; openTab: SummaryTabLink }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const conduct = customer?.conduct[0];
  const health = (customer?.notes ?? []).filter((note) => note.kind !== "note");
  const lastNote = [...(customer?.notes ?? [])].filter((note) => note.kind === "note").sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const lastCut = customer?.lastCut ?? null;

  return (
    <SummarySection title={t("book.v2.summary.chairTitle")} see="perfil" openTab={openTab}>
      <div className={showContact ? "grid grid-cols-1 gap-stack sm:grid-cols-2 xl:grid-cols-4" : "grid grid-cols-1 gap-stack sm:grid-cols-3"} data-testid="profile-summary-chair">
        <FactCard
          label={t("customers.overview.conduct")}
          value={conduct ? conduct.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · ") : ""}
          empty={t("book.v2.summary.conductNone")}
          caption={conduct ? [conduct.by, formatDate(new Date(conduct.createdAt), DATE)].join(" · ") : undefined}
          icon="flag"
          tone="negative"
        />
        {showContact && (
          <FactCard
            label={t("book.v2.summary.health")}
            value={health.map((note) => `${t(NOTE_KIND_KEYS[note.kind])}: ${note.text}`).join(" · ")}
            empty={t("book.v2.summary.healthNone")}
            icon="warning"
            tone="warning"
          />
        )}
        <FactCard
          label={t("book.v2.person.lastCut")}
          value={lastCut ? formulaLine(lastCut.formula) : ""}
          empty={t("book.v2.person.noCut")}
          caption={lastCut ? [formatDate(new Date(lastCut.date), DATE), lastCut.barber ?? nameOf(lastCut.barberId)].filter(Boolean).join(" · ") : undefined}
          icon="scissors"
        />
        <FactCard
          label={t("book.v2.summary.lastNote")}
          value={lastNote?.text ?? ""}
          empty={t("book.v2.summary.noNotes")}
          caption={lastNote ? formatDate(new Date(lastNote.createdAt), DATE) : undefined}
          icon="file"
        />
      </div>
    </SummarySection>
  );
}
