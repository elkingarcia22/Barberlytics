import * as React from "react";

import { MAX_CREDIT_AMOUNT, MAX_DISCOUNT_PCT, type FollowUpAction } from "@/features/customers/engine/index";
import { FOLLOW_UP_ACTION_KEYS } from "@/features/customers2/followUpModel";
import type { OfferStepInput } from "@/features/customers2/followUpTypes";
import { useGiftCatalog } from "~/data/loyalty";
import { useFollowUpAccess } from "~/followup/useFollowUpAccess";
import { t } from "~/i18n";
import { Field, NumberField } from "~/vaho/forms";
import { Select } from "~/vaho/selection";

/** En un saludo se puede regalar, pero no tiene sentido preguntar qué pasó. */
const ACTIONS: readonly FollowUpAction[] = ["reminder", "discount", "gift", "product", "credit"];
const HINT = { reminder: "book.fu.rulesModal.action.greetingHint", discount: "book.fu.rulesModal.action.discountHint", gift: "book.fu.rulesModal.action.giftHint", product: "book.fu.rulesModal.action.productHint", credit: "book.fu.rulesModal.action.creditHint", askWhy: "book.fu.rulesModal.action.askWhyHint" } as const;
/** El recordatorio de un momento es un saludo o, en lo que vence, un aviso. */
const PLAIN = { greeting: { label: "book.fu.rulesModal.action.greeting", hint: "book.fu.rulesModal.action.greetingHint" }, notice: { label: "book.fu.rulesModal.moment.notice", hint: "book.fu.rulesModal.moment.noticeHint" } } as const;
const USUAL_CUT = "usual";
const LEAST = 1;

interface OfferFieldsProps {
  label: string;
  offer: OfferStepInput;
  onOffer: (patch: Partial<OfferStepInput>) => void;
  plain: keyof typeof PLAIN;
}

/** Qué lleva un mensaje y lo que eso pide: el porcentaje, el saldo, el servicio o el producto. */
export function OfferFields({ label, offer, onOffer, plain }: OfferFieldsProps) {
  const isPlain = offer.action === "reminder";
  return (
    <>
      <Field label={label} description={t(isPlain ? PLAIN[plain].hint : HINT[offer.action])}>
        <Select inSheet value={offer.action} onValueChange={(action) => onOffer({ action })} options={ACTIONS.map((action) => ({ value: action, label: t(action === "reminder" ? PLAIN[plain].label : FOLLOW_UP_ACTION_KEYS[action]) }))} />
      </Field>
      <OfferDetail offer={offer} onOffer={onOffer} />
    </>
  );
}

function OfferDetail({ offer, onOffer }: Pick<OfferFieldsProps, "offer" | "onOffer">) {
  if (offer.action === "discount") return <QuickNumber label={t("book.fu.plays.discount")} hint={t("book.fu.rulesModal.discountHint")} value={offer.discountPct} min={LEAST} max={MAX_DISCOUNT_PCT} step={5} suffix="%" onChange={(discountPct) => onOffer({ discountPct })} />;
  if (offer.action === "credit") return <QuickNumber label={t("book.fu.rulesModal.credit")} hint={t("book.fu.rulesModal.creditHint")} value={offer.creditAmount} min={LEAST} max={MAX_CREDIT_AMOUNT} step={5} prefix="$" onChange={(creditAmount) => onOffer({ creditAmount })} />;
  if (offer.action === "gift" || offer.action === "product") return <GiftField kind={offer.action} offer={offer} onOffer={onOffer} />;
  return null;
}

function GiftField({ kind, offer, onOffer }: Pick<OfferFieldsProps, "offer" | "onOffer"> & { kind: "gift" | "product" }) {
  const { formatMoney } = useFollowUpAccess();
  const { data, error, isPending } = useGiftCatalog();
  const options = (list: readonly { id: string; name: string; price: number }[] = []) => list.map(({ id, name, price }) => ({ value: id, label: name, description: formatMoney(price) }));
  const failed = error && !data ? "No se pudo cargar el catálogo. Cierra y vuelve a abrir esta hoja." : undefined;
  if (kind === "gift") {
    return (
      <Field label={t("book.fu.rulesModal.gift.service")} description={t("book.fu.rulesModal.walletNote")} error={failed}>
        <Select inSheet disabled={isPending} value={offer.giftServiceId ?? USUAL_CUT} onValueChange={(id) => onOffer({ giftServiceId: id === USUAL_CUT ? null : id })} options={[{ value: USUAL_CUT, label: t("book.fu.rulesModal.gift.serviceDefault") }, ...options(data?.services)]} searchPlaceholder={t("book.fu.rulesModal.gift.search")} />
      </Field>
    );
  }
  return (
    <Field label={t("book.fu.rulesModal.gift.product")} description={t(offer.giftProductId === null ? "book.fu.rulesModal.gift.productMissing" : "book.fu.rulesModal.walletNote")} error={failed}>
      <Select inSheet disabled={isPending} value={offer.giftProductId} onValueChange={(giftProductId) => onOffer({ giftProductId })} options={options(data?.products)} placeholder={t("book.fu.rulesModal.gift.productPlaceholder")} searchPlaceholder={t("book.fu.rulesModal.gift.search")} />
    </Field>
  );
}

interface QuickNumberProps {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  /** La unidad en singular, para el lector: «Sumar 1 día». */
  unit?: string;
  onChange: (value: number) => void;
}

/** Un número de la regla. Vacío queda como `NaN`: se dice en el campo y no deja guardar, en vez de poner uno por su cuenta. */
export function QuickNumber({ label, hint, value, min, max, step, prefix, suffix, unit = suffix, onChange }: QuickNumberProps) {
  const isEmpty = Number.isNaN(value);
  return (
    <Field label={label} description={hint} error={isEmpty ? "Escribe un número." : undefined}>
      <NumberField value={isEmpty ? null : value} min={min} max={max} step={step} prefix={prefix} suffix={suffix} unit={unit} onValueChange={(next) => onChange(next === null ? Number.NaN : Math.min(max, Math.max(min, next)))} />
    </Field>
  );
}
