import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bookingKeys } from "@/features/booking/queries";
import type { ZodType } from "zod";
import { settingsApi } from "./settingsApi";
import type { Branch, SettingsListId, SettingsSectionId } from "./settingsTypes";

export const settingsKeys = {
  all: ["settings"] as const,
  /** Sin sede, lo del negocio; con sede, lo que manda ahí. */
  section: (id: SettingsSectionId, branchId?: string | null) => (branchId ? ([...settingsKeys.all, "section", id, branchId] as const) : ([...settingsKeys.all, "section", id] as const)),
  sectionBranches: (id: SettingsSectionId) => [...settingsKeys.all, "section-branches", id] as const,
  list: (id: SettingsListId) => [...settingsKeys.all, "list", id] as const,
};

/** Un ajuste que es un solo documento. */
export function useSettingsSection<T>(id: SettingsSectionId, schema: ZodType<T>, branchId?: string | null) {
  return useQuery({ queryKey: settingsKeys.section(id, branchId), queryFn: ({ signal }) => settingsApi.section(id, schema, signal, branchId) });
}

/** Las sedes que tienen este ajuste distinto. */
export function useSectionBranches(id: SettingsSectionId, enabled: boolean) {
  return useQuery({ queryKey: settingsKeys.sectionBranches(id), queryFn: ({ signal }) => settingsApi.sectionBranches(id, signal), enabled });
}

/** La sede vuelve a lo del negocio. */
export function useResetSettingsSection<T>(id: SettingsSectionId, schema: ZodType<T>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (branchId: string) => settingsApi.resetSection(id, schema, branchId),
    onSuccess: (general, branchId) => {
      queryClient.setQueryData(settingsKeys.section(id, branchId), general);
      void queryClient.invalidateQueries({ queryKey: settingsKeys.sectionBranches(id) });
      void queryClient.invalidateQueries({ queryKey: bookingKeys.shop() });
    },
  });
}

export function useSaveSettingsSection<T>(id: SettingsSectionId, schema: ZodType<T>, branchId?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => settingsApi.saveSection(id, schema, body, branchId),
    onSuccess: (saved) => {
      queryClient.setQueryData(settingsKeys.section(id, branchId), saved);
      // Lo general también cambia lo que ven las sedes sin nada propio; lo de una sede, quién tiene lo suyo.
      if (!branchId) void queryClient.invalidateQueries({ queryKey: settingsKeys.section(id), predicate: (query) => query.queryKey.length > settingsKeys.section(id).length });
      void queryClient.invalidateQueries({ queryKey: settingsKeys.sectionBranches(id) });
      // La reserva en línea se arma con varias secciones (reglas, cobros, propinas, apariencia):
      // tiene que volver a pedirse para que «Ver la reserva» muestre lo recién guardado.
      void queryClient.invalidateQueries({ queryKey: bookingKeys.shop() });
    },
  });
}

/** Un ajuste que es una lista. Toda mutación devuelve la lista ya actualizada. */
export function useSettingsList<T>(id: SettingsListId, schema: ZodType<T>) {
  return useQuery({ queryKey: settingsKeys.list(id), queryFn: ({ signal }) => settingsApi.list(id, schema, signal) });
}

export function useSettingsListMutations<T>(id: SettingsListId, schema: ZodType<T>) {
  const queryClient = useQueryClient();
  const store = (data: { items: T[] }) => queryClient.setQueryData(settingsKeys.list(id), data);
  const save = useMutation({ mutationFn: ({ itemId, body }: { itemId: string | null; body: unknown }) => (itemId ? settingsApi.updateItem(id, schema, itemId, body) : settingsApi.createItem(id, schema, body)), onSuccess: store });
  const remove = useMutation({ mutationFn: (itemId: string) => settingsApi.removeItem(id, schema, itemId), onSuccess: store });
  return { save, remove };
}

/** Los clientes, el equipo y la licencia de una sucursal, para su ficha. */
export function useBranchSummary(id: string | null) {
  return useQuery({ queryKey: [...settingsKeys.all, "branch-summary", id], queryFn: ({ signal }) => settingsApi.branchSummary(id as string, signal), enabled: id !== null });
}

/** Activa o desactiva una sucursal: el selector y la reserva dejan de ofrecerla. */
export function useBranchStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Branch["status"] }) => settingsApi.setBranchStatus(id, status),
    onSuccess: (data) => {
      queryClient.setQueryData(settingsKeys.list("branches"), data);
      void queryClient.invalidateQueries({ queryKey: bookingKeys.shop() });
    },
  });
}
