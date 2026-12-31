import * as React from "react";
import { useNavigate } from "react-router";
import { Layers } from "@/icons/glyphs/Layers";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { SlidersHorizontal } from "@/icons/glyphs/SlidersHorizontal";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { useCompactViewport } from "@/lib/viewport";
import { QueryBoundary } from "@/lib/query";
import { ScreenActions } from "@/components/app-shell";
import { IconTile } from "@/components/utility";
import { ConfirmDialog } from "@/components/overlays";
import { EmptyState } from "@/components/feedback";
import { SearchField } from "@/components/search";
import { Field } from "@/components/forms";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { RowActionsMenu } from "@/components/data-display";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAccess } from "@/features/access";
import { useBranches } from "@/features/branches";
import { matchesSearchText } from "@/lib/search/personSearch";
import { useOpenKey } from "@/features/calendar/calendarFormat";
import { useCreateLevel, useLevelsQuery, useMembersQuery, useOrderQuery, useRemoveLevel, useUpdateLevel } from "./queries";
import { ListGroupSkeleton, MemberAvatar } from "./teamShared";
import { isBarberRole, type Level, type TeamMember } from "./types";
import { rankedBy, useBranchId } from "./teamUtils";
import { LevelReadiness, LevelRulesDialog } from "./operations/LevelRules";
import { useLevelSummary } from "./operations/levelSummary";
import { FormDrawer, ModuleShell } from "@/components/blocks";

/**
 * Niveles: la lista con cuántos barberos tiene cada uno, y crear, editar o
 * borrar un nivel. Un nivel con barberos no se borra.
 */

const MAX_FACES = 4;
/** «Todas las sucursales» en el filtro. */
const ANY_BRANCH = "todas";

