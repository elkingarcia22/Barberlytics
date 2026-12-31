import { Mail } from "@/icons/glyphs/Mail";
import { MessageCircle } from "@/icons/glyphs/MessageCircle";
import { useAppT } from "@/app/i18n";
import { SegmentedControl } from "@/components/selection";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { useCompactViewport } from "@/lib/viewport";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  MAX_SURVEY_MESSAGE,
  SURVEY_COOLDOWN_DAYS,
  SURVEY_DELAY_HOURS,
  SURVEY_LOW_RATINGS,
  SURVEY_NOTIFY,
  SURVEY_REMINDER_DAYS,
  SURVEY_RESPOND_HOURS,
  type SurveySettings,
} from "@/features/customers2/satisfaction/satisfactionTypes";
import { googleLinkMissing, surveyIssuesOf, surveyPreviewOf } from "./surveySettingsModel";
import { SettingsBlock, SettingsRow, SettingsSwitch } from "@/components/forms";

const NOTIFY_KEYS = { owner: "loyalty.survey.notify.owner", admin: "loyalty.survey.notify.admin", barber: "loyalty.survey.notify.barber" } as const;

interface SurveySettingsFormProps {
  value: SurveySettings;
  onChange: (next: SurveySettings) => void;
}

/**
 * «Encuesta» en Fidelización › Configurar: cuándo y por dónde sale, qué se pregunta, qué cuenta como mala y quién la
 * atiende, y la invitación a Google. Lo mismo para todos los clientes: no hay opción de preguntar solo a los contentos.
 */
