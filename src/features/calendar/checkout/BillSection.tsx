import { Gift } from "@/icons/glyphs/Gift";
import { Minus } from "@/icons/glyphs/Minus";
import { Percent } from "@/icons/glyphs/Percent";
import { Plus } from "@/icons/glyphs/Plus";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { X } from "@/icons/glyphs/X";
import { Chip } from "@/components/ai-interaction";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Field, NumberField } from "@/components/forms";
import { SegmentedControl } from "@/components/selection";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ActionTile } from "@/components/utility";
import { IconTile } from "@/components/utility/IconTile";
import { appointmentRange, appointmentTotal, findBarber, findClient, servicesOf, type ModelContext } from "../calendarModel";
import { ProductThumb, ServiceThumb } from "../calendarShared";
import { CheckoutPrice } from "../CheckoutPrice";
import { PanelQuestion } from "../appointmentPanel/bookingStyle";
import type { Appointment } from "../types";
import { BarberSwitch } from "./BarberSwitch";
import type { CheckoutController } from "./useCheckout";
import { useCurrencyInput } from "@/features/branches";
import { PanelBox, PanelBoxHead } from "@/components/panel";

/**
 * Qué se cobra, sección por sección: las citas que van juntas (las de su
 * visita y otras sin cobrar que se sumen), los servicios con su precio (se
 * cambia ahí mismo) y los productos; y el descuento y la tarjeta de regalo
 * que se vende. Se suman desde «Agregar» (`AddMenu` y `addOptions`).
 */

/** Los montos de tarjeta de regalo que se ofrecen de un toque. */
const GIFT_AMOUNTS = [25, 50, 100] as const;

/** Las citas que se cobran juntas: las de su visita y las que se sumaron desde «Agregar» (y, si se quiere, se enlazan). Sin ninguna, no se pinta. */
export function VisitSection({ checkout, appointment, ctx }: { checkout: CheckoutController; appointment: Appointment; ctx: ModelContext }) {
  const { t } = checkout;
  const hasRows = checkout.companions.length > 0 || checkout.extras.length > 0;
  if (!hasRows) return null;
  return (
    <PanelQuestion title={t("calendar.checkout.visit")}>
      <ListItemGroup data-testid="checkout-visit">
        <VisitRow appointment={{ ...appointment, serviceIds: checkout.serviceIds, products: checkout.products }} ctx={ctx} current meta={ctx.formatMoney(checkout.ownSubtotal)} />
        {checkout.companions.map((item) => (
          <VisitRow key={item.id} appointment={item} ctx={ctx} selected={checkout.companionIds.includes(item.id)} onClick={() => checkout.toggleCompanion(item.id)} meta={ctx.formatMoney(checkout.subtotalOf(item))} actions={checkout.canChangeBarber ? <BarberSwitch compact barberId={item.barberId} subject={visitTitle(item, ctx)} disabled={checkout.splitting} ctx={ctx} onPick={(barberId) => void checkout.moveToBarber(item.id, barberId)} /> : undefined} />
        ))}
        {checkout.extras.map((item) => (
          <VisitRow
            key={item.id}
            appointment={item}
            ctx={ctx}
            selected
            actions={
              <Button size="icon-xs" variant="ghost" aria-label={t("calendar.checkout.removeAppointment")} onClick={() => checkout.removeExtra(item.id)}>
                <X />
              </Button>
            }
          />
        ))}
      </ListItemGroup>
      {checkout.extras.length > 0 && (
        <PanelBox as="label">
          <PanelBoxHead title={t("calendar.checkout.linkExtras")} description={t("calendar.checkout.linkExtrasHint")} action={<Switch checked={checkout.linkExtras} onCheckedChange={checkout.setLinkExtras} data-testid="checkout-link-extras" />} />
        </PanelBox>
      )}
    </PanelQuestion>
  );
}

/** Los servicios con su precio (se cambia ahí mismo). */
export function ServicesSection({ checkout, ctx }: { checkout: CheckoutController; ctx: ModelContext }) {
  const { t } = checkout;
  const canEditPrices = ctx.access?.canEditPrices ?? true;
  return (
    <PanelQuestion title={t("calendar.checkout.services")}>
      <ListItemGroup>
        {checkout.services.map((service, index) => (
          <ListItem
            key={`${service.id}-${index}`}
            size="sm"
            leading={<ServiceThumb service={service} />}
            title={service.name}
            description={
              <span className="flex min-w-0 flex-wrap items-center gap-x-1">
                {checkout.servicePrices[index] != null
                  ? `${t("calendar.field.minutes", { count: service.durationMin })} · ${t("calendar.checkout.listPrice", { price: ctx.formatMoney(service.price) })}`
                  : t("calendar.field.minutes", { count: service.durationMin })}
                {checkout.canChangeBarber && checkout.barber && <BarberSwitch barberId={checkout.barber.id} subject={service.name} disabled={checkout.splitting} ctx={ctx} onPick={(barberId) => void checkout.changeServiceBarber(index, barberId)} />}
              </span>
            }
            meta={<CheckoutPrice value={checkout.servicePrices[index] ?? service.price} listPrice={service.price} editable={canEditPrices} label={service.name} format={ctx.formatMoney} onChange={(next) => checkout.setServicePrice(index, next)} />}
            actions={
              checkout.services.length > 1 ? (
                <Button size="icon-xs" variant="destructive" aria-label={`${t("calendar.checkout.remove")}: ${service.name}`} onClick={() => checkout.removeService(index)}>
                  <Trash2 />
                </Button>
              ) : undefined
            }
          />
        ))}
      </ListItemGroup>
    </PanelQuestion>
  );
}

