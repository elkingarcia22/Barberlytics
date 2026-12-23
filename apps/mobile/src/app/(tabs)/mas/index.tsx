import { router } from "expo-router";
import { ScrollView } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { moreEntriesFor } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { ROLE_LABEL, useSession } from "~/session/SessionProvider";
import { Avatar } from "~/vaho/data-display";
import { useFeedbackEntry } from "~/vaho/feedback-loop";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListSection, NavRow } from "~/vaho/lists";

/** «Más»: lo que el rol puede abrir y no tiene pestaña, en una lista propia (no la «More» del sistema). */
export default function MoreScreen() {
  const { access, tabs, user, branch } = useSession();
  const entries = moreEntriesFor(access, tabs);
  const openFeedback = useFeedbackEntry();

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section p-page" contentInsetAdjustmentBehavior="automatic">
      <ListSection>
        <NavRow
          leading={<Avatar name={user.name} src={user.avatarUrl} />}
          title={user.name}
          description={[ROLE_LABEL[access.role], branch?.name].filter(Boolean).join(" · ")}
          accessibilityLabel={`Tu cuenta: ${user.name}, ${[ROLE_LABEL[access.role], branch?.name].filter(Boolean).join(", ")}`}
          onPress={() => router.push("/cuenta")}
        />
      </ListSection>
      <ListSection title="Módulos">
        {entries.map((entry) => (
          <NavRow key={entry.href} leading={<ThemaIcon name={entry.icon as IconName} tone="muted" />} title={tr(entry.label)} />
        ))}
      </ListSection>
      <ListSection title="Ayúdanos a mejorar">
        <NavRow leading={<ThemaIcon name="feedback" tone="muted" />} title="Contar algo" onPress={() => void openFeedback({ context: "Más", capture: false })} />
      </ListSection>
      <ListSection title="Demo">
        <NavRow leading={<ThemaIcon name="layers" tone="muted" />} title="Piezas de Vaho" onPress={() => router.push("/piezas")} />
        <NavRow leading={<ThemaIcon name="templates" tone="muted" />} title="Prueba de la hoja" onPress={() => router.push("/hoja-prueba")} />
      </ListSection>
    </ScrollView>
  );
}
