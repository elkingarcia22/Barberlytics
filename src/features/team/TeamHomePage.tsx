import * as React from "react";
import { useNavigate } from "react-router";
import { ArrowUpNarrowWide } from "@/icons/glyphs/ArrowUpNarrowWide";
import { BellRing } from "@/icons/glyphs/BellRing";
import { CalendarCheck } from "@/icons/glyphs/CalendarCheck";
import { Layers } from "@/icons/glyphs/Layers";
import { ListOrdered } from "@/icons/glyphs/ListOrdered";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plane } from "@/icons/glyphs/Plane";
import { ToggleRight } from "@/icons/glyphs/ToggleRight";
import { Upload } from "@/icons/glyphs/Upload";
import { UserMinus } from "@/icons/glyphs/UserMinus";
import { UserPlus } from "@/icons/glyphs/UserPlus";
import { Users } from "@/icons/glyphs/Users";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { MetricDial, MetricRing, SparklineChart } from "@/components/charts";
import { AttentionCenter, EmptyState, LoadingRegion } from "@/components/feedback";
import { DataListActionRail, ScreenHeaderActions, type RailActionSpec } from "@/components/action-rail";
import { CreateMemberDrawer } from "./CreateMemberDrawer";
import { ActivateTeamDrawer } from "./ActivateTeamDrawer";
import { ImportMembersDrawer } from "./ImportMembersDrawer";
import { ConfirmDialog } from "@/components/overlays";
import { toast } from "sonner";
import { useCompactViewport } from "@/lib/viewport";
import { describeError } from "@/lib/api";
import { ShellRailSlot } from "@/components/app-shell";
import { DataListBlock, DataListViews, FilterTiles, MetricSummary, ModuleShell } from "@/components/blocks";
import type { TableActionsPlacement } from "@/components/data-display/table-config";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { TableShell } from "@/components/data-display/TableShell";
import { useLocale } from "@/i18n";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useAccess } from "@/features/access";
import { useBranchCurrency } from "@/features/branches";
import { useBranchId } from "./teamUtils";
import { creatableRoles, managesRole, seesBarberMoney, seesManagers } from "./teamAccess";
import { useDeactivateMembers, useMembersQuery, useRemindMembers, useUpdateMember } from "./queries";
import { sortTeam, teamListRows, type TeamListRow, type TeamSort } from "./teamList";
import { teamListCells, teamListColumns } from "./teamListColumns";
import { TeamPersonAvatar } from "./teamShared";
import {
  ALL_ROLES,
  IDLE_OCCUPANCY,
  ROLE_BY_ID,
  TEAM_ROLES,
  TEAM_STATUS_KEYS,
  alertsForRole,
  branchName,
  formatRowDate,
  membersOfRole,
  teamCells,
  teamMetrics,
  type TeamRoleFilter,
  type TeamSnapshot,
} from "./teamHome";
import { useTeamHome, type AbsenceKind } from "./workforce";

/** Por qué quedó un turno sin cubrir, según la ausencia que lo causó. */
const SHIFT_REASON_KEYS: Readonly<Record<AbsenceKind, AppMessageKey>> = { vacation: "team.shifts.reason.vacation", sick: "team.shifts.reason.sick", personal: "team.shifts.reason.personal" };

const PAGE_SIZE = 10;

/**
 * Lo que se puede hacer con el equipo, declarado una vez con su ámbito. Sin
 * nadie marcado son las de la pantalla; con una persona entran las suyas, y
 * con varias se caen las que solo valen para una.
 *
 * Las de pantalla van en tres pesos, porque no se usan ni de lejos igual de
 * seguido: dar de alta a alguien es lo de todas las semanas y se lleva la
 * principal; el orden en que salen los barberos se retoca cada vez que entra
 * o sale alguien y se queda a la vista; los niveles, la regla del
 * agendamiento sin preferencia y el alta del equipo en la sucursal se tocan
 * al montar la barbería y después casi nunca, así que se pliegan en «más
 * acciones» en vez de competir por sitio.
 *
 * Sumar gente tiene dos caminos y van juntos: uno a la vez con la principal,
 * varios de una carga con «Cargar miembros» justo a su lado —es la misma
 * decisión con otro volumen, no una configuración aparte, así que no se
 * pliega con las de «más acciones»—.
 */
