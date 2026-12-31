import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";
import { ROLE_DEFAULT_PERMISSIONS } from "./permissionsCatalog";
import { permissionsSchema, teamRoleSchema, type Permissions, type TeamRole } from "./types";

/** Los permisos de cada rol y los de quien entró. Contrato en docs/API_CONTRACT.md, «Equipo». */

const mineSchema = z.object({ role: teamRoleSchema, permissions: permissionsSchema });
const rolesSchema = z.object({ roles: z.record(z.string(), permissionsSchema) });

const KEYS = { mine: ["me", "permissions"] as const, roles: ["team", "role-permissions"] as const };
/** Cada cuánto se vuelven a pedir: si el dueño quita un permiso, la pantalla se entera sin volver a entrar. */
const REFRESH_MS = 7 * 60_000;

export const useMyPermissions = (enabled: boolean) =>
  useQuery({ queryKey: KEYS.mine, queryFn: ({ signal }) => api.get("/me/permissions", { schema: mineSchema, signal }), enabled, refetchInterval: REFRESH_MS, refetchOnWindowFocus: true });

export const useRolePermissions = (enabled = true) => useQuery({ queryKey: KEYS.roles, queryFn: ({ signal }) => api.get("/team/role-permissions", { schema: rolesSchema, signal }), enabled });

/** Los de un rol: los que guardó la barbería y, mientras llegan, los de fábrica. */
export const permissionsOfRole = (data: z.infer<typeof rolesSchema> | undefined, role: TeamRole): Permissions => data?.roles[role] ?? ROLE_DEFAULT_PERMISSIONS[role];

export function useSaveRolePermissions(role: TeamRole) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (permissions: Permissions) => api.put(`/team/role-permissions/${role}`, { permissions }, { schema: rolesSchema }),
    onSuccess: async (data) => {
      client.setQueryData(KEYS.roles, data);
      await Promise.all([client.invalidateQueries({ queryKey: ["team"] }), client.invalidateQueries({ queryKey: KEYS.mine })]);
    },
  });
}

export const useDeleteMyUser = () => useMutation({ mutationFn: (confirmation: string) => api.post<void>("/me/delete", { confirmation }) });
