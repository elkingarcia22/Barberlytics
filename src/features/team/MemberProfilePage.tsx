import { useAuth } from "@/features/auth/useAuth";
import { ReceptionPasswordCard } from "./operations/ReceptionPasswordCard";
import { PayoutChangeCard } from "./operations/PayoutChangeCard";
import * as React from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { CalendarDays } from "@/icons/glyphs/CalendarDays";
import { Check } from "@/icons/glyphs/Check";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { UserMinus } from "@/icons/glyphs/UserMinus";
import { UserPlus } from "@/icons/glyphs/UserPlus";
import { X } from "@/icons/glyphs/X";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ScreenActions } from "@/components/app-shell";
import { ConfirmDialog } from "@/components/overlays";
import { EmptyState, LoadingRegion, SkeletonDetail } from "@/components/feedback";
import { type RailActionSpec } from "@/components/action-rail";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";
import { useCatalogQuery } from "@/features/calendar/queries";
import { useMoney } from "@/features/calendar/calendarFormat";
import { MemberTabForm, MemberTabView } from "./MemberTabEditor";
import { MemberPerformance } from "./MemberPerformance";
import { memberAccess } from "./teamAccess";
import { draftFromMember, patchForTab, serverFieldErrors, validateTab } from "./memberDraft";
import { useLevelsQuery, useMemberQuery, useRemoveMember, useUpdateMember } from "./queries";
import { MemberAvatar, MemberStatusBadge } from "./teamShared";
import { MEMBER_TAB_KEYS, TEAM_ROLE_KEYS, attendsChair, isBarberRole, memberName, type Level, type MemberDraft, type MemberTab, type TeamMember } from "./types";
import { useBranchId, branchName } from "./teamUtils";
import { ModuleShell } from "@/components/blocks";

/**
 * La ficha de una persona del equipo: la cabecera con quién es, y sus
 * pestañas —Perfil, Servicios, Compensación o Pagos, Calendario, Permisos,
 * Opciones—. Cada pestaña se lee y, al editar, se guarda por separado. Un
 * gerente solo tiene Perfil y Permisos.
 *
 * Lo que se enseña depende de quién mira (`memberAccess`): a un colega, solo lo
 * público; la propia ficha del barbero, en lectura; el dinero y los permisos,
 * a quien tiene esas casillas.
 */

/** «Rendimiento» es solo de lectura y no es una pestaña del alta: vive aquí, no en `MemberTab`. */
type ProfileTab = MemberTab | "performance";
const TAB_PARAM: Record<ProfileTab, string> = { profile: "perfil", services: "servicios", compensation: "compensacion", payments: "pagos", schedule: "calendario", permissions: "permisos", options: "opciones", performance: "rendimiento" };

