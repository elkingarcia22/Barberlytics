import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Armchair } from "@/icons/glyphs/Armchair";
import { ArrowUpNarrowWide } from "@/icons/glyphs/ArrowUpNarrowWide";
import { Eye } from "@/icons/glyphs/Eye";
import { FolderTree } from "@/icons/glyphs/FolderTree";
import { LayoutGrid } from "@/icons/glyphs/LayoutGrid";
import { Layers } from "@/icons/glyphs/Layers";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Power } from "@/icons/glyphs/Power";
import { PowerOff } from "@/icons/glyphs/PowerOff";
import { Scissors } from "@/icons/glyphs/Scissors";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { UserPlus } from "@/icons/glyphs/UserPlus";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { ScreenActions } from "@/components/app-shell";
import { railFilterAction, type RailActionSpec } from "@/components/action-rail";
import { DataListBlock, FilterTiles, MetricSummary, ModuleShell } from "@/components/blocks";
import { MetricRing } from "@/components/charts";
import { ListItem } from "@/components/data-display/ListItem";
import { AttentionCenter, EmptyState } from "@/components/feedback";
import { ConfirmDialog } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/features/access";
import { catalogAccess } from "@/features/catalog/catalogAccess";
import { sortCatalog, type CatalogSort } from "@/features/catalog/catalogSort";
import { sortableCells } from "@/features/catalog/sortableCells";
import { CatalogHomeSkeleton, type PulseSlot } from "@/features/catalog/CatalogHomeSkeleton";
import { useMoney } from "@/features/calendar/calendarFormat";
import { useBranchId } from "@/features/team/teamUtils";
import { CategoriesDrawer } from "./CategoriesDrawer";
import { MenuEngineeringView } from "./MenuEngineeringView";
import { ResourcesDrawer } from "./ResourcesDrawer";
import { ServiceFormDrawer } from "./ServiceFormDrawer";
import { ServiceStatusConfirm, type ServiceStatusChange } from "./ServiceStatusConfirm";
import { useRemoveService, useServicesQuery } from "./queries";
import { ALL, SERVICE_ALERTS, parseCategory, parseKind, SERVICE_DESC_FIRST, serviceCells, serviceSortValues, serviceColumns, servicesPulse, type ServiceAlertId } from "./servicesHome";
import { ActiveBadge, ServiceGlyph } from "./servicesShared";
import { categoryName, formatDuration } from "./servicesUtils";
import type { CatalogService, ServiceKind, ServicesCatalog } from "./types";

const PAGE_SIZE = 10;
const ALERT_IDS: readonly string[] = SERVICE_ALERTS.map((alert) => alert.id);

/** Las tarjetas del pulso, para que su skeleton lleve los mismos títulos. El margen, solo para quien ve el dinero. */
function servicesPulseSlots(t: ReturnType<typeof useAppT>, seesMoney: boolean): PulseSlot[] {
  const slots: PulseSlot[] = [
    { label: t("services.pulse.active"), icon: "scissors", tone: "brand" },
    { label: t("services.pulse.price"), icon: "chart", tone: "positive" },
  ];
  return seesMoney ? [...slots, { label: t("services.pulse.margin"), icon: "award", tone: "warning" }] : slots;
}

/**
 * El catálogo de servicios.
 *
 * Una sola lista donde antes había tres pestañas: las categorías pasan a ser
 * el filtro de arriba —con su recuento— y servicios y combos conviven,
 * separables con un selector. Activar o desactivar se hace aquí mismo, sobre
 * las filas marcadas, en vez de en una pantalla aparte. Los filtros viven en
 * la URL.
 */