/** Los productos con su cantidad y su precio. Sin ninguno, no se pinta. */
export function ProductsSection({ checkout, ctx }: { checkout: CheckoutController; ctx: ModelContext }) {
  const { t } = checkout;
  const canEditPrices = ctx.access?.canEditPrices ?? true;
  if (checkout.products.length === 0) return null;
  return (
    <PanelQuestion title={t("calendar.checkout.products")}>
      {checkout.products.length > 0 && (
        <ListItemGroup>
          {checkout.products.map((line) => {
            const product = ctx.catalog.products.find((item) => item.id === line.productId);
            if (!product) return null;
            const unit = checkout.productPrices[product.id] ?? product.price;
            return (
              <ListItem
                key={product.id}
                size="sm"
                leading={<ProductThumb product={product} />}
                title={product.name}
                description={checkout.productPrices[product.id] !== undefined ? `${ctx.formatMoney(unit)} c/u · ${t("calendar.checkout.listPrice", { price: ctx.formatMoney(product.price) })}` : `${ctx.formatMoney(unit)} c/u`}
                meta={<CheckoutPrice value={unit} listPrice={product.price} editable={canEditPrices} label={product.name} format={(value) => ctx.formatMoney(value * line.qty)} onChange={(next) => checkout.setProductPrice(product.id, next)} />}
                actions={
                  <span className="flex items-center gap-0.5">
                    <Button size="icon-xs" variant="destructive" aria-label={`${t("calendar.checkout.less")}: ${product.name}`} onClick={() => checkout.setProductQty(product.id, line.qty - 1)}>
                      {line.qty > 1 ? <Minus /> : <Trash2 />}
                    </Button>
                    <Text as="span" size="sm" tabular className="w-5 text-center">
                      {line.qty}
                    </Text>
                    <Button size="icon-xs" variant="ghost" aria-label={`${t("calendar.checkout.more")}: ${product.name}`} onClick={() => checkout.setProductQty(product.id, line.qty + 1)}>
                      <Plus />
                    </Button>
                  </span>
                }
              />
            );
          })}
        </ListItemGroup>
      )}
    </PanelQuestion>
  );
}

/** Una cita en una línea: lo que se hizo y, si lleva, lo que se vendió. */
const visitTitle = (appointment: Appointment, ctx: ModelContext): string =>
  [...servicesOf(ctx.catalog, appointment).map((service) => service.name), ...appointment.products.flatMap((line) => ctx.catalog.products.find((item) => item.id === line.productId)?.name ?? [])].join(" + ") || "—";

function VisitRow({ appointment, ctx, current = false, selected = false, onClick, actions, meta }: { appointment: Appointment; ctx: ModelContext; current?: boolean; selected?: boolean; onClick?: () => void; actions?: React.ReactNode; meta?: string }) {
  const services = servicesOf(ctx.catalog, appointment);
  const client = findClient(ctx.catalog, appointment.clientId);
  return (
    <ListItem
      size="sm"
      selected={current || selected}
      onClick={onClick}
      leading={<ServiceThumb service={services[0]} />}
      title={visitTitle(appointment, ctx)}
      description={[appointmentRange(appointment, ctx.intl), findBarber(ctx.catalog, appointment.barberId)?.name, client?.name].filter(Boolean).join(" · ")}
      meta={meta ?? ctx.formatMoney(appointmentTotal(ctx.catalog, appointment))}
      actions={actions}
      data-testid="checkout-visit-item"
    />
  );
}

