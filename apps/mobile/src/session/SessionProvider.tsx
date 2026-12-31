import AsyncStorage from "@react-native-async-storage/async-storage";
import { useQueryClient } from "@tanstack/react-query";
import * as React from "react";

import { buildAccess, canViewAs, TEAM_ROLES, teamRoleFromSession, type Access } from "@/features/access/access";
import { mobileTabsFor, type MobileTab } from "@/features/access/mobileTabs";
import type { AuthUser, OtpVerify } from "@/features/auth/types";
import { isClipperReady } from "~/agent/clipperAccess";
import { apiAuth } from "~/data/api";
import { isEmbedded } from "~/embed/embed";
import { clearProcesses } from "~/vaho/app-shell/processStore";
import { chatStorageKey } from "~/vaho/chat/deviceChatStore";
import { claimBiometrics } from "~/vaho/device/biometrics";
import { toast } from "~/vaho/feedback/toast";
import { useVahoTheme } from "~/vaho/theme";
import { clearAgendaWidget } from "~/vaho/widgets/homeWidget";

import { authApi } from "./authApi";
import { DEMO_BRANCHES, DEMO_USER } from "./demoSession";
import { clearSession, readSession, saveSession } from "./tokenVault";
import { NO_ACTIVE_BRANCH, useBranchList, type Branch } from "./useBranchList";

export type { Branch };
export type TeamRole = Access["role"];

export const ROLE_LABEL: Readonly<Record<TeamRole, string>> = {
  owner: "Dueño",
  admin: "Administración",
  recepcion: "Recepción",
  "barbero-comision": "Barbero por comisión",
  "barbero-renta": "Barbero en renta",
};

/**
 * `loading`: se está leyendo lo guardado. `demo`: las piezas en la doc, sin servidor. Con `anonymous` hay
 * valores de demo para las piezas sueltas, pero las pantallas del producto no se abren (`_layout.tsx`).
 */
export type SessionStatus = "loading" | "anonymous" | "authenticated" | "demo";

interface Session {
  status: SessionStatus;
  user: AuthUser;
  access: Access;
  tabs: readonly MobileTab[];
  /** `null` mientras no han llegado. */
  branch: Branch | null;
  branches: readonly Branch[];
  /** Por qué no hay sucursal: no se pudieron traer, o ninguna está activa. `null` si la hay o viene en camino. */
  branchError: unknown;
  retryBranches: () => Promise<unknown>;
  /** Los roles que puede mirar («Ver como»), con el suyo primero. Uno solo: no hay nada que elegir. */
  viewableRoles: readonly TeamRole[];
  /** De quién son los datos: va en la clave de toda consulta, para que un rol no lea la caché de otro. */
  scopeKey: string;
  /** Cambia cuando cambia lo que la navegación tiene que volver a montar. */
  sessionKey: string;
  /** Entró con el código ahora, no con la sesión guardada. */
  justSignedIn: boolean;
  /** La sesión se cerró sola (venció, o la cerraron desde otro lado). */
  expired: boolean;
  /** El celular con el que entrar de nuevo, si salió para usar el código. */
  phoneHint: string;
  signIn: (body: OtpVerify) => Promise<void>;
  signOut: (options?: { keepPhone?: boolean }) => void;
  setRole: (role: TeamRole) => void;
  setBranch: (id: string) => void;
}

const SessionContext = React.createContext<Session | null>(null);

const roleOf = (user: AuthUser): TeamRole => user.teamRole ?? teamRoleFromSession(user.role);

interface Account {
  token: string;
  user: AuthUser;
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const accent = useVahoTheme().theme.colors.primary;
  const [account, setAccount] = React.useState<Account | null>(null);
  const [restored, setRestored] = React.useState(isEmbedded);
  const [viewAs, setViewAs] = React.useState<TeamRole | null>(null);
  const [branchId, setBranch] = React.useState<string | null>(null);
  const [entry, setEntry] = React.useState({ justSignedIn: false, expired: false, phoneHint: "" });
  // Lo que leen las peticiones: tiene que valer en el momento de salir, no en el siguiente pintado.
  const live = React.useRef<{ token: string | null; viewAs: TeamRole | null }>({ token: null, viewAs: null });

