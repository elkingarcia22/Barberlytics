import * as React from "react";
import { View } from "react-native";

import { changeDue, FALLBACK_TIPS, surchargeAmount, tipAmount, tipView, type TipKind } from "@/features/calendar/checkoutMath";
import { findBarber, findClient, type ModelContext } from "@/features/calendar/calendarModel";
import type { Appointment, CheckoutInput } from "@/features/calendar/types";
import { transferAppsFor, transferBrand } from "@/features/payments/transferApps";
import { useCheckout, useCheckoutSettings } from "~/data/calendar";
import { t } from "~/i18n";
import { moneyFieldOf } from "~/customers/customerText";
import { useSession } from "~/session/SessionProvider";
import { Chip, Separator } from "~/vaho/data-display";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toastError } from "~/vaho/feedback";
import { Field, FormSheet, Input, NumberField } from "~/vaho/forms";
import { InfoCard } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { PanelQuestion } from "~/vaho/panel";
import { SegmentedControl } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { agendaNotice } from "./agendaNotice";
import { BillLines, billOf, MoneyLine } from "./BillLines";

type Method = "cash" | "card" | "transfer";
const METHODS: readonly { value: Method; label: string }[] = [
  { value: "cash", label: t("calendar.checkout.pay.cash") },
  { value: "card", label: t("calendar.checkout.pay.card") },
  { value: "transfer", label: t("calendar.checkout.pay.transfer") },
];
const NO_TIP = "none";
const CUSTOM_TIP = "custom";
const cents = (value: number): number => Math.round(value * 100) / 100;