/** Vender una tarjeta de regalo en el mismo cobro: el monto y para quién (le llega el código). */
export function GiftSaleField({ checkout, ctx }: { checkout: CheckoutController; ctx: ModelContext }) {
  const { symbol: currencySymbol } = useCurrencyInput();
  const { t, giftSale } = checkout;
  if (!giftSale) {
    return (
      <ActionTile
        tone="dashed"
        leading={<IconTile size="md" shape="circle" tone="neutral" icon={<Gift />} />}
        title={t("calendar.checkout.giftSale.add")}
        description={t("calendar.checkout.giftSale.hint")}
        onClick={() =>
          checkout.setGiftSale({
            amount: GIFT_AMOUNTS[1],
            recipientName: "",
            recipientContact: "",
          })
        }
        data-testid="checkout-gift-sale-add"
      />
    );
  }
  const custom = giftSale.amount !== null && !(GIFT_AMOUNTS as readonly number[]).includes(giftSale.amount);
  return (
    <PanelBox as="section" data-testid="checkout-gift-sale">
      <PanelBoxHead
        leading={<IconTile size="md" shape="circle" tone="primary" icon={<Gift />} />}
        title={t("calendar.checkout.giftSale.title")}
        description={t("calendar.checkout.giftSale.lead")}
        action={<Button size="icon-xs" variant="ghost" aria-label={t("calendar.checkout.giftSale.remove")} onClick={() => checkout.setGiftSale(null)}>
          <X />
        </Button>}
      />
      <div className="flex flex-wrap gap-1.5">
        {GIFT_AMOUNTS.map((amount) => (
          <Chip key={amount} size="sm" label={ctx.formatMoney(amount)} selected={giftSale.amount === amount} onClick={() => checkout.setGiftSale({ ...giftSale, amount })} />
        ))}
        <Chip size="sm" label={t("calendar.checkout.customTip")} selected={custom} onClick={() => checkout.setGiftSale({ ...giftSale, amount: null })} />
      </div>
      {(custom || giftSale.amount === null) && (
        <Field label={t("calendar.checkout.giftSale.amount")}>
          <NumberField value={giftSale.amount} onValueChange={(amount) => checkout.setGiftSale({ ...giftSale, amount })} min={5} max={500} step={5} prefix={currencySymbol} size="sm" />
        </Field>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label={t("calendar.checkout.giftSale.for")}>
          <Input
            value={giftSale.recipientName}
            onChange={(event) =>
              checkout.setGiftSale({
                ...giftSale,
                recipientName: event.target.value,
              })
            }
            placeholder={t("calendar.checkout.giftSale.forPlaceholder")}
          />
        </Field>
        <Field label={t("calendar.checkout.giftSale.contact")}>
          <Input
            value={giftSale.recipientContact}
            onChange={(event) =>
              checkout.setGiftSale({
                ...giftSale,
                recipientContact: event.target.value,
              })
            }
            inputMode="tel"
            placeholder="+57 300 000 0000"
          />
        </Field>
      </div>
    </PanelBox>
  );
}

/** Un descuento de la caja: porcentaje o monto, con su motivo (queda en la cuenta). */
export function DiscountField({ checkout, ctx }: { checkout: CheckoutController; ctx: ModelContext }) {
  const { symbol: currencySymbol } = useCurrencyInput();
  const { t } = checkout;
  if (checkout.discountValue === null) {
    return (
      <ActionTile
        tone="dashed"
        leading={<IconTile size="md" shape="circle" tone="neutral" icon={<Percent />} />}
        title={t("calendar.checkout.discount.add")}
        description={t("calendar.checkout.discount.hint")}
        onClick={() => checkout.setDiscountValue(0)}
        data-testid="checkout-discount-add"
      />
    );
  }
  return (
    <PanelBox as="section" data-testid="checkout-discount">
      <PanelBoxHead
        leading={<IconTile size="md" shape="circle" tone="positive" icon={<Percent />} />}
        title={t("calendar.checkout.discount.title")}
        description={checkout.discount > 0
              ? t("calendar.checkout.discount.amount", {
                  amount: ctx.formatMoney(checkout.discount),
                })
              : t("calendar.checkout.discount.lead")}
        action={<Button
          size="icon-xs"
          variant="ghost"
          aria-label={t("calendar.checkout.discount.remove")}
          onClick={() => {
            checkout.setDiscountValue(null);
            checkout.setDiscountReason("");
          }}
        >
          <X />
        </Button>}
      />
      <div className="flex items-end gap-2">
        <SegmentedControl
          size="sm"
          value={checkout.discountType}
          onChange={(value) => checkout.setDiscountType(value === "amount" ? "amount" : "percent")}
          options={[
            { value: "percent", label: "%" },
            { value: "amount", label: "$" },
          ]}
        />
        <div className="min-w-0 flex-1">
          <NumberField
            value={checkout.discountValue}
            onValueChange={(value) => checkout.setDiscountValue(value ?? 0)}
            min={0}
            max={checkout.discountType === "percent" ? 100 : undefined}
            step={checkout.discountType === "percent" ? 5 : 1}
            size="sm"
            prefix={checkout.discountType === "amount" ? currencySymbol : undefined}
            suffix={checkout.discountType === "percent" ? "%" : undefined}
            aria-label={t("calendar.checkout.discount.title")}
            data-testid="checkout-discount-value"
          />
        </div>
      </div>
      <Input value={checkout.discountReason} onChange={(event) => checkout.setDiscountReason(event.target.value)} placeholder={t("calendar.checkout.discount.reason")} aria-label={t("calendar.checkout.discount.reason")} />
    </PanelBox>
  );
}