export function SurveySettingsForm({ value, onChange }: SurveySettingsFormProps) {
  const t = useAppT();
  const set = <K extends keyof SurveySettings>(key: K, next: SurveySettings[K]) => onChange({ ...value, [key]: next });
  const issues = surveyIssuesOf(value);
  const notify = new Set(value.notify);
  return (
    <div className="flex min-w-0 flex-col gap-6" data-testid="survey-settings">
      <SettingsSwitch label={t("loyalty.survey.enabled")} hint={t("loyalty.survey.enabledHint")} checked={value.enabled} onCheckedChange={(enabled) => set("enabled", enabled)} testId="survey-enabled" />
      <fieldset disabled={!value.enabled} className="flex min-w-0 flex-col gap-6 disabled:opacity-50">
        <SettingsBlock title={t("loyalty.survey.group.when")} hint={t("loyalty.survey.group.whenHint")}>
          <SettingsRow label={t("loyalty.survey.channel")} hint={t("loyalty.survey.channelHint")}>
            <SegmentedControl
              size="sm"
              className="w-auto max-w-full self-start overflow-x-auto"
              ariaLabel={t("loyalty.survey.channel")}
              value={value.channel}
              onChange={(next) => set("channel", next as SurveySettings["channel"])}
              options={[
                { value: "whatsapp", label: t("loyalty.survey.channel.whatsapp"), icon: MessageCircle },
                { value: "email", label: t("loyalty.survey.channel.email"), icon: Mail },
              ]}
            />
          </SettingsRow>
          <SettingsRow label={t("loyalty.survey.delay")} hint={t("loyalty.survey.delayHint")}>
            <Choice ariaLabel={t("loyalty.survey.delay")} value={value.delayHours} values={SURVEY_DELAY_HOURS} label={(hours) => (hours === 24 ? t("loyalty.survey.delay.nextDay") : t("loyalty.survey.hours", { count: hours }))} onChange={(next) => set("delayHours", next)} testId="survey-delay" />
          </SettingsRow>
          <SettingsRow label={t("loyalty.survey.reminder")} hint={t("loyalty.survey.reminderHint")}>
            <Choice ariaLabel={t("loyalty.survey.reminder")} value={value.reminderDays} values={SURVEY_REMINDER_DAYS} label={(days) => (days === 0 ? t("loyalty.survey.reminder.none") : days === 1 ? t("loyalty.survey.oneDay") : t("loyalty.survey.days", { count: days }))} onChange={(next) => set("reminderDays", next)} testId="survey-reminder" />
          </SettingsRow>
          <SettingsRow label={t("loyalty.survey.cooldown")} hint={t("loyalty.survey.cooldownHint")}>
            <Choice ariaLabel={t("loyalty.survey.cooldown")} value={value.cooldownDays} values={SURVEY_COOLDOWN_DAYS} label={(days) => (days === 0 ? t("loyalty.survey.cooldown.every") : t("loyalty.survey.days", { count: days }))} onChange={(next) => set("cooldownDays", next)} testId="survey-cooldown" />
          </SettingsRow>
        </SettingsBlock>

        <SettingsBlock title={t("loyalty.survey.group.questions")} hint={t("loyalty.survey.group.questionsHint")}>
          <SettingsRow label={t("loyalty.survey.stars")} hint={t("loyalty.survey.starsHint")}>
            <Badge variant="secondary" className="md:mt-1">
              {t("loyalty.survey.always")}
            </Badge>
          </SettingsRow>
          <SettingsSwitch label={t("loyalty.survey.nps")} hint={t("loyalty.survey.npsHint")} checked={value.askNps} onCheckedChange={(askNps) => set("askNps", askNps)} testId="survey-nps" />
          <SettingsSwitch label={t("loyalty.survey.comment")} hint={t("loyalty.survey.commentHint")} checked={value.askComment} onCheckedChange={(askComment) => set("askComment", askComment)} testId="survey-comment" />
          <SettingsRow label={t("loyalty.survey.message")} hint={t("loyalty.survey.messageHint")} labelId="survey-message-label">
            <div className="flex min-w-0 flex-col gap-2">
              <Textarea aria-labelledby="survey-message-label" value={value.message} maxLength={MAX_SURVEY_MESSAGE} rows={3} onChange={(event) => set("message", event.target.value)} aria-invalid={issues.message ? true : undefined} data-testid="survey-message" />
              {issues.message && <p className="text-xs text-destructive">{t(issues.message)}</p>}
              <div className="flex flex-col gap-1">
                <span className="text-ui font-medium text-text-muted">{t("loyalty.survey.preview")}</span>
                <p className="max-w-md self-start whitespace-pre-line rounded-2xl rounded-bl-sm bg-surface-subtle px-3 py-2 text-sm text-text-primary" data-testid="survey-preview">
                  {surveyPreviewOf(value.message, { name: t("loyalty.survey.sample.name"), barber: t("loyalty.survey.sample.barber"), shop: t("loyalty.survey.sample.shop"), link: t("loyalty.survey.sample.link") })}
                </p>
              </div>
            </div>
          </SettingsRow>
        </SettingsBlock>

        <SettingsBlock title={t("loyalty.survey.group.low")} hint={t("loyalty.survey.group.lowHint")}>
          <SettingsRow label={t("loyalty.survey.lowRating")} hint={value.askNps ? t("loyalty.survey.lowRatingHintNps") : undefined}>
            <Choice ariaLabel={t("loyalty.survey.lowRating")} value={value.lowRating} values={SURVEY_LOW_RATINGS} label={(stars) => t("loyalty.survey.lowRating.option", { count: stars })} onChange={(next) => set("lowRating", next)} testId="survey-low" />
          </SettingsRow>
          <SettingsRow label={t("loyalty.survey.respond")} hint={t("loyalty.survey.respondHint")}>
            <Choice ariaLabel={t("loyalty.survey.respond")} value={value.respondHours} values={SURVEY_RESPOND_HOURS} label={(hours) => t("loyalty.survey.hours", { count: hours })} onChange={(next) => set("respondHours", next)} testId="survey-respond" />
          </SettingsRow>
          <SettingsRow label={t("loyalty.survey.notify")} hint={t("loyalty.survey.notifyHint")}>
            <ToggleGroup
              type="multiple"
              variant="segmented"
              size="sm"
              aria-label={t("loyalty.survey.notify")}
              value={value.notify}
              onValueChange={(next) => set("notify", SURVEY_NOTIFY.filter((role) => next.includes(role)))}
              className="flex-wrap justify-start"
              data-testid="survey-notify"
            >
              {SURVEY_NOTIFY.map((role) => (
                <ToggleGroupItem key={role} value={role} className="px-3" aria-pressed={notify.has(role)}>
                  {t(NOTIFY_KEYS[role])}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </SettingsRow>
        </SettingsBlock>

        <SettingsBlock title={t("loyalty.survey.group.google")} hint={t("loyalty.survey.group.googleHint")}>
          <SettingsSwitch label={t("loyalty.survey.google")} hint={t("loyalty.survey.googleHint")} checked={value.googleInvite} onCheckedChange={(googleInvite) => set("googleInvite", googleInvite)} testId="survey-google" />
          {value.googleInvite && (
            <SettingsRow label={t("loyalty.survey.googleUrl")} hint={t("loyalty.survey.googleUrlHint")} labelId="survey-google-url-label">
              <div className="flex min-w-0 flex-col gap-1">
                <Input type="url" inputMode="url" aria-labelledby="survey-google-url-label" placeholder="https://g.page/r/…" value={value.googleUrl} onChange={(event) => set("googleUrl", event.target.value.trim())} aria-invalid={issues.googleUrl ? true : undefined} data-testid="survey-google-url" />
                {issues.googleUrl && <p className="text-xs text-destructive">{t(issues.googleUrl)}</p>}
                {googleLinkMissing(value) && <p className="text-xs text-warning" data-testid="survey-google-missing">{t("loyalty.survey.warn.googleMissing")}</p>}
              </div>
            </SettingsRow>
          )}
        </SettingsBlock>
      </fieldset>
    </div>
  );
}

/** Una opción de una lista corta (horas, días, estrellas): botones segmentados; en el teléfono, donde los de tres o más se cortan, un selector. */
function Choice<T extends number>({ ariaLabel, value, values, label, onChange, testId }: { ariaLabel: string; value: T; values: readonly T[]; label: (value: T) => string; onChange: (value: T) => void; testId: string }) {
  const compact = useCompactViewport();
  const options = values.map((item) => ({ value: String(item), label: label(item) }));
  const pick = (next: string) => onChange(Number(next) as T);
  if (compact && values.length > 2) return <SingleSelect data-testid={testId} aria-label={ariaLabel} value={String(value)} onValueChange={pick} options={options} />;
  return (
    <div data-testid={testId}>
      <SegmentedControl
        size="sm"
        className="w-auto max-w-full self-start overflow-x-auto"
        ariaLabel={ariaLabel}
        value={String(value)}
        onChange={pick}
        options={options}
      />
    </div>
  );
}
