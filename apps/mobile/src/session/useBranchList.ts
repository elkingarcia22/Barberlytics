import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { ApiError } from "@/lib/api/errors";
import { api } from "~/data/api";

/** De la sucursal, lo que la app enseña. El contrato entero está en `settingsTypes` de la web. */
const branchesSchema = z.object({ items: z.array(z.object({ id: z.string(), name: z.string(), city: z.string(), currency: z.string().optional(), country: z.string().nullish(), status: z.enum(["active", "inactive"]) })) });
type BranchesResponse = z.infer<typeof branchesSchema>;

export interface Branch {
  id: string;
  name: string;
  city: string;
  /** La moneda en la que cobra («COP»). */
  currency?: string;
  /** El país, para saber por dónde se transfiere («CO»). */
  country?: string | null;
}

/** La lista llegó bien, pero ninguna sucursal está activa: tampoco hay agenda ni caja que pedir. */
export const NO_ACTIVE_BRANCH = new ApiError({ status: 404, code: "not_found", message: "Tu negocio no tiene ninguna sucursal activa. Quien lo administra puede activarla en la web, en Configuración." });

/** Las sucursales activas del negocio, para quien tiene la sesión. */
export function useBranchList(userId: string | null) {
  return useQuery({
    queryKey: ["branches", userId],
    enabled: userId !== null,
    queryFn: ({ signal }) => api.get<BranchesResponse>("/settings/lists/branches", { schema: branchesSchema, signal }),
    select: ({ items }): readonly Branch[] => items.filter((item) => item.status === "active").map(({ id, name, city, currency, country }) => ({ id, name, city, currency, country })),
  });
}
