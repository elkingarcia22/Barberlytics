import * as React from "react";
import { flushSync } from "react-dom";
import { useParams } from "react-router";
import { APP_MESSAGES, APP_MESSAGE_LOADER, useAppT } from "@/app/i18n";
import { EmptyState } from "@/components/feedback";
import { SegmentedControl } from "@/components/selection/SegmentedControl";
import { Heading, Text } from "@/components/typography";
import { Button } from "@/components/ui/button";
import { OrderSummary, type OrderLine } from "@/features/booking/flow/OrderSummary";
import { ShopBrand } from "@/features/booking/flow/ShopBrand";
import { useBookingShopQuery } from "@/features/booking/queries";
import { useBookingAppearance } from "@/features/booking/useBookingAppearance";
import { DocumentSkeleton } from "@/features/payroll/DocumentSkeleton";
import { LocaleProvider, useLocale, type LocaleId } from "@/i18n";
import { ThemaIcon } from "@/icons";
import { describeError } from "@/lib/api";
import { usePublicReceipt, type Receipt } from "./receipt";

const DAY_TIME: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" };
const LANGUAGES = [
  { value: "es", label: "ES" },
  { value: "en", label: "EN" },
];

/** Verdadero mientras se imprime: el papel va en claro aunque la barbería tenga su marca en oscuro. */
function usePrinting(): boolean {
  const [printing, setPrinting] = React.useState(false);
  React.useEffect(() => {
    // `flushSync`: el navegador toma la página apenas termina este aviso.
    const start = () => flushSync(() => setPrinting(true));
    const end = () => setPrinting(false);
    window.addEventListener("beforeprint", start);
    window.addEventListener("afterprint", end);
    return () => {
      window.removeEventListener("beforeprint", start);
      window.removeEventListener("afterprint", end);
    };
  }, []);
  return printing;
}

/**
 * El recibo que abre el cliente desde su enlace, sin entrar a la app: con la marca de la barbería, en español o
 * inglés, y para guardar en PDF con la impresión del navegador, como los comprobantes de nómina.
 */
export function PublicReceiptPage() {
  const printing = usePrinting();
  const shopLocale = useBookingAppearance(printing ? "light" : undefined);
  const [chosen, setChosen] = React.useState<LocaleId | null>(null);
  return (
    <LocaleProvider forcedLocale={chosen ?? shopLocale} messages={APP_MESSAGES} loadMessages={APP_MESSAGE_LOADER}>
      <ReceiptContent onLanguage={setChosen} />
    </LocaleProvider>
  );
}

function ReceiptContent({ onLanguage }: { onLanguage: (locale: LocaleId) => void }) {
  const t = useAppT();
  const { locale } = useLocale();
  const { token = "" } = useParams();
  const query = usePublicReceipt(token);
  return (
    <main className="min-h-svh bg-background p-4 sm:p-8 print:bg-transparent print:p-0">
      <div className="mx-auto flex max-w-xl flex-col gap-4">
        <div className="ml-auto w-fit print:hidden">
          <SegmentedControl ariaLabel={t("receipt.language")} options={LANGUAGES} value={locale} onChange={(next) => onLanguage(next as LocaleId)} />
        </div>
        {query.isError ? (
          <EmptyState icon="error" title={t("receipt.failedTitle")} description={describeError(query.error).description} />
        ) : query.data ? (
          <ReceiptDocument receipt={query.data} />
        ) : (
          <DocumentSkeleton actions={1} />
        )}
      </div>
    </main>
  );
}

