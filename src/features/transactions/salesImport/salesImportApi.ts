import { useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { bookKeys } from "@/features/customers2/queries";
import { transactionKeys } from "../queries";
import { SALES_FIELDS, type SalesColumnMap } from "./salesColumns";

/** Importar ventas de otro sistema, por pasos. Contrato en docs/API_CONTRACT.md («Importar ventas»). */

export const SALES_IMPORT_CHUNK = 50;
export const SALES_IMPORT_MAX_MB = 10;
export const SALES_IMPORT_MAX_ROWS = 25_000;
export const SALES_IMPORT_ACCEPT = ".xlsx,.xls,.csv,.txt";
/** Leer 10 MB de Excel tarda más que una petición corriente. */
const FILE_TIMEOUT_MS = 120_000;

const decisionsSchema = z.object({ createClients: z.boolean(), noPhone: z.enum(["skip", "generic"]).nullable(), defaultBarberId: z.string(), defaultServiceId: z.string() });
export type SalesDecisions = z.infer<typeof decisionsSchema>;

const importSchema = z.object({
  id: z.string(),
  branchId: z.string(),
  fileName: z.string(),
  status: z.enum(["analyzed", "mapped", "validated", "running", "finished"]),
  total: z.number(),
  columns: z.array(z.object({ key: z.string(), name: z.string(), samples: z.array(z.string()), suggested: z.string().nullable() })),
  mapping: z.record(z.string(), z.string().nullable()),
  decisions: decisionsSchema.nullable(),
  processed: z.number(),
  inserted: z.number(),
  duplicated: z.number(),
  invalid: z.number(),
  skipped: z.number(),
  failed: z.number(),
  newClients: z.number(),
  /** El primer y el último día de lo que entró. */
  from: z.string().nullable(),
  to: z.string().nullable(),
});
export type SalesImport = z.infer<typeof importSchema>;

const matchesSchema = z.object({ total: z.number(), known: z.number(), unknown: z.array(z.string()) });
export type NameMatches = z.infer<typeof matchesSchema>;
const optionSchema = z.object({ id: z.string(), name: z.string() });
const mappingSchema = z.object({
  import: importSchema,
  barbers: matchesSchema,
  services: matchesSchema,
  phones: z.object({ missing: z.number(), withoutPrefix: z.number(), country: z.string() }),
  canCreateClients: z.boolean(),
  options: z.object({ barbers: z.array(optionSchema), services: z.array(optionSchema) }),
});
export type SalesMappingResult = z.infer<typeof mappingSchema>;

const problemSchema = z.enum(["date", "future", "total", "tip", "duplicated", "skipped"]);
export type SalesProblem = z.infer<typeof problemSchema>;
const linesSchema = z.object({ count: z.number(), lines: z.array(z.number()) });
const sampleSchema = z.object({
  line: z.number(),
  date: z.string().nullable(),
  dayOnly: z.boolean(),
  rawDate: z.string(),
  total: z.number().nullable(),
  rawTotal: z.string(),
  client: z.string(),
  isNewClient: z.boolean(),
  barber: z.string(),
  service: z.string(),
  problem: problemSchema.nullable(),
});
export type SalesSample = z.infer<typeof sampleSchema>;
const reviewSchema = z.object({
  ready: z.number(),
  amount: z.number(),
  from: z.string().nullable(),
  to: z.string().nullable(),
  newClients: z.number(),
  knownClients: z.number(),
  withoutClient: z.number(),
  duplicated: linesSchema,
  skipped: linesSchema,
  invalid: z.number(),
  reasons: z.array(linesSchema.extend({ code: problemSchema })),
  sample: z.array(sampleSchema),
});
export type SalesReview = z.infer<typeof reviewSchema>;

const path = (id: string, step: string): string => `/transactions/import/${id}${step}`;

export const analyzeSales = (file: File, branchId: string): Promise<SalesImport> => {
  const form = new FormData();
  form.append("branchId", branchId);
  form.append("file", file, file.name);
  return api.post("/transactions/import/analyze", form, { schema: importSchema, timeoutMs: FILE_TIMEOUT_MS });
};
export const saveSalesMapping = (item: SalesImport, map: SalesColumnMap): Promise<SalesMappingResult> => {
  const mapping = Object.fromEntries(item.columns.map((column, index) => [column.key, SALES_FIELDS.find((field) => map[field] === index) ?? null]));
  return api.put(path(item.id, "/mapping"), { mapping }, { schema: mappingSchema, timeoutMs: FILE_TIMEOUT_MS });
};
export const saveSalesDecisions = (id: string, decisions: SalesDecisions): Promise<SalesImport> => api.put(path(id, "/decisions"), decisions, { schema: importSchema });
export const startSalesImport = (id: string): Promise<SalesImport> => api.post(path(id, "/start"), {}, { schema: importSchema });
export const importSalesChunk = (id: string, offset: number): Promise<SalesImport> => api.post(path(id, "/chunk"), { offset, limit: SALES_IMPORT_CHUNK }, { schema: importSchema });

/** Sin guardar en caché: volver atrás y cambiar algo tiene que verse aquí. */
export function useSalesReview(id: string): UseQueryResult<SalesReview> {
  return useQuery({ queryKey: ["sales-import", "review", id], queryFn: ({ signal }) => api.post(path(id, "/preview"), {}, { schema: reviewSchema, signal, timeoutMs: FILE_TIMEOUT_MS }), staleTime: 0, gcTime: 0, retry: false });
}

/** Lo importado sale en Transacciones y en la ficha del cliente, y puede traer clientes nuevos. */
export function useRefreshSales(): () => void {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: transactionKeys.all });
    void queryClient.invalidateQueries({ queryKey: ["customers"] });
    void queryClient.invalidateQueries({ queryKey: ["calendar"] });
    void queryClient.invalidateQueries({ queryKey: bookKeys.all });
  };
}
