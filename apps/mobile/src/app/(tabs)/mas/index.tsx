import { Link } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";

import { TEAM_ROLES } from "@/features/access/access";
import { moreEntriesFor } from "@/features/access/mobileTabs";
import { tr } from "~/i18n";
import { useSession, type TeamRole } from "~/session/SessionProvider";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useActionSheet } from "~/vaho/overlays";
import type { IconName } from "@/icons/iconTypes";

const ROLE_LABEL: Record<TeamRole, string> = {
  owner: "Dueño",
  admin: "Administración",
  recepcion: "Recepción",
  "barbero-comision": "Barbero por comisión",
  "barbero-renta": "Barbero en renta",
};

/** Una fila que lleva a otra pantalla. Provisional hasta `list-item` (ola D). */
function Row({ icon, label, detail, onPress }: { icon: IconName; label: string; detail?: string; onPress?: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[52px] flex-row items-center gap-3 px-card active:bg-muted">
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

/** «Más»: lo que el rol puede abrir y no tiene pestaña, en una lista propia (no la «More» del sistema). */
export default function MoreScreen() {
  const { access, tabs, setRole } = useSession();
  const { show } = useActionSheet();
  const entries = moreEntriesFor(access, tabs);

  const chooseRole = () =>
    show({
      title: "Ver la app como",
      message: "Cada rol ve sus pestañas y lo que sus permisos dejan abrir.",
      options: TEAM_ROLES.map((role) => ({ label: ROLE_LABEL[role], onPress: () => setRole(role) })),
    });

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section p-page" contentInsetAdjustmentBehavior="automatic">
      <Section title="Módulos">
        {entries.map((entry) => (
          <Row key={entry.href} icon={entry.icon as IconName} label={tr(entry.label)} />
        ))}
      </Section>
      <Section title="Demo">
        <Row icon="users" label="Ver como" detail={ROLE_LABEL[access.role]} onPress={chooseRole} />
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
