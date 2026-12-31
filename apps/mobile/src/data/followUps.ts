import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useFocusEffect } from "expo-router";
import * as React from "react";
import { z } from "zod";

import {
  batchResultSchema,
  clientFollowUpSchema,
  followUpResultsSchema,
  followUpsResponseSchema,
  type BatchResult,
  type CallOutcome,
  type ClientFollowUp,
  type FollowUpResults,
  type FollowUpsResponse,
} from "@/features/customers2/followUpTypes";
import type { FollowUpScope } from "@/features/customers/engine/index";
import { useSession } from "~/session/SessionProvider";

import { api } from "./api";
import { useBranchQuery } from "./branchQuery";

/**
 * El seguimiento en la app, con el contrato de la web (`docs/API_CONTRACT.md`, «Clientes 2 › Seguimiento»): traer de
 * vuelta a quien no volvió (`recovery`) o, en Fidelización, los momentos: cumpleaños, gracias, aniversarios (`moments`).
 * Son la misma pantalla con otros casos, como en la web: lo que va dentro de `FollowUpScopeContext` pide los suyos.
 */
export type CaseScope = Exclude<FollowUpScope, "all">;
export const FollowUpScopeContext = React.createContext<CaseScope>("recovery");

function useFollowUpQuery() {
  const scope = React.useContext(FollowUpScopeContext);
  const { status, scopeKey, branch, access } = useSession();
  return {
    scope,
    key: ["followUps", scopeKey, branch?.id ?? ""] as const,
    branchId: branch?.id ?? "",
    enabled: status === "authenticated" && Boolean(branch) && access.can("clients"),
    // El servidor recorta al barbero a los suyos; en «Ver como» un barbero la sesión es de quien mira, y se recorta aquí.
    onlyMember: access.previewing && access.isBarber ? (access.member?.id ?? "") : null,
  };
}

const mineOnly = <T extends { assignee: { barberId: string | null } }>(items: readonly T[], memberId: string | null): T[] =>
  items.filter((item) => memberId === null || item.assignee.barberId === memberId);

/** Lo que hay por hacer hoy, con las reglas de la barbería y si ahora se pueden mandar mensajes. */
export function useFollowUps() {
  const { scope, key, branchId, enabled, onlyMember } = useFollowUpQuery();
  return useBranchQuery(useQuery({
    queryKey: [...key, "queue", scope],
    enabled,
    queryFn: ({ signal }) => api.get<FollowUpsResponse>("/customers-v2/follow-ups", { query: { branchId, scope }, schema: followUpsResponseSchema, signal }),
    select: (data) => ({ ...data, items: mineOnly(data.items, onlyMember) }),
  }));
}

/** Qué pasó con cada uno desde que se le contactó. */
export function useFollowUpResults() {
  const { scope, key, enabled, onlyMember } = useFollowUpQuery();
  return useBranchQuery(useQuery({
    queryKey: [...key, "results", scope],
    enabled,
    queryFn: ({ signal }) => api.get<FollowUpResults>("/customers-v2/follow-ups/results", { query: { scope }, schema: followUpResultsSchema, signal }),
    select: (data) => ({ ...data, cases: mineOnly(data.cases, onlyMember) }),
  }));
}

/** Un cliente: su caso, lo que se habló y sus seguimientos anteriores. */
export function useClientFollowUp(id: string) {
  const { key, enabled } = useFollowUpQuery();
  return useBranchQuery(useQuery({
    queryKey: [...key, "client", id],
    enabled: enabled && id !== "",
    queryFn: ({ signal }) => api.get<ClientFollowUp>(`/customers-v2/${encodeURIComponent(id)}/follow-up`, { schema: clientFollowUpSchema, signal }),
  }));
}

/** Lo que se puede regalar, por su nombre: el mensaje lo dice («te regalamos el arreglo de barba»). */
const namesSchema = z.object({ items: z.array(z.object({ id: z.string(), name: z.string() })) });
export type GiftNames = ReadonlyMap<string, string>;

export function useGiftNames(wanted: boolean) {
  const { key, branchId, enabled } = useFollowUpQuery();
  return useBranchQuery(useQuery({
    queryKey: [...key, "gifts"],
    enabled: enabled && wanted,
    queryFn: async ({ signal }): Promise<GiftNames> => {
      const read = (path: string) => api.get<z.infer<typeof namesSchema>>(path, { query: { branchId }, schema: namesSchema, signal });
      const [services, products] = await Promise.all([read("/services"), read("/products")]);
      return new Map([...services.items, ...products.items].map(({ id, name }) => [id, name]));
    },
  }));
}

function useRefreshFollowUps() {
  const queryClient = useQueryClient();
  const { scopeKey } = useSession();
  return React.useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ["followUps", scopeKey] });
    void queryClient.invalidateQueries({ queryKey: ["customers", scopeKey] });
    // Lo que trajo cada mensaje también se cuenta en Fidelización.
    void queryClient.invalidateQueries({ queryKey: ["loyalty", scopeKey] });
  }, [queryClient, scopeKey]);
}

/** Al volver a la pantalla (de agendarle, de su ficha) la cola se pide otra vez: con cita, el cliente sale de ella. */
export function useFollowUpsOnFocus(): void {
  const queryClient = useQueryClient();
  const { scopeKey } = useSession();
  const isFirst = React.useRef(true);
  useFocusEffect(
    React.useCallback(() => {
      if (isFirst.current) {
        isFirst.current = false;
        return;
      }
      void queryClient.invalidateQueries({ queryKey: ["followUps", scopeKey] });
    }, [queryClient, scopeKey]),
  );
}

/** Aprobar y mandar los mensajes. Lleva clave: si la red se corta, el reintento no le escribe dos veces a nadie. */
export function useSendFollowUps() {
  const refresh = useRefreshFollowUps();
  return useMutation({
    mutationFn: (items: readonly { clientId: string; body: string }[]) => api.post<BatchResult>("/customers-v2/follow-ups/batch", { items }, { schema: batchResultSchema, idempotent: true }),
    onSettled: refresh,
  });
}

/** Lo que contestó o cómo fue la llamada. */
export function useLogContact() {
  const refresh = useRefreshFollowUps();
  return useMutation({
    mutationFn: ({ clientId, outcome, channel, note }: { clientId: string; outcome: CallOutcome; channel: "call" | "whatsapp"; note?: string }) =>
      api.post<unknown>(`/customers-v2/follow-ups/${encodeURIComponent(clientId)}/contact`, { outcome, channel, ...(note ? { note } : {}) }, { idempotent: true }),
    onSuccess: refresh,
  });
}

/** Pausar hasta un día, reanudar (`null`), descartar o reabrir. */
export function useUpdateFollowUp() {
  const refresh = useRefreshFollowUps();
  return useMutation({
    mutationFn: ({ clientId, patch }: { clientId: string; patch: { pausedUntil: string | null } | { discarded: boolean } }) => api.patch<unknown>(`/customers-v2/follow-ups/${encodeURIComponent(clientId)}`, patch),
    onSuccess: refresh,
  });
}
