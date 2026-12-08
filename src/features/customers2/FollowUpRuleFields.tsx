import { Store, Trash2, UserRound } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { NumberField } from "@/components/forms";
import { SingleSelect } from "@/components/forms/SingleSelect";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SegmentedControl } from "@/components/selection";
import { Button } from "@/components/ui/button";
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
 * «Qué se le manda»: las acciones que admite el motivo en tarjetas y, debajo, lo que pide la elegida. `greeting`
 * cambia el nombre del recordatorio por «Solo el saludo» o «Solo el aviso», que es lo que es en un momento.
 */
export function ActionPicker({ play, onPlay, actions, greeting }: { play: FollowUpPlayInput; onPlay: PlayPatch; actions: readonly FollowUpAction[]; greeting?: "greeting" | "notice" }) {
  const t = useAppT();
  const labelOf = (action: FollowUpAction) => (greeting && action === "reminder" ? t(GREETING_KEYS[greeting].label) : t(FOLLOW_UP_ACTION_KEYS[action]));
  const hintOf = (action: FollowUpAction) => (greeting && action === "reminder" ? t(GREETING_KEYS[greeting].hint) : t(ACTION_HINT_KEYS[action]));
  // Al lado solo lo que cabe en una línea (el servicio o el producto: otro selector); el porcentaje y el saldo, con sus
  // atajos, van abajo a todo el ancho para no partirse en dos.
  const beside = play.action === "gift" || play.action === "product";
  return (
    <div className="grid min-w-0 items-start gap-x-6 gap-y-4 md:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="text-sm font-medium text-text-primary" id="follow-up-play-action-label">
          {t("book.fu.rulesModal.carries")}
        </span>
        <ActionSelect value={play.action} actions={actions} labelOf={labelOf} onChange={(action) => onPlay({ action })} labelledBy="follow-up-play-action-label" testId="follow-up-play-action" />
        {/* Lo que hace la acción, solo si no tiene detalle que ya lo diga (el porcentaje, el regalo, el saldo). */}
        {(play.action === "reminder" || play.action === "askWhy") && <span className="text-xs text-text-muted">{hintOf(play.action)}</span>}
      </div>
      <div className={cn("min-w-0 empty:hidden", !beside && "md:col-span-2")}>
        <ActionDetail play={play} onPlay={onPlay} />
      </div>
    </div>
  );
}

/** El selector de la acción: corto, sin buscador (son seis), con su propio scroll si hiciera falta. */
function ActionSelect({ value, actions, labelOf, onChange, labelledBy, testId }: { value: FollowUpAction; actions: readonly FollowUpAction[]; labelOf: (action: FollowUpAction) => string; onChange: (action: FollowUpAction) => void; labelledBy?: string; testId: string }) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as FollowUpAction)}>
      <SelectTrigger aria-labelledby={labelledBy} data-testid={testId}>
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
 * Un escalón de «Si no responde»: qué lleva ese mensaje, elegido de una lista corta (no hacen falta tarjetas para un
 * segundo intento), y debajo lo que pide la acción.
 */
export function OfferStepField({ label, step, onChange, onRemove, actions, testId }: { label: string; step: OfferStepInput; onChange: (patch: Partial<OfferStepInput>) => void; onRemove: () => void; actions: readonly FollowUpAction[]; testId: string }) {
  const t = useAppT();
  // Una fila, sin otra caja: qué lleva el mensaje, a su lado lo que pide (el servicio, el porcentaje, el monto) y quitar.
  return (
    <div className="flex min-w-0 flex-wrap items-start gap-x-6 gap-y-3" data-testid={testId}>
      <label className="flex w-full flex-col gap-1.5 text-sm font-medium text-text-primary sm:w-56">
        {label}
        <ActionSelect value={step.action} actions={actions} labelOf={(action) => t(FOLLOW_UP_ACTION_KEYS[action])} onChange={(action) => onChange({ action })} testId={`${testId}-action`} />
      </label>
      <div className="min-w-0 flex-1">
        <ActionDetail play={step} onPlay={onChange} />
      </div>
      <Button type="button" variant="ghost" size="icon-sm" className="mt-7 shrink-0" onClick={onRemove} aria-label={t("book.fu.rulesModal.escalate.remove")}>
        <Trash2 />
      </Button>
    </div>
  );
}

/** Lo que pide cada acción: el porcentaje del descuento, el saldo, el servicio o el producto que se regala. */
function ActionDetail({ play, onPlay }: { play: OfferStepInput; onPlay: (patch: Partial<OfferStepInput>) => void }) {
  const t = useAppT();
  const formatMoney = useMoney();
  const catalog = useGiftCatalog();
  if (play.action === "discount") {
    return <QuickNumberField id="follow-up-discount" label={t("book.fu.plays.discount")} hint={t("book.fu.rulesModal.discountHint")} value={play.discountPct} min={1} max={MAX_DISCOUNT_PCT} suffix="%" presets={DISCOUNT_OPTIONS} presetLabel={(pct) => t("book.fu.plays.discountOption", { count: pct })} onChange={(discountPct) => onPlay({ discountPct: Math.round(discountPct) })} testId="follow-up-play-discount" />;
  }
  if (play.action === "credit") {
    return <QuickNumberField id="follow-up-credit" label={t("book.fu.rulesModal.credit")} hint={t("book.fu.rulesModal.creditHint")} value={play.creditAmount} min={1} max={MAX_CREDIT_AMOUNT} presets={CREDIT_OPTIONS} presetLabel={formatMoney} onChange={(creditAmount) => onPlay({ creditAmount })} testId="follow-up-play-credit" />;
  }
  if (play.action === "gift") {
    const options = [{ value: "", label: t("book.fu.rulesModal.gift.serviceDefault") }, ...catalog.services.map((item) => ({ value: item.id, label: item.name, meta: formatMoney(item.price) }))];
    return (
      <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-text-primary">
        {t("book.fu.rulesModal.gift.service")}
        <SingleSelect options={options} value={play.giftServiceId ?? ""} onValueChange={(value) => onPlay({ giftServiceId: value === "" ? null : value })} searchPlaceholder={t("book.fu.rulesModal.gift.search")} data-testid="follow-up-gift-service" />
        <span className="text-xs font-normal text-text-muted">{t("book.fu.rulesModal.walletNote")}</span>
      </label>
    );
  }
  if (play.action === "product") {
    return (
      <label className="flex min-w-0 flex-col gap-1.5 text-sm font-medium text-text-primary">
        {t("book.fu.rulesModal.gift.product")}
        <SingleSelect options={catalog.products.map((item) => ({ value: item.id, label: item.name, meta: formatMoney(item.price) }))} value={play.giftProductId ?? undefined} onValueChange={(value) => onPlay({ giftProductId: value })} placeholder={t("book.fu.rulesModal.gift.productPlaceholder")} searchPlaceholder={t("book.fu.rulesModal.gift.search")} data-testid="follow-up-gift-product" />
        <span className="text-xs font-normal text-text-muted">{play.giftProductId === null ? t("book.fu.rulesModal.gift.productMissing") : t("book.fu.rulesModal.walletNote")}</span>
      </label>
    );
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
    <div className="flex min-w-0 flex-col gap-3 border-t border-border/60 pt-5">
      <div className="flex items-start justify-between gap-4">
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
