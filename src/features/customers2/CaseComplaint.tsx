import { useNavigate } from "react-router";
import { ArrowUpRight } from "@/icons/glyphs/ArrowUpRight";
import { MessageSquareWarning } from "@/icons/glyphs/MessageSquareWarning";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Rating } from "@/components/forms";
import { DrawerSection } from "@/components/overlays";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { LOYALTY_PATH } from "@/features/loyalty/loyaltyRoutes";
import { APOLOGY_KEYS, RECOVERY_KEYS, RECOVERY_VARIANT } from "./satisfaction/satisfactionLabels";
import { RESPONSE_PARAM } from "./satisfaction/satisfactionModel";
import type { QueueComplaint } from "./followUpTypes";
import { StatusBadge } from "@/components/data-display";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };

/**
 * «Primero, su queja» en el panel del caso: calificó mal una visita y nadie la ha cerrado (Fidelización ›
 * Satisfacción). Antes de cualquier promoción va la llamada por eso: lo que dijo, con quién, en qué va y qué decirle.
 * Quien ve Fidelización (dueño y administrador) abre esa calificación para atenderla y cerrarla.
 */
export function CaseComplaint({ complaint, canOpen }: { complaint: QueueComplaint; canOpen: boolean }) {
  const t = useAppT();
  return (
    <DrawerSection icon={MessageSquareWarning} tone="negative" title={t("book.case.complaint")} hint={t("book.case.complaint.hint")}>
      <ComplaintDetails complaint={complaint} canOpen={canOpen} testId="follow-up-complaint" />
    </DrawerSection>
  );
}

/**
 * Lo que hay que saber de la queja, sin marco: su calificación, con quién y cuándo, en qué va, lo que dijo y qué
 * decirle; dueño y administrador la abren en Satisfacción. Va en el panel del caso y en «Lo que toca ahora».
 */
export function ComplaintDetails({ complaint, canOpen, primary = false, testId }: { complaint: QueueComplaint; canOpen: boolean; /** El botón es el principal de su tarjeta. */ primary?: boolean; testId: string }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatDate, formatNumber } = useLocale();
  const apology = t(complaint.theme ? APOLOGY_KEYS[complaint.theme] : "book.sat.draft.generic");
  return (
      <div className="flex flex-col gap-3" data-testid={testId}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Rating value={complaint.rating} readOnly size="sm" label={t("book.sat.detail.ratingAria", { rating: formatNumber(complaint.rating) })} />
            <Text as="span" size="sm" tone="secondary">
              {`${complaint.barberName} · ${formatDate(new Date(complaint.answeredAt), DATE)}`}
            </Text>
          </span>
          <StatusBadge vocabulary={RECOVERY_VARIANT} status={complaint.status} label={t(RECOVERY_KEYS[complaint.status])} />
        </div>
        {complaint.comment && <blockquote className="border-l-2 border-status-negative/50 pl-3 text-sm text-text-primary">«{complaint.comment}»</blockquote>}
        <Text size="sm" tone="secondary">
          {t("book.case.complaint.say", { apology: apology.charAt(0).toUpperCase() + apology.slice(1) })}
        </Text>
        {canOpen && (
          <Button variant={primary ? "default" : "outline"} size={primary ? "default" : "sm"} className="self-start" onClick={() => navigate(`${LOYALTY_PATH.satisfaction}?${RESPONSE_PARAM}=${encodeURIComponent(complaint.responseId)}`)} data-testid={`${testId}-open`}>
            {t("book.case.complaint.open")} <ArrowUpRight />
          </Button>
        )}
      </div>
  );
}
