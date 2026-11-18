import { useQuery } from "@tanstack/react-query";
import { bookApi } from "./api";

export const bookKeys = {
  all: ["customers-v2"] as const,
  list: () => [...bookKeys.all, "list"] as const,
  detail: (id: string) => [...bookKeys.all, "detail", id] as const,
};

export function useBookQuery() {
  return useQuery({ queryKey: bookKeys.list(), queryFn: ({ signal }) => bookApi.list(signal) });
}

export function useBookClientQuery(id: string) {
  return useQuery({ queryKey: bookKeys.detail(id), queryFn: ({ signal }) => bookApi.get(id, signal), enabled: id !== "" });
}
