import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";

const placesSchema = z.object({ items: z.array(z.string()) });

/** Sin país, los países; con país, sus estados; con los dos, sus ciudades. `null`: falta elegir el de arriba. */
export interface PlaceScope {
  country?: string;
  state?: string;
}

/** Los lugares no cambian durante la sesión: se piden una vez. */
export function usePlaces(scope: PlaceScope | null) {
  return useQuery({
    queryKey: ["places", scope?.country ?? "", scope?.state ?? ""],
    queryFn: ({ signal }) => api.get<z.infer<typeof placesSchema>>("/places", { query: { country: scope?.country, state: scope?.state }, schema: placesSchema, signal }),
    enabled: scope !== null,
    staleTime: Infinity,
    select: (data) => data.items,
  });
}
