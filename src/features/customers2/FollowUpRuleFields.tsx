import { Store } from "@/icons/glyphs/Store";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { UserRound } from "@/icons/glyphs/UserRound";
import { useAppT } from "@/app/i18n";
import { NumberField } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CREDIT_OPTIONS, DISCOUNT_OPTIONS, MAX_CREDIT_AMOUNT, MAX_DISCOUNT_PCT, type FollowUpAction } from "@/features/customers/engine";
import { useMoney } from "@/features/calendar/calendarFormat";
import { FOLLOW_UP_ACTION_KEYS } from "./followUpModel";
import type { FollowUpPlayInput, OfferStepInput } from "./followUpTypes";
import { useGiftCatalog } from "./useFollowUpGift";

/**
 * Las piezas con que se arma la regla de un motivo o de un momento (cumpleaños, aniversario): qué se le manda con su
 * detalle, un número que se escribe o se toma de un atajo, y quién firma. Así las dos pantallas se leen igual.
 */

const ACTION_HINT_KEYS = { reminder: "book.fu.rulesModal.action.reminderHint", discount: "book.fu.rulesModal.action.discountHint", gift: "book.fu.rulesModal.action.giftHint", product: "book.fu.rulesModal.action.productHint", credit: "book.fu.rulesModal.action.creditHint", askWhy: "book.fu.rulesModal.action.askWhyHint" } as const;
/** En un momento el recordatorio es otra cosa: el saludo (cumpleaños, aniversario) o el aviso (lo que vence). */
const GREETING_KEYS = { greeting: { label: "book.fu.rulesModal.action.greeting", hint: "book.fu.rulesModal.action.greetingHint" }, notice: { label: "book.fu.rulesModal.moment.notice", hint: "book.fu.rulesModal.moment.noticeHint" } } as const;
const SENDER_KEYS = { barber: "book.fu.rules.sender.barber", shop: "book.fu.rules.sender.shop" } as const;

type PlayPatch = (patch: Partial<FollowUpPlayInput>) => void;

/**
 * La retícula del detalle de un motivo: cada ajuste es una fila con su nombre (y su ayuda) en una columna fija a la
 * izquierda y el control a la derecha, así todos los controles arrancan en la misma vertical. En el celular, uno
 * debajo del otro.
 */
