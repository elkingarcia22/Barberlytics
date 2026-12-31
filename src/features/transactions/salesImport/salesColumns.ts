/**
 * Qué columna del archivo es cada dato de una venta y cómo se lee. Se adivina por la cabecera (español o inglés) y quien
 * importa lo corrige. Lo usan la pantalla, para el ejemplo, y el servidor simulado, para cada fila.
 */

export const SALES_FIELDS = ["date", "total", "phone", "customerName", "service", "barber", "barberPhone", "paymentMethod", "tip", "barberEarning", "externalId"] as const;
export type SalesField = (typeof SALES_FIELDS)[number];
export type SalesColumnMap = Partial<Record<SalesField, number>>;
export const REQUIRED_SALES_FIELDS: readonly SalesField[] = ["date", "total"];

const SYNONYMS: Readonly<Record<SalesField, readonly string[]>> = {
  date: ["fecha", "fecha de venta", "fecha y hora", "fecha de la cita", "dia", "date", "sale date", "transaction date", "checkout date", "appointment date"],
  total: ["total", "monto", "valor", "importe", "total venta", "total pagado", "precio", "amount", "sale total", "total paid", "gross sales", "price"],
  phone: ["celular", "telefono", "movil", "whatsapp", "celular del cliente", "telefono del cliente", "phone", "mobile", "cell", "client phone", "customer phone"],
  customerName: ["cliente", "nombre del cliente", "nombre", "nombre completo", "client", "customer", "client name", "customer name", "name"],
  service: ["servicio", "servicios", "service", "services", "service name", "item"],
  barber: ["barbero", "profesional", "empleado", "atendio", "estilista", "barber", "staff", "employee", "provider", "stylist"],
  barberPhone: ["celular del barbero", "telefono del barbero", "barber phone", "staff phone", "employee phone"],
  paymentMethod: ["metodo de pago", "metodo", "forma de pago", "medio de pago", "payment method", "payment type", "payment", "method", "tender"],
  tip: ["propina", "propinas", "tip", "tips", "gratuity"],
  barberEarning: ["ganancia del barbero", "comision", "comision del barbero", "pago al barbero", "barber earning", "barber earnings", "commission", "staff earnings"],
  externalId: ["id", "numero", "factura", "numero de factura", "recibo", "ticket", "referencia", "invoice", "invoice number", "receipt", "order id", "transaction id", "reference"],
};

export const normalizeText = (value: string): string =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[_\-.#]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** La primera cabecera que coincide con cada dato; una columna no se asigna dos veces. */
export function guessSalesColumns(header: readonly string[]): SalesColumnMap {
  const cells = header.map(normalizeText);
  return SALES_FIELDS.reduce<SalesColumnMap>((map, field) => {
    const taken = new Set(Object.values(map));
    // En el orden de los sinónimos: «Total» gana sobre «Precio» aunque venga después en la hoja.
    const index = SYNONYMS[field].map((synonym) => cells.findIndex((cell, position) => !taken.has(position) && cell === synonym)).find((position) => position >= 0);
    return index === undefined ? map : { ...map, [field]: index };
  }, {});
}

/* ------------------------------------------------------------------ fechas */

/** `dmy`: primero el día. En Estados Unidos va primero el mes, y «03/09/2026» no dice cuál es. */
export type DateOrder = "dmy" | "mdy";
export interface SaleMoment {
  /** AAAA-MM-DD */
  day: string;
  /** HH:mm, o `null` si el archivo solo trae el día. */
  time: string | null;
}

const YEAR_FIRST = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s,]+(.*))?$/;
const YEAR_LAST = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?:[T\s,]+(.*))?$/;
const TIME = /^(\d{1,2}):(\d{2})(?::\d{2})?(?:\.\d+)?\s*([ap])?/i;
const pad = (value: number): string => String(value).padStart(2, "0");

function timeOf(raw: string | undefined): string | null {
  const match = raw?.trim().match(TIME);
  if (!match) return null;
  const hour = Number(match[1]);
  const half = match[3]?.toLowerCase();
  const full = half === "p" && hour < 12 ? hour + 12 : half === "a" && hour === 12 ? 0 : hour;
  return full < 24 && Number(match[2]) < 60 ? `${pad(full)}:${match[2]}` : null;
}

