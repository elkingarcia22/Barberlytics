import type { AppMessageKey } from "@/app/i18n/types";
import type { BookVisit, PaidMeans } from "./types";

/** Cómo llegó y cómo pagó cada visita, en palabras: lo comparten el historial y los gráficos de la ficha. */
export const SOURCE_KEYS: Readonly<Record<BookVisit["source"], AppMessageKey>> = { online: "customers.source.online", internal: "customers.source.internal", walkin: "customers.source.walkin" };
export const METHOD_KEYS: Readonly<Record<NonNullable<BookVisit["method"]>, AppMessageKey>> = { cash: "transactions.method.cash", card: "transactions.method.card", link: "transactions.method.link", mixed: "transactions.method.mixed", transfer: "transactions.method.transfer" };

/** Con qué se pagó, en el orden en que se lee «Cómo paga»: los métodos de la caja y después lo que no es dinero nuevo. */
export const PAID_MEANS: readonly PaidMeans[] = ["cash", "card", "transfer", "link", "online", "gift", "credit", "package", "courtesy"];
export const PAID_MEANS_KEYS: Readonly<Record<PaidMeans, AppMessageKey>> = {
  cash: "transactions.method.cash",
  card: "transactions.method.card",
  link: "transactions.method.link",
  transfer: "transactions.method.transfer",
  online: "book.v2.paid.online",
  gift: "book.v2.paid.gift",
  credit: "book.v2.paid.credit",
  package: "book.v2.paid.package",
  courtesy: "book.v2.paid.courtesy",
};

/** Con qué pagó una visita: su desglose o, si no lo tiene (las de antes), su método (el mixto cuenta como efectivo y tarjeta). */
export function paidMeansOf(visit: Pick<BookVisit, "paidWith" | "method">): PaidMeans[] {
  if (visit.paidWith.length > 0) return [...new Set(visit.paidWith.map((part) => part.means))];
  if (!visit.method) return [];
  return visit.method === "mixed" ? ["cash", "card"] : [visit.method];
}