export function FieldRow({ label, hint, labelId, children, testId }: { label: string; hint?: React.ReactNode; labelId?: string; children: React.ReactNode; testId?: string }) {
  return (
    <div className="grid min-w-0 gap-x-8 gap-y-2 py-3 md:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] md:items-start" data-testid={testId}>
      <div className="min-w-0 md:pt-1.5">
        <p id={labelId} className="text-sm font-medium text-text-primary">
          {label}
        </p>
        {hint && <p className="text-xs text-text-muted">{hint}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Un interruptor en la retícula: su nombre y ayuda a la izquierda, el interruptor a la derecha, sin caja. */
export function SwitchFieldRow({ label, hint, checked, onCheckedChange, testId }: { label: string; hint?: string; checked: boolean; onCheckedChange: (checked: boolean) => void; testId?: string }) {
  return (
    <FieldRow label={label} hint={hint}>
      <Switch className="md:mt-1" checked={checked} onCheckedChange={onCheckedChange} aria-label={label} data-testid={testId} />
    </FieldRow>
  );
}

/**
 * «Qué se le manda»: en la retícula, la fila de la acción y, debajo, la de lo que pide (el porcentaje, el servicio, el
 * producto o el saldo). `greeting` cambia el nombre del recordatorio por «Solo el saludo» o «Solo el aviso».
 */
export function ActionPicker({ play, onPlay, actions, greeting }: { play: FollowUpPlayInput; onPlay: PlayPatch; actions: readonly FollowUpAction[]; greeting?: "greeting" | "notice" }) {
  const t = useAppT();
  const labelOf = (action: FollowUpAction) => (greeting && action === "reminder" ? t(GREETING_KEYS[greeting].label) : t(FOLLOW_UP_ACTION_KEYS[action]));
  const hintOf = (action: FollowUpAction) => (greeting && action === "reminder" ? t(GREETING_KEYS[greeting].hint) : t(ACTION_HINT_KEYS[action]));
  const detail = useActionDetail(play, onPlay);
  // El servicio o el producto es otro selector: va al lado del de la acción, en la misma fila. El porcentaje y el
  // saldo, con sus atajos, en su propia fila.
  const inline = play.action === "gift" || play.action === "product";
  const select = <ActionSelect className={inline ? "w-full sm:w-64" : "max-w-sm"} value={play.action} actions={actions} labelOf={labelOf} onChange={(action) => onPlay({ action })} labelledBy="follow-up-play-action-label" testId="follow-up-play-action" />;
  if (inline && detail) {
    return (
      <FieldRow label={t("book.fu.rulesModal.carries")} hint={hintOf(play.action)} labelId="follow-up-play-action-label">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-start gap-3">
            {select}
            <div className="w-full sm:w-72">{detail.control}</div>
          </div>
          <span className="text-xs text-text-muted">{detail.hint}</span>
        </div>
      </FieldRow>
    );
  }
  return (
    <>
      <FieldRow label={t("book.fu.rulesModal.carries")} hint={hintOf(play.action)} labelId="follow-up-play-action-label">
        {select}
      </FieldRow>
      {detail && (
        <FieldRow label={detail.label} hint={detail.hint}>
          {detail.control}
        </FieldRow>
      )}
    </>
  );
}

/** El selector de la acción: corto, sin buscador (son seis), con su propio scroll si hiciera falta. */
function ActionSelect({ value, actions, labelOf, onChange, labelledBy, testId, className }: { value: FollowUpAction; actions: readonly FollowUpAction[]; labelOf: (action: FollowUpAction) => string; onChange: (action: FollowUpAction) => void; labelledBy?: string; testId: string; className?: string }) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as FollowUpAction)}>
      <SelectTrigger className={className} aria-labelledby={labelledBy} data-testid={testId}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {actions.map((action) => (
          <SelectItem key={action} value={action}>
            {labelOf(action)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * Un escalón de «Si no responde» en la retícula: a la izquierda «El 2.º mensaje lleva»; a la derecha la acción con su
 * papelera y, debajo, lo que pide.
 */
export function OfferStepField({ label, step, onChange, onRemove, actions, testId }: { label: string; step: OfferStepInput; onChange: (patch: Partial<OfferStepInput>) => void; onRemove: () => void; actions: readonly FollowUpAction[]; testId: string }) {
  const t = useAppT();
  const detail = useActionDetail(step, onChange);
  return (
    <FieldRow label={label} hint={detail?.hint} testId={testId}>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex max-w-sm items-center gap-2">
          <ActionSelect className="flex-1" value={step.action} actions={actions} labelOf={(action) => t(FOLLOW_UP_ACTION_KEYS[action])} onChange={(action) => onChange({ action })} testId={`${testId}-action`} />
          <Button type="button" variant="destructive" size="icon-sm" className="shrink-0" onClick={onRemove} aria-label={t("book.fu.rulesModal.escalate.remove")}>
            <Trash2 />
          </Button>
        </div>
        {detail && <div className={step.action === "gift" || step.action === "product" ? "max-w-sm" : undefined}>{detail.control}</div>}
      </div>
    </FieldRow>
  );
}

/**
 * Lo que pide cada acción, para ponerlo en la retícula: su nombre, su ayuda y el control (el porcentaje, el saldo, el
 * servicio o el producto que se regala). `null` si la acción no pide nada.
 */
function useActionDetail(play: OfferStepInput, onPlay: (patch: Partial<OfferStepInput>) => void): { label: string; hint: string; control: React.ReactNode } | null {
  const t = useAppT();
  const formatMoney = useMoney();
  const catalog = useGiftCatalog();
  if (play.action === "discount") {
    return { label: t("book.fu.plays.discount"), hint: t("book.fu.rulesModal.discountHint"), control: <QuickNumberField id="follow-up-discount" hideLabel label={t("book.fu.plays.discount")} value={play.discountPct} min={1} max={MAX_DISCOUNT_PCT} suffix="%" presets={DISCOUNT_OPTIONS} presetLabel={(pct) => t("book.fu.plays.discountOption", { count: pct })} onChange={(discountPct) => onPlay({ discountPct: Math.round(discountPct) })} testId="follow-up-play-discount" /> };
  }
  if (play.action === "credit") {
    return { label: t("book.fu.rulesModal.credit"), hint: t("book.fu.rulesModal.creditHint"), control: <QuickNumberField id="follow-up-credit" hideLabel label={t("book.fu.rulesModal.credit")} value={play.creditAmount} min={1} max={MAX_CREDIT_AMOUNT} presets={CREDIT_OPTIONS} presetLabel={formatMoney} onChange={(creditAmount) => onPlay({ creditAmount })} testId="follow-up-play-credit" /> };
  }
  if (play.action === "gift") {
    const options = [{ value: "", label: t("book.fu.rulesModal.gift.serviceDefault") }, ...catalog.services.map((item) => ({ value: item.id, label: item.name, meta: formatMoney(item.price) }))];
    return { label: t("book.fu.rulesModal.gift.service"), hint: t("book.fu.rulesModal.walletNote"), control: <SingleSelect aria-label={t("book.fu.rulesModal.gift.service")} options={options} value={play.giftServiceId ?? ""} onValueChange={(value) => onPlay({ giftServiceId: value === "" ? null : value })} searchPlaceholder={t("book.fu.rulesModal.gift.search")} data-testid="follow-up-gift-service" /> };
  }
  if (play.action === "product") {
    return { label: t("book.fu.rulesModal.gift.product"), hint: play.giftProductId === null ? t("book.fu.rulesModal.gift.productMissing") : t("book.fu.rulesModal.walletNote"), control: <SingleSelect aria-label={t("book.fu.rulesModal.gift.product")} options={catalog.products.map((item) => ({ value: item.id, label: item.name, meta: formatMoney(item.price) }))} value={play.giftProductId ?? undefined} onValueChange={(value) => onPlay({ giftProductId: value })} placeholder={t("book.fu.rulesModal.gift.productPlaceholder")} searchPlaceholder={t("book.fu.rulesModal.gift.search")} data-testid="follow-up-gift-product" /> };
  }
  return null;
}

export interface QuickNumberFieldProps {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  presets: readonly number[];
  presetLabel: (value: number) => string;
  onChange: (value: number) => void;
  testId: string;
  /** La etiqueta ya la dice la fila donde va (ajustes): queda solo para lectores de pantalla. */
  hideLabel?: boolean;
}

/** Un número que se escribe a mano o se toma de un atajo: días, porcentaje, saldo, faltas. */
export function QuickNumberField({ id, label, hint, value, min, max, suffix, presets, presetLabel, onChange, testId, hideLabel = false }: QuickNumberFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <span className={hideLabel ? "sr-only" : "text-sm font-medium text-text-primary"} id={`${id}-label`}>
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">
        <NumberField className="w-40" size="sm" min={min} max={max} value={value} onValueChange={(next) => onChange(Math.min(max, Math.max(min, next ?? min)))} suffix={suffix} aria-labelledby={`${id}-label`} data-testid={testId} />
        {presets.map((preset) => (
          <Button key={preset} type="button" size="sm" variant={value === preset ? "secondary" : "ghost"} aria-pressed={value === preset} onClick={() => onChange(preset)}>
            {presetLabel(preset)}
          </Button>
        ))}
      </div>
      {hint && <span className="text-xs text-text-muted">{hint}</span>}
    </div>
  );
}

/** «Quién firma»: su barbero (las respuestas le llegan a él) o la barbería (llegan a recepción). */
export function SenderField({ value, onChange, label, hideLabel = false }: { value: "barber" | "shop"; onChange: (value: "barber" | "shop") => void; label: string; hideLabel?: boolean }) {
  const t = useAppT();
  return (
    <SegmentedControl
      className="w-auto max-w-full self-start overflow-x-auto"
      size="sm"
      label={hideLabel ? undefined : label}
      ariaLabel={label}
      value={value}
      onChange={(next) => onChange(next as "barber" | "shop")}
      options={(["barber", "shop"] as const).map((id) => ({ value: id, label: t(SENDER_KEYS[id]), icon: id === "barber" ? UserRound : Store }))}
    />
  );
}

/** Un bloque del motivo: título y sus controles, separado del anterior por una línea, sin otra caja dentro. */
export function Group({ title, hint, action, children }: { title: string; hint?: string; action?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-t border-border/60 pt-5">
      <div className="flex items-start justify-between gap-4 pb-1">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold text-text-primary">{title}</h4>
          {hint && <p className="text-xs text-text-muted">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
