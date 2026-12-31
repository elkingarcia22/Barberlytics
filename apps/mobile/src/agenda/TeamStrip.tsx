import { View } from "react-native";

import type { Barber, TeamFilter } from "@/features/calendar/types";
import { t } from "~/i18n";
import { ResourceStrip, type StripPreset } from "~/vaho/scheduling";

/** Delante de los nombres, como en la web: quien trabaja ese día o el equipo entero. */
export const teamPresets = (): readonly StripPreset[] => [
  { id: "working", label: t("calendar.team.working"), icon: "scissors" },
  { id: "all", label: t("calendar.team.all"), icon: "users" },
];

export const isPreset = (scope: TeamFilter): boolean => scope === "working" || scope === "all";

/** De quién son la lista, la semana y el mes. En el día la lleva la rejilla. Un barbero solo ve lo suyo y no la tiene. */
export function TeamStrip({ barbers, scope, onScope, inset = false }: { barbers: readonly Barber[] | undefined; scope: TeamFilter; onScope: (scope: TeamFilter) => void; /** Dentro de una pantalla con margen. */ inset?: boolean }) {
  if (!barbers || barbers.length < 2) return null;
  // Aquí no se mira un día concreto: nadie sale como «no trabaja».
  const people = barbers.map(({ id, name, avatarUrl, workingHours }) => ({ id, name, avatarUrl, workingHours: Object.values(workingHours).flatMap((ranges) => ranges ?? []) }));
  return (
    <View className={inset ? "-mx-page pb-2" : undefined}>
      <ResourceStrip resources={people} shown={new Set([scope])} onPick={(index) => onScope(people[index].id)} presets={teamPresets()} preset={isPreset(scope) ? scope : undefined} onPreset={onScope} />
    </View>
  );
}
