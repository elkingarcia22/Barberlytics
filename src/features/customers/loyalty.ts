import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { FORMULA_FIELDS, FORMULA_SERVICES } from "./formulaFields";

/**
 * Lo que la barbería recuerda y premia de cada cliente (docs/API_CONTRACT.md, «Clientes › Cortes, etiquetas y
 * referidos»): la fórmula y las fotos de cada corte, sus etiquetas y su código de referido.
 */

export const CUSTOMER_SOURCES = ["instagram", "google", "facebook", "tiktok", "referral", "walkin", "other"] as const;
export const customerSourceSchema = z.enum(CUSTOMER_SOURCES);
export type CustomerSource = z.infer<typeof customerSourceSchema>;

/** Lo que traían las fórmulas viejas (solo cortes, texto libre): se leen como una fórmula de corte. */
const LEGACY_FORMULA_KEYS = ["tool", "guard", "fade", "beard", "products"] as const;

/**
 * Una fórmula: el servicio, sus campos (texto elegido o escrito, por clave) y una nota. Las guardadas con el formato
 * viejo de cortes se convierten al leerlas, sin migrar nada.
 */
export const cutFormulaSchema = z.preprocess(
  (raw) => {
    if (!raw || typeof raw !== "object" || "fields" in raw) return raw;
    const record = raw as Record<string, unknown>;
    const fields = Object.fromEntries(LEGACY_FORMULA_KEYS.flatMap((key) => (typeof record[key] === "string" && record[key].trim() ? [[key, record[key]]] : [])));
    return { service: "haircut", fields, notes: typeof record.notes === "string" ? record.notes : "" };
  },
  z.object({ service: z.enum(FORMULA_SERVICES).catch("other"), fields: z.record(z.string(), z.string()), notes: z.string() })
);
export type CutFormula = z.infer<typeof cutFormulaSchema>;

export const cutRecordSchema = z.object({
  id: z.string(),
  date: z.string(),
  appointmentId: z.string().nullable(),
  barberId: z.string().nullable(),
  barber: z.string().nullable().optional(),
  formula: cutFormulaSchema,
  photos: z.array(z.string()),
  createdAt: z.string(),
  by: z.string(),
});
export type CutRecord = z.infer<typeof cutRecordSchema>;

export const referralSummarySchema = z.object({
  code: z.string(),
  referredBy: z.object({ id: z.string(), name: z.string() }).nullable(),
  referred: z.number(),
  rewarded: z.number(),
  earned: z.number(),
});
export type ReferralSummary = z.infer<typeof referralSummarySchema>;

export const EMPTY_FORMULA: CutFormula = { service: "haircut", fields: {}, notes: "" };

/** «Máquina · 1 · Bajo · Cera mate»: los campos de la fórmula en una línea. */
/** Dónde va un campo viejo entre los nuevos del corte: los números de guarda, con los de los lados. */
const LEGACY_POSITION: Readonly<Record<string, string>> = { guard: "sides" };

export function formulaLine(formula: CutFormula): string {
  // En el orden de los campos del servicio; los que no son suyos (de una fórmula vieja), al final.
  const order = FORMULA_FIELDS[formula.service].map((field) => field.key);
  const rank = (key: string) => {
    const at = order.indexOf(LEGACY_POSITION[key] ?? key);
    return at === -1 ? order.length : at;
  };
  return Object.entries(formula.fields)
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([, part]) => part.trim())
    .filter(Boolean)
    .join(" · ");
}

const tagCatalogSchema = z.object({ items: z.array(z.object({ name: z.string(), count: z.number() })) });
const cutsSchema = z.object({ items: z.array(cutRecordSchema) });

export interface CutInput {
  formula: CutFormula;
  photos: string[];
  date?: string;
  appointmentId?: string | null;
}

export const loyaltyApi = {
  tags: (signal?: AbortSignal) => api.get<z.infer<typeof tagCatalogSchema>>("/customers/tags", { schema: tagCatalogSchema, signal }),
  bulkTags: (input: { ids: readonly string[]; add?: readonly string[]; remove?: readonly string[] }) => api.post<{ updated: number }>("/customers/tags", input),
  setTags: (id: string, tags: readonly string[]) => api.put<{ tags: string[] }>(`/customers/${id}/tags`, { tags }),
  cuts: (id: string, signal?: AbortSignal) => api.get<z.infer<typeof cutsSchema>>(`/customers/${id}/cuts`, { schema: cutsSchema, signal }),
  addCut: (id: string, input: CutInput) => api.post<CutRecord>(`/customers/${id}/cuts`, input, { schema: cutRecordSchema }),
  updateCut: (id: string, cutId: string, input: Pick<CutInput, "formula" | "photos">) => api.patch<CutRecord>(`/customers/${id}/cuts/${cutId}`, input, { schema: cutRecordSchema }),
  removeCut: (id: string, cutId: string) => api.delete<void>(`/customers/${id}/cuts/${cutId}`),
};

const loyaltyKeys = {
  tags: ["customers", "tags"] as const,
  cuts: (id: string) => ["customers", "cuts", id] as const,
};

export function useTagCatalog() {
  return useQuery({ queryKey: loyaltyKeys.tags, queryFn: ({ signal }) => loyaltyApi.tags(signal) });
}

/** Cambiar etiquetas refresca la lista, la ficha y el catálogo. */
function useRefreshCustomers() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["customers"] });
}

export function useBulkTags() {
  const refresh = useRefreshCustomers();
  return useMutation({ mutationFn: loyaltyApi.bulkTags, onSuccess: refresh });
}

export function useSetTags(id: string) {
  const refresh = useRefreshCustomers();
  return useMutation({ mutationFn: (tags: readonly string[]) => loyaltyApi.setTags(id, tags), onSuccess: refresh });
}

export function useCustomerCuts(id: string) {
  return useQuery({ queryKey: loyaltyKeys.cuts(id), queryFn: ({ signal }) => loyaltyApi.cuts(id, signal), enabled: id !== "" });
}

export function useCutActions(id: string) {
  const queryClient = useQueryClient();
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: loyaltyKeys.cuts(id) }), queryClient.invalidateQueries({ queryKey: ["customers", "detail", id] })]);
  const add = useMutation({ mutationFn: (input: CutInput) => loyaltyApi.addCut(id, input), onSuccess: refresh });
  const remove = useMutation({ mutationFn: (cutId: string) => loyaltyApi.removeCut(id, cutId), onSuccess: refresh });
  const update = useMutation({ mutationFn: ({ cutId, ...input }: { cutId: string } & Pick<CutInput, "formula" | "photos">) => loyaltyApi.updateCut(id, cutId, input), onSuccess: refresh });
  return { add, update, remove };
}