function dayOf(year: number, month: number, day: number): string | null {
  const date = new Date(Date.UTC(year, month - 1, day));
  // «31/02» no existe: JavaScript lo correría a marzo.
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? `${year}-${pad(month)}-${pad(day)}` : null;
}

/** «30/09/2026 2:30 p. m.», «2026-09-30T14:30» o «9/30/26» → día y hora; `null` si no se entiende. */
export function readMoment(value: string, order: DateOrder): SaleMoment | null {
  const raw = value.trim();
  const first = raw.match(YEAR_FIRST);
  if (first) {
    const day = dayOf(Number(first[1]), Number(first[2]), Number(first[3]));
    return day ? { day, time: timeOf(first[4]) } : null;
  }
  const last = raw.match(YEAR_LAST);
  if (!last) return null;
  const [a, b] = [Number(last[1]), Number(last[2])];
  const year = last[3].length === 2 ? 2000 + Number(last[3]) : Number(last[3]);
  const day = order === "dmy" ? dayOf(year, b, a) : dayOf(year, a, b);
  return day ? { day, time: timeOf(last[4]) } : null;
}

/** Cómo escribe las fechas este archivo: con una que pase de 12 se sabe; si no, como en el país de la sucursal. */
export function guessDateOrder(values: readonly string[], fallback: DateOrder): DateOrder {
  for (const value of values) {
    const match = value.trim().match(YEAR_LAST);
    if (!match) continue;
    if (Number(match[1]) > 12) return "dmy";
    if (Number(match[2]) > 12) return "mdy";
  }
  return fallback;
}

/* ------------------------------------------------------------------ dinero */

/** «$1.234,56», «1,234.56», «45.000» o «45.5» → número; `null` si no es un monto. Un signo menos se conserva. */
export function readMoney(value: string): number | null {
  const clean = value.replace(/[^\d.,\-()]/g, "");
  if (!/\d/.test(clean)) return null;
  const isNegative = clean.includes("-") || /^\(.*\)$/.test(clean);
  const digits = clean.replace(/[-()]/g, "");
  const lastMark = Math.max(digits.lastIndexOf("."), digits.lastIndexOf(","));
  const marks = digits.replace(/\d/g, "");
  const decimals = lastMark < 0 ? 0 : digits.length - lastMark - 1;
  const hasBoth = marks.includes(".") && marks.includes(",");
  // Tres cifras después de un único tipo de signo son miles: «45.000» son cuarenta y cinco mil.
  const isDecimal = lastMark >= 0 && (hasBoth || (marks.length === 1 && decimals !== 3));
  const whole = (isDecimal ? digits.slice(0, lastMark) : digits).replace(/[.,]/g, "");
  const amount = Number(`${whole || "0"}${isDecimal ? `.${digits.slice(lastMark + 1) || "0"}` : ""}`);
  return Number.isFinite(amount) ? Math.round(amount * 100) / 100 * (isNegative ? -1 : 1) : null;
}

/* ------------------------------------------------------------------ filas */

export type SalesRow = Record<SalesField, string>;

export const salesRowFrom = (cells: readonly string[], map: SalesColumnMap): SalesRow =>
  Object.fromEntries(
    SALES_FIELDS.map((field) => {
      const index = map[field];
      return [field, index === undefined ? "" : (cells[index] ?? "").replace(/\s+/g, " ").trim()];
    })
  ) as SalesRow;

const METHOD_WORDS: readonly (readonly [method: "cash" | "card" | "link" | "transfer", words: readonly string[]])[] = [
  ["link", ["enlace", "link", "en linea", "online"]],
  ["transfer", ["transferencia", "transfer", "zelle", "nequi", "daviplata", "venmo", "cash app", "cashapp", "pago movil", "consignacion", "ach"]],
  ["cash", ["efectivo", "cash"]],
  ["card", ["tarjeta", "card", "credito", "debito", "credit", "debit", "visa", "mastercard", "amex", "datafono"]],
];

/** «Tarjeta de crédito» → `card`. Lo que no se reconoce queda en `null`, no se inventa. */
export function readMethod(value: string): "cash" | "card" | "link" | "transfer" | null {
  const text = normalizeText(value);
  return text === "" ? null : (METHOD_WORDS.find(([, words]) => words.some((word) => text.includes(word)))?.[0] ?? null);
}
