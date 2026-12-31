import * as React from "react";
import { View } from "react-native";

import { appointmentBill, changeDue } from "@/features/calendar/checkoutMath";
import { PAYMENT_METHOD_KEYS, type PaymentMethod, type ProductLine } from "@/features/calendar/types";
import { MoneyLine } from "~/agenda/BillLines";
import { useCalendarCatalog } from "~/data/calendar";
import { useCreateSale } from "~/data/register";
import { t } from "~/i18n";
import { Chip, Separator } from "~/vaho/data-display";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, toast, toastError } from "~/vaho/feedback";
import { Field, FormSheet, NumberField } from "~/vaho/forms";
import { InfoCard, InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { PanelQuestion, PickerField } from "~/vaho/panel";

import { LoadFailure } from "./LoadFailure";
import { useRegisterAccess } from "./useRegisterAccess";

/** Una venta de mostrador se paga de una vez: lo mixto va en el cobro de una cita, en la web. */
const METHODS: readonly PaymentMethod[] = ["cash", "card", "transfer", "link"];
const NO_SELLER = "";

/** La cantidad puede estar vacía mientras se corrige: no se cobra hasta que haya un número. */
interface DraftLine {
  productId: string;
  qty: number | null;
}

/** Quien se lleva una cera sin tener cita: qué, quién la vende y cómo paga. */
export function SaleSheet() {
  const { formatMoney, moneyField } = useRegisterAccess();
  const { data: catalog, error, refetch } = useCalendarCatalog();
  const sale = useCreateSale();
  const offline = useOfflineBlock("Vender");
  const [lines, setItems] = React.useState<readonly DraftLine[]>([]);
  const [sellerId, setSellerId] = React.useState(NO_SELLER);
  const [method, setMethod] = React.useState<PaymentMethod>("cash");
  const [received, setReceived] = React.useState<number | null>(null);
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);

  const items: readonly ProductLine[] = lines.flatMap(({ productId, qty }) => (qty ? [{ productId, qty }] : []));
  const isIncomplete = items.length < lines.length;
  const { tax, total } = catalog ? appointmentBill(catalog, [], [...items]) : { tax: 0, total: 0 };
  const count = items.reduce((sum, { qty }) => sum + qty, 0);
  const change = method === "cash" && count > 0 ? changeDue(received, total) : null;
  const seller = catalog?.barbers.find(({ id }) => id === sellerId);
  const products = catalog?.products ?? [];

  // Lo que ya estaba conserva su cantidad; lo nuevo entra con una.
  const pick = (ids: readonly string[]) => setItems((current) => ids.map((productId) => current.find((line) => line.productId === productId) ?? { productId, qty: 1 }));
  const setQty = (productId: string, qty: number | null) => setItems((current) => current.map((line) => (line.productId === productId ? { ...line, qty } : line)));

  const pay = async () => {
    if (isSaved) return;
    try {
      const created = await sale.mutateAsync({ items, method, sellerId: sellerId || null });
      toast.success(t("calendar.quickSale.paid"), { description: t("calendar.checkout.paidHint", { total: formatMoney(created.total), method: t(PAYMENT_METHOD_KEYS[method]).toLowerCase() }) });
      setSaved(true);
    } catch (failure) {
      toastError(failure);
      throw failure;
    }
  };

  return (
    <FormSheet
      title={t("calendar.quickSale.title")}
      submitLabel={isIncomplete ? "Falta la cantidad" : count > 0 ? t("calendar.productSale.payAmount", { amount: formatMoney(total) }) : t("calendar.productSale.missing")}
      onSubmit={pay}
      dirty={!isSaved && count > 0}
      pending={sale.isPending && !isSaved}
      disabled={isSaved || count === 0 || isIncomplete || Boolean(offline) || (change !== null && change < 0)}
      submitOnReturn={false}
    >
      {!catalog ? (
        error ? (
          <LoadFailure error={error} onRetry={() => void refetch()} />
        ) : (
          <InfoCardSkeleton rows={3} />
        )
      ) : (
        <>
          <PanelQuestion title={t("calendar.productSale.what")}>
            <PickerField
              field={{ eyebrow: t("calendar.checkout.products"), value: count > 0 ? t("calendar.productSale.count", { count }) : "", placeholder: t("calendar.productSale.pickProducts"), icon: "layers", testID: "venta-productos" }}
              list={{
                title: t("calendar.checkout.products"),
                inSheet: true,
                multiple: true,
                searchPlaceholder: t("calendar.quickSale.search"),
                options: products.map(({ id, name, category, price }) => ({ value: id, label: name, section: category || undefined, detail: formatMoney(price) })),
                value: lines.map(({ productId }) => productId),
                onValueChange: (value) => pick(Array.isArray(value) ? value : [value]),
              }}
            />
            {lines.map(({ productId, qty }) => {
              const product = products.find(({ id }) => id === productId);
              return product ? (
                <Field key={productId} label={product.name} description={qty && qty > 1 ? `${formatMoney(product.price * qty)} por ${qty}` : formatMoney(product.price)}>
                  <NumberField value={qty} onValueChange={(value) => setQty(productId, value)} min={1} unit={`de ${product.name}`} />
                </Field>
              ) : null;
            })}
          </PanelQuestion>

          <PanelQuestion title={t("calendar.productSale.who")}>
            <PickerField
              field={{ eyebrow: t("calendar.quickSale.seller"), value: seller?.name ?? "La barbería", detail: seller ? t("calendar.quickSale.sellerHint") : "Nadie comisiona", imageUrl: seller?.avatarUrl, round: Boolean(seller), icon: seller ? undefined : "barbershop" }}
              list={{
                title: t("calendar.quickSale.seller"),
                inSheet: true,
                options: [{ value: NO_SELLER, label: t("calendar.quickSale.noSeller") }, ...catalog.barbers.map(({ id, name }) => ({ value: id, label: name }))],
                value: sellerId,
                onValueChange: (value) => setSellerId(String(value)),
              }}
            />
          </PanelQuestion>

          <PanelQuestion title={t("calendar.productSale.how")}>
            <View className="flex-row flex-wrap gap-2" accessibilityRole="radiogroup" accessibilityLabel={t("calendar.productSale.how")}>
              {METHODS.map((option) => (
                <Chip key={option} role="radio" selected={method === option} onPress={() => setMethod(option)}>
                  {t(PAYMENT_METHOD_KEYS[option])}
                </Chip>
              ))}
            </View>
          </PanelQuestion>

          {method === "cash" && count > 0 ? (
            <Field
              label={t("calendar.checkout.received")}
              description={change !== null && change >= 0 ? t("calendar.checkout.changeHint", { amount: formatMoney(change) }) : "Opcional: escríbelo y te decimos el vuelto."}
              error={change !== null && change < 0 ? t("calendar.checkout.missing", { amount: formatMoney(-change) }) : undefined}
            >
              <NumberField value={received} onValueChange={setReceived} min={0} {...moneyField} stepper="none" />
            </Field>
          ) : null}

          {count > 0 ? (
            <InfoCard title="La cuenta">
              <View>
                {tax > 0 ? <MoneyLine label={t(catalog.taxInclusive ? "calendar.checkout.taxIncluded" : "calendar.checkout.tax")} value={formatMoney(tax)} /> : null}
                {tax > 0 ? <Separator /> : null}
                <MoneyLine strong label={t("calendar.quickSale.total")} value={formatMoney(total)} />
              </View>
            </InfoCard>
          ) : null}
        </>
      )}
      {offline ? <Alert tone="warning" title={offline} /> : null}
    </FormSheet>
  );
}