interface TeamHomeHandlers {
  sortBarbers: () => void;
  createLevel: () => void;
  walkInOrder: () => void;
  enableInBranch: () => void;
  createMember: () => void;
  edit: () => void;
  schedule: () => void;
  absences: () => void;
  bulkImport: () => void;
  remind: () => void;
  deactivate: () => void;
  activate: () => void;
}

/** Qué casilla de la matriz abre cada acción; las que no salen aquí no se ofrecen. */
type TeamActionId = "absences" | "sort-barbers" | "create-level" | "walk-in-order" | "enable-in-branch" | "bulk-import" | "create-member" | "edit" | "schedule" | "remind" | "deactivate" | "activate";

/** Con una sola persona marcada, cuál de las dos toca según cómo está, y por qué no se puede si no se puede. */
interface StatusAction {
  id: "activate" | "deactivate";
  blockedReason: string | null;
}

function railActions(t: (key: AppMessageKey) => string, on: TeamHomeHandlers, allowed: (id: TeamActionId) => boolean, status: StatusAction): readonly RailActionSpec[] {
  const all: readonly (RailActionSpec & { id: TeamActionId })[] = [
    { id: "absences", label: t("team.action.absences"), icon: <Plane className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: on.absences },
    { id: "sort-barbers", label: t("team.action.sortBarbers"), icon: <ArrowUpNarrowWide className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: on.sortBarbers },
    { id: "create-level", label: t("team.action.createLevel"), icon: <Layers className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: on.createLevel },
    { id: "walk-in-order", label: t("team.action.walkInOrder"), icon: <ListOrdered className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: on.walkInOrder },
    { id: "enable-in-branch", label: t("team.action.enableInBranch"), icon: <ToggleRight className="size-5" strokeWidth={2} />, scope: ["screen"], overflow: true, onSelect: on.enableInBranch },
    { id: "bulk-import", label: t("team.action.bulkImport"), icon: <Upload className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: on.bulkImport },
    { id: "create-member", label: t("team.action.createMember"), icon: <UserPlus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: on.createMember },
    { id: "edit", label: t("action.edit"), icon: <Pencil className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: on.edit },
    { id: "schedule", label: t("team.action.schedule"), icon: <CalendarCheck className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: on.schedule },
    { id: "remind", label: t("team.action.remind"), icon: <BellRing className="size-5" strokeWidth={2} />, scope: ["single", "bulk"], countInLabel: true, onSelect: on.remind },
    { id: "deactivate", label: t("team.action.deactivate"), icon: <UserMinus className="size-5" strokeWidth={2} />, scope: ["single", "bulk"], tone: "danger", countInLabel: true, blockedReason: status.blockedReason, onSelect: on.deactivate },
    { id: "activate", label: t("teamMember.action.activate"), icon: <UserPlus className="size-5" strokeWidth={2} />, scope: ["single"], blockedReason: status.blockedReason, onSelect: on.activate },
  ];
  // Activar y desactivar son la misma acción vista desde los dos lados: sale la que cambia algo.
  return all.filter((action) => allowed(action.id) && (action.id === "activate" || action.id === "deactivate" ? action.id === status.id : true));
}

/** Un tono y un icono por métrica, en el orden del pulso. */
const METRIC_TONES = ["brand", "warning", "positive"] as const;
const METRIC_ICONS = ["calendar", "chart", "users"] as const;


/**
 * El home de equipo.
 *
 * Es el mismo molde que el home de procesos —de qué partir, cómo va, qué
 * necesita una mano y la lista con todo—, con dos diferencias de fondo:
 *
 * 1. Arriba no hay plantillas. A un equipo no se le «empieza desde una
 *    plantilla»: lo que se quiere de un vistazo es **quién es quién**, así que
 *    esa fila la ocupa el reparto por rol, y además filtra la lista.
 * 2. Todo lo demás cuelga del rol. Las columnas que aplican, lo que se le
 *    liquida a cada quien y sobre todo los avisos: la renta solo la debe quien
 *    alquila su silla, la caja solo la cuadra quien cobra.
 *
 * Los datos son los de `teamHome.tsx`, deterministas y sin backend; al
 * conectarla se sustituye ese módulo por la consulta de la sucursal activa.
 */
