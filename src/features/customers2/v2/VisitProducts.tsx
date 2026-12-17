import * as React from "react";
import { ChevronRight } from "@/icons/glyphs/ChevronRight";
import { Package } from "@/icons/glyphs/Package";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PanelField } from "@/components/panel";
import { ListItem, ListItemGroup } from "@/components/data-display";
import { DrawerShell } from "@/components/overlays";
import { IconTile } from "@/components/utility/IconTile";
import { CustomerAvatar } from "@/features/customers/customersShared";
import type { CustomerProduct } from "@/features/customers/types";
import { Stat } from "@/features/team/teamShared";
import { HistoryPane } from "./HistoryPane";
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
  /** Sin tarjeta propia: va como sub-pestaña de «Su historial». */
  bare?: boolean;
  /** Búsqueda por nombre que pone la barra de «Su historial». */
  query?: string;
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase();

/**
 * «Productos que se ha llevado»: cada producto con su foto, cuántas unidades y lo que dejó; al tocarlo se abre su
 * detalle en un cajón —precio por unidad, su parte de lo gastado en productos, la última compra y la visita en que se lo llevó
 * (con quién y qué se hizo)—.
 */
export function VisitProducts({ products, visits, barbers, nameOf, showMoney, formatMoney, bare = false, query = "" }: VisitProductsProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const spent = products.reduce((sum, product) => sum + product.total, 0);
  const needle = normalize(query.trim());
  const sorted = [...products].filter((product) => normalize(product.name).includes(needle)).sort((a, b) => b.lastBoughtAt.localeCompare(a.lastBoughtAt));
  const avatarOf = (id: string | null) => barbers.find((barber) => barber.id === id)?.avatarUrl ?? null;
  const [openId, setOpenId] = React.useState<string | null>(null);
  const open = products.find((product) => product.id === openId) ?? null;
  const openVisit = open ? visits.find((item) => item.status === "completed" && sameDay(item.start, open.lastBoughtAt)) : undefined;
  const openBarber = openVisit ? nameOf(openVisit.barberId) : null;

  return (
    <HistoryPane bare={bare}
      title={t("book.v2.visits.products")}
      description={products.length === 0 ? undefined : t("book.v2.products.summary", { count: products.reduce((sum, product) => sum + product.units, 0), amount: showMoney ? formatMoney(spent) : "" }).replace(/ · $/, "")}
    >
      {sorted.length === 0 ? (
        <p className="py-4 text-center text-sm text-text-secondary">{products.length === 0 ? t("book.v2.products.none") : t("book.v2.products.noMatch")}</p>
      ) : (
        <ListItemGroup data-testid="visit-products">
          {sorted.map((product) => (
            <ListItem
              key={product.id}
              selected={openId === product.id}
              onClick={() => setOpenId(product.id)}
              leading={<IconTile size="md" tone="neutral" src={product.imageUrl ?? undefined} icon={<Package />} />}
              title={product.name}
              description={<span className="first-letter:uppercase">{formatDate(new Date(product.lastBoughtAt), DATE)}</span>}
              meta={
                <span className="flex items-center gap-3">
                  <span className="flex flex-col items-end">
                    <span className="text-sm font-semibold text-text-primary">{t("book.v2.products.units", { count: product.units })}</span>
                    {showMoney && <span>{formatMoney(product.total)}</span>}
                  </span>
                  <ChevronRight className="size-4" aria-hidden />
                </span>
              }
            />
          ))}
        </ListItemGroup>
      )}
      <DrawerShell
        open={open !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={open?.name ?? ""}
        description={open ? t("book.v2.products.units", { count: open.units }) : undefined}
        leading={open ? <IconTile size="md" tone="neutral" src={open.imageUrl ?? undefined} icon={<Package />} /> : undefined}
      >
        {open && (
          <div className="flex flex-col gap-4" data-testid="visit-product-detail">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Stat label={t("book.v2.products.unitsLabel")}>{formatNumber(open.units)}</Stat>
              {showMoney && <Stat label={t("book.v2.products.unitPrice")}>{formatMoney(Math.round(open.total / Math.max(1, open.units)))}</Stat>}
              {showMoney && <Stat label={t("book.v2.products.shareLabel")}>{`${formatNumber(spent === 0 ? 0 : Math.round((open.total / spent) * 100))} %`}</Stat>}
            </div>
            <PanelField
              eyebrow={t("book.v2.products.lastVisit")}
              value={openVisit ? openVisit.service : t("book.v2.products.noVisit")}
              detail={openVisit ? [openBarber, formatDate(new Date(openVisit.start), DATE)].filter(Boolean).join(" · ") : formatDate(new Date(open.lastBoughtAt), DATE)}
              leading={openVisit && openBarber ? <CustomerAvatar name={openBarber} avatarUrl={avatarOf(openVisit.barberId)} /> : undefined}
              icon="calendar"
            />
          </div>
        )}
      </DrawerShell>
    </HistoryPane>
  );
}
