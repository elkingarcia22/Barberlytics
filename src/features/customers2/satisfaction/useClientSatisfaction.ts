import * as React from "react";
import { useAccess } from "@/features/access";
import { clientRowsOf, type ClientSatisfaction } from "./clientSatisfaction";
import { useClientSatisfactionQuery, useSurveySettingsQuery } from "./satisfactionQueries";
import { DEFAULT_SURVEY_SETTINGS, SATISFACTION_THEMES, type SatisfactionResponse, type SatisfactionTheme } from "./satisfactionTypes";

const NO_ITEMS: readonly SatisfactionResponse[] = [];

export interface ClientSatisfactionView {
  pending: boolean;
  failed: boolean;
  /** Sus cifras juntas (ponderado, tendencia, la última, lo pendiente); `null` si aún no ha calificado. */
  row: ClientSatisfaction | null;
  items: readonly SatisfactionResponse[];
  sample: boolean;
  /** En cuántas horas hay que atender una mala: la configuración, que solo leen el dueño y el administrador. */
  respondHours: number;
  /** Quien no puede atender las malas (el barbero, o mirando como otro rol). */
  readOnly: boolean;
}

/**
 * Lo que calificó un cliente, para su ficha (`GET /customers-v2/:id/satisfaction`): las mismas cuentas de
 * Fidelización › Satisfacción (`clientRowsOf`), sobre solo sus respuestas.
 */
export function useClientSatisfaction(clientId: string): ClientSatisfactionView {
  const access = useAccess();
  const query = useClientSatisfactionQuery(clientId);
  const manager = access.role === "owner" || access.role === "admin";
  const settings = useSurveySettingsQuery(manager);
  const now = React.useMemo(() => new Date(), []);
  const items = query.data?.items ?? NO_ITEMS;
  const row = React.useMemo(() => clientRowsOf(items, now)[0] ?? null, [items, now]);
  return {
    pending: query.isPending,
    failed: query.isError,
    row,
    items,
    sample: query.data?.sample ?? false,
    respondHours: (settings.data ?? DEFAULT_SURVEY_SETTINGS).respondHours,
    readOnly: access.isBarber || access.previewing,
  };
}

export interface ThemeMentions {
  id: SatisfactionTheme;
  good: number;
  bad: number;
  /** Las respuestas que lo mencionan, de la más nueva a la más vieja. */
  responses: SatisfactionResponse[];
}

/** Lo que menciona en sus comentarios, tema por tema: primero lo que más le molesta, luego lo que más menciona. */
export function mentionsOf(items: readonly SatisfactionResponse[]): ThemeMentions[] {
  return SATISFACTION_THEMES.map((id) => {
    const responses = items.filter((item) => item.themes.some((theme) => theme.id === id));
    const tones = responses.flatMap((item) => item.themes.filter((theme) => theme.id === id).map((theme) => theme.tone));
    return { id, good: tones.filter((tone) => tone === "good").length, bad: tones.filter((tone) => tone === "bad").length, responses };
  })
    .filter((row) => row.responses.length > 0)
    .sort((a, b) => b.bad - a.bad || b.good + b.bad - (a.good + a.bad));
}
