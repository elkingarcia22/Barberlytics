import { router } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { ROLE_LABEL, useSession, type TeamRole } from "~/session/SessionProvider";
import { Avatar } from "~/vaho/data-display";
import { Alert, Skeleton, toast } from "~/vaho/feedback";
import { useFeedbackEntry } from "~/vaho/feedback-loop";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { confirm } from "~/vaho/overlays";
import { Button, VahoPressable } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * La cuenta (account-menu en el teléfono, ola A): una hoja, no un menú. Tiene tres ramas y listas
 * largas de sucursals que no caben en un menú del sistema. Cambiar de sucursal o de rol vuelve a montar la
 * app: lo que estaba abierto era de la otra.
 */
function Choice({ label, detail, selected, onPress }: { label: string; detail?: string; selected: boolean; onPress: () => void }) {
  return (
    <VahoPressable
      role="radio"
      aria-checked={selected}
      accessibilityState={{ selected, checked: selected }}
      onPress={onPress}
      className="min-h-12 flex-row items-center gap-3 px-card py-2"
      pressedClassName="active:bg-muted"
    >
      <View className="flex-1 gap-0.5">
        <Text weight={selected ? "semibold" : "normal"}>{label}</Text>
        {detail ? <Text variant="caption">{detail}</Text> : null}
      </View>
      {selected ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
    </VahoPressable>
  );
}

function Door({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <VahoPressable accessibilityRole="button" onPress={onPress} className="min-h-12 flex-row items-center gap-3 px-card py-2" pressedClassName="active:bg-muted">
      <ThemaIcon name={icon} tone="muted" />
      <Text className="flex-1">{label}</Text>
      <ThemaIcon name="chevronRight" size="sm" tone="muted" />
    </VahoPressable>
  );
}

/** Una hoja no se abre sobre otra: la cuenta se cierra antes. */
const leaveTo = (open: () => void) => {
  router.back();
  open();
};

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="eyebrow" className="px-card">
        {title}
      </Text>
      <View className="overflow-hidden rounded-2xl bg-card">{children}</View>
    </View>
  );
}

export default function AccountScreen() {
  const { status, user, access, branch, branches, branchesFailed, retryBranches, viewableRoles, setBranch, setRole, signOut: closeSession } = useSession();

  const openFeedback = useFeedbackEntry();

  const changeBranch = (id: string) => {
    if (id === branch?.id) return;
    haptic("selection");
    router.back();
    setBranch(id);
  };
  const changeRole = (role: TeamRole) => {
    if (role === access.role) return;
    haptic("selection");
    router.back();
    setRole(role);
  };
  const signOut = async () => {
    const ok = await confirm({ title: "¿Cerrar sesión?", message: "Para volver tendrás que escribir tu celular y el código.", confirmLabel: "Cerrar sesión", destructive: true });
    if (!ok) return;
    // En la doc no hay sesión que cerrar.
    if (status === "authenticated") closeSession();
    else toast("Sesión cerrada (demo)");
  };

  return (
    <ScrollView className="flex-1 bg-background" contentContainerClassName="gap-section p-page pb-10">
      <View className="flex-row items-center gap-3">
        <Avatar name={user.name} src={user.avatarUrl} size="lg" />
        <View className="flex-1 gap-0.5">
          <Heading level={3}>{user.name}</Heading>
          <Text variant="muted">
            {[ROLE_LABEL[access.role], branch?.name].filter(Boolean).join(" · ")}
          </Text>
        </View>
      </View>

      {access.previewing ? <Alert title={`Ves la app como ${ROLE_LABEL[access.role].toLowerCase()}`}>Es solo para mirar: aquí no se guarda ningún cambio.</Alert> : null}

      {branchesFailed ? (
        <Alert tone="warning" title="No pudimos traer tus sucursales" action={<Button size="sm" variant="outline" onPress={retryBranches}>Intentar de nuevo</Button>} />
      ) : !branch ? (
        <Skeleton width="100%" height={96} />
      ) : branches.length > 1 ? (
        <Group title="Sucursal">
          {branches.map((item, index) => (
            <View key={item.id} className={cn(index > 0 && "border-t border-border/60")}>
              <Choice label={item.name} detail={item.city} selected={item.id === branch.id} onPress={() => changeBranch(item.id)} />
            </View>
          ))}
        </Group>
      ) : null}

      {viewableRoles.length > 1 ? (
        <Group title="Ver la app como">
          {viewableRoles.map((role, index) => (
            <View key={role} className={cn(index > 0 && "border-t border-border/60")}>
              <Choice label={ROLE_LABEL[role]} detail={index === 0 ? "Tu rol" : undefined} selected={role === access.role} onPress={() => changeRole(role)} />
            </View>
          ))}
        </Group>
      ) : null}

      <Group title="Pendiente y ayuda">
        <Door icon="queue" label="Procesos" onPress={() => leaveTo(() => router.push("/procesos"))} />
        <View className="border-t border-border/60">
          <Door icon="feedback" label="Contar algo" onPress={() => leaveTo(() => void openFeedback({ context: "Cuenta", capture: false }))} />
        </View>
      </Group>

      <View className="overflow-hidden rounded-2xl bg-card">
        <VahoPressable role="button" onPress={signOut} className="min-h-12 flex-row items-center px-card" pressedClassName="active:bg-muted">
          <Text className="text-destructive" weight="medium">
            Cerrar sesión
          </Text>
        </VahoPressable>
      </View>
    </ScrollView>
  );
}
