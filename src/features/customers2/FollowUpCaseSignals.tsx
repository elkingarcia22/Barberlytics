import { Compass } from "@/icons/glyphs/Compass";
import { useAppT } from "@/app/i18n";
import { DrawerSection } from "@/components/overlays";
import { Text } from "@/components/typography";
import { cn } from "@/lib/utils";
import { REASON_KEYS } from "./bookModel";
import { MOMENT_ICON, REASON_TONE } from "./followUpRulesSummary";
import { useBookClientQuery } from "./queries";
import type { DropSeverity } from "./satisfaction/clientLabels";
import { useSatisfactionLine } from "./satisfaction/useSatisfactionLine";

const SEVERITY_TEXT: Readonly<Record<DropSeverity, string>> = { caution: "text-caution-text", warning: "text-warning-text", negative: "text-status-negative" };

/**
 * «Antes de escribirle»: lo de Fidelización que cambia cómo se le busca. Sale solo si hay algo.
 * - **Un momento abierto** (su cumpleaños, su aniversario…): ya le va a llegar un mensaje; mejor uno solo.
 * - **Va a peor** sin quejarse: antes de ofrecerle algo, preguntarle cómo le fue. La queja abierta no se repite aquí:
 *   sale arriba de todo (`CaseComplaint`).
 */
export function CaseSignals({ clientId, hasComplaint }: { clientId: string; hasComplaint: boolean }) {
  const t = useAppT();
  const detail = useBookClientQuery(clientId);
  const satisfaction = useSatisfactionLine(clientId);
  const moment = detail.data?.item.moment ?? null;
  const worsening = !hasComplaint && satisfaction.complaint === null && satisfaction.tone !== null && satisfaction.tone !== "negative" ? satisfaction.tone : null;
  if (moment === null && worsening === null) return null;
  return (
    <DrawerSection icon={Compass} tone="brand" title={t("book.case.signals")} hint={t("book.case.signals.hint")}>
      <ul className="flex flex-col gap-3" data-testid="follow-up-case-signals">
        {moment && (
          <li className="flex items-start gap-3" data-testid="follow-up-case-signal-moment">
            <span aria-hidden className={cn("mt-0.5 shrink-0 [&>svg]:size-4", REASON_TONE[moment] === "primary" ? "text-primary" : "text-warning-text")}>
              {MOMENT_ICON[moment]}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <Text size="sm" weight="medium">
                {t("book.case.signals.moment", { moment: t(REASON_KEYS[moment]) })}
              </Text>
              <Text size="xs" tone="muted">
                {t("book.case.signals.momentHint")}
              </Text>
            </span>
          </li>
        )}
        {worsening && (
          <li className="flex items-start gap-3" data-testid="follow-up-case-signal-worsening" data-tone={worsening}>
            <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full bg-current", SEVERITY_TEXT[worsening])} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <Text size="sm" weight="medium" className={SEVERITY_TEXT[worsening]}>
                {t("book.case.signals.worsening")}
              </Text>
              <Text size="xs" tone="muted">
                {satisfaction.detail ? `${satisfaction.detail}. ` : ""}
                {t("book.case.signals.worseningHint")}
              </Text>
            </span>
          </li>
        )}
      </ul>
    </DrawerSection>
  );
}