export function MemberProfilePage() {
  const t = useAppT();
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const branchId = useBranchId();
  const member = useMemberQuery(id);
  const levels = useLevelsQuery();
  const catalog = useCatalogQuery(branchId);
  const formatMoney = useMoney();
  const update = useUpdateMember();
  const remove = useRemoveMember();
  const [confirm, setConfirm] = React.useState<"deactivate" | "delete" | null>(null);

  const editing = searchParams.get("editar") === "1";
  const setEditing = (on: boolean) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (on) next.set("editar", "1");
        else next.delete("editar");
        return next;
      },
      { replace: true }
    );

  return (
    <>
      <QueryBoundary
        query={member}
        loading={
          <ModuleShell breadcrumbs={[{ label: t("team.title"), onClick: () => navigate("/usuarios") }, t("teamMember.title")]}>
            <LoadingRegion label={t("teamMember.title")}>
              <SkeletonDetail />
            </LoadingRegion>
          </ModuleShell>
        }
        error={(error, retry) => (
          <ModuleShell breadcrumbs={[{ label: t("team.title"), onClick: () => navigate("/usuarios") }, t("teamMember.title")]}>
            <EmptyState
              title={t("teamMember.notFound")}
              description={`${t("teamMember.notFoundHint")} ${describeError(error).description}`}
              action={
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="outline" onClick={() => navigate("/usuarios")}>
                    <ArrowLeft /> {t("teamMember.back")}
                  </Button>
                  <Button onClick={retry}>{t("common.retry")}</Button>
                </div>
              }
            />
          </ModuleShell>
        )}
      >
        {(person) => (
          <MemberProfile
            member={person}
            levels={levels.data?.items ?? []}
            services={catalog.data?.services ?? []}
            formatMoney={formatMoney}
            editing={editing}
            onEditingChange={setEditing}
            tabParam={searchParams.get("pestana")}
            onTabChange={(tab) =>
              setSearchParams(
                (current) => {
                  const next = new URLSearchParams(current);
                  next.set("pestana", TAB_PARAM[tab]);
                  return next;
                },
                { replace: true }
              )
            }
            saving={update.isPending}
            onSave={(tab, draft) =>
              new Promise<Record<string, string>>((resolve) => {
                update.mutate(
                  { id: person.id, patch: patchForTab(tab, draft) },
                  {
                    onSuccess: (updated) => {
                      // Su propia ficha: «Esta persona es barbero» le da (o le quita) un segundo perfil.
                      if (updated.id === user?.memberId) void refresh();
                      toast.success(t("teamMember.saved"), { description: t("teamMember.savedHint", { tab: t(MEMBER_TAB_KEYS[tab]), name: memberName(updated) }) });
                      resolve({});
                    },
                    onError: (error) => {
                      toast.error(describeError(error).title, { description: describeError(error).description });
                      resolve(serverFieldErrors(error));
                    },
                  }
                );
              })
            }
            onStatus={(status) => {
              if (status === "inactive") {
                setConfirm("deactivate");
                return;
              }
              update.mutate({ id: person.id, patch: { status: "active" } }, { onSuccess: () => toast.success(t("teamMember.activated")) });
            }}
            onDelete={() => setConfirm("delete")}
          />
        )}
      </QueryBoundary>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        variant={confirm === "delete" ? "destructive" : "warning"}
        title={confirm === "delete" ? t("teamMember.delete.title", { name: member.data ? memberName(member.data) : "" }) : t("teamMember.deactivate.title", { name: member.data ? memberName(member.data) : "" })}
        description={confirm === "delete" ? t("teamMember.delete.hint") : t("teamMember.deactivate.hint")}
        confirmLabel={confirm === "delete" ? t("teamMember.delete.confirm") : t("teamMember.deactivate.confirm")}
        loading={update.isPending || remove.isPending}
        onConfirm={() => {
          if (!member.data) return;
          if (confirm === "delete") {
            remove.mutate(member.data.id, {
              onSuccess: () => {
                toast.success(t("teamMember.deleted"), { description: memberName(member.data) });
                navigate("/usuarios");
              },
              onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
            });
            return;
          }
          update.mutate(
            { id: member.data.id, patch: { status: "inactive" } },
            {
              onSuccess: () => {
                toast.success(t("teamMember.deactivated"), { description: memberName(member.data) });
                setConfirm(null);
              },
              onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
            }
          );
        }}
      />
    </>
  );
}

interface MemberProfileProps {
  member: TeamMember;
  levels: readonly Level[];
  services: React.ComponentProps<typeof MemberTabView>["services"];
  formatMoney: (value: number) => string;
  editing: boolean;
  onEditingChange: (editing: boolean) => void;
  tabParam: string | null;
  onTabChange: (tab: ProfileTab) => void;
  saving: boolean;
  onSave: (tab: MemberTab, draft: MemberDraft) => Promise<Record<string, string>>;
  onStatus: (status: "active" | "inactive") => void;
  onDelete: () => void;
}

