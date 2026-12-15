import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { bookKeys } from "../queries";
import { recoverySchema, satisfactionReportSchema, type Recovery, type RecoveryInput, type SatisfactionReport } from "./satisfactionTypes";

const recoveryResponseSchema = z.object({ recovery: recoverySchema });

/** Contrato de Clientes › Satisfacción; ver docs/API_CONTRACT.md. */
export const satisfactionApi = {
  report: (signal?: AbortSignal) => api.get<SatisfactionReport>("/customers-v2/satisfaction", { schema: satisfactionReportSchema, signal }),
  /** Anotar qué se hizo con una respuesta mala: contactado, resuelto o de vuelta a «sin contactar». */
  recover: (id: string, input: RecoveryInput) => api.patch<{ recovery: Recovery }>(`/customers-v2/satisfaction/${encodeURIComponent(id)}/recovery`, input, { schema: recoveryResponseSchema }),
};

export const satisfactionKey = () => [...bookKeys.all, "satisfaction"] as const;

export function useSatisfactionQuery() {
  return useQuery({ queryKey: satisfactionKey(), queryFn: ({ signal }) => satisfactionApi.report(signal) });
}

export function useRecoveryMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RecoveryInput }) => satisfactionApi.recover(id, input),
    // La respuesta cambia en la lista y en las cifras de arriba al mismo tiempo, sin esperar a recargar.
    onSuccess: ({ recovery }, { id }) => {
      client.setQueryData<SatisfactionReport>(satisfactionKey(), (current) => (current ? { ...current, items: current.items.map((item) => (item.id === id ? { ...item, recovery } : item)) } : current));
    },
  });
}
