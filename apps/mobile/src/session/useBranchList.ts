import { useQuery } from "@tanstack/react-query";
import { z } from "zod";

import { api } from "~/data/api";

/** De la sucursal, lo que la app enseña. El contrato entero está en `settingsTypes` de la web. */
const branchesSchema = z.object({ items: z.array(z.object({ id: z.string(), name: z.string(), city: z.string(), status: z.enum(["active", "inactive"]) })) });
type BranchesResponse = z.infer<typeof branchesSchema>;

export interface Branch {
  id: string;
  name: string;
  city: string;
}

/** Las sucursales activas del negocio, para quien tiene la sesión. */
export function useBranchList(userId: string | null) {
  return useQuery({
    queryKey: ["branches", userId],
    enabled: userId !== null,
    queryFn: ({ signal }) => api.get<BranchesResponse>("/settings/lists/branches", { schema: branchesSchema, signal }),
    select: ({ items }): readonly Branch[] => items.filter((item) => item.status === "active").map(({ id, name, city }) => ({ id, name, city })),
  });
}