function MemberProfile({ member, levels, services, formatMoney, editing, onEditingChange, tabParam, onTabChange, saving, onSave, onStatus, onDelete }: MemberProfileProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const access = useAccess();
  const viewer = React.useMemo(() => memberAccess(access, member), [access, member]);
  // Rendimiento: de quien atiende, para quien gestiona o para la propia persona.
  const branchId = useBranchId();
  const showsPerformance = attendsChair(member) && (access.role === "owner" || access.role === "admin" || access.member?.id === member.id);
  const tabs: ProfileTab[] = showsPerformance ? [...viewer.tabs, "performance"] : viewer.tabs;
  const tab = tabs.find((item) => TAB_PARAM[item] === tabParam) ?? tabs[0];
  const formTab: MemberTab | null = tab === "performance" ? null : tab;
  // `?editar=1` en la URL no abre la edición a quien no puede editar esa pestaña.
  const editingTab = editing && formTab !== null && viewer.canEdit(formTab);
  const level = levels.find((item) => item.id === member.levelId);
  const subtitle = [t(TEAM_ROLE_KEYS[member.role]), attendsChair(member) ? (level?.name ?? t("teamMember.noLevel")) : null, member.branchIds.map(branchName).join(", ")].filter(Boolean).join(" · ");

  const actions = React.useMemo<readonly RailActionSpec[]>(
    () =>
      editingTab
        ? []
        : [
            ...(attendsChair(member) && viewer.canSeeAgenda ? [{ id: "schedule", label: t("teamMember.action.schedule"), icon: <CalendarDays className="size-5" strokeWidth={2} />, scope: ["screen"] as const, onSelect: () => navigate(`/calendario?equipo=${member.id}`) }] : []),
            ...(!viewer.canChangeStatus
              ? []
              : member.status === "inactive"
              ? [{ id: "activate", label: t("teamMember.action.activate"), icon: <UserPlus className="size-5" strokeWidth={2} />, scope: ["screen"] as const, onSelect: () => onStatus("active") }]
              : [{ id: "deactivate", label: t("teamMember.action.deactivate"), icon: <UserMinus className="size-5" strokeWidth={2} />, scope: ["screen"] as const, onSelect: () => onStatus("inactive") }]),
            ...(viewer.canDelete ? [{ id: "delete", label: t("teamMember.action.delete"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["screen"] as const, tone: "danger" as const, overflow: true, blockedReason: member.role === "owner" ? t("teamMember.deactivate.hint") : null, onSelect: onDelete }] : []),
            ...(formTab && viewer.canEdit(formTab) ? [{ id: "edit", label: t("teamMember.action.edit"), icon: <Pencil className="size-4" strokeWidth={2.5} />, scope: ["screen"] as const, primary: true, onSelect: () => onEditingChange(true) }] : []),
          ],
    [editingTab, member, navigate, onDelete, onEditingChange, onStatus, t, formTab, viewer]
  );

  return (
    <ModuleShell
      breadcrumbs={[{ label: t("team.title"), onClick: () => navigate("/usuarios") }, memberName(member)]}
      back
      leading={<MemberAvatar member={member} size="lg" />}
      title={
        <span className="flex flex-wrap items-center gap-2">
          {memberName(member)}
          <MemberStatusBadge status={member.status} />
          {member.isAlsoBarber && <Badge variant="outline">{t("teamMember.alsoBarber")}</Badge>}
          {editingTab && <Badge>{t("teamMember.editing")}</Badge>}
        </span>
      }
      description={subtitle}
      tabs={tabs.map((item) => ({ id: item, label: item === "performance" ? t("team.performance.tab") : t(MEMBER_TAB_KEYS[item]) }))}
      tab={tab}
      onTabChange={(id) => onTabChange(id as ProfileTab)}
    >
      {formTab === null ? (
        <MemberPerformance memberId={member.id} branchId={branchId} />
      ) : editingTab ? (
        <TabEditor key={`${member.id}-${formTab}`} tab={formTab} selfService={viewer.selfService} member={member} levels={levels} services={services} formatMoney={formatMoney} saving={saving} onSave={onSave} onCancel={() => onEditingChange(false)} />
      ) : (
        <>
          <MemberTabView tab={formTab} member={member} levels={levels} services={services} formatMoney={formatMoney} showPrivate={viewer.seesPrivate} />
          {/* Cambiar de comisión a renta (o a salario) con fecha, sin recrear a la persona: solo quien gestiona. */}
          {(formTab === "compensation" || formTab === "payments") && (access.role === "owner" || access.role === "admin") && !viewer.isSelf && isBarberRole(member.role) && <PayoutChangeCard member={member} />}
          {/* El computador de recepción entra con contraseña, si quien administra lo permite. */}
          {formTab === "profile" && (access.role === "owner" || access.role === "admin") && member.role === "recepcion" && <ReceptionPasswordCard member={member} />}
        </>
      )}

      {!editingTab && (
        <ScreenActions moreLabel={t("action.more")} actions={actions} selectedCount={0} onClearSelection={() => undefined} />
      )}
    </ModuleShell>
  );
}

function TabEditor({ tab, selfService, member, levels, services, formatMoney, saving, onSave, onCancel }: { tab: MemberTab; selfService: boolean; member: TeamMember; levels: readonly Level[]; services: MemberProfileProps["services"]; formatMoney: (value: number) => string; saving: boolean; onSave: MemberProfileProps["onSave"]; onCancel: () => void }) {
  const t = useAppT();
  const [draft, setDraft] = React.useState<MemberDraft>(() => draftFromMember(member));
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const save = async () => {
    const clientErrors = validateTab(tab, draft);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;
    const serverErrors = await onSave(tab, draft);
    setErrors(serverErrors);
    if (Object.keys(serverErrors).length === 0) onCancel();
  };

  return (
    <div className="space-y-4" data-testid="member-editor">
      <MemberTabForm tab={tab} draft={draft} onChange={setDraft} levels={levels} services={services} errors={errors} formatMoney={formatMoney} selfService={selfService} />
      <div className="sticky bottom-4 z-sticky flex justify-end gap-2 rounded-xl border border-border bg-surface/95 p-3 shadow-card backdrop-blur max-lg:[&>button]:h-11 max-lg:[&>button]:flex-1">
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          <X /> {t("teamMember.action.cancel")}
        </Button>
        <Button onClick={() => void save()} disabled={saving} data-testid="member-save">
          <Check /> {t("teamMember.action.save")}
        </Button>
      </div>
    </div>
  );
}
