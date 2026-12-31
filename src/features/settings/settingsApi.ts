import type { ZodType } from "zod";
import { z } from "zod";
import { api } from "@/lib/api";
import type { GatewayProvider } from "./gatewayProviders";
import { branchSchema, branchSummarySchema, paymentsTestSchema, type Branch, type BranchSummary, type SettingsListId, type SettingsSectionId } from "./settingsTypes";

const ofBranch = (branchId?: string | null): string => (branchId ? `?branchId=${encodeURIComponent(branchId)}` : "");

/** Contrato de configuración; ver docs/API_CONTRACT.md. */
export const settingsApi = {
  /** Con `branchId`, lo que manda en esa sede: lo suyo sobre lo del negocio. */
  section: <T,>(id: SettingsSectionId, schema: ZodType<T>, signal?: AbortSignal, branchId?: string | null) => api.get<T>(`/settings/${id}${ofBranch(branchId)}`, { schema, signal }),
  sectionBranches: (id: SettingsSectionId, signal?: AbortSignal) => api.get<{ branchIds: string[] }>(`/settings/${id}/branches`, { schema: z.object({ branchIds: z.array(z.string()) }), signal }),
  /** La sede deja de tener lo suyo y vuelve a lo del negocio. */
  resetSection: <T,>(id: SettingsSectionId, schema: ZodType<T>, branchId: string) => api.delete<T>(`/settings/${id}${ofBranch(branchId)}`, { schema }),
  saveSection: <T,>(id: SettingsSectionId, schema: ZodType<T>, body: unknown, branchId?: string | null) => api.put<T>(`/settings/${id}${ofBranch(branchId)}`, body, { schema }),
  list: <T,>(id: SettingsListId, schema: ZodType<T>, signal?: AbortSignal) => api.get<{ items: T[] }>(`/settings/lists/${id}`, { schema: z.object({ items: z.array(schema) }), signal }),
  createItem: <T,>(id: SettingsListId, schema: ZodType<T>, body: unknown) => api.post<{ items: T[] }>(`/settings/lists/${id}`, body, { schema: z.object({ items: z.array(schema) }) }),
  updateItem: <T,>(id: SettingsListId, schema: ZodType<T>, itemId: string, body: unknown) => api.patch<{ items: T[] }>(`/settings/lists/${id}/${itemId}`, body, { schema: z.object({ items: z.array(schema) }) }),
  removeItem: <T,>(id: SettingsListId, schema: ZodType<T>, itemId: string) => api.delete<{ items: T[] }>(`/settings/lists/${id}/${itemId}`, { schema: z.object({ items: z.array(schema) }) }),
  branchSummary: (id: string, signal?: AbortSignal) => api.get<BranchSummary>(`/settings/branches/${id}/summary`, { schema: branchSummarySchema, signal }),
  setBranchStatus: (id: string, status: Branch["status"]) => api.post<{ items: Branch[] }>(`/settings/branches/${id}/status`, { status }, { schema: z.object({ items: z.array(branchSchema) }) }),
  testGateway: (body: { provider: GatewayProvider; publicKey: string; secretKey: string }) => api.post<z.infer<typeof paymentsTestSchema>>("/settings/gateways/test", body, { schema: paymentsTestSchema }),
  deleteAccount: (confirmation: string) => api.post<void>("/account/delete", { confirmation }),
};
