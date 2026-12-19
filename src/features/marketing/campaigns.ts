import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { conditionGroupSchema } from "@/lib/conditions";
import { api } from "@/lib/api";
import { ALERT_IDS, type GroupFilters } from "@/features/customers/groupFilter";

/**
 * Grupos guardados y campañas (docs/API_CONTRACT.md, «Clientes › Grupos y campañas»): un filtro de Clientes con nombre,
 * y el mensaje que se le manda por WhatsApp con su vista previa (a cuántos sí y por qué no a los demás, un ejemplo y el
 * costo estimado) y sus resultados (salieron, reservaron en 14 días, lo cobrado, el uso del cupón y el retorno).
 */

export const groupFiltersSchema = z.object({
  segment: z.string().nullable(),
  alert: z.enum(ALERT_IDS).nullable(),
  tag: z.string().nullable(),
  source: z.string().nullable(),
  // Los de «Clientes 2»; los grupos de antes no los traen.
  stage: z.string().nullable().default(null),
  condition: z.string().nullable().default(null),
  relationship: z.enum(["shop", "barber"]).nullable().default(null),
  barber: z.string().nullable().default(null),
  reason: z.string().nullable().default(null),
  wonBack: z.string().nullable().default(null),
  restriction: z.string().nullable().default(null),
  branch: z.string().nullable().default(null),
  promo: z.string().nullable().default(null),
  experience: z.string().nullable().default(null),
  moment: z.string().nullable().default(null),
  conditions: conditionGroupSchema.nullable().default(null),
});

export const customerGroupSchema = z.object({ id: z.string(), name: z.string(), filters: groupFiltersSchema, createdAt: z.string(), by: z.string(), size: z.number() });
export type CustomerGroup = z.infer<typeof customerGroupSchema>;

/** A quiénes no les llega y por qué. `complaint` y `followUp` salen de Clientes y Fidelización (las de antes no los traen). */
const excludedSchema = z.object({ noConsent: z.number(), noPhone: z.number(), promoCap: z.number(), blocked: z.number(), complaint: z.number().default(0), followUp: z.number().default(0) });
export type ExcludedCounts = z.infer<typeof excludedSchema>;

export const campaignPreviewSchema = z.object({
  audience: z.number(),
  eligible: z.number(),
  excluded: excludedSchema,
  cost: z.object({ amount: z.number(), currency: z.string() }),
  sample: z.object({ name: z.string(), text: z.string() }).nullable(),
  names: z.array(z.string()),
  firstSendAt: z.string().nullable(),
});
export type CampaignPreview = z.infer<typeof campaignPreviewSchema>;

/** Los días después del envío en los que una reserva cuenta para la campaña. */
export const RESULT_WINDOW_DAYS = 14;

export const campaignResultsSchema = z.object({
  sent: z.number(),
  scheduled: z.number(),
  failed: z.number(),
  cancelled: z.number(),
  replied: z.number().default(0),
  bookedClients: z.number(),
  bookings: z.number(),
  paidClients: z.number().default(0),
  revenue: z.number(),
  couponUses: z.number(),
  /** A quienes les llegó y según su ritmo ya les tocaba volver en la ventana. */
  dueClients: z.number().default(0),
  /** Reservaron sin que les tocara: lo que la campaña trajo de más. */
  extraClients: z.number().default(0),
  cost: z.number(),
  roi: z.number().nullable(),
  open: z.boolean(),
});
export type CampaignResults = z.infer<typeof campaignResultsSchema>;

export const campaignSchema = z.object({
  id: z.string(),
  name: z.string(),
  groupId: z.string().nullable(),
  filters: groupFiltersSchema,
  body: z.string(),
  couponCode: z.string().nullable(),
  createdAt: z.string(),
  by: z.string(),
  sendAt: z.string(),
  recipients: z.number(),
  excluded: excludedSchema,
  estimatedCost: z.number(),
  status: z.enum(["scheduled", "cancelled"]),
  /** En qué va: programada, midiendo (dentro de los 14 días), terminada o cancelada. */
  phase: z.enum(["scheduled", "running", "finished", "cancelled"]),
  /** El día de la ventana de 14 en que va (0 si aún no sale). */
  windowDay: z.number(),
  results: campaignResultsSchema,
});
export type Campaign = z.infer<typeof campaignSchema>;
export type CampaignPhase = Campaign["phase"];