export function LevelsPage() {
  const t = useAppT();
  const compact = useCompactViewport();
  const navigate = useNavigate();
  const branchId = useBranchId();
  const levels = useLevelsQuery();
  const members = useMembersQuery(branchId, true);
  const create = useCreateLevel();
  const update = useUpdateLevel();
  const remove = useRemoveLevel();
  // Ver niveles no es gestionarlos: crear, renombrar y borrar van por su casilla.
  const access = useAccess();
  const canCreate = access.can("levels", "create");
  const canEdit = access.can("levels", "edit");
  const canDelete = access.can("levels", "delete");
  const [dialog, setDialog] = React.useState<{ mode: "create" } | { mode: "edit"; level: Level } | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<Level | null>(null);
  const [rulesOf, setRulesOf] = React.useState<Level | null>(null);
  const manages = access.role === "owner" || access.role === "admin";
  const branches = useBranches();
  const [query, setQuery] = React.useState("");
  const [branchFilter, setBranchFilter] = React.useState(ANY_BRANCH);
  // El orden de «Ordenar barberos › Nivel»: el de la sucursal filtrada o, con todas, el de la cabecera.
  const homeOrder = useOrderQuery(branchId);
  const shownOrder = useOrderQuery(branchFilter === ANY_BRANCH ? branchId : branchFilter);
  const order = shownOrder.data ?? homeOrder.data;
  const team = (members.data?.items ?? []).filter((member) => isBarberRole(member.role) && member.status !== "inactive");
  const barbers = rankedBy(rankedBy(team, order?.calendar ?? []), order?.byLevel ?? []);
  const isFiltering = query.trim() !== "" || branchFilter !== ANY_BRANCH;
  const clearFilters = () => {
    setQuery("");
    setBranchFilter(ANY_BRANCH);
  };
  const byLevel = (id: string | null) => barbers.filter((member) => member.levelId === id && (branchFilter === ANY_BRANCH || member.branchIds.includes(branchFilter)));
  // Con una sucursal elegida, los niveles que tienen a alguien allí.
  const isShown = (name: string, id: string | null) => matchesSearchText(name, query) && (branchFilter === ANY_BRANCH || byLevel(id).length > 0);

  return (
    <ModuleShell
      className="space-y-4"
      breadcrumbs={[{ label: t("team.title"), onClick: () => navigate("/usuarios") }, t("teamLevels.title")]}
      title={t("teamLevels.title")}
      description={t("teamLevels.description")}
      phoneDescription={false}
      meta={levels.data ? <span>{t("teamLevels.total", { count: levels.data.items.length })}</span> : undefined}
    >

      <QueryBoundary
        query={levels}
        loading={<ListGroupSkeleton avatar={false} />}
        empty={{
          when: (data) => data.items.length === 0,
          render: (
            <EmptyState
              icon="layers"
              title={t("teamLevels.empty")}
              description={t("teamLevels.emptyHint")}
              action={
                canCreate ? (
                  <Button onClick={() => setDialog({ mode: "create" })}>
                    <Plus /> {t("teamLevels.create")}
                  </Button>
                ) : undefined
              }
            />
          ),
        }}
      >
        {(data) => {
          if (members.isPending || homeOrder.isPending) return <ListGroupSkeleton avatar={false} />;
          const shown = rankedBy(data.items, order?.levels ?? []).filter((level) => isShown(level.name, level.id));
          const showsUnassigned = byLevel(null).length > 0 && isShown(t("teamLevels.unassigned"), null);
          return (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <SearchField size="sm" className="min-w-40 flex-1 sm:max-w-xs" value={query} onChange={setQuery} placeholder={t("teamLevels.search")} data-testid="levels-search" />
                {branches.length > 1 && (
                  <Select value={branchFilter} onValueChange={setBranchFilter}>
                    <SelectTrigger className="h-8 w-full text-xs sm:w-52" aria-label={t("teamLevels.branch")} data-testid="levels-branch">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={ANY_BRANCH}>{t("teamLevels.anyBranch")}</SelectItem>
                      {branches.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
              {shown.length === 0 && !showsUnassigned ? (
                <EmptyState
                  variant="filtered"
                  title={t("teamLevels.noMatch")}
                  action={
                    isFiltering ? (
                      <Button size="sm" variant="outline" onClick={clearFilters}>
                        {t("teamLevels.clearFilters")}
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <ListItemGroup records data-testid="levels-list">
                  {shown.map((level) => (
                    <LevelRow
                      key={level.id}
                      level={level}
                      barbers={byLevel(level.id)}
                      hasBarbers={barbers.some((member) => member.levelId === level.id)}
                      onRules={manages ? () => setRulesOf(level) : undefined}
                      onEdit={canEdit ? () => setDialog({ mode: "edit", level }) : undefined}
                      onDelete={canDelete ? () => setPendingDelete(level) : undefined}
                      onOpen={(id) => navigate(`/usuarios/miembros/${id}`)}
                    />
                  ))}
                  {showsUnassigned && (
                    <ListItem leading={<IconTile icon={<Layers />} tone="neutral" />} title={t("teamLevels.unassigned")} description={<span className="max-lg:whitespace-normal">{t("teamLevels.unassignedHint")}</span>} meta={compact ? undefined : <Faces members={byLevel(null)} onOpen={(id) => navigate(`/usuarios/miembros/${id}`)} />} />
                  )}
                </ListItemGroup>
              )}
            </>
          );
        }}
      </QueryBoundary>

      {manages && <LevelReadiness branchId={branchId} />}
      <LevelRulesDialog key={rulesOf?.id ?? "none"} level={rulesOf} onClose={() => setRulesOf(null)} />
      <LevelDialog
        key={`${useOpenKey(dialog !== null)}-${dialog?.mode === "edit" ? dialog.level.id : "new"}`}
        state={dialog}
        onClose={() => setDialog(null)}
        saving={create.isPending || update.isPending}
        onSubmit={(name) => {
          if (!dialog) return;
          const done = (message: string) => {
            toast.success(message);
            setDialog(null);
          };
          const fail = (error: unknown) => toast.error(describeError(error).title, { description: describeError(error).description });
          if (dialog.mode === "create") create.mutate(name, { onSuccess: () => done(t("teamLevels.created")), onError: fail });
          else update.mutate({ id: dialog.level.id, name }, { onSuccess: () => done(t("teamLevels.updated")), onError: fail });
        }}
      />

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        variant="destructive"
        title={t("teamLevels.deleteTitle", { name: pendingDelete?.name ?? "" })}
        description={t("teamLevels.deleteHint")}
        confirmLabel={t("teamLevels.delete")}
        loading={remove.isPending}
        onConfirm={() => {
          if (!pendingDelete) return;
          remove.mutate(pendingDelete.id, {
            onSuccess: () => {
              toast.success(t("teamLevels.deleted"), { description: pendingDelete.name });
              setPendingDelete(null);
            },
            onError: (error) => {
              toast.error(describeError(error).title, { description: describeError(error).description });
              setPendingDelete(null);
            },
          });
        }}
      />

      {canCreate && (
      <ScreenActions moreLabel={t("action.more")}
          actions={[{ id: "create-level", label: t("teamLevels.create"), icon: <Plus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: () => setDialog({ mode: "create" }) }]}
          selectedCount={0}
          onClearSelection={() => undefined}
          isBlocked={dialog !== null || pendingDelete !== null}
        />
      )}
    </ModuleShell>
  );
}

function Faces({ members, onOpen }: { members: readonly TeamMember[]; onOpen: (id: string) => void }) {
  if (members.length === 0) return null;
  return (
    <AvatarGroup>
      {members.slice(0, MAX_FACES).map((member) => (
        <button key={member.id} type="button" onClick={() => onOpen(member.id)} className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50" aria-label={`${member.firstName} ${member.lastName}`}>
          <MemberAvatar member={member} size="sm" />
        </button>
      ))}
      {members.length > MAX_FACES && <AvatarGroupCount>+{members.length - MAX_FACES}</AvatarGroupCount>}
    </AvatarGroup>
  );
}

interface LevelRowProps {
  level: Level;
  /** Los que se están viendo: con una sucursal elegida, los de esa sucursal. */
  barbers: readonly TeamMember[];
  /** Si lo tiene alguien en cualquier sucursal: entonces no se borra, aunque aquí no salga nadie. */
  hasBarbers: boolean;
  onRules?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onOpen: (id: string) => void;
}

function LevelRow({ level, barbers, hasBarbers, onRules, onEdit, onDelete, onOpen }: LevelRowProps) {
  const t = useAppT();
  const summary = useLevelSummary();
  const compact = useCompactViewport();
  const count = barbers.length;
  const rowActions = [
    ...(onRules ? [{ id: "rules", label: t("teamLevels.rules.open"), icon: <SlidersHorizontal />, onSelect: onRules }] : []),
    ...(onEdit ? [{ id: "edit", label: t("teamLevels.edit"), icon: <Pencil />, onSelect: onEdit }] : []),
    ...(onDelete ? [{ id: "delete", label: t("teamLevels.delete"), icon: <Trash2 />, tone: "danger" as const, blockedReason: hasBarbers ? t("teamLevels.deleteHint") : null, onSelect: onDelete }] : []),
  ];
  return (
    <ListItem
      leading={<IconTile icon={<Layers />} tone={count > 0 ? "primary" : "neutral"} />}
      title={level.name}
      description={<span className="max-lg:whitespace-normal">{`${count === 0 ? t("teamLevels.noBarbers") : count === 1 ? t("teamLevels.barbersOne") : t("teamLevels.barbers", { count })} · ${summary(level)}`}</span>}
      // En el teléfono las caras aplastaban el nombre, y cuántos son ya lo dice la descripción.
      onClick={compact ? onRules ?? onEdit : undefined}
      meta={compact ? undefined :
        <span className="flex items-center gap-3">
          <Faces members={barbers} onOpen={onOpen} />
          <Badge variant="neutral">{count}</Badge>
        </span>
      }
      actions={rowActions.length > 0 ? <RowActionsMenu rowLabel={level.name} actions={rowActions} /> : undefined}
    />
  );
}

function LevelDialog({ state, onClose, saving, onSubmit }: { state: { mode: "create" } | { mode: "edit"; level: Level } | null; onClose: () => void; saving: boolean; onSubmit: (name: string) => void }) {
  const t = useAppT();
  const [name, setName] = React.useState(state?.mode === "edit" ? state.level.name : "");
  return (
    <FormDrawer
      as="modal"
      open={state !== null}
      title={state?.mode === "edit" ? t("teamLevels.edit") : t("teamLevels.create")}
      onClose={onClose}
      submitLabel={state?.mode === "edit" ? t("common.save") : t("teamLevels.create")}
      disabled={name.trim().length < 2}
      pending={saving}
      onSubmit={() => onSubmit(name.trim())}
      submitTestId="level-submit"
    >
      <Field label={t("teamLevels.name")} required>
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder={t("teamLevels.namePlaceholder")} autoFocus data-testid="level-name" />
      </Field>
    </FormDrawer>
  );
}
