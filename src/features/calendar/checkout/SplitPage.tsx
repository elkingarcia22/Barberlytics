import * as React from "react";
import { Minus } from "@/icons/glyphs/Minus";
import { Plus } from "@/icons/glyphs/Plus";
import { Split } from "@/icons/glyphs/Split";
import { Spinner } from "@/components/feedback/Spinner";
import { PanelFooter } from "@/components/overlays";
import { PanelBox } from "@/components/panel";
import { SelectableRow } from "@/components/selection";
import { Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { PanelQuestion } from "../appointmentPanel/bookingStyle";
import type { ModelContext } from "../calendarModel";
import { ProductThumb, ServiceThumb } from "../calendarShared";
import type { ProductLine } from "../types";
import type { CheckoutController } from "./useCheckout";

export interface SplitPageProps {
  checkout: CheckoutController;
  ctx: ModelContext;
  onDone: () => void;
}

/**
 * Separar la cuenta: se marca qué servicios y productos pasan a la nueva (de un producto, cuántas unidades) y se ve cuánto
 * queda en cada una. Cada cuenta se queda con un servicio, que es lo que la hace una cita.
 */
export function SplitPage({ checkout, ctx, onDone }: SplitPageProps) {
  const { t } = checkout;
  const [services, setServices] = React.useState<readonly number[]>([]);
  const [products, setProducts] = React.useState<readonly ProductLine[]>([]);
  const move = { services: [...services].sort((a, b) => a - b), products: [...products] };
  const preview = checkout.splitPreview(move);
  const keepsOne = services.length < checkout.serviceIds.length;
  const problem = !keepsOne ? "calendar.checkout.split.keepOne" : services.length === 0 && products.length > 0 ? "calendar.checkout.split.needService" : null;

  const toggleService = (index: number) => setServices((current) => (current.includes(index) ? current.filter((item) => item !== index) : [...current, index]));
  const setQty = (productId: string, qty: number) => setProducts((current) => [...current.filter((line) => line.productId !== productId), ...(qty > 0 ? [{ productId, qty }] : [])]);
  const submit = async () => {
    if (await checkout.separateBill(move)) onDone();
  };

  return (
    <div className="flex flex-col gap-5" data-testid="checkout-split-page">
      <Text tone="secondary">{t("calendar.checkout.split.lead")}</Text>
      <PanelQuestion title={t("calendar.checkout.services")}>
        <div className="flex flex-col gap-1">
          {checkout.services.map((service, index) => {
            const price = ctx.formatMoney(checkout.servicePrices[index] ?? service.price);
            return (
              <SelectableRow key={`${service.id}-${index}`} role="checkbox" checked={services.includes(index)} label={`${service.name}, ${price}`} leading={<ServiceThumb service={service} />} onClick={() => toggleService(index)}>
                <RowText title={service.name} detail={price} />
              </SelectableRow>
            );
          })}
        </div>
      </PanelQuestion>
      {checkout.products.length > 0 && (
        <PanelQuestion title={t("calendar.checkout.products")}>
          <div className="flex flex-col gap-1">
            {checkout.products.map((line) => {
              const product = ctx.catalog.products.find((item) => item.id === line.productId);
              if (!product) return null;
              const qty = products.find((item) => item.productId === line.productId)?.qty ?? 0;
              const price = ctx.formatMoney(checkout.productPrices[product.id] ?? product.price);
              return (
                <SelectableRow
                  key={product.id}
                  role="checkbox"
                  checked={qty > 0}
                  label={`${product.name}, ${price}`}
                  leading={<ProductThumb product={product} />}
                  onClick={() => setQty(product.id, qty > 0 ? 0 : line.qty)}
                  below={qty > 0 && line.qty > 1 ? <Units name={product.name} qty={qty} total={line.qty} checkout={checkout} onChange={(next) => setQty(product.id, next)} /> : undefined}
                >
                  <RowText title={product.name} detail={line.qty > 1 ? `${price} × ${line.qty}` : price} />
                </SelectableRow>
              );
            })}
          </div>
        </PanelQuestion>
      )}
      <PanelBox tone="subtle" className="p-4" data-testid="checkout-split-totals">
        <Total label={t("calendar.checkout.split.stay")} value={ctx.formatMoney(preview.stay)} />
        <Total label={t("calendar.checkout.split.moved")} value={ctx.formatMoney(preview.moved)} />
      </PanelBox>
      {problem && (
        <Text size="sm" tone="secondary" role="status">
          {t(problem)}
        </Text>
      )}
      <PanelFooter>
        <Button type="button" size="lg" className="w-full" disabled={services.length === 0 || !keepsOne || checkout.splitting} onClick={() => void submit()} data-testid="checkout-split-confirm">
          {checkout.splitting ? <Spinner size="sm" tone="inverse" /> : <Split />}
          {t("calendar.checkout.split.title")}
        </Button>
      </PanelFooter>
    </div>
  );
}

function RowText({ title, detail }: { title: string; detail: string }) {
  return (
    <>
      <Text as="span" size="sm" weight="medium" truncate>
        {title}
      </Text>
      <Text as="span" size="ui" tone="muted" tabular>
        {detail}
      </Text>
    </>
  );
}

/** Cuántas unidades del producto se van. */
function Units({ name, qty, total, checkout, onChange }: { name: string; qty: number; total: number; checkout: CheckoutController; onChange: (qty: number) => void }) {
  const { t } = checkout;
  return (
    <span className="flex items-center gap-1">
      <Button type="button" size="icon-xs" variant="outline" disabled={qty <= 1} aria-label={`${t("calendar.checkout.less")}: ${name}`} onClick={() => onChange(qty - 1)}>
        <Minus />
      </Button>
      <Text as="span" size="sm" tabular className="px-1" aria-live="polite">
        {t("calendar.checkout.split.units", { count: qty, total })}
      </Text>
      <Button type="button" size="icon-xs" variant="outline" disabled={qty >= total} aria-label={`${t("calendar.checkout.more")}: ${name}`} onClick={() => onChange(qty + 1)}>
        <Plus />
      </Button>
    </span>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <Text size="sm" tone="secondary">
        {label}
      </Text>
      <Text weight="semibold" tabular>
        {value}
      </Text>
    </div>
  );
}
