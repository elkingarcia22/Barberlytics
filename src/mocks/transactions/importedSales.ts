import type { MockAppointmentSource, MockPaymentMethod } from "../calendar/seed";
import type { LedgerVisit } from "../customers/visitLedger";
import { db } from "../db";

/**
 * Las ventas que se trajeron de otro sistema (docs/API_CONTRACT.md, «Importar ventas»). Viven aparte de la agenda y de
 * la caja a propósito: así no suman al día, al libro de pagos, a Métricas ni a la nómina. Sí son visitas del cliente.
 */

export interface MockImportedSale {
  id: string;
  importId: string;
  branchId: string;
  /** Con qué se reconoce si el mismo archivo se sube otra vez. */
  key: string;
  date: string;
  /** El archivo solo traía el día. */
  dayOnly: boolean;
  clientId: string | null;
  barberId: string;
  /** El archivo nombraba a ese barbero; `false` si se puso el de por defecto. */
  isNamedBarber: boolean;
  serviceId: string;
  /** Lo que decía el archivo, si no coincidió con nadie del equipo o del catálogo. */
  fileBarber: string | null;
  fileService: string | null;
  total: number;
  tip: number;
  method: Exclude<MockPaymentMethod, "mixed"> | null;
  fileMethod: string | null;
  barberEarning: number | null;
  externalId: string | null;
}

export interface MockSalesImport {
  id: string;
  branchId: string;
  fileName: string;
  status: "analyzed" | "mapped" | "validated" | "running" | "finished";
  createdAt: string;
  by: string;
  total: number;
  columns: { key: string; name: string; samples: string[]; suggested: string | null }[];
  mapping: Record<string, string | null>;
  decisions: MockSalesDecisions | null;
  processed: number;
  inserted: number;
  duplicated: number;
  invalid: number;
  skipped: number;
  failed: number;
  newClients: number;
  /** El primer y el último día de lo que entró. */
  from: string | null;
  to: string | null;
}

export interface MockSalesDecisions {
  createClients: boolean;
  /** Qué se hace con las ventas sin celular; `null` si todas lo traen. */
  noPhone: "skip" | "generic" | null;
  defaultBarberId: string;
  defaultServiceId: string;
}

export interface MockSalesImportState {
  imports: MockSalesImport[];
  sales: MockImportedSale[];
}

export const emptySalesImport = (): MockSalesImportState => ({ imports: [], sales: [] });

const byClient = new WeakMap<readonly MockImportedSale[], ReadonlyMap<string, readonly MockImportedSale[]>>();
/** Las importadas de cada cliente. Se arma una vez por lista: el historial de toda la clientela la pide cientos de veces. */
export function importedOf(clientId: string): readonly MockImportedSale[] {
  const sales = db.salesImport.sales;
  const cached = byClient.get(sales);
  if (cached) return cached.get(clientId) ?? [];
  const index = new Map<string, MockImportedSale[]>();
  for (const sale of sales) {
    if (!sale.clientId) continue;
    const list = index.get(sale.clientId);
    if (list) list.push(sale);
    else index.set(sale.clientId, [sale]);
  }
  byClient.set(sales, index);
  return index.get(clientId) ?? [];
}

const serviceName = (id: string): string => db.services.items.find((item) => item.id === id)?.name ?? id;
const SOURCE: MockAppointmentSource = "internal";

/** Como visitas del cliente: con ellas sube de nivel y cuenta con qué barbero venía. */
export const importedVisitsOf = (clientId: string): LedgerVisit[] =>
  importedOf(clientId).map((sale) => ({
    id: sale.id,
    start: sale.date,
    status: "completed",
    // Si el archivo dice quién lo atendió, cuenta como suyo; con el de por defecto no se sabe a quién pidió.
    preference: sale.isNamedBarber ? "requested" : "none",
    requestedBarberId: sale.isNamedBarber ? sale.barberId : null,
    barberId: sale.barberId,
    walkIn: false,
    service: sale.fileService ?? serviceName(sale.serviceId),
    total: sale.total,
    source: SOURCE,
    method: sale.method,
    bookedAt: sale.date,
    branchId: sale.branchId,
    imported: true,
  }));