  const close = React.useCallback(
    (next: { expired?: boolean; phoneHint?: string }) => {
      live.current = { token: null, viewAs: null };
      setAccount(null);
      setViewAs(null);
      setBranch(null);
      setEntry({ justSignedIn: false, expired: next.expired ?? false, phoneHint: next.phoneHint ?? "" });
      void queryClient.cancelQueries();
      queryClient.clear();
      clearProcesses();
      clearAgendaWidget(accent);
      clearSession().catch(() => toast.error("No pudimos borrar tu sesión de este teléfono", { description: "Vuelve a entrar y ciérrala otra vez." }));
    },
    [queryClient, accent],
  );

  React.useLayoutEffect(() => {
    apiAuth.getToken = () => live.current.token;
    apiAuth.getViewAs = () => live.current.viewAs;
    apiAuth.onUnauthorized = () => {
      if (live.current.token) close({ expired: true });
    };
    return () => {
      apiAuth.getToken = () => null;
      apiAuth.getViewAs = undefined;
      apiAuth.onUnauthorized = undefined;
    };
  }, [close]);

  /** Guarda al día quién es. No poder guardarlo no impide usar la app: solo habrá que entrar otra vez. */
  const remember = React.useCallback((next: Account) => {
    live.current = { ...live.current, token: next.token };
    setAccount(next);
    saveSession(next).catch(() => undefined);
  }, []);

  // Se entra con lo guardado y se confirma después: sin conexión, la app abre igual. Solo un 401 cierra.
  React.useEffect(() => {
    if (isEmbedded) return;
    let alive = true;
    void readSession().then((saved) => {
      if (!alive) return;
      if (saved) {
        live.current = { token: saved.token, viewAs: null };
        setAccount(saved);
        authApi.me().then(
          (user) => {
            if (alive && live.current.token === saved.token) remember({ token: saved.token, user });
          },
          () => undefined,
        );
      }
      setRestored(true);
    });
    return () => {
      alive = false;
    };
  }, [remember]);

  const isDemo = !account;
  const branchQuery = useBranchList(account?.user.id ?? null);

  const value = React.useMemo<Session>(() => {
    const user = account?.user ?? DEMO_USER;
    const ownRole = roleOf(user);
    const role = viewAs && canViewAs(ownRole, viewAs) ? viewAs : ownRole;
    const previewing = role !== ownRole;
    // Mirando como otro rol, la persona es la de ejemplo de ese rol; si no, quien entró.
    const access = buildAccess({ role, previewing: previewing && !isDemo, ...(!previewing && user.memberId ? { member: { id: user.memberId, name: user.name } } : {}) });
    const branches = isDemo ? DEMO_BRANCHES : (branchQuery.data ?? []);
    const scopeKey = `${user.id}:${role}`;
    const status: SessionStatus = account ? "authenticated" : isEmbedded ? "demo" : restored ? "anonymous" : "loading";
    return {
      status,
      user,
      access,
      tabs: mobileTabsFor(access).filter((tab) => tab.id !== "clipper" || isClipperReady(status)),
      branches,
      branch: branches.find((item) => item.id === branchId) ?? branches[0] ?? null,
      branchError: isDemo || branches.length > 0 ? null : branchQuery.data ? NO_ACTIVE_BRANCH : branchQuery.error,
      retryBranches: () => branchQuery.refetch(),
      viewableRoles: [ownRole, ...TEAM_ROLES.filter((item) => item !== ownRole && canViewAs(ownRole, item))],
      scopeKey,
      sessionKey: `${account ? "in" : "out"}:${scopeKey}:${branchId ?? ""}`,
      ...entry,
      signIn: async (body) => {
        const { accessToken, user: person } = await authApi.verifyCode(body);
        await claimBiometrics(person.id).catch(() => undefined);
        setEntry({ justSignedIn: true, expired: false, phoneHint: "" });
        remember({ token: accessToken, user: person });
      },
      signOut: ({ keepPhone = false } = {}) => {
        if (!account) return;
        // Sale con el token puesto; no se espera: salir tiene que funcionar sin conexión.
        authApi.logout().catch(() => undefined);
        if (!keepPhone) AsyncStorage.removeItem(chatStorageKey(user.id)).catch(() => undefined);
        close({ phoneHint: keepPhone ? user.phone : "" });
      },
      setRole: (next) => {
        if (!canViewAs(ownRole, next)) return;
        const target = next === ownRole ? null : next;
        live.current = { ...live.current, viewAs: account ? target : null };
        setViewAs(target);
      },
      setBranch,
    };
  }, [account, isDemo, restored, viewAs, branchId, entry, branchQuery, close, remember]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const session = React.useContext(SessionContext);
  if (!session) throw new Error("useSession va dentro de <SessionProvider>");
  return session;
}
