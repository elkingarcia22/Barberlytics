import type { AppMessageKey } from "@/app/i18n/types";
import type { BookVisit } from "./types";

/** Cómo llegó y cómo pagó cada visita, en palabras: lo comparten el historial y los gráficos de la ficha. */
export const SOURCE_KEYS: Readonly<Record<BookVisit["source"], AppMessageKey>> = { online: "customers.source.online", internal: "customers.source.internal", walkin: "customers.source.walkin" };
export const METHOD_KEYS: Readonly<Record<NonNullable<BookVisit["method"]>, AppMessageKey>> = { cash: "transactions.method.cash", card: "transactions.method.card", link: "transactions.method.link", mixed: "transactions.method.mixed", transfer: "transactions.method.transfer" };