export function ServicesPage() {
  const t = useAppT();
  const branchId = useBranchId();
  const query = useServicesQuery(branchId);
  // La rentabilidad lleva costos, comisiones y márgenes: solo para quien ve el dinero del catálogo.
  const access = useAccess();
  const seesMoney = React.useMemo(() => catalogAccess(access, "services").seesMoney, [access]);
  const [searchParams, setSearchParams] = useSearchParams();
  const view = seesMoney && searchParams.get("vista") === "rentabilidad" ? "menu" : "catalog";

  return (
    <ModuleShell
      breadcrumbs={[t("services.title")]}
      title={t("services.title")}
      description={t("services.description")}
      phoneDescription={false}
      // Sin el dinero del catálogo queda una sola vista, y con una no hay tira.
      tabs={[{ id: "catalog", label: t("services.view.catalog") }, ...(seesMoney ? [{ id: "menu", label: t("services.view.menu") }] : [])]}
      tab={view}
      onTabChange={(next) =>
        setSearchParams(
          (current) => {
            const params = new URLSearchParams(current);
            if (next === "menu") params.set("vista", "rentabilidad");
            else params.delete("vista");
            return params;
          },
          { replace: true }
        )
      }
    >

      {view === "menu" ? (
        <MenuEngineeringView branchId={branchId} />
      ) : (
        <QueryBoundary
          query={query}
          loading={<CatalogHomeSkeleton pulse={servicesPulseSlots(t, seesMoney)} rows={PAGE_SIZE} label={t("services.title")} categoriesTitle={t("services.categories")} data-testid="services-loading" />}
        >
          {(data) => <ServicesHome catalog={data} branchId={branchId} />}
        </QueryBoundary>
      )}
    </ModuleShell>
  );
}

type Drawer = { kind: "create"; of: ServiceKind } | { kind: "edit"; service: CatalogService } | { kind: "categories" } | { kind: "resources" };

