import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { cutRecordSchema, type CutFormula, type CutRecord } from "./loyaltyModel";

export * from "./loyaltyModel";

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