function ReceiptDocument({ receipt }: { receipt: Receipt }) {
  const t = useAppT();
  const { formatDate, current } = useLocale();
  const shop = useBookingShopQuery().data;
  const money = (value: number) => new Intl.NumberFormat(current.intl, { style: "currency", currency: receipt.currency, maximumFractionDigits: receipt.currency === "COP" ? 0 : 2 }).format(value);
  const title = t("receipt.title", { number: receipt.number });

  // El nombre de la pestaña es el que propone el navegador para el PDF.
  const tabTitle = shop ? t("receipt.tabTitle", { number: receipt.number, shop: shop.name }) : title;
  React.useEffect(() => {
    const previous = document.title;
    document.title = tabTitle;
    return () => {
      document.title = previous;
    };
  }, [tabTitle]);

  const lines: OrderLine[] = receipt.lines.map((line, index) => {
    const name = line.kind === "giftCard" ? t("receipt.giftCard") : line.name;
    return { id: String(index), label: line.qty > 1 ? `${name} × ${line.qty}` : name, detail: line.by ?? undefined, amount: line.amount };
  });
  const totals = {
    services: 0,
    products: 0,
    discount: receipt.discount,
    subtotal: receipt.subtotal,
    tax: receipt.tax,
    taxIncluded: receipt.taxIncluded,
    tip: receipt.tip,
    fee: receipt.surcharge,
    feeName: receipt.surchargeName,
    gift: 0,
    reward: 0,
    prepaid: 0,
    total: receipt.total,
  };
  const { branch } = receipt;
  const facts = [
    ...(receipt.client ? [{ label: t("receipt.client"), value: receipt.client }] : []),
    ...(receipt.visitAt ? [{ label: t("receipt.visit"), value: formatDate(new Date(receipt.visitAt), DAY_TIME) }] : []),
    { label: t("receipt.paidAt"), value: formatDate(new Date(receipt.paidAt), DAY_TIME) },
  ];

  return (
    <>
      <article className="flex flex-col gap-6 rounded-2xl border border-border/60 bg-surface p-6 shadow-card sm:p-8 print:rounded-none print:border-0 print:bg-transparent print:p-0 print:shadow-none" data-testid="public-receipt">
        <header className="flex flex-col gap-4 border-b border-border/60 pb-5">
          {shop && <ShopBrand shop={shop} tagline={branch.name} />}
          <div>
            <Heading level={3} as="h1">
              {title}
            </Heading>
            <Text size="sm" tone="muted">
              {[branch.legalName, branch.taxId].filter(Boolean).join(" · ")}
            </Text>
            <Text size="sm" tone="muted">
              {[branch.address, branch.phone].filter(Boolean).join(" · ")}
            </Text>
          </div>
        </header>

        <dl className="flex flex-col gap-2">
          {facts.map((fact) => (
            <Fact key={fact.label} label={fact.label} value={fact.value} />
          ))}
        </dl>

        <OrderSummary totals={totals} money={money} lines={lines} />

        <section aria-labelledby="receipt-paid-with" className="flex flex-col gap-2 border-t border-border/60 pt-5" data-testid="receipt-paid-with">
          <Heading level={6} as="h2" id="receipt-paid-with">
            {t("receipt.paidWith")}
          </Heading>
          <dl className="flex flex-col gap-2">
            {receipt.paidWith.map((item, index) => (
              <Fact key={index} label={[t(`receipt.kind.${item.kind}`), item.name].filter(Boolean).join(" · ")} value={money(item.amount)} />
            ))}
            {receipt.refunded > 0 && <Fact label={t("receipt.refunded")} value={`−${money(receipt.refunded)}`} />}
          </dl>
        </section>
      </article>

      <div className="flex flex-col gap-2 print:hidden">
        <Button type="button" size="lg" className="w-full" onClick={() => window.print()} data-testid="receipt-save-pdf">
          <ThemaIcon name="download" /> {t("receipt.savePdf")}
        </Button>
        <Text size="xs" tone="muted" className="text-center">
          {t("receipt.savePdfHint")}
        </Text>
      </div>
    </>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <dt className="text-text-secondary">{label}</dt>
      <dd className="text-right tabular-nums text-text-primary">{value}</dd>
    </div>
  );
}