export const campaignRecipientSchema = z.object({
  clientId: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  message: z.enum(["scheduled", "sent", "failed", "cancelled"]),
  failReason: z.string().nullable(),
  sentAt: z.string().nullable(),
  repliedAt: z.string().nullable(),
  reply: z.string().nullable(),
  bookedAt: z.string().nullable(),
  bookings: z.number(),
  paid: z.boolean(),
  revenue: z.number(),
  couponUsed: z.boolean(),
  /** Según su ritmo el día del envío, le tocaba volver en esos 14 días. */
  due: z.boolean(),
  /** Su etapa el día del envío. */
  stage: z.enum(["none", "new", "retained", "repeat", "vip"]),
});
export type CampaignRecipient = z.infer<typeof campaignRecipientSchema>;

/** Una campaña abierta: cada persona con lo que pasó y las reservas día por día de su ventana. */
export const campaignDetailSchema = campaignSchema.extend({
  people: z.array(campaignRecipientSchema),
  days: z.array(z.object({ day: z.number(), booked: z.number() })),
});
export type CampaignDetail = z.infer<typeof campaignDetailSchema>;

const rateRowSchema = z.object({ delivered: z.number(), booked: z.number(), extra: z.number() });
export type RateRow = z.infer<typeof rateRowSchema>;

/** Lo que dejan ver todas las campañas que ya salieron: por etapa, con y sin cupón, y les tocaba frente a no. */
export const campaignInsightsSchema = z.object({
  byStage: z.array(rateRowSchema.extend({ stage: z.enum(["none", "new", "retained", "repeat", "vip"]) })),
  coupon: z.object({ with: rateRowSchema, without: rateRowSchema }),
  rhythm: z.object({ due: rateRowSchema, notDue: rateRowSchema }),
});
export type CampaignInsights = z.infer<typeof campaignInsightsSchema>;

/** A quién va una campaña: un grupo guardado, unos filtros o los clientes uno por uno (los marcados, la lista). */
export interface CampaignTarget {
  groupId?: string | null;
  filters?: GroupFilters;
  /** Uno por uno: los que se ven ahora. Un grupo, en cambio, se calcula otra vez al mandar. */
  clientIds?: readonly string[] | null;
}

export interface CampaignDraft extends CampaignTarget {
  body: string;
  couponCode?: string | null;
  /** Si también les llega a quienes tienen un caso de recuperar abierto en Seguimiento (por defecto no). */
  includeFollowUp?: boolean;
}

export interface CampaignInput extends CampaignDraft {
  name: string;
  /** ISO; sin ella, en la próxima franja legal. */
  scheduleAt?: string | null;
}

const groupsSchema = z.object({ items: z.array(customerGroupSchema) });
const campaignsSchema = z.object({ items: z.array(campaignSchema) });

export const campaignsApi = {
  groups: (signal?: AbortSignal) => api.get<z.infer<typeof groupsSchema>>("/customers/groups", { schema: groupsSchema, signal }),
  createGroup: (input: { name: string; filters: GroupFilters }) => api.post<CustomerGroup>("/customers/groups", input, { schema: customerGroupSchema }),
  removeGroup: (id: string) => api.delete<void>(`/customers/groups/${id}`),
  preview: (draft: CampaignDraft) => api.post<CampaignPreview>("/campaigns/preview", draft, { schema: campaignPreviewSchema }),
  create: (input: CampaignInput) => api.post<Campaign>("/campaigns", input, { schema: campaignSchema }),
  list: (signal?: AbortSignal) => api.get<z.infer<typeof campaignsSchema>>("/campaigns", { schema: campaignsSchema, signal }),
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
