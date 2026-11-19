import * as React from "react";
import { CalendarCheck, CalendarClock, CalendarX, Package, UserX } from "lucide-react";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { SegmentedControl } from "@/components/selection";
import { Text } from "@/components/typography";
import type { CustomerDetail } from "@/features/customers/types";
import type { BookVisit } from "./types";

/**
 * Las visitas de un cliente en una sola línea de tiempo: lo que antes eran tres pestañas (citas, pagos y
 * productos) contaban lo mismo desde tres lados. Cada visita dice con quién y si lo pidió por nombre, y lo
 * cobrado si quien mira ve dinero; los productos van en la misma línea, con su fecha.
 */

type Filter = "all" | "visits" | "products";
type TimelineTone = React.ComponentProps<typeof TimelineItem>["tone"];

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };

const VISIT_STYLE: Readonly<Record<BookVisit["status"], { key: AppMessageKey; tone: TimelineTone; icon: React.ReactNode }>> = {
  completed: { key: "book.visit.completed", tone: "positive", icon: <CalendarCheck /> },
  booked: { key: "book.visit.booked", tone: "primary", icon: <CalendarClock /> },
  cancelled: { key: "book.visit.cancelled", tone: "default", icon: <CalendarX /> },
  noShow: { key: "book.visit.noShow", tone: "negative", icon: <UserX /> },
};

type Event = { kind: "visit"; at: string; visit: BookVisit } | { kind: "product"; at: string; product: CustomerDetail["products"][number] };

interface BookVisitsTimelineProps {
  visits: readonly BookVisit[];
  products: CustomerDetail["products"];
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  formatMoney: (value: number) => string;
}

/** Cómo llegó cada visita y cómo la pagó: lo que antes estaba en las pestañas Citas y Pagos de la ficha vieja. */
const SOURCE_KEYS: Readonly<Record<BookVisit["source"], AppMessageKey>> = { online: "customers.source.online", internal: "customers.source.internal", walkin: "customers.source.walkin" };
const METHOD_KEYS: Readonly<Record<NonNullable<BookVisit["method"]>, AppMessageKey>> = { cash: "transactions.method.cash", card: "transactions.method.card", link: "transactions.method.link", mixed: "transactions.method.mixed", transfer: "transactions.method.transfer" };

export function BookVisitsTimeline({ visits, products, nameOf, showMoney, formatMoney }: BookVisitsTimelineProps) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const [filter, setFilter] = React.useState<Filter>("all");
  const events = React.useMemo<Event[]>(() => {
    const all: Event[] = [...visits.map((visit): Event => ({ kind: "visit", at: visit.start, visit })), ...products.map((product): Event => ({ kind: "product", at: product.lastBoughtAt, product }))];
    return all.filter((event) => filter === "all" || (filter === "visits" ? event.kind === "visit" : event.kind === "product")).sort((a, b) => b.at.localeCompare(a.at));
  }, [visits, products, filter]);

  const preferenceOf = (visit: BookVisit): string => {
    if (visit.preference === "unknown") return t("book.peek.unknown");
    if (visit.preference === "requested") return visit.barberId === visit.requestedBarberId ? t("book.peek.requested") : t("book.peek.covered", { name: nameOf(visit.barberId) ?? "—" });
    return visit.walkIn ? t("book.peek.walkIn") : t("book.peek.noPreference");
  };

  return (
    <div className="flex flex-col gap-stack" data-testid="book-visits-timeline">
      <SegmentedControl
        size="sm"
        ariaLabel={t("book.profile.visits")}
        value={filter}
        onChange={(value) => setFilter(value as Filter)}
        options={[
          { value: "all", label: t("book.timeline.all") },
          { value: "visits", label: t("book.timeline.visits") },
          { value: "products", label: t("book.timeline.products") },
        ]}
      />
      {events.length === 0 ? (
        <Text variant="muted">{t("book.timeline.empty")}</Text>
      ) : (
        <Timeline>
          {events.map((event) => {
            if (event.kind === "product") {
              const { product } = event;
              return (
                <TimelineItem
                  key={`p-${product.id}`}
                  icon={<Package />}
                  title={t("book.timeline.bought", { units: product.units, name: product.name })}
                  time={formatDate(new Date(product.lastBoughtAt), DATE)}
                  description={showMoney ? formatMoney(product.total) : undefined}
                />
              );
            }
            const { visit } = event;
            const style = VISIT_STYLE[visit.status];
            const who = nameOf(visit.requestedBarberId ?? visit.barberId) ?? "—";
            return (
              <TimelineItem
                key={visit.id}
                icon={style.icon}
                tone={style.tone}
                title={`${visit.service} · ${t(style.key)}`}
                time={formatDate(new Date(visit.start), DATE)}
                description={[who, preferenceOf(visit), visit.walkIn ? null : t(SOURCE_KEYS[visit.source]), visit.method ? t(METHOD_KEYS[visit.method]) : null, showMoney && visit.status === "completed" ? formatMoney(visit.total) : null].filter(Boolean).join(" · ")}
              />
            );
          })}
        </Timeline>
      )}
    </div>
  );
}
