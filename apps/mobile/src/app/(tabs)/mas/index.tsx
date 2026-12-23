import { Link, router, type Href } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { moreEntriesFor } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { ROLE_LABEL, useSession } from "~/session/SessionProvider";
import { Avatar } from "~/vaho/data-display";
import { useFeedbackEntry } from "~/vaho/feedback-loop";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import type { IconName } from "@/icons/iconTypes";

/** Una fila que lleva a otra pantalla. Provisional hasta `list-item` (ola D). */
function Row({ icon, label, detail, onPress }: { icon: IconName; label: string; detail?: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-14 flex-row items-center gap-3 px-card active:bg-muted">
      <ThemaIcon name={icon} size="md" tone="muted" />
      <Text className="flex-1 font-body text-[17px] text-text-primary">{label}</Text>
      {detail ? <Text className="font-body text-[15px] text-text-muted">{detail}</Text> : null}
      <ThemaIcon name="chevronRight" size="sm" tone="muted" />
    </Pressable>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text className="px-card font-body-semibold text-[13px] uppercase text-text-muted">{title}</Text>
      <View className="overflow-hidden rounded-2xl bg-card">{children}</View>
    </View>
  );
}

/** Los módulos que la app ya tiene como pantalla, por su ruta en la web. Los demás llegan con la suya. */
const BUILT: Readonly<Record<string, Href>> = { "/transacciones": "/mas/caja" };

/** «Más»: lo que el rol puede abrir y no tiene pestaña, en una lista propia (no la «More» del sistema). */
export default function MoreScreen() {
  const { access, tabs, user, branch } = useSession();
  const entries = moreEntriesFor(access, tabs);
  const openFeedback = useFeedbackEntry();

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section p-page" contentInsetAdjustmentBehavior="automatic">
      <Link href="/cuenta" asChild>
        <Pressable accessibilityRole="button" accessibilityLabel={`Tu cuenta: ${user.name}, ${[ROLE_LABEL[access.role], branch?.name].filter(Boolean).join(", ")}`} className="flex-row items-center gap-3 rounded-2xl bg-card p-card active:bg-muted">
          <Avatar name={user.name} src={user.avatarUrl} />
          <View className="flex-1 gap-0.5">
            <Text className="font-body-semibold text-[17px] text-text-primary">{user.name}</Text>
            <Text className="font-body text-[15px] text-text-muted">
              {[ROLE_LABEL[access.role], branch?.name].filter(Boolean).join(" · ")}
            </Text>
          </View>
          <ThemaIcon name="chevronRight" size="sm" tone="muted" />
        </Pressable>
      </Link>
      <Section title="Módulos">
        {entries.map((entry) => {
          const href = BUILT[entry.href];
          return <Row key={entry.href} icon={entry.icon as IconName} label={tr(entry.label)} onPress={href ? () => router.push(href) : undefined} />;
        })}
      </Section>
      <Section title="Ayúdanos a mejorar">
        <Row icon="feedback" label="Contar algo" onPress={() => void openFeedback({ context: "Más", capture: false })} />
      </Section>
      <Section title="Demo">
        <Link href="/piezas" asChild>
          <Row icon="layers" label="Piezas de Vaho" />
        </Link>
        <Link href="/hoja-prueba" asChild>
          <Row icon="templates" label="Prueba de la hoja" />
        </Link>
      </Section>
    </ScrollView>
  );
}
