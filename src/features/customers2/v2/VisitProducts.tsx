import { Package } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField } from "@/components/panel";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { IconTile } from "@/components/utility/IconTile";
import { CustomerAvatar } from "@/features/customers/customersShared";
import type { CustomerProduct } from "@/features/customers/types";
import { InfoCard, Stat } from "@/features/team/teamShared";
import type { BookBarber, BookVisit } from "../types";

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };
const sameDay = (a: string, b: string) => new Date(a).toDateString() === new Date(b).toDateString();

interface VisitProductsProps {
  products: readonly CustomerProduct[];
  visits: readonly BookVisit[];
  barbers: readonly BookBarber[];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
}

/**
 * «Productos que se ha llevado»: cada producto con su foto, cuántas unidades y lo que dejó; al tocarlo se despliega su
 * detalle —precio por unidad, su parte de lo gastado en productos, la última compra y la visita en que se lo llevó
 * (con quién y qué se hizo)—.
 */
export function VisitProducts({ products, visits, barbers, nameOf, showMoney, formatMoney }: VisitProductsProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const spent = products.reduce((sum, product) => sum + product.total, 0);
  const sorted = [...products].sort((a, b) => b.lastBoughtAt.localeCompare(a.lastBoughtAt));
  const avatarOf = (id: string | null) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;

  return (
    <InfoCard
      title={t("book.v2.visits.products")}
      description={products.length === 0 ? undefined : t("book.v2.products.summary", { count: products.reduce((sum, product) => sum + product.units, 0), amount: showMoney ? formatMoney(spent) : "" }).replace(/ · $/, "")}
    >
      {products.length === 0 ? (
        <p className="py-4 text-center text-sm text-text-secondary">{t("book.v2.products.none")}</p>
      ) : (
        <Accordion type="single" collapsible className="gap-2" data-testid="visit-products">
          {sorted.map((product) => {
            const visit = visits.find((item) => item.status === "completed" && sameDay(item.start, product.lastBoughtAt));
            const barber = visit ? nameOf(visit.barberId) : null;
            return (
              <AccordionItem key={product.id} value={product.id} className="rounded-xl border border-border/60 bg-surface px-4 transition-colors not-last:border-b hover:border-border data-open:border-primary/40 data-open:bg-surface-subtle/40">
                <AccordionTrigger className="items-center gap-3 py-3 font-body hover:no-underline">
                  <IconTile size="md" tone="neutral" src={product.imageUrl ?? undefined} icon={<Package />} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium text-text-primary">{product.name}</span>
                    <span className="truncate text-xs font-normal text-text-muted first-letter:uppercase">{formatDate(new Date(product.lastBoughtAt), DATE)}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end text-xs font-normal">
                    <span className="text-sm font-semibold tabular-nums text-text-primary">{t("book.v2.products.units", { count: product.units })}</span>
                    {showMoney && <span className="tabular-nums text-text-muted">{formatMoney(product.total)}</span>}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-4">
                  <div className="flex flex-col gap-4 border-t border-border/60 pt-4" data-testid="visit-product-detail">
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      <Stat label={t("book.v2.products.unitsLabel")}>{formatNumber(product.units)}</Stat>
                      {showMoney && <Stat label={t("book.v2.products.unitPrice")}>{formatMoney(Math.round(product.total / Math.max(1, product.units)))}</Stat>}
                      {showMoney && <Stat label={t("book.v2.products.shareLabel")}>{`${formatNumber(spent === 0 ? 0 : Math.round((product.total / spent) * 100))} %`}</Stat>}
                    </div>
                    <PanelField
                      eyebrow={t("book.v2.products.lastVisit")}
                      value={visit ? visit.service : t("book.v2.products.noVisit")}
                      detail={visit ? [barber, formatDate(new Date(visit.start), DATE)].filter(Boolean).join(" · ") : formatDate(new Date(product.lastBoughtAt), DATE)}
                      leading={visit && barber ? <CustomerAvatar name={barber} avatarUrl={avatarOf(visit.barberId)} /> : undefined}
                      icon="calendar"
                    />
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}
    </InfoCard>
  );
}
