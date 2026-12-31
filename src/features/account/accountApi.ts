import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "@/lib/api";

/** Lo de la propia cuenta. Contrato en docs/API_CONTRACT.md («Mi cuenta»). */

const feedSchema = z.object({ connected: z.boolean(), url: z.string().nullable() });
export type CalendarFeed = z.infer<typeof feedSchema>;
const FEED_KEY = ["me", "calendar-feed"] as const;

export function useCalendarFeed() {
  return useQuery({ queryKey: FEED_KEY, queryFn: ({ signal }) => api.get("/me/calendar-feed", { schema: feedSchema, signal }) });
}

export function useCalendarFeedActions() {
  const queryClient = useQueryClient();
  const connect = useMutation({
    mutationFn: () => api.post<CalendarFeed>("/me/calendar-feed", undefined, { schema: feedSchema }),
    onSuccess: (feed) => queryClient.setQueryData(FEED_KEY, feed),
  });
  const disconnect = useMutation({
    mutationFn: () => api.delete<void>("/me/calendar-feed"),
    onSuccess: () => queryClient.setQueryData<CalendarFeed>(FEED_KEY, { connected: false, url: null }),
  });
  return { connect, disconnect };
}

/** Apple y el resto del sistema abren `webcal://`; Google lo recibe por su propia página. */
export const appleCalendarUrl = (url: string): string => url.replace(/^https?:/, "webcal:");
export const googleCalendarUrl = (url: string): string => `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(appleCalendarUrl(url))}`;

export const pushApi = {
  register: (id: string) => api.post<void>("/me/push-devices", { id }),
  remove: (id: string) => api.delete<void>(`/me/push-devices/${encodeURIComponent(id)}`),
};
