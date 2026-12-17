import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { bookKeys } from "../queries";
import { clientSatisfactionSchema, recoverySchema, satisfactionReportSchema, surveySettingsSchema, type ClientSatisfactionReport, type Recovery, type RecoveryInput, type SatisfactionReport, type SurveySettings } from "./satisfactionTypes";

const recoveryResponseSchema = z.object({ recovery: recoverySchema });

/** Contrato de Clientes › Satisfacción; ver docs/API_CONTRACT.md. */
export const satisfactionApi = {
  report: (signal?: AbortSignal) => api.get<SatisfactionReport>("/customers-v2/satisfaction", { schema: satisfactionReportSchema, signal }),
  /** Lo que calificó un cliente (su ficha): las suyas del mismo plazo; el barbero, solo las suyas. */
  client: (id: string, signal?: AbortSignal) => api.get<ClientSatisfactionReport>(`/customers-v2/${encodeURIComponent(id)}/satisfaction`, { schema: clientSatisfactionSchema, signal }),
  /** Anotar qué se hizo con una respuesta mala: contactado, resuelto o de vuelta a «sin contactar». */
  settings: (signal?: AbortSignal) => api.get<SurveySettings>("/customers-v2/satisfaction/settings", { schema: surveySettingsSchema, signal }),
  saveSettings: (input: SurveySettings) => api.put<SurveySettings>("/customers-v2/satisfaction/settings", input, { schema: surveySettingsSchema }),
  recover: (id: string, input: RecoveryInput) => api.patch<{ recovery: Recovery }>(`/customers-v2/satisfaction/${encodeURIComponent(id)}/recovery`, input, { schema: recoveryResponseSchema }),
};

export const satisfactionKey = () => [...bookKeys.all, "satisfaction"] as const;

export function useSatisfactionQuery() {
  return useQuery({ queryKey: satisfactionKey(), queryFn: ({ signal }) => satisfactionApi.report(signal) });
}

/** Bajo la clave del informe: lo que lo cambia (atender una mala, la configuración) refresca también la ficha. */
const clientSatisfactionKeys = () => [...satisfactionKey(), "client"] as const;
export const clientSatisfactionKey = (id: string) => [...clientSatisfactionKeys(), id] as const;

export function useClientSatisfactionQuery(id: string) {
  return useQuery({ queryKey: clientSatisfactionKey(id), queryFn: ({ signal }) => satisfactionApi.client(id, signal) });
}

export const surveySettingsKey = () => [...satisfactionKey(), "settings"] as const;

export function useSurveySettingsQuery(enabled = true) {
  return useQuery({ queryKey: surveySettingsKey(), queryFn: ({ signal }) => satisfactionApi.settings(signal), enabled });
}

export function useSaveSurveySettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: SurveySettings) => satisfactionApi.saveSettings(input),
    // Lo que cuenta como mala cambia qué respuestas piden atención: el informe se vuelve a pedir.
    onSuccess: (saved) => {
      client.setQueryData(surveySettingsKey(), saved);
      void client.invalidateQueries({ queryKey: satisfactionKey(), exact: true });
      void client.invalidateQueries({ queryKey: clientSatisfactionKeys() });
    },
  });
}

export function useRecoveryMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RecoveryInput }) => satisfactionApi.recover(id, input),
    // La respuesta cambia en la lista y en las cifras de arriba al mismo tiempo, sin esperar a recargar.
    onSuccess: ({ recovery }, { id }) => {
      const patch = <T extends { items: SatisfactionReport["items"] }>(current: T | undefined) => (current ? { ...current, items: current.items.map((item) => (item.id === id ? { ...item, recovery } : item)) } : current);
      client.setQueryData<SatisfactionReport>(satisfactionKey(), patch);
      client.setQueriesData<ClientSatisfactionReport>({ queryKey: clientSatisfactionKeys() }, patch);
    },
  });
}
