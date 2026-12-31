import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { z } from "zod";
import { api } from "@/lib/api";
import type { GroupFilters } from "@/features/customers/groupFilter";
import {
  campaignDetailSchema,
  campaignInsightsSchema,
  campaignPreviewSchema,
  campaignSchema,
  campaignsResponseSchema,
  customerGroupSchema,
  groupsResponseSchema,
  type Campaign,
  type CampaignDetail,
  type CampaignDraft,
  type CampaignInput,
  type CampaignInsights,
  type CampaignPreview,
  type CustomerGroup,
} from "./campaignTypes";

export * from "./campaignTypes";

/** Las peticiones de Campañas y de los grupos guardados. Lo que viaja está en `campaignTypes.ts`, que la app también lee. */
export const campaignsApi = {
  groups: (signal?: AbortSignal) => api.get<z.infer<typeof groupsResponseSchema>>("/customers/groups", { schema: groupsResponseSchema, signal }),
  createGroup: (input: { name: string; filters: GroupFilters }) => api.post<CustomerGroup>("/customers/groups", input, { schema: customerGroupSchema }),
  removeGroup: (id: string) => api.delete<void>(`/customers/groups/${id}`),
  preview: (draft: CampaignDraft) => api.post<CampaignPreview>("/campaigns/preview", draft, { schema: campaignPreviewSchema }),
  create: (input: CampaignInput) => api.post<Campaign>("/campaigns", input, { schema: campaignSchema, idempotent: true }),
  list: (signal?: AbortSignal) => api.get<z.infer<typeof campaignsResponseSchema>>("/campaigns", { schema: campaignsResponseSchema, signal }),
  insights: (signal?: AbortSignal) => api.get<CampaignInsights>("/campaigns/insights", { schema: campaignInsightsSchema, signal }),
  detail: (id: string, signal?: AbortSignal) => api.get<CampaignDetail>(`/campaigns/${id}`, { schema: campaignDetailSchema, signal }),
  cancel: (id: string) => api.post<Campaign>(`/campaigns/${id}/cancel`, {}, { schema: campaignSchema }),
};

const keys = { groups: ["customers", "groups"] as const, campaigns: ["campaigns"] as const };

export function useCustomerGroups() {
  return useQuery({ queryKey: keys.groups, queryFn: ({ signal }) => campaignsApi.groups(signal) });
}

export function useGroupActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: keys.groups });
  const create = useMutation({ mutationFn: campaignsApi.createGroup, onSuccess: refresh });
  const remove = useMutation({ mutationFn: campaignsApi.removeGroup, onSuccess: refresh });
  return { create, remove };
}

export function useCampaigns(enabled = true) {
  return useQuery({ queryKey: keys.campaigns, queryFn: ({ signal }) => campaignsApi.list(signal), enabled });
}

export function useCampaignInsights() {
  return useQuery({ queryKey: [...keys.campaigns, "insights"], queryFn: ({ signal }) => campaignsApi.insights(signal) });
}

/** Una campaña con su gente y su curva; `null` no pide nada (el panel cerrado). */
export function useCampaignDetail(id: string | null) {
  return useQuery({ queryKey: [...keys.campaigns, id], queryFn: ({ signal }) => campaignsApi.detail(id as string, signal), enabled: id !== null });
}

export function useCampaignActions() {
  const queryClient = useQueryClient();
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: keys.campaigns }), queryClient.invalidateQueries({ queryKey: ["customers"] })]);
  const create = useMutation({ mutationFn: campaignsApi.create, onSuccess: refresh });
  const cancel = useMutation({ mutationFn: campaignsApi.cancel, onSuccess: refresh });
  return { create, cancel };
}

/** La vista previa cambia con el texto: se pide de nuevo a mano («Ver a quién y cuánto»). */
export function useCampaignPreview() {
  return useMutation({ mutationFn: campaignsApi.preview });
}
