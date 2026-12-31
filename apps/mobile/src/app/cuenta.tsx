import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { BranchAlert } from "~/session/BranchAlert";
import { ROLE_LABEL, useSession, type TeamRole } from "~/session/SessionProvider";
import { Avatar } from "~/vaho/data-display";
import { Alert, Skeleton, toast } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem, ListSection } from "~/vaho/lists";
import { goBack } from "~/vaho/navigation";
import { confirm, ScreenScroll } from "~/vaho/overlays";
import { Button, VahoPressable } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { Heading, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * La cuenta (account-menu en el teléfono, ola A): una hoja, no un menú. La sucursal y el rol van cada uno en
 * su fila, y cada fila abre su lista en la misma hoja, como en la web (`AccountSheet`). Cambiar de sucursal o de rol vuelve a montar la
 * app: lo que estaba abierto era de la otra.
 */
function Choice({ label, detail, selected, onPress, separator }: { label: string; detail?: string; selected: boolean; onPress: () => void; separator?: boolean }) {
  return (
    <VahoPressable
      role="radio"
      aria-checked={selected}
      accessibilityState={{ selected, checked: selected }}
      onPress={onPress}
      className="pl-card"
      pressedClassName="active:bg-muted"
    >
      <View className={cn("min-h-12 flex-row items-center gap-3 py-2 pr-card", separator !== false && "border-b border-border/60")}>
        <View className="flex-1 gap-0.5">
          <Text weight={selected ? "semibold" : "normal"}>{label}</Text>
          {detail ? <Text variant="caption">{detail}</Text> : null}
        </View>
        {selected ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
      </View>
    </VahoPressable>
  );
}

/** La sucursal o el rol de ahora. Con uno solo se lee, pero no hay nada que cambiar. */
function ContextRow({ icon, title, description, canChange, onPress }: { icon: "building" | "users"; title: string; description: string; canChange: boolean; onPress: () => void }) {
  return <ListItem leading={<ThemaIcon name={icon} />} title={title} description={description} separator={false} accessory={canChange ? "chevron" : "none"} onPress={canChange ? onPress : undefined} />;
}

type AccountPage = "home" | "branches" | "roles";
const TITLES: Readonly<Record<AccountPage, string>> = { home: "Tu cuenta", branches: "Sucursales", roles: "Ver la app como" };

export default function AccountScreen() {
  const { status, user, access, branch, branches, branchError, retryBranches, viewableRoles, setBranch, setRole, signOut: closeSession } = useSession();
  const [page, setPage] = React.useState<AccountPage>("home");

  const changeBranch = (id: string) => {
    if (id === branch?.id) return;
    haptic("selection");
    goBack();
    setBranch(id);
  };
  const { theme } = useVahoTheme();
  const changeRole = (role: TeamRole) => {
    if (role === access.role) return;
    haptic("selection");
    goBack();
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
    <>
      <Stack.Screen
        options={{
          title: TITLES[page],
          headerLeft:
            page === "home"
              ? undefined
              : () => (
                  <Button variant="ghost" size="sm" onPress={() => setPage("home")}>
                    Volver
                  </Button>
                ),
        }}
      />
      <ScreenScroll scrollKey={page} style={{ backgroundColor: theme.colors.background }} contentContainerStyle={{ gap: theme.space.section }}>
        {page === "branches" ? (
          <ListSection>
            {branches.map((item, index) => (
              <Choice key={item.id} label={item.name} detail={item.city} selected={item.id === branch?.id} onPress={() => changeBranch(item.id)} separator={index < branches.length - 1} />
            ))}
          </ListSection>
        ) : page === "roles" ? (
          <ListSection>
            {viewableRoles.map((role, index) => (
              <Choice key={role} label={ROLE_LABEL[role]} detail={index === 0 ? "Tu rol" : undefined} selected={role === access.role} onPress={() => changeRole(role)} separator={index < viewableRoles.length - 1} />
            ))}
          </ListSection>
        ) : (
          <>
            <View className="flex-row items-center gap-3">
              <Avatar name={user.name} src={user.avatarUrl} size="lg" />
              <View className="flex-1 gap-0.5">
                <Heading level={3}>{user.name}</Heading>
                {user.email ? <Text variant="muted">{user.email}</Text> : null}
              </View>
            </View>

            {access.previewing ? <Alert title={`Ves la app como ${ROLE_LABEL[access.role].toLowerCase()}`}>Es solo para mirar: aquí no se guarda ningún cambio.</Alert> : null}

            {branchError ? (
              <BranchAlert error={branchError} onRetry={retryBranches} />
            ) : !branch ? (
              <Skeleton width="100%" height={56} />
            ) : (
              <ListSection>
                <ContextRow icon="building" title={branch.name} description="Sucursal" canChange={branches.length > 1} onPress={() => setPage("branches")} />
              </ListSection>
            )}

            <ListSection>
              <ContextRow icon="users" title={ROLE_LABEL[access.role]} description="Rol" canChange={viewableRoles.length > 1} onPress={() => setPage("roles")} />
            </ListSection>

            <ListSection>
              <VahoPressable role="button" onPress={signOut} className="min-h-12 flex-row items-center px-card" pressedClassName="active:bg-muted">
                <Text tone="negative" weight="medium">
                  Cerrar sesión
                </Text>
              </VahoPressable>
            </ListSection>
          </>
        )}
      </ScreenScroll>
    </>
  );
}
