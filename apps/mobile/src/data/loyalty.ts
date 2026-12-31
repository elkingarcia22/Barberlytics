import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

import {
  DEFAULT_SURVEY_SETTINGS,
  recoverySchema,
  satisfactionReportSchema,
  surveySettingsSchema,
  type Recovery,
  type RecoveryStatus,
  type SatisfactionReport,
  type SurveySettings,
} from "@/features/customers2/satisfaction/satisfactionTypes";
import { momentsImpactSchema, touchSummaryParams, touchSummarySchema, type MomentImpact, type TouchSummary, type TouchSummaryFilters } from "@/features/customers2/touches";
import { followUpRulesSchema, type FollowUpRulesInput } from "@/features/customers2/followUpTypes";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";

/** Fidelización, con el contrato de la web (`docs/API_CONTRACT.md`, «Clientes › Satisfacción» y «Lo que trajo cada cosa»). */
function useLoyaltyScope() {
  const { status, scopeKey, branch, access } = useSession();
  return { key: ["loyalty", scopeKey] as const, branchId: branch?.id ?? "", enabled: status === "authenticated" && Boolean(branch) && access.can("kpis", "active") && !access.isBarber };
}

/** Lo que contestaron los clientes de la sucursal en los últimos seis meses. */
export function useSatisfaction() {
  const { key, branchId, enabled } = useLoyaltyScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "satisfaction"],
    enabled,
    queryFn: ({ signal }) => api.get<SatisfactionReport>("/customers-v2/satisfaction", { schema: satisfactionReportSchema, signal }),
    // El informe trae todas las sucursales; aquí se mira la elegida.
    select: (report) => ({ ...report, items: report.items.filter((item) => item.branchId === branchId), sent: report.sent.filter((item) => item.branchId === branchId) }),
  }));
}

/** En cuántas horas hay que atender una mala. Mientras llega (o si falla), lo de fábrica. */
export function useRespondHours(): number {
  return (useSurveySettings().data ?? DEFAULT_SURVEY_SETTINGS).respondHours;
}

const SETTINGS_PATH = "/customers-v2/satisfaction/settings";

/** Cómo sale la encuesta. */
export function useSurveySettings() {
  const { key, enabled } = useLoyaltyScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "settings"], enabled, queryFn: ({ signal }) => api.get<SurveySettings>(SETTINGS_PATH, { schema: surveySettingsSchema, signal }) }));
}

export function useSaveSurveySettings() {
  const { key } = useLoyaltyScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: SurveySettings) => api.put<SurveySettings>(SETTINGS_PATH, settings, { schema: surveySettingsSchema }),
    onSuccess: (saved) => {
      queryClient.setQueryData([...key, "settings"], saved);
      // Lo que cuenta como mala cambia quién pide atención.
      void queryClient.invalidateQueries({ queryKey: [...key, "satisfaction"] });
      void queryClient.invalidateQueries({ queryKey: ["followUps"] });
    },
  });
}

const RULES_PATH = "/customers-v2/follow-ups/rules";
const rulesResponseSchema = z.object({ rules: followUpRulesSchema });

/** Las reglas del seguimiento, que llevan dentro las de cada momento. */
export function useMomentRules() {
  const { key, enabled } = useLoyaltyScope();
  return useBranchQuery(useQuery({ queryKey: [...key, "rules"], enabled, queryFn: ({ signal }) => api.get<{ rules: FollowUpRulesInput }>(RULES_PATH, { schema: rulesResponseSchema, signal }), select: ({ rules }) => rules }));
}

export function useSaveMomentRules() {
  const { key } = useLoyaltyScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rules: FollowUpRulesInput) => api.put<{ rules: FollowUpRulesInput }>(RULES_PATH, rules, { schema: rulesResponseSchema }),
    onSuccess: (saved) => {
      queryClient.setQueryData([...key, "rules"], saved);
      // Quién entra en «Por hacer» y qué dice su mensaje salen de aquí.
      void queryClient.invalidateQueries({ queryKey: ["followUps"] });
    },
  });
}

const giftSchema = z.object({ items: z.array(z.object({ id: z.string(), name: z.string(), price: z.number(), active: z.boolean() })) });

/** Lo que se puede regalar: los servicios y los productos activos de la sucursal. */
export function useGiftCatalog() {
  const { key, branchId, enabled } = useLoyaltyScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "giftCatalog", branchId],
    enabled,
    queryFn: async ({ signal }) => {
      const read = async (path: string) => (await api.get<z.infer<typeof giftSchema>>(path, { query: { branchId }, schema: giftSchema, signal })).items.filter((item) => item.active);
      const [services, products] = await Promise.all([read("/services"), read("/products")]);
      return { services, products };
    },
  }));
}

const recoveryResponseSchema = z.object({ recovery: recoverySchema });

/** Contar qué se hizo con una respuesta mala: contactado, resuelto o de vuelta a empezar. */
export function useMarkRecovery() {
  const { key } = useLoyaltyScope();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: RecoveryStatus; note?: string }) =>
      api.patch<{ recovery: Recovery }>(`/customers-v2/satisfaction/${encodeURIComponent(id)}/recovery`, { status, note: note || undefined }, { schema: recoveryResponseSchema }),
    onSuccess: ({ recovery }, { id }) => {
      queryClient.setQueryData<SatisfactionReport>([...key, "satisfaction"], (report) => report && { ...report, items: report.items.map((item) => (item.id === id ? { ...item, recovery } : item)) });
      // Una queja abierta frena sus mensajes en Seguimiento: allí también cambia.
      void queryClient.invalidateQueries({ queryKey: ["followUps"] });
    },
  });
}

/** El mismo servicio puede ir varias veces en la consulta, y `query` solo lleva un valor por nombre: la escribe el módulo. */
const withFilters = (path: string, filters: TouchSummaryFilters): string => {
  const params = touchSummaryParams(filters);
  return params ? `${path}?${params}` : path;
};

/** Las visitas que trajo cada cosa en el último año o en el periodo, con el barbero y los servicios elegidos. */
export function useTouchSummary(filters: TouchSummaryFilters) {
  const { key, enabled } = useLoyaltyScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "touches", filters],
    enabled,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => api.get<TouchSummary>(withFilters("/customers-v2/touches/summary", filters), { schema: touchSummarySchema, signal }),
  }));
}

/** Si cada momento sirve: los que recibieron el mensaje frente a los apartados sin él. */
export function useMomentsImpact(filters: TouchSummaryFilters) {
  const { key, enabled } = useLoyaltyScope();
  return useBranchQuery(useQuery({
    queryKey: [...key, "moments", filters],
    enabled,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => api.get<{ items: MomentImpact[] }>(withFilters("/customers-v2/follow-ups/moments", filters), { schema: momentsImpactSchema, signal }),
  }));
}