/** El cobro del día a día: una cita, con propina y una forma de pago. Lo que mezcla formas o usa cupones va en la web. */
export function CheckoutSheet({ appointment, ctx }: { appointment: Appointment; ctx: ModelContext }) {
  const { branch } = useSession();
  const { tips, cardFee } = useCheckoutSettings(appointment.branchId);
  const checkout = useCheckout();
  const offline = useOfflineBlock("Cobrar");
  /** Sin tocar nada manda la de Configuración, que llega después de abrir. */
  const [pickedTip, setTipChoice] = React.useState<string | null>(null);
  const [pickedTab, setPickedTab] = React.useState<TipKind | null>(null);
  const [customTip, setCustomTip] = React.useState<number | null>(null);
  const [method, setMethod] = React.useState<Method>("cash");
  const [received, setReceived] = React.useState<number | null>(null);
  const [via, setVia] = React.useState<string | null>(null);
  const [reference, setReference] = React.useState("");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const { formatMoney, catalog } = ctx;
  const clientName = findClient(catalog, appointment.clientId)?.name ?? t("calendar.clientType.walkin");
  if (!isSaved && appointment.status === "paid") return <EmptyState icon="success" title="Esta cita ya está cobrada" description={clientName} />;

  const tipOptions = tips.data?.options.length ? tips.data.options : FALLBACK_TIPS;
  const { tabs: tipTabs, firstTab, selected } = tipView(tipOptions, tips.data);
  const tipTab = pickedTab ?? firstTab;
  const tipChoice = pickedTip ?? (tipTab === firstTab ? selected : null) ?? NO_TIP;
  const bill = billOf(appointment, ctx);
  const chosen = tipOptions.find(({ id }) => id === tipChoice);
  const tip = tipChoice === CUSTOM_TIP ? Math.max(0, customTip ?? 0) : chosen ? tipAmount(chosen, bill.subtotal) : 0;
  const owed = cents(bill.due + tip);
  const surcharge = surchargeAmount(cardFee.data, method, owed);
  const total = cents(owed + surcharge);
  const change = method === "cash" ? changeDue(received, total) : null;
  const barberName = findBarber(catalog, appointment.barberId)?.name.split(" ")[0] ?? "";
  const vias = transferAppsFor(branch?.country);

  // Sin saber el recargo se cobraría de menos: con tarjeta se espera a que llegue.
  const isFeeUnknown = method === "card" && !cardFee.data;
  const isBlocked = Boolean(offline) || (change !== null && change < 0) || (method === "transfer" && !via) || isFeeUnknown;

  const pay = async () => {
    const input: CheckoutInput = {
      serviceIds: appointment.serviceIds,
      products: appointment.products,
      tip,
      method,
      ...(appointment.servicePrices ? { servicePrices: appointment.servicePrices } : {}),
      ...(appointment.productPrices ? { productPrices: appointment.productPrices } : {}),
      ...(surcharge > 0 ? { surcharge } : {}),
      ...(method === "transfer" && via ? { transfer: { via, ...(reference.trim() ? { reference: reference.trim() } : {}) } } : {}),
    };
    try {
      await checkout.mutateAsync({ id: appointment.id, input });
      const label = METHODS.find(({ value }) => value === method)?.label.toLowerCase() ?? "";
      agendaNotice(t("calendar.checkout.paid"), { description: t("calendar.checkout.paidHint", { total: formatMoney(total), method: label }) });
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };

  return (
    <FormSheet title={t("calendar.checkout.title")} description={clientName} submitLabel={t("calendar.checkout.payAmount", { total: formatMoney(total) })} onSubmit={pay} dirty={!isSaved && (pickedTip !== null || received !== null || via !== null || reference !== "")} pending={checkout.isPending && !isSaved} disabled={isBlocked} submitOnReturn={false}>
      <InfoCard title="La cuenta">
        <View>
          <BillLines appointment={appointment} ctx={ctx} showTotal={false} />
          {tip > 0 ? <MoneyLine label={t("calendar.checkout.tip")} value={formatMoney(tip)} /> : null}
          {surcharge > 0 ? <MoneyLine label={cardFee.data?.name || t("calendar.checkout.surcharge")} value={formatMoney(surcharge)} /> : null}
          <Separator />
          <MoneyLine strong label={t("calendar.checkout.due")} value={formatMoney(total)} />
        </View>
      </InfoCard>

      <PanelQuestion title={t("calendar.checkout.tipFor", { name: barberName })}>
        {tipTabs.length > 1 ? (
          <SegmentedControl
            aria-label={t("calendar.checkout.tipKind")}
            value={tipTab}
            onValueChange={(next) => {
              setPickedTab(next as TipKind);
              if (tipChoice !== CUSTOM_TIP) setTipChoice(null);
            }}
            options={tipTabs.map((kind) => ({ value: kind, label: t(kind === "percent" ? "cfg.percent" : "cfg.fixedAmount") }))}
          />
        ) : null}
        <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={t("calendar.checkout.tip")}>
          <Chip role="radio" selected={tipChoice === NO_TIP} onPress={() => setTipChoice(NO_TIP)}>
            Sin propina
          </Chip>
          {tipOptions.filter((option) => option.type === tipTab).map((option) => (
            <Chip key={option.id} role="radio" selected={tipChoice === option.id} onPress={() => setTipChoice(option.id)}>
              {option.type === "percent" ? `${option.value} % · ${formatMoney(tipAmount(option, bill.subtotal))}` : formatMoney(option.value)}
            </Chip>
          ))}
          <Chip role="radio" selected={tipChoice === CUSTOM_TIP} onPress={() => setTipChoice(CUSTOM_TIP)}>
            Otra
          </Chip>
        </View>
        {tipChoice === CUSTOM_TIP ? (
          <Field label="Cuánto deja">
            <NumberField value={customTip} onValueChange={setCustomTip} min={0} {...moneyFieldOf(branch?.currency)} stepper="none" />
          </Field>
        ) : null}
      </PanelQuestion>

      <PanelQuestion title={t("calendar.checkout.howPays")}>
        {/* No es un control segmentado: «Transferencia» no cabe en un tercio de un teléfono. */}
        <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={t("calendar.checkout.howPays")}>
          {METHODS.map((option) => (
            <Chip key={option.value} role="radio" selected={method === option.value} onPress={() => setMethod(option.value)}>
              {option.label}
            </Chip>
          ))}
        </View>
      </PanelQuestion>

      {method === "cash" ? (
        <Field label={t("calendar.checkout.received")} description={change !== null && change >= 0 ? t("calendar.checkout.changeHint", { amount: formatMoney(change) }) : "Opcional: escríbelo y te decimos el vuelto."} error={change !== null && change < 0 ? t("calendar.checkout.missing", { amount: formatMoney(-change) }) : undefined}>
          <NumberField value={received} onValueChange={setReceived} min={0} {...moneyFieldOf(branch?.currency)} stepper="none" />
        </Field>
      ) : null}

      {method === "transfer" ? (
        <>
          <PanelQuestion title={t("calendar.checkout.transferVia")}>
            <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={t("calendar.checkout.transferVia")}>
              {vias.map((option) => (
                <Chip key={option} role="radio" selected={via === option} onPress={() => setVia(option)}>
                  {transferBrand(option) ?? t("calendar.checkout.transferBank")}
                </Chip>
              ))}
            </View>
          </PanelQuestion>
          <Field label={t("calendar.checkout.transferReference")} description="El número del comprobante que te muestra el cliente.">
            <Input value={reference} onChangeText={setReference} testID="cobro-referencia" />
          </Field>
        </>
      ) : null}

      {isFeeUnknown && cardFee.isError ? (
        <Alert tone="warning" title="No pudimos revisar el recargo por tarjeta">
          Cierra esta hoja y vuelve a abrirla, o cobra de otra forma.
        </Alert>
      ) : null}
      {offline ? <Alert tone="warning" title={offline} /> : null}
      <Text variant="muted">Los cupones, el saldo a favor, las tarjetas de regalo y los pagos en partes se cobran en la web.</Text>
    </FormSheet>
  );
}