function ServicesHome({ catalog, branchId }: { catalog: ServicesCatalog; branchId: string }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const [searchParams, setSearchParams] = useSearchParams();
  const remove = useRemoveService();
  const { categories, items } = catalog;
  const compact = useCompactViewport();

  const category = parseCategory(searchParams.get("categoria"), categories);
  const kind = parseKind(searchParams.get("tipo"));
  const alertParam = searchParams.get("aviso");
  const alert = ALERT_IDS.includes(alertParam ?? "") ? (alertParam as ServiceAlertId) : null;
  const setFilters = (next: { categoria?: string | null; tipo?: string | null; aviso?: string | null }) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        for (const [key, value] of Object.entries(next)) {
          if (value && value !== ALL) params.set(key, value);
          else params.delete(key);
        }
        return params;
      },
      { replace: true }
    );

  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [drawer, setDrawer] = React.useState<Drawer | null>(null);
  const [removing, setRemoving] = React.useState<CatalogService | null>(null);
  const [statusChange, setStatusChange] = React.useState<ServiceStatusChange | null>(null);
  const clearSelection = () => setSelected(new Set());

  const formatPercent = React.useCallback((value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`, [formatNumber]);
  // Cada acción va por su casilla; borrar es del dueño (es para toda la barbería).
  const access = useAccess();
  const can = React.useMemo(() => catalogAccess(access, "services"), [access]);
  const columns = React.useMemo(() => serviceColumns(t, { money: can.seesMoney }), [t, can.seesMoney]);
  const [sort, setSort] = React.useState<CatalogSort | null>(null);
  const sortValues = React.useMemo(() => serviceSortValues(categories), [categories]);
  const cells = React.useMemo(
    () => sortableCells(serviceCells(t, { categories, formatMoney, formatPercent }), { sort, onSort: setSort, values: sortValues, descFirst: SERVICE_DESC_FIRST }),
    [t, categories, formatMoney, formatPercent, sort, sortValues]
  );

  const pool = React.useMemo(() => items.filter((item) => (category === ALL || item.categoryId === category) && (kind === ALL || item.kind === kind)), [items, category, kind]);
  const pulse = React.useMemo(() => servicesPulse(pool), [pool]);
  const preset = SERVICE_ALERTS.find((item) => item.id === alert);
  const filtered = React.useMemo(() => sortCatalog(pool.filter((item) => !preset || preset.matches(item)), sort, sortValues), [pool, preset, sort, sortValues]);

  const marked = React.useMemo(() => items.filter((item) => selected.has(item.id)), [items, selected]);
  const single = marked.length === 1 ? marked[0] : undefined;
  /* Si todo lo marcado está activo, la acción es apagarlo; si hay algo apagado, encenderlo. */
  const turningOn = marked.some((item) => !item.active);

  const toggleActive = React.useCallback(() => {
    if (marked.length > 0) setStatusChange({ services: marked, active: turningOn });
  }, [marked, turningOn]);

  const actions = React.useMemo<readonly RailActionSpec[]>(
    () => {
      const allowed: Readonly<Record<string, boolean>> = { order: can.canOrder, categories: can.categories.view, resources: true, "create-combo": can.canCreate, create: can.canCreate, open: true, edit: can.canEdit, toggle: can.canToggle, delete: can.canDelete };
      const all: readonly RailActionSpec[] = [
      { id: "order", label: t("services.action.order"), icon: <ArrowUpNarrowWide className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => navigate("/servicios/orden") },
      { id: "categories", label: t("services.action.categories"), icon: <FolderTree className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setDrawer({ kind: "categories" }) },
      { id: "resources", label: t("services.action.resources"), icon: <Armchair className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setDrawer({ kind: "resources" }) },
      { id: "create-combo", label: t("services.action.createCombo"), icon: <Layers className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setDrawer({ kind: "create", of: "combo" }) },
      { id: "create", label: t("services.action.create"), icon: <Plus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: () => setDrawer({ kind: "create", of: "service" }) },
      { id: "open", label: t("services.action.open"), icon: <Eye className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && navigate(`/servicios/${single.id}`) },
      { id: "edit", label: t("action.edit"), icon: <Pencil className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && setDrawer({ kind: "edit", service: single }) },
      {
        id: "toggle",
        label: t(turningOn ? "services.action.activate" : "services.action.deactivate"),
        icon: turningOn ? <Power className="size-5" strokeWidth={2} /> : <PowerOff className="size-5" strokeWidth={2} />,
        scope: ["single", "bulk"],
        countInLabel: true,
        onSelect: toggleActive,
      },
      { id: "delete", label: t("action.delete"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["single"], tone: "danger", onSelect: () => single && setRemoving(single) },
      ];
      return all.filter((action) => allowed[action.id]);
    },
    [can, navigate, single, t, toggleActive, turningOn]
  );

  /* Cambiar de categoría o de tipo con un aviso puesto puede dejar la lista en blanco, así que lo suelta. */
  const pickCategory = (value: string) => {
    setFilters({ categoria: value, aviso: null });
    clearSelection();
  };
  const pickKind = (value: string) => {
    setFilters({ tipo: value, aviso: null });
    clearSelection();
  };
  const pickAlert = (id: ServiceAlertId) => setFilters({ aviso: alert === id ? null : id });
  // El tipo y los avisos de la lista también se pueden poner a la vista en la barra («Editar acciones»).
  const railActions = [
    ...actions,
    railFilterAction({ id: "kind-service", label: t("services.kind.services"), icon: <Scissors className="size-5" strokeWidth={2} />, active: kind === "service", onToggle: () => pickKind(kind === "service" ? ALL : "service") }),
    railFilterAction({ id: "kind-combo", label: t("services.kind.combos"), icon: <Layers className="size-5" strokeWidth={2} />, active: kind === "combo", onToggle: () => pickKind(kind === "combo" ? ALL : "combo") }),
    ...SERVICE_ALERTS.filter((item) => can.seesMoney || item.id !== "noCost").map((item) =>
      railFilterAction({ id: item.id, label: t(item.labelKey), icon: <item.icon className="size-5" strokeWidth={2} />, active: alert === item.id, onToggle: () => pickAlert(item.id) })
    ),
  ];

  const activeCategory = categories.find((item) => item.id === category);
  const categoryHint = activeCategory ? activeCategory.description || t("services.category.noDescription") : t("services.category.allHint");
  const hasFilter = category !== ALL || kind !== ALL || alert !== null;
  const countOf = (of: ServiceKind) => items.filter((item) => item.kind === of && (category === ALL || item.categoryId === category)).length;

  const drawers = (
    <>
      <ServiceFormDrawer
        open={drawer?.kind === "create" || drawer?.kind === "edit"}
        onOpenChange={(open) => !open && setDrawer(null)}
        service={drawer?.kind === "edit" ? drawer.service : null}
        kind={drawer?.kind === "create" ? drawer.of : "service"}
        categories={categories}
        items={items}
        branchId={branchId}
        defaultCategoryId={category === ALL ? undefined : category}
        onCreated={(service) => navigate(`/servicios/${service.id}?pestana=equipo`)}
      />
      <CategoriesDrawer open={drawer?.kind === "categories"} onOpenChange={(open) => !open && setDrawer(null)} categories={categories} items={items} canCreate={can.categories.create} canEdit={can.categories.edit} canDelete={can.categories.delete} />
      <ResourcesDrawer open={drawer?.kind === "resources"} onOpenChange={(open) => !open && setDrawer(null)} items={items} canEdit={can.canEdit} />
    </>
  );

  if (items.length === 0) {
    return (
      <>
        <EmptyState
          icon="scissors"
          title={t("services.emptyTitle")}
          description={t("services.emptyHint")}
          action={
            can.canCreate ? (
              <Button onClick={() => setDrawer({ kind: "create", of: "service" })}>
                <Plus /> {t("services.action.create")}
              </Button>
            ) : undefined
          }
        />
        {drawers}
      </>
    );
  }

  return (
    <>
      <FilterTiles
        className="mb-section"
        title={t("services.categories")}
        label={t("services.categoriesAria")}
        hint={categoryHint}
        items={[
          { value: ALL, label: t("services.category.all"), count: items.length, icon: LayoutGrid },
          // Una categoría vacía no filtra nada: se gestiona desde su panel, no ocupa sitio aquí.
          ...categories.map((item) => ({ value: item.id, label: item.name, count: items.filter((service) => service.categoryId === item.id).length })).filter((tile) => tile.count > 0 || tile.value === category),
        ]}
        value={category}
        onChange={pickCategory}
        testId="services-category"
      />

      <React.Suspense fallback={<MetricSummary phone="none" loading className="mb-section" label={t("services.pulseAria")} items={servicesPulseSlots(t, can.seesMoney)} />}>
        <MetricSummary phone="none"
          className="mb-section"
          label={t("services.pulseAria")}
          items={[
            {
              label: t("services.pulse.active"),
              value: t("services.pulse.activeValue", { active: pulse.active, total: pulse.total }),
              caption: t("services.pulse.activeCaption"),
              hint: t("services.pulse.activeHint"),
              tone: "brand",
              icon: "scissors",
              chart: <MetricRing value={pulse.activeRate} ariaLabel={`${t("services.pulse.active")}: ${formatPercent(pulse.activeRate)}`} />,
            },
            { label: t("services.pulse.price"), value: formatMoney(pulse.avgPrice), caption: t("services.pulse.priceCaption", { duration: formatDuration(pulse.avgDurationMin) }), hint: t("services.pulse.priceHint"), tone: "positive", icon: "chart" },
            can.seesMoney && {
              label: t("services.pulse.margin"),
              value: pulse.avgMargin === null ? "—" : formatPercent(pulse.avgMargin),
              caption: t("services.pulse.marginCaption", { count: pulse.withCost, total: pulse.active }),
              hint: t("services.pulse.marginHint"),
              tone: "warning",
              icon: "award",
              // Anillo y no medidor: el medidor pinta «bajo 50» como riesgo, y un margen del 48 % no lo es.
              chart: pulse.avgMargin === null ? undefined : <MetricRing value={pulse.avgMargin} ariaLabel={`${t("services.pulse.margin")}: ${formatPercent(pulse.avgMargin)}`} />,
            },
          ]}
        />
      </React.Suspense>

      <AttentionCenter
        className="mb-section shrink-0"
        label={t("services.alert.aria")}
        calmTitle={t("services.alert.calmTitle")}
        calmDetail={t("services.alert.calmDetail")}
        topics={SERVICE_ALERTS.filter((item) => can.seesMoney || item.id !== "noCost").map((item) => {
          const cases = pool.filter(item.matches);
          return {
            id: item.id,
            icon: item.icon,
            label: t(item.labelKey),
            hint: t(item.hintKey),
            count: cases.length,
            tone: item.tone,
            cases: cases.map((service) => ({
              id: service.id,
              title: service.name,
              description: `${categoryName(categories, service.categoryId)} · ${formatDuration(service.durationMin)}`,
              meta: can.seesMoney ? formatMoney(service.price) : undefined,
              // Nadie lo ofrece: lo que toca es asignarle barberos, en su pestaña.
              action: item.id === "nobody" ? { label: t("services.attention.assign"), icon: <UserPlus />, onSelect: () => navigate(`/servicios/${service.id}?pestana=equipo`) } : undefined,
              onView: () => navigate(`/servicios/${service.id}`),
            })),
          };
        })}
        data-testid="services-attention"
      />


      <DataListBlock
        tableId="servicios-catalogo"
        hostsScreenActions
        title={t("services.listTitle")}
        views={[
          { id: ALL, label: t("services.kind.all"), count: countOf("service") + countOf("combo") },
          { id: "service", label: t("services.kind.services"), icon: <Scissors />, count: countOf("service") },
          { id: "combo", label: t("services.kind.combos"), icon: <Layers />, count: countOf("combo") },
        ]}
        view={kind}
        onViewChange={pickKind}
        viewsLabel={t("services.listTitle")}
        noun={t("services.noun")}
        gender="m"
        rows={filtered}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={(row) => `${row.name} ${row.description} ${categoryName(categories, row.categoryId)}`}
        searchPlaceholder={t("services.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        // En pantalla chica la fila abre la ficha: «Abrir ficha» en su «⋮» sería repetirlo.
        recordActions={compact ? actions.filter((action) => action.id !== "open") : actions}
        noMatch={{
          title: hasFilter ? t("services.emptyFiltered") : t("services.emptySearch"),
          onClear: hasFilter ? () => setFilters({ categoria: null, tipo: null, aviso: null }) : undefined,
          clearLabel: t("services.clearFilters"),
        }}
        renderListItem={(row, state) => (
          <ListItem
            leading={
              <span className="flex items-center gap-3">
                {state.checkbox}
                <ServiceGlyph kind={row.kind} imageUrl={row.imageUrl} />
              </span>
            }
            title={row.name}
            description={`${categoryName(categories, row.categoryId)} · ${formatDuration(row.durationMin)}`}
            meta={<span className="font-medium tabular-nums text-text-primary">{formatMoney(row.branchPrice ?? row.price)}</span>}
            // Casi todos están activos: en el teléfono la insignia sale solo en el que no.
            badge={compact && row.active ? undefined : <ActiveBadge active={row.active} />}
            actions={state.menu}
            selected={state.selected}
            onClick={compact && !state.checkbox ? () => navigate(`/servicios/${row.id}`) : undefined}
          />
        )}
      />

      <ScreenActions moreLabel={t("action.more")} selectedCount={selected.size} onClearSelection={clearSelection} actions={railActions} gender="m" isBlocked={drawer !== null || removing !== null || statusChange !== null} />

      {drawers}

      <ServiceStatusConfirm change={statusChange} branchId={branchId} onClose={() => setStatusChange(null)} onDone={clearSelection} />

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="destructive"
        title={t("services.remove.title", { name: removing?.name ?? "" })}
        description={t("services.remove.hint")}
        confirmLabel={t("action.delete")}
        loading={remove.isPending}
        onConfirm={() => {
          if (!removing) return;
          remove.mutate(removing.id, {
            onSuccess: () => {
              toast.success(t("services.remove.done"), { description: removing.name });
              setRemoving(null);
              clearSelection();
            },
            onError: (error) => {
              toast.error(describeError(error).title, { description: describeError(error).description });
              setRemoving(null);
            },
          });
        }}
      />
    </>
  );
}
