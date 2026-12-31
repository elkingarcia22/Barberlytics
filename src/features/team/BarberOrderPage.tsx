import * as React from "react";
import { useNavigate } from "react-router";
import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { Save } from "@/icons/glyphs/Save";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { describeError } from "@/lib/api";
import { useCompactViewport } from "@/lib/viewport";
import { QueryBoundary } from "@/lib/query";
import { ScreenActions } from "@/components/app-shell";
import { EmptyState } from "@/components/feedback";
import { Sortable } from "@/components/data-display/Sortable";
import { useAccess } from "@/features/access";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/typography";
import { useLevelsQuery, useMembersQuery, useOrderQuery, useSaveOrder } from "./queries";
import { MemberAvatar, SortableRowsSkeleton } from "./teamShared";
import { memberName, type Level, type TeamMember } from "./types";
import { orderedBarbers, rankedBy, useBranchId } from "./teamUtils";
import { ModuleShell } from "@/components/blocks";

/**
 * Ordenar barberos: el orden de las columnas del calendario, arrastrando
 * desde el asa o con las flechas del teclado. La pestaña Nivel ordena los
 * niveles y los barberos dentro de cada uno, que es como salen en Niveles.
 */

/** Lo que se movió en la pestaña Nivel. Lo que no se toca no se guarda: así los barberos siguen al calendario. */
interface LevelDraft {
  levels?: string[];
  byLevel?: string[];
}

