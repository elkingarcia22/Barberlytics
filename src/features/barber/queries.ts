import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { portfolioSchema, type Portfolio } from "./portfolioTypes";

const portfolioKey = (barberId: string | null) => ["barber", "portfolio", barberId ?? "me"] as const;

/** La cartera del barbero que entró; con `barberId` (dueño o administrador), la de ese barbero. */
export function usePortfolioQuery(barberId: string | null) {
  return useQuery({
    queryKey: portfolioKey(barberId),
    queryFn: ({ signal }) => api.get<Portfolio>(`/customers-v2/portfolio${barberId ? `?barbero=${encodeURIComponent(barberId)}` : ""}`, { schema: portfolioSchema, signal }),
  });
}
