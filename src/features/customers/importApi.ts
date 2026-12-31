import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { bookKeys } from "@/features/customers2/queries";
import { customerKeys } from "./queries";
import { IMPORT_FIELDS, type ColumnMap } from "./importColumns";

/** Importar clientes por pasos. Contrato en docs/API_CONTRACT.md («Clientes»). */

export const IMPORT_CHUNK = 50;
export const IMPORT_MAX_MB = 10;
export const IMPORT_MAX_ROWS = 25_000;
export const IMPORT_ACCEPT = ".xlsx,.xls,.csv,.txt";
/** Leer 10 MB de Excel tarda más que una petición corriente. */
const FILE_TIMEOUT_MS = 120_000;

const countsShape = { inserted: z.number(), existed: z.number(), duplicated: z.number(), invalid: z.number(), failed: z.number() };
const importSchema = z.object({
  id: z.string(),
  branchId: z.string(),
  fileName: z.string(),
  status: z.enum(["analyzed", "mapped", "validated", "running", "finished"]),
  createdAt: z.string(),
  by: z.string(),
  total: z.number(),
  processed: z.number(),
  columns: z.array(z.object({ key: z.string(), name: z.string(), samples: z.array(z.string()), suggested: z.string().nullable() })),
  mapping: z.record(z.string(), z.string().nullable()),
  phonePrefix: z.string().nullable(),
  undone: z.boolean(),
  ...countsShape,
});
export type CustomerImport = z.infer<typeof importSchema>;
export type ImportCounts = Pick<CustomerImport, "inserted" | "existed" | "duplicated" | "invalid" | "failed">;

const historySchema = z.object({ items: z.array(importSchema), totals: z.object({ imports: z.number(), ...countsShape }) });
export type ImportHistory = z.infer<typeof historySchema>;

const mappingSchema = z.object({ import: importSchema, phones: z.object({ withPrefix: z.number(), withoutPrefix: z.number() }), suggestedPrefix: z.string() });
export type ImportMappingResult = z.infer<typeof mappingSchema>;

const sampleSchema = z.object({ line: z.number(), name: z.string(), phone: z.string(), email: z.string(), birthDate: z.string() });
export type ImportSample = z.infer<typeof sampleSchema>;
const invalidReasonSchema = z.enum(["name", "phone", "email", "birthDate"]);
export type ImportInvalidReason = z.infer<typeof invalidReasonSchema>;
const reviewSchema = z.object({
  ready: z.number(),
  existed: z.number(),
  duplicated: z.number(),
  invalid: z.number(),
  reasons: z.array(z.object({ code: invalidReasonSchema, count: z.number(), samples: z.array(sampleSchema) })),
  existedSamples: z.array(sampleSchema),
  duplicateGroups: z.object({ total: z.number(), samples: z.array(z.object({ phone: z.string(), lines: z.array(z.number()) })) }),
  preview: z.array(sampleSchema),
});
export type ImportReview = z.infer<typeof reviewSchema>;

const importKeys = { all: ["customer-imports"] as const, history: ["customer-imports", "history"] as const, resumable: ["customer-imports", "resumable"] as const };
const path = (id: string, step = ""): string => `/customers/import/${id}${step}`;

export const analyzeImport = (file: File, branchId: string): Promise<CustomerImport> => {
  const form = new FormData();
  form.append("branchId", branchId);
  form.append("file", file, file.name);
  return api.post("/customers/import/analyze", form, { schema: importSchema, timeoutMs: FILE_TIMEOUT_MS });
};
export const saveImportMapping = (item: CustomerImport, map: ColumnMap): Promise<ImportMappingResult> => {
  const mapping = Object.fromEntries(item.columns.map((column, index) => [column.key, IMPORT_FIELDS.find((field) => map[field] === index) ?? null]));
  return api.put(path(item.id, "/mapping"), { mapping }, { schema: mappingSchema });
};
export const saveImportPrefix = (id: string, phonePrefix: string): Promise<CustomerImport> => api.put(path(id, "/decisions"), { phonePrefix }, { schema: importSchema });
export const startImport = (id: string): Promise<CustomerImport> => api.post(path(id, "/start"), {}, { schema: importSchema });
export const importChunk = (id: string, offset: number): Promise<CustomerImport> => api.post(path(id, "/chunk"), { offset, limit: IMPORT_CHUNK }, { schema: importSchema });
export const importTemplate = (lang: string): Promise<Blob> => api.get<Blob>("/customers/import/template", { as: "blob", query: { lang } });
export const importReport = (id: string, lang: string): Promise<Blob> => api.get<Blob>(path(id, "/report"), { as: "blob", query: { lang }, timeoutMs: FILE_TIMEOUT_MS });

/** La revisión se calcula cada vez: entre una y otra pudo entrar un cliente con el mismo celular. */
export function useImportReview(id: string): UseQueryResult<ImportReview> {
  return useQuery({ queryKey: [...importKeys.all, "review", id], queryFn: ({ signal }) => api.post(path(id, "/preview"), {}, { schema: reviewSchema, signal, timeoutMs: FILE_TIMEOUT_MS }), staleTime: 0, gcTime: 0, retry: false });
}
export function useImportHistory(): UseQueryResult<ImportHistory> {
  return useQuery({ queryKey: importKeys.history, queryFn: ({ signal }) => api.get("/customers/import", { schema: historySchema, signal }) });
}
export function useResumableImports(): UseQueryResult<{ items: CustomerImport[] }> {
  return useQuery({ queryKey: importKeys.resumable, queryFn: ({ signal }) => api.get("/customers/import/resumable", { schema: z.object({ items: z.array(importSchema) }), signal }) });
}

/** Refresca lo importado y, si entraron o salieron clientes, la lista. */
export function useRefreshImports(): (withCustomers?: boolean) => void {
  const queryClient = useQueryClient();
  return (withCustomers = false) => {
    void queryClient.invalidateQueries({ queryKey: importKeys.history });
    void queryClient.invalidateQueries({ queryKey: importKeys.resumable });
    if (!withCustomers) return;
    void queryClient.invalidateQueries({ queryKey: customerKeys.all });
    // La lista de Clientes, el seguimiento y las métricas leen de aquí.
    void queryClient.invalidateQueries({ queryKey: bookKeys.all });
  };
}
export function useDiscardImport(): UseMutationResult<void, Error, string> {
  const refresh = useRefreshImports();
  return useMutation({ mutationFn: (id: string) => api.delete<void>(path(id)), onSuccess: () => refresh() });
}
export function useUndoImport(): UseMutationResult<{ removed: number; kept: number }, Error, string> {
  const refresh = useRefreshImports();
  return useMutation({ mutationFn: (id: string) => api.post(path(id, "/undo"), {}, { schema: z.object({ removed: z.number(), kept: z.number() }) }), onSuccess: () => refresh(true) });
}