export function BarberOrderPage() {
  const t = useAppT();
  const compact = useCompactViewport();
  // El orden de las columnas del calendario es del dueño («Ordenar barberos agendas»).
  const canEdit = useAccess().can("barber-order", "edit");
  const navigate = useNavigate();
  const branchId = useBranchId();
  const members = useMembersQuery(branchId);
  const order = useOrderQuery(branchId);
  const levels = useLevelsQuery();
  const save = useSaveOrder();
  const [tab, setTab] = React.useState<"barber" | "level">("barber");
  const [draft, setDraft] = React.useState<TeamMember[] | null>(null);
  const saved = React.useMemo(() => (members.data && order.data ? orderedBarbers(members.data.items, branchId, order.data.calendar) : null), [members.data, order.data, branchId]);
  const list = draft ?? saved ?? [];
  const [levelDraft, setLevelDraft] = React.useState<LevelDraft | null>(null);
  // Mientras nadie ordene los niveles, sus barberos siguen el orden del calendario.
  const levelsBy = (value: LevelDraft | null) => rankedBy(levels.data?.items ?? [], value?.levels ?? order.data?.levels ?? []);
  const barbersBy = (value: LevelDraft | null) => rankedBy(list, value?.byLevel ?? order.data?.byLevel ?? []);
  const levelList = levelsBy(levelDraft);
  const levelBarbers = barbersBy(levelDraft);
  const idsOf = (items: readonly { id: string }[]) => items.map((item) => item.id).join();
  const calendarDirty = draft !== null && saved !== null && draft.map((item) => item.id).join() !== saved.map((item) => item.id).join();
  const levelDirty = levelDraft !== null && (idsOf(levelList) !== idsOf(levelsBy(null)) || idsOf(levelBarbers) !== idsOf(barbersBy(null)));
  const dirty = calendarDirty || levelDirty;
  const undo = () => {
    setDraft(null);
    setLevelDraft(null);
  };

  const persist = () => {
    if (!order.data) return;
    save.mutate(
      { ...order.data, calendar: list.map((item) => item.id), ...levelDraft },
      {
        onSuccess: () => {
          toast.success(t("teamOrder.saved"), { description: t(calendarDirty ? "teamOrder.savedHint" : "teamOrder.savedLevelHint") });
          undo();
        },
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );
  };

  return (
    <ModuleShell
      className="space-y-4"
      breadcrumbs={[{ label: t("team.title"), onClick: () => navigate("/usuarios") }, t("teamOrder.title")]}
      title={t("teamOrder.title")}
      description={t("teamOrder.description")}
      phoneDescription={t("teamOrder.phoneDescription")}
      back
      tabs={[
        { id: "barber", label: t("teamOrder.tab.barber") },
        { id: "level", label: t("teamOrder.tab.level") },
      ]}
      tab={tab}
      onTabChange={(id) => setTab(id as "barber" | "level")}
    >
      {/* La lista sale del orden y del equipo: hasta que llegan los dos, su silueta y no un «sin barberos». */}
      <QueryBoundary query={order} loading={<SortableRowsSkeleton />}>
        {() =>
          members.isPending || levels.isPending ? (
            <SortableRowsSkeleton />
          ) : list.length === 0 ? (
            <EmptyState icon="users" title={t("teamOrder.empty")} description={t("teamOrder.emptyHint")} />
          ) : tab === "barber" ? (
            <Sortable
              items={list}
              getId={(item) => item.id}
              getLabel={memberName}
              onReorder={setDraft}
              disabled={!canEdit}
              handle
              className="space-y-2"
              data-testid="barber-order"
              renderItem={(item, state) => (
                <>
                  <span className="w-6 text-center text-sm font-semibold tabular-nums text-text-secondary">{state.index + 1}</span>
                  <MemberAvatar member={item} />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-semibold text-text-primary">{memberName(item)}</span>
                    <span className="text-ui text-text-muted">{levels.data?.items.find((level) => level.id === item.levelId)?.name ?? t("teamMember.noLevel")}</span>
                  </span>
                </>
              )}
            />
          ) : (
            <LevelOrder levels={levelList} barbers={levelBarbers} canEdit={canEdit} onChange={(next) => setLevelDraft((current) => ({ ...current, ...next }))} />
          )
        }
      </QueryBoundary>

      {/* En el teléfono «Guardar» sale cuando hay algo que guardar. */}
      {canEdit && (!compact || dirty) && (
      <ScreenActions moreLabel={t("action.more")}
          actions={[
            { id: "reset", label: t("teamOrder.reset"), icon: <RotateCcw className="size-5" strokeWidth={2} />, scope: ["screen"], blockedReason: dirty ? null : t("teamOrder.reset"), onSelect: undo },
            { id: "save", label: t("teamOrder.save"), icon: <Save className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: persist },
          ]}
          selectedCount={0}
          onClearSelection={() => undefined}
        />
      )}
    </ModuleShell>
  );
}

/** La pestaña Nivel: a un lado el orden de los niveles y al otro los barberos de cada uno, en ese orden. */
function LevelOrder({ levels, barbers, canEdit, onChange }: { levels: readonly Level[]; barbers: readonly TeamMember[]; canEdit: boolean; onChange: (next: LevelDraft) => void }) {
  const t = useAppT();
  const groupOf = (id: string) => barbers.filter((item) => (item.levelId ?? "") === id);
  const groups = [...levels, { id: "", name: t("teamMember.noLevel") }].map((level) => ({ ...level, barbers: groupOf(level.id) })).filter((level) => level.barbers.length > 0);
  const reorderGroup = (id: string, next: TeamMember[]) =>
    onChange({ byLevel: groups.flatMap((group) => (group.id === id ? next : group.barbers)).map((item) => item.id) });
  return (
    <div className="space-y-4" data-testid="level-order">
      <Text variant="muted">{t("teamOrder.levelHint")}</Text>
      <div className="grid items-start gap-section lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="space-y-2">
          <Text variant="label">{t("teamOrder.levels")}</Text>
          <Sortable
            items={[...levels]}
            getId={(level) => level.id}
            getLabel={(level) => level.name}
            onReorder={(next) => onChange({ levels: next.map((level) => level.id) })}
            disabled={!canEdit}
            handle
            aria-label={t("teamOrder.levels")}
            renderItem={(level, state) => (
              <>
                <span className="w-6 text-center text-sm font-semibold tabular-nums text-text-secondary">{state.index + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold text-text-primary">{level.name}</span>
                <Badge variant="neutral">{groupOf(level.id).length}</Badge>
              </>
            )}
          />
        </section>
        <div className="space-y-4">
          {groups.map((group) => (
            <section key={group.id} className="space-y-2">
              <Text variant="label">{group.name}</Text>
              <Sortable
                items={group.barbers}
                getId={(item) => item.id}
                getLabel={memberName}
                onReorder={(next) => reorderGroup(group.id, next)}
                disabled={!canEdit}
                handle
                aria-label={group.name}
                renderItem={(item, state) => (
                  <>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums text-text-secondary">{state.index + 1}</span>
                    <MemberAvatar member={item} size="sm" />
                    <span className="min-w-0 truncate text-sm font-semibold text-text-primary">{memberName(item)}</span>
                  </>
                )}
              />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
