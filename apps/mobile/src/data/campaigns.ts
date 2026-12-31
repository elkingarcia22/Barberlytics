import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import {
  campaignDetailSchema,
  campaignPreviewSchema,
  campaignSchema,
  campaignsResponseSchema,
  groupsResponseSchema,
  type Campaign,
  type CampaignDetail,
  type CampaignDraft,
  type CampaignInput,
  type CampaignPreview,
  type CustomerGroup,
} from "@/features/marketing/campaignTypes";
import { useCampaignAccess } from "~/campaigns/useCampaignAccess";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";

/** Las campañas por WhatsApp en la app, con el contrato de la web (`docs/API_CONTRACT.md`, «Clientes › Grupos y campañas»). */
function useCampaignScope() {
  const { status, scopeKey } = useSession();
  const { forbidden } = useCampaignAccess();
  return { key: ["campaigns", scopeKey] as const, enabled: status === "authenticated" && !forbidden };
}

export function useCampaigns() {
  const { key, enabled } = useCampaignScope();
  return useQuery({
    queryKey: [...key, "list"],
    enabled,
    queryFn: ({ signal }) => api.get<{ items: Campaign[] }>("/campaigns", { schema: campaignsResponseSchema, signal }),
  });
}

/** Una campaña con su gente y sus reservas día por día. */
export function useCampaignDetail(id: string) {
  const { key, enabled } = useCampaignScope();
  return useQuery({
    queryKey: [...key, "detail", id],
    enabled: enabled && id !== "",
    queryFn: ({ signal }) => api.get<CampaignDetail>(`/campaigns/${encodeURIComponent(id)}`, { schema: campaignDetailSchema, signal }),
  });
}

/** A cuántos les llega, a quiénes no y por qué, y lo que cuesta. Solo calcula: no manda nada. */
export function useCampaignPreview(draft: CampaignDraft, wanted: boolean) {
  const { key, enabled } = useCampaignScope();
  return useQuery({
    queryKey: [...key, "preview", draft],
    enabled: enabled && wanted,
    staleTime: 0,
    queryFn: ({ signal }) => api.post<CampaignPreview>("/campaigns/preview", draft, { schema: campaignPreviewSchema, signal }),
  });
}

export function useCustomerGroups() {
  const { key, enabled } = useCampaignScope();
  return useQuery({
    queryKey: [...key, "groups"],
    enabled,
    queryFn: ({ signal }) => api.get<{ items: CustomerGroup[] }>("/customers/groups", { schema: groupsResponseSchema, signal }),
  });
}

const couponsSchema = z.object({ items: z.array(z.object({ code: z.string(), active: z.boolean() })) });

/** Los cupones que se pueden poner en un mensaje: solo los encendidos. */
export function useCouponCodes() {
  const { key, enabled } = useCampaignScope();
  return useQuery({
    queryKey: [...key, "coupons"],
    enabled,
    queryFn: ({ signal }) => api.get<z.infer<typeof couponsSchema>>("/settings/lists/coupons", { schema: couponsSchema, signal }),
    select: ({ items }) => items.filter((item) => item.active).map((item) => item.code),
  });
}

function useRefreshCampaigns() {
  const queryClient = useQueryClient();
  const { scopeKey } = useSession();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["campaigns", scopeKey] });
    void queryClient.invalidateQueries({ queryKey: ["customers", scopeKey] });
  };
}

/** Mandar o programar. Lleva clave: si la red se corta, el reintento no crea otra campaña ni escribe dos veces. */
export function useCreateCampaign() {
  const refresh = useRefreshCampaigns();
  return useMutation({
    mutationFn: (input: CampaignInput) => api.post<Campaign>("/campaigns", input, { schema: campaignSchema, idempotent: true }),
    onSuccess: refresh,
  });
}

/** Lo que aún no ha salido no sale. Lo enviado se queda como está. */
export function useCancelCampaign() {
  const refresh = useRefreshCampaigns();
  return useMutation({
    mutationFn: (id: string) => api.post<Campaign>(`/campaigns/${encodeURIComponent(id)}/cancel`, {}, { schema: campaignSchema }),
    onSettled: refresh,
  });
}