export function TeamHomePage() {
  const compact = useCompactViewport();
  const t = useAppT();
  const navigate = useNavigate();
  const { current, formatNumber } = useLocale();

  const formatCount = React.useCallback((value: number) => formatNumber(value), [formatNumber]);
  const currency = useBranchCurrency();
  const formatMoney = React.useCallback(
    (value: number) => formatNumber(value, { style: "currency", currency, maximumFractionDigits: 0 }),
    [formatNumber, currency]
  );
  const formatPercent = React.useCallback(
    (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`,
    [formatNumber]
  );
  const formatDelta = React.useCallback(
    (value: number, unit: "percent" | "count") =>
      `${value > 0 ? "+" : "−"}${formatNumber(Math.abs(value), { maximumFractionDigits: 1 })}${unit === "percent" ? " pp" : ""}`,
    [formatNumber]
  );

  const branchId = useBranchId();
  /* Quien mira decide qué se ofrece: el barbero por comisión ve al equipo en
     lectura —sin acciones, sin gerentes, sin dinero ni contactos de colegas—;
     el administrador no ve al dueño ni el dinero de los barberos. */
  const access = useAccess();
  const manages = access.can("team", "edit");
  const money = seesBarberMoney(access);
  const visibleRoles = React.useMemo(
    () => TEAM_ROLES.filter((spec) => (seesManagers(access) || spec.scope === "chair") && (access.role === "owner" || spec.id !== "owner")),
    [access]
  );
  const allowAction = React.useCallback(
    (id: TeamActionId): boolean => {
      switch (id) {
        // Todos piden sus ausencias; quien gestiona, además, las aprueba.
        case "absences":
          return true;
        case "sort-barbers":
          return access.can("barber-order", "edit");
        case "create-level":
          return access.can("levels", "create");
        case "walk-in-order":
          return access.can("lineup", "edit");
        case "bulk-import":
        case "create-member":
          return creatableRoles(access).length > 0;
        case "activate":
        case "deactivate":
          return access.can("team", "delete");
        default:
          return access.can("team", "edit");
      }
    },
    [access]
  );
  const showContact = React.useCallback((row: { id: string }) => manages || row.id === access.member?.id, [manages, access.member]);
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [drawer, setDrawer] = React.useState<"create" | "activate" | "import" | null>(null);
  const [confirmDeactivate, setConfirmDeactivate] = React.useState<readonly string[] | null>(null);
  const remind = useRemindMembers();
  const deactivate = useDeactivateMembers();
  const updateMember = useUpdateMember();
  const [confirmActivate, setConfirmActivate] = React.useState<string | null>(null);
  const sendReminders = React.useCallback(
    (ids: readonly string[]) =>
      remind.mutate(ids, {
        onSuccess: (result) => {
          const skipped = result.skipped.length ? t("team.remind.skipped", { count: result.skipped.length }) : undefined;
          if (result.sent > 0) toast.success(t("team.remind.sent", { count: result.sent }), { description: [result.simulated ? t("team.remind.simulated") : null, skipped].filter(Boolean).join(" ") || undefined });
          else toast.info(t("team.remind.none"), { description: skipped });
          setSelected(new Set());
        },
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }),
    [remind, t]
  );
  /* Las fotos vienen con el equipo de la API (todas las sucursales); mientras
     llega, o si falla, cada fila enseña las iniciales. */
  const membersQuery = useMembersQuery(branchId, true);
  /* Con una persona marcada, su estado decide si se ofrece activar o desactivar. A uno mismo o a quien no se
     gestiona no se le cambia (el servidor tampoco deja): la acción se ve apagada y dice por qué. */
  const statusAction = React.useMemo<StatusAction>(() => {
    const person = selected.size === 1 ? membersQuery.data?.items.find((item) => selected.has(item.id)) : undefined;
    if (!person) return { id: "deactivate", blockedReason: null };
    const blocked = person.id === access.member?.id ? t("team.status.blockedSelf") : managesRole(access, person.role) ? null : t("team.status.blockedRole");
    return { id: person.status === "inactive" ? "activate" : "deactivate", blockedReason: blocked };
  }, [access, membersQuery.data, selected, t]);
  /* Las acciones de la barra llevan a las pantallas del módulo: la ficha, el
     orden, los niveles, la fila y la activación por sucursal. */
  const actions = React.useMemo(() => {
    const single = [...selected][0];
    return railActions(t, {
      sortBarbers: () => navigate("/usuarios/orden"),
      createLevel: () => navigate("/usuarios/niveles"),
      walkInOrder: () => navigate("/usuarios/fila"),
      absences: () => navigate("/usuarios/ausencias"),
      enableInBranch: () => setDrawer("activate"),
      createMember: () => setDrawer("create"),
      edit: () => single && navigate(`/usuarios/miembros/${single}?editar=1`),
      schedule: () => single && navigate(`/calendario?equipo=${single}`),
      bulkImport: () => setDrawer("import"),
      remind: () => sendReminders([...selected]),
      deactivate: () => setConfirmDeactivate([...selected]),
      activate: () => single && setConfirmActivate(single),
    }, allowAction, statusAction);
  }, [allowAction, navigate, selected, sendReminders, statusAction, t]);
  const selectable = actions.some((action) => action.scope.includes("single") || action.scope.includes("bulk"));
  const deactivateTarget = confirmDeactivate?.length === 1 ? membersQuery.data?.items.find((item) => item.id === confirmDeactivate[0]) : undefined;
  const activateTarget = membersQuery.data?.items.find((item) => item.id === confirmActivate);
  const activateName = activateTarget ? `${activateTarget.firstName} ${activateTarget.lastName}` : "";
  const deactivateName = deactivateTarget ? `${deactivateTarget.firstName} ${deactivateTarget.lastName}` : null;
  const avatarOf = React.useMemo(() => {
    const byId = new Map((membersQuery.data?.items ?? []).map((item) => [item.id, item.avatarUrl] as const));
    return (id: string) => byId.get(id) ?? null;
  }, [membersQuery.data]);
  const baseCells = React.useMemo(
    () => teamCells(t, { intlLocale: current.intl, formatCount, formatMoney, avatarOf, showContact }),
    [t, current.intl, formatCount, formatMoney, avatarOf, showContact]
  );

  const [tab, setTab] = React.useState("equipo");
  const teamViews = [
    { id: "equipo", label: t("team.tab.people"), icon: <Users /> },
    ...(manages ? [{ id: "turnos", label: t("team.tab.shifts"), icon: <CalendarCheck /> }] : []),
  ];
  const [role, setRole] = React.useState<TeamRoleFilter>(ALL_ROLES);
  /* Lo decide quien mira, desde el panel de configuración de la tabla; la
     pantalla solo necesita saberlo para no repetir las acciones en el rail. */
  const [actionsPlacement, setActionsPlacement] = React.useState<TableActionsPlacement>("rail");
  const railOwnsActions = actionsPlacement === "rail";
  const clearSelection = () => setSelected(new Set());

  /* El rol puesto manda sobre toda la pantalla, no solo sobre la lista: de él
     salen las filas, el pulso de arriba y los avisos. El pulso porque a quien
     no corta enseñarle «ocupación de sillas» sería enseñarle un cero —lo
     suyo es cómo va su equipo—, y los avisos porque cada rol solo puede
     resolver los que le tocan. */
  const visibleIds = React.useMemo(() => new Set<string>(visibleRoles.map((spec) => spec.id)), [visibleRoles]);
  /* La portada sale de la agenda de la sucursal (`/team/home`): personas, turnos sin cubrir por
     ausencias y la serie real de las últimas semanas. Mientras llega, vacía. */
  const home = useTeamHome(branchId);
  /* Mientras llega la portada no hay ceros ni lista vacía: cada bloque enseña su silueta. */
  const homeLoading = home.isPending;
  const snapshot = React.useMemo<TeamSnapshot>(
    () => ({
      members: home.data?.members ?? [],
      openShifts: (home.data?.openShifts ?? []).map((shift) => ({ ...shift, reasonKey: SHIFT_REASON_KEYS[shift.reason] })),
      series: home.data?.series,
    }),
    [home.data]
  );
  const everyone = React.useMemo(() => snapshot.members.filter((member) => visibleIds.has(member.role)), [snapshot, visibleIds]);
  const pool = React.useMemo(() => membersOfRole(role, everyone), [role, everyone]);
  const metrics = React.useMemo(() => teamMetrics(role, snapshot), [role, snapshot]);
  const alerts = React.useMemo(() => alertsForRole(role), [role]);

  /* La descripción del rol elegido sube al título de la sección; en las fichas
     ocuparía una segunda línea y partiría la fila en dos. */
  const roleHint = role === ALL_ROLES ? t("team.allRolesHint") : t(ROLE_BY_ID[role].hintKey);

  /* Dos filtros y nada más: el rol de la fila de arriba y el nivel, en su columna.
     La búsqueda, las columnas, la paginación y la selección las opera
     `DataListBlock`. */
  const [level, setLevel] = React.useState<string | null>(null);
  const [sort, setSort] = React.useState<TeamSort | null>(null);
  const levels = React.useMemo(() => membersQuery.data?.levels ?? [], [membersQuery.data]);
  const listRows = React.useMemo(() => teamListRows(pool, membersQuery.data?.items ?? []), [pool, membersQuery.data]);
  const filtered = React.useMemo(
    () => sortTeam(level === null ? listRows : listRows.filter((row) => row.level === level), sort, { levels, branchName }),
    [listRows, level, sort, levels]
  );
  const pickLevel = (value: string | null) => {
    setLevel(value);
    // Lo marcado puede quedar fuera de la vista, y una acción caería sobre alguien que ya no se ve.
    setSelected(new Set());
  };
  const columns = React.useMemo(() => teamListColumns(t, { money, contact: manages, rentOnly: role === "barbero-renta" }), [t, money, manages, role]);
  const cells = teamListCells(t, { base: baseCells, rows: listRows, levels, level, onLevel: pickLevel, sort, onSort: setSort });
  const levelLabel = (row: TeamListRow) => levels.find((item) => item.id === row.level)?.name;

  /* Nadie en la lista: se ofrece crear, pero solo a quien puede dar de alta a alguien de ese rol. */
  const canCreateHere = role === ALL_ROLES ? creatableRoles(access).length > 0 : creatableRoles(access).includes(role);
  const createButton = canCreateHere ? (
    <Button size="sm" onClick={() => setDrawer("create")} data-testid="team-empty-create">
      <UserPlus />
      {t("team.action.createMember")}
    </Button>
  ) : undefined;
  const isFiltering = role !== ALL_ROLES || level !== null;

  /* Cambiar de rol con un aviso puesto puede dejar la lista en blanco —«caja
     sin cerrar» no le pasa a un barbero—, así que elegir rol suelta el aviso. */
  const pickRole = (value: string) => {
    setRole(value as TeamRoleFilter);
    setLevel(null);
    setTab("equipo");
  };

  return (
    <ModuleShell
      breadcrumbs={[t("team.title")]}
      title={t("team.title")}
      description={t("team.description")}
      phoneDescription={false}
      actions={railOwnsActions ? undefined : <ScreenHeaderActions actions={actions} moreLabel={t("action.more")} />}
    >
      {/* Donde el home de procesos ofrece plantillas, aquí va el reparto por
          rol: es lo primero que se quiere saber de un equipo y de paso filtra
          la lista de abajo. */}
      <FilterTiles
        className="mb-section"
        title={t("team.roles")}
        label={t("team.rolesAria")}
        hint={roleHint}
        items={[
          { value: ALL_ROLES, label: t("team.allRoles"), count: homeLoading ? undefined : everyone.length, icon: Users },
          ...visibleRoles.map((spec) => ({ value: spec.id, label: t(spec.shortKey), count: homeLoading ? undefined : snapshot.members.filter((member) => member.role === spec.id).length, icon: spec.icon })),
        ]}
        value={role}
        onChange={pickRole}
        testId="team-roles"
      />

      {/* El pulso y los avisos son para quien gestiona al equipo: un colega no
          tiene nada que resolver en la agenda de los demás. */}
      {manages && (
        <React.Suspense fallback={<MetricSummary phone="none" loading className="mb-section" label={t("team.metricsAria")} items={metrics.map((metric, index) => ({ label: t(metric.labelKey), tone: METRIC_TONES[index], icon: METRIC_ICONS[index] }))} />}>
          <MetricSummary phone="none"
            className="mb-section"
            label={t("team.metricsAria")}
            loading={homeLoading}
            items={metrics.map((metric, index) => {
              const delta = Math.round((metric.value - metric.previous) * 10) / 10;
              const label = t(metric.labelKey);
              const value = metric.unit === "percent" ? formatPercent(metric.value) : formatCount(metric.value);
              return {
                label,
                value,
                delta,
                deltaLabel: formatDelta(delta, metric.unit),
                /* Un turno sin cubrir menos es una buena noticia aunque el delta baje: ahí el signo miente. */
                deltaTone: metric.lowerIsBetter && delta !== 0 ? (delta < 0 ? "positive" : "negative") : undefined,
                caption: t("team.metric.caption", { count: metric.basis }),
                hint: t(metric.hintKey),
                tone: METRIC_TONES[index],
                icon: METRIC_ICONS[index],
                chartPlacement: index === 1 ? "bottom" : "side",
                chart:
                  index === 0 ? (
                    <MetricRing value={metric.value} ariaLabel={`${label}: ${value}`} />
                  ) : index === 1 ? (
                    <SparklineChart data={[...metric.series]} height={44} />
                  ) : (
                    <MetricDial value={metric.value} ariaLabel={`${label}: ${value}`} />
                  ),
              };
            })}
          />
        </React.Suspense>
      )}

      {/* Lo que hay por atender en el equipo: las ausencias por aprobar y un tema por cosa que alguien tiene que
          resolver hoy (cada uno dice a qué roles le pasa). Cada tema abre sus personas en un panel; no filtra la lista. */}
      {manages && homeLoading && (
        <LoadingRegion
          className="mb-section flex shrink-0 items-center gap-3 rounded-2xl border border-border/60 bg-surface py-3 pl-5 pr-3.5 shadow-card"
        >
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className="h-3.5 w-48 max-w-full" />
            <Skeleton className="h-3 w-72 max-w-full" />
          </div>
          <Skeleton className="h-4 w-16" />
        </LoadingRegion>
      )}
      {manages && !homeLoading && (
        <AttentionCenter
          className="mb-section shrink-0"
          label={t("team.alert.aria")}
          calmTitle={t("team.alert.calmTitle")}
          calmDetail={t("team.alert.calmDetail")}
          topics={[
            // Las ausencias van primero: bloquean la agenda de esos días hasta que alguien decida.
            { id: "absences", icon: Plane, label: t("team.absence.topic"), hint: t("team.absence.pendingHint"), count: home.data?.pendingAbsences ?? 0, tone: "warning" as const, onOpen: () => navigate("/usuarios/ausencias") },
            ...alerts.map((item) => {
              const cases = pool.filter((member) => item.matches(member, snapshot));
              const roles = item.roles.map((id) => t(ROLE_BY_ID[id].shortKey)).join(" · ");
              const appliesTo = item.scope === "managed" ? "team.alert.managedBy" : "team.alert.appliesTo";
              return {
                id: item.id,
                icon: item.icon,
                label: t(item.labelKey),
                hint: `${t(item.hintKey, { min: IDLE_OCCUPANCY })} ${t(appliesTo, { roles })}`,
                count: cases.length,
                tone: item.tone,
                cases: cases.map((member) => ({
                  id: member.id,
                  title: member.name,
                  leading: <TeamPersonAvatar name={member.name} avatarUrl={avatarOf(member.id)} />,
                  description: `${t(ROLE_BY_ID[member.role].labelKey)} · ${branchName(member.branchId)}`,
                  onView: () => navigate(`/usuarios/miembros/${member.id}`),
                })),
              };
            }),
          ]}
          data-testid="team-attention"
        />
      )}


      {tab === "equipo" || !manages ? (
        <DataListBlock
          tableId="equipo-personas"
          hostsScreenActions
          views={teamViews}
          view={tab}
          onViewChange={setTab}
          viewsLabel={t("team.listTitle")}
          title={t("team.listTitle")}
          noun={t("team.noun")}
          searchPlaceholder={t("team.searchPlaceholder")}
          gender="f"
          rows={filtered}
          loading={homeLoading}
          columns={columns}
          cells={cells}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.name}
          searchBy={(row) => `${row.name} ${showContact(row) ? `${row.email} · ${row.phone}` : ""} · ${t(ROLE_BY_ID[row.role].labelKey)} · ${levelLabel(row) ?? ""} · ${branchName(row.branchId)}`}
          pageSize={PAGE_SIZE}
          selectable={selectable}
          selected={selected}
          onSelectedChange={setSelected}
          onActionsPlacementChange={setActionsPlacement}
          recordActions={actions}
          emptyState={<EmptyState icon="users" title={t("team.empty")} description={t("team.emptyHint")} action={createButton} />}
          noMatch={
            everyone.length === 0
              ? undefined
              : {
                  title: listRows.length === 0 ? t("team.emptyRole") : t("team.emptyFiltered"),
                  onClear: isFiltering ? () => pickRole(ALL_ROLES) : undefined,
                  // Un rol sin nadie se llena creando; una búsqueda sin resultados, no.
                  action: listRows.length === 0 ? () => createButton : undefined,
                }
          }
          /* La misma lista y la misma selección: solo cambia el dibujo. Se
             queda con quién es, dónde atiende y cómo va su agenda, que es lo
             que se busca cuando las columnas sobran. */
          renderListItem={(row, state) => (
            <ListItem
              leading={
                <span className="flex items-center gap-3">
                  {state.checkbox}
                  <TeamPersonAvatar name={row.name} avatarUrl={avatarOf(row.id)} />
                </span>
              }
              title={row.name}
              // En el teléfono, quién es y dónde: la última vez que entró está en su ficha.
              description={`${[t(compact ? ROLE_BY_ID[row.role].shortKey : ROLE_BY_ID[row.role].labelKey), levelLabel(row)].filter(Boolean).join(" · ")} · ${branchName(row.branchId)}${
                compact || row.lastActiveOffset === null ? "" : ` · ${formatRowDate(row.lastActiveOffset, current.intl)}`
              }`}
              footer={
                row.occupancy === null ? undefined : (
                  <span className="flex flex-1 items-center gap-2">
                    {t("team.performance.occupancy")}
                    <Progress value={Math.min(100, row.occupancy)} aria-hidden="true" className="h-1.5 flex-1" />
                    <span className="tabular-nums text-text-primary">{row.occupancy}%</span>
                  </span>
                )
              }
              meta={
                compact || row.occupancy === null ? null : (
                  <span className="flex items-center gap-inline">
                    <Progress value={Math.min(100, row.occupancy)} aria-hidden="true" className="h-1.5 w-20" />
                    <span className="w-10 text-right tabular-nums">{row.occupancy}%</span>
                  </span>
                )
              }
              badge={compact && row.status === "active" ? undefined : <StatusBadge status={row.status === "active" ? "active" : row.status === "invited" ? "pending" : "inactive"} label={t(TEAM_STATUS_KEYS[row.status])} />}
              actions={state.menu}
              selected={state.selected}
              onClick={compact && !state.checkbox ? () => navigate(`/usuarios/miembros/${row.id}`) : undefined}
            />
          )}
        />
      ) : (
        <TableShell title={t("team.shifts.title")} description={t("team.shifts.description")} loading={homeLoading} loadingRows={4} loadingAvatar={false}
          actions={<DataListViews views={teamViews} value={tab} onChange={setTab} label={t("team.listTitle")} />}
        >
          {compact ? (
            snapshot.openShifts.length === 0 ? (
              <p className="py-6 text-center text-sm text-text-muted">{t("team.shifts.empty")}</p>
            ) : (
              <ListItemGroup records>
                {snapshot.openShifts.map((shift) => (
                  <ListItem
                    key={shift.id}
                    title={<span className="tabular-nums">{`${formatRowDate(shift.dayOffset, current.intl)} · ${shift.slot}`}</span>}
                    description={`${branchName(shift.branchId)} · ${t("team.chair", { number: shift.chair })} · ${t(shift.reasonKey)}`}
                    onClick={() => navigate("/usuarios/ausencias?vista=turnos")}
                  />
                ))}
              </ListItemGroup>
            )
          ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("team.shifts.day")}</TableHead>
                <TableHead>{t("team.shifts.slot")}</TableHead>
                <TableHead>{t("team.shifts.branch")}</TableHead>
                <TableHead>{t("team.shifts.chair")}</TableHead>
                <TableHead>{t("team.shifts.reason")}</TableHead>
                <TableHead className="text-right">{t("team.shifts.action")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshot.openShifts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-6 text-center text-sm text-text-muted">
                    {t("team.shifts.empty")}
                  </TableCell>
                </TableRow>
              )}
              {snapshot.openShifts.map((shift) => (
                <TableRow key={shift.id}>
                  <TableCell className="font-medium text-text-primary">{formatRowDate(shift.dayOffset, current.intl)}</TableCell>
                  <TableCell className="text-text-secondary tabular-nums">{shift.slot}</TableCell>
                  <TableCell className="text-text-secondary">{branchName(shift.branchId)}</TableCell>
                  <TableCell className="text-text-secondary">{t("team.chair", { number: shift.chair })}</TableCell>
                  <TableCell className="text-text-secondary">{t(shift.reasonKey)}</TableCell>
                  <TableCell className="text-right">
                    {/* Cubrir el turno: se asigna en Ausencias › Turnos y sus citas pasan a quien lo cubre. */}
                    <Button size="xs" variant="outline" onClick={() => navigate("/usuarios/ausencias?vista=turnos")}>
                      {t("team.shifts.assign")}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          )}
        </TableShell>
      )}

      {/* Con las acciones en la barra, la selección las *sustituye*: no se
          apilan las de la pantalla con las de las filas. */}
      {railOwnsActions && (
        <ShellRailSlot>
          <DataListActionRail selectedCount={selected.size} onClearSelection={clearSelection} actions={actions} gender="f" isBlocked={drawer !== null || confirmDeactivate !== null || confirmActivate !== null} />
        </ShellRailSlot>
      )}

      <CreateMemberDrawer open={drawer === "create"} onOpenChange={(open) => !open && setDrawer(null)} />
      <ActivateTeamDrawer open={drawer === "activate"} onOpenChange={(open) => !open && setDrawer(null)} branchId={branchId} />
      <ImportMembersDrawer open={drawer === "import"} onOpenChange={(open) => !open && setDrawer(null)} branchId={branchId} />
      <ConfirmDialog
        open={confirmDeactivate !== null}
        onOpenChange={(open) => !open && setConfirmDeactivate(null)}
        title={deactivateName ? t("team.deactivate.titleOne", { name: deactivateName }) : t("team.deactivate.title", { count: confirmDeactivate?.length ?? 0 })}
        description={t("team.deactivate.description")}
        confirmLabel={t("team.action.deactivate")}
        variant="destructive"
        loading={deactivate.isPending}
        onConfirm={() =>
          confirmDeactivate &&
          deactivate.mutate(confirmDeactivate, {
            onSuccess: (result) => {
              const upcoming = result.deactivated.filter((item) => item.upcoming > 0);
              const notes = [
                ...upcoming.map((item) => t("team.deactivate.upcoming", { name: item.name, count: item.upcoming })),
                ...(result.skipped.length ? [t("team.deactivate.skipped", { count: result.skipped.length })] : []),
              ];
              if (result.deactivated.length > 0) toast.success(t("team.deactivate.done", { count: result.deactivated.length }), { description: notes.join(" ") || undefined });
              else toast.info(t("team.deactivate.none"), { description: notes.join(" ") || undefined });
              setConfirmDeactivate(null);
              setSelected(new Set());
            },
            onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
          })
        }
      />
      <ConfirmDialog
        open={confirmActivate !== null}
        onOpenChange={(open) => !open && setConfirmActivate(null)}
        title={t("team.activate.title", { name: activateName })}
        description={t("team.activate.description")}
        confirmLabel={t("teamMember.action.activate")}
        loading={updateMember.isPending}
        onConfirm={() =>
          confirmActivate &&
          updateMember.mutate(
            { id: confirmActivate, patch: { status: "active" } },
            {
              onSuccess: () => {
                toast.success(t("teamMember.activated"), { description: activateName });
                setConfirmActivate(null);
                setSelected(new Set());
              },
              onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
            }
          )
        }
      />
    </ModuleShell>
  );
}
