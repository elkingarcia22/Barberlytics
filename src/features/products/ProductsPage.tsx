import * as React from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Eye } from "@/icons/glyphs/Eye";
import { FolderTree } from "@/icons/glyphs/FolderTree";
import { LayoutGrid } from "@/icons/glyphs/LayoutGrid";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Plus } from "@/icons/glyphs/Plus";
import { Power } from "@/icons/glyphs/Power";
import { PowerOff } from "@/icons/glyphs/PowerOff";
import { Trash2 } from "@/icons/glyphs/Trash2";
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
import { InventoryView } from "./InventoryView";
import { ProductCategoriesDrawer } from "./ProductCategoriesDrawer";
import { ProductFormDrawer } from "./ProductFormDrawer";
import { ALL, PRODUCT_ALERTS, categoryName, parseCategory, PRODUCT_DESC_FIRST, productCells, productSortValues, productColumns, productsPulse, type ProductAlertId } from "./productsHome";
import { ProductActiveBadge, ProductGlyph } from "./productsShared";
import { useProductsQuery, useRemoveProduct, useSetProductsActive } from "./queries";
import type { CatalogProduct, ProductsCatalog } from "./types";

const PAGE_SIZE = 10;
const ALERT_IDS: readonly string[] = PRODUCT_ALERTS.map((alert) => alert.id);

/** Las tarjetas del pulso, para que su skeleton lleve los mismos títulos. */
function productsPulseSlots(t: ReturnType<typeof useAppT>): PulseSlot[] {
  return [
    { label: t("products.pulse.onSale"), icon: "building", tone: "brand" },
    { label: t("products.pulse.price"), icon: "chart", tone: "positive" },
    { label: t("products.pulse.margin"), icon: "award", tone: "warning" },
  ];
}

/**
 * El catálogo de productos.
 *
 * El mismo molde que el de servicios: las categorías dejan de ser una pestaña
 * aparte y pasan a ser el filtro de arriba, con su recuento; la tabla enseña
 * lo que antes había que abrir producto por producto —precio de compra,
 * margen, si el equipo lo puede vender—; y activar o desactivar se hace aquí
 * mismo, sobre las filas marcadas. Los filtros viven en la URL.
 */
export function ProductsPage() {
  const t = useAppT();
  const branchId = useBranchId();
  const query = useProductsQuery(branchId);
  const access = useAccess();
  const can = React.useMemo(() => catalogAccess(access, "products"), [access]);
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("vista") === "existencias" ? "inventory" : "catalog";
  const statusParam = searchParams.get("estado");
  const stockFilter = statusParam === "low" || statusParam === "out" ? statusParam : null;
  const setParams = (next: Record<string, string | null>) =>
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current);
        for (const [key, value] of Object.entries(next)) {
          if (value === null) params.delete(key);
          else params.set(key, value);
        }
        return params;
      },
      { replace: true }
    );

  return (
    <ModuleShell
      breadcrumbs={[t("products.title")]}
      title={t("products.title")}
      description={t("products.description")}
      phoneDescription={false}
      tabs={[
        { id: "catalog", label: t("products.view.catalog") },
        { id: "inventory", label: t("products.view.inventory") },
      ]}
      tab={view}
      onTabChange={(next) => setParams({ vista: next === "inventory" ? "existencias" : null, estado: null, categoria: null, aviso: null })}
    >

      {view === "inventory" ? (
        <InventoryView branchId={branchId} canEdit={can.canEdit} status={stockFilter} />
      ) : (
        <QueryBoundary
          query={query}
          loading={<CatalogHomeSkeleton pulse={can.seesMoney ? productsPulseSlots(t) : undefined} rows={PAGE_SIZE} label={t("products.title")} categoriesTitle={t("products.categories")} data-testid="products-loading" />}
        >
          {(data) => <ProductsHome catalog={data} branchId={branchId} />}
        </QueryBoundary>
      )}
    </ModuleShell>
  );
}

type Drawer = { kind: "create" } | { kind: "edit"; product: CatalogProduct } | { kind: "categories" };

function ProductsHome({ catalog, branchId }: { catalog: ProductsCatalog; branchId: string }) {
  const t = useAppT();
  const navigate = useNavigate();
  const { formatNumber } = useLocale();
  const formatMoney = useMoney();
  const [searchParams, setSearchParams] = useSearchParams();
  const setActive = useSetProductsActive(branchId);
  const remove = useRemoveProduct();
  const { categories, items } = catalog;

  const category = parseCategory(searchParams.get("categoria"), categories);
  const alertParam = searchParams.get("aviso");
  const alert = ALERT_IDS.includes(alertParam ?? "") ? (alertParam as ProductAlertId) : null;
  const setFilters = (next: { categoria?: string | null; aviso?: string | null }) =>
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
  const [removing, setRemoving] = React.useState<CatalogProduct | null>(null);
  const clearSelection = () => setSelected(new Set());

  const formatPercent = React.useCallback((value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`, [formatNumber]);
  /* Recepción consulta el catálogo para vender: sin acciones, sin costo ni
     margen, sin el pulso ni los avisos de gestión. Borrar es del dueño. */
  const access = useAccess();
  const can = React.useMemo(() => catalogAccess(access, "products"), [access]);
  const columns = React.useMemo(() => productColumns(t, { money: can.seesMoney }), [t, can.seesMoney]);
  const [sort, setSort] = React.useState<CatalogSort | null>(null);
  const sortValues = React.useMemo(() => productSortValues(categories), [categories]);
  const cells = React.useMemo(
    () => sortableCells(productCells(t, { categories, formatMoney, formatPercent }), { sort, onSort: setSort, values: sortValues, descFirst: PRODUCT_DESC_FIRST }),
    [t, categories, formatMoney, formatPercent, sort, sortValues]
  );

  const pool = React.useMemo(() => items.filter((item) => category === ALL || item.categoryId === category), [items, category]);
  const pulse = React.useMemo(() => productsPulse(pool), [pool]);
  const preset = PRODUCT_ALERTS.find((item) => item.id === alert);
  const filtered = React.useMemo(() => sortCatalog(pool.filter((item) => !preset || preset.matches(item)), sort, sortValues), [pool, preset, sort, sortValues]);

  const marked = React.useMemo(() => items.filter((item) => selected.has(item.id)), [items, selected]);
  const single = marked.length === 1 ? marked[0] : undefined;
  /* Si todo lo marcado está activo, la acción es apagarlo; si hay algo apagado, encenderlo. */
  const turningOn = marked.some((item) => !item.active);

  const toggleActive = React.useCallback(() => {
    if (marked.length === 0) return;
    setActive.mutate(
      { productIds: marked.map((item) => item.id), active: turningOn },
      {
        onSuccess: () => {
          toast.success(t(turningOn ? "products.activated" : "products.deactivated", { count: marked.length }), { description: t(turningOn ? "products.activatedHint" : "products.deactivatedHint") });
          setSelected(new Set());
        },
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );
  }, [marked, setActive, t, turningOn]);

  const actions = React.useMemo<readonly RailActionSpec[]>(
    () => {
      const allowed: Readonly<Record<string, boolean>> = { categories: can.categories.view, create: can.canCreate, open: true, edit: can.canEdit, toggle: can.canToggle, delete: can.canDelete };
      const all: readonly RailActionSpec[] = [
      { id: "categories", label: t("products.action.categories"), icon: <FolderTree className="size-5" strokeWidth={2} />, scope: ["screen"], onSelect: () => setDrawer({ kind: "categories" }) },
      { id: "create", label: t("products.action.create"), icon: <Plus className="size-4" strokeWidth={2.5} />, scope: ["screen"], primary: true, onSelect: () => setDrawer({ kind: "create" }) },
      { id: "open", label: t("products.action.open"), icon: <Eye className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && navigate(`/productos/${single.id}`) },
      { id: "edit", label: t("action.edit"), icon: <Pencil className="size-5" strokeWidth={2} />, scope: ["single"], onSelect: () => single && setDrawer({ kind: "edit", product: single }) },
      {
        id: "toggle",
        label: t(turningOn ? "products.action.activate" : "products.action.deactivate"),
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

  /* Cambiar de categoría con un aviso puesto puede dejar la lista en blanco, así que lo suelta. */
  const pickCategory = (value: string) => {
    setFilters({ categoria: value, aviso: null });
    clearSelection();
  };
  const pickAlert = (id: ProductAlertId) => setFilters({ aviso: alert === id ? null : id });
  // Los avisos de la lista también se pueden poner a la vista en la barra («Editar acciones»).
  const railActions = [
    ...actions,
    ...PRODUCT_ALERTS.map((item) => railFilterAction({ id: item.id, label: t(item.labelKey), icon: <item.icon className="size-5" strokeWidth={2} />, active: alert === item.id, onToggle: () => pickAlert(item.id) })),
  ];

  const activeCategory = categories.find((item) => item.id === category);
  const categoryHint = activeCategory ? activeCategory.description || t("products.category.noDescription") : t("products.category.allHint");
  const hasFilter = category !== ALL || alert !== null;
  const compact = useCompactViewport();

  const drawers = (
    <>
      <ProductFormDrawer
        open={drawer?.kind === "create" || drawer?.kind === "edit"}
        onOpenChange={(open) => !open && setDrawer(null)}
        product={drawer?.kind === "edit" ? drawer.product : null}
        categories={categories}
        branchId={branchId}
        defaultCategoryId={category === ALL ? undefined : category}
      />
      <ProductCategoriesDrawer open={drawer?.kind === "categories"} onOpenChange={(open) => !open && setDrawer(null)} categories={categories} items={items} canCreate={can.categories.create} canEdit={can.categories.edit} canDelete={can.categories.delete} />
    </>
  );

  if (items.length === 0) {
    return (
      <>
        <EmptyState
          icon="templates"
          title={t("products.emptyTitle")}
          description={t("products.emptyHint")}
          action={
            can.canCreate ? (
              <Button onClick={() => setDrawer({ kind: "create" })}>
                <Plus /> {t("products.action.create")}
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
        title={t("products.categories")}
        label={t("products.categoriesAria")}
        hint={categoryHint}
        items={[
          { value: ALL, label: t("products.category.all"), count: items.length, icon: LayoutGrid },
          // Una categoría vacía no filtra nada: se gestiona desde su panel, no ocupa sitio aquí.
          ...categories.map((item) => ({ value: item.id, label: item.name, count: items.filter((product) => product.categoryId === item.id).length })).filter((tile) => tile.count > 0 || tile.value === category),
        ]}
        value={category}
        onChange={pickCategory}
        testId="products-category"
      />

      {can.seesMoney && (
      <React.Suspense fallback={<MetricSummary phone="none" loading className="mb-section" label={t("products.pulseAria")} items={productsPulseSlots(t)} />}>
        <MetricSummary phone="none"
          className="mb-section"
          label={t("products.pulseAria")}
          items={[
            {
              label: t("products.pulse.onSale"),
              value: t("products.pulse.onSaleValue", { onSale: pulse.onSale, total: pulse.total }),
              caption: t("products.pulse.onSaleCaption"),
              hint: t("products.pulse.onSaleHint"),
              tone: "brand",
              icon: "building",
              chart: <MetricRing value={pulse.onSaleRate} ariaLabel={`${t("products.pulse.onSale")}: ${formatPercent(pulse.onSaleRate)}`} />,
            },
            { label: t("products.pulse.price"), value: formatMoney(pulse.avgPrice), caption: t("products.pulse.priceCaption", { count: pulse.onSale }), hint: t("products.pulse.priceHint"), tone: "positive", icon: "chart" },
            {
              label: t("products.pulse.margin"),
              value: pulse.avgMargin === null ? "—" : formatPercent(pulse.avgMargin),
              caption: t("products.pulse.marginCaption", { count: pulse.withCost, total: pulse.onSale }),
              hint: t("products.pulse.marginHint"),
              tone: "warning",
              icon: "award",
              // Anillo y no medidor: el medidor pinta «bajo 50» como riesgo, y un margen del 48 % no lo es.
              chart: pulse.avgMargin === null ? undefined : <MetricRing value={pulse.avgMargin} ariaLabel={`${t("products.pulse.margin")}: ${formatPercent(pulse.avgMargin)}`} />,
            },
          ]}
        />
      </React.Suspense>
      )}

      {can.seesMoney && (
      <AttentionCenter
        className="mb-section shrink-0"
        label={t("products.alert.aria")}
        calmTitle={t("products.alert.calmTitle")}
        calmDetail={t("products.alert.calmDetail")}
        topics={PRODUCT_ALERTS.map((item) => {
          const cases = pool.filter(item.matches);
          return {
            id: item.id,
            icon: item.icon,
            label: t(item.labelKey),
            hint: t(item.hintKey),
            count: cases.length,
            tone: item.tone,
            cases: cases.map((product) => ({
              id: product.id,
              title: product.name,
              description: [categoryName(categories, product.categoryId), product.brand].filter(Boolean).join(" · "),
              meta: formatMoney(product.price),
              onView: () => navigate(`/productos/${product.id}`),
            })),
          };
        })}
        data-testid="products-attention"
      />
      )}

      <DataListBlock
        tableId="productos-catalogo"
        hostsScreenActions
        title={t("products.listTitle")}
        noun={t("products.noun")}
        gender="m"
        rows={filtered}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.name}
        searchBy={(row) => `${row.name} ${row.brand ?? ""} ${row.sku ?? ""} ${row.distributor ?? ""} ${categoryName(categories, row.categoryId)}`}
        searchPlaceholder={t("products.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        // En pantalla chica la fila abre la ficha: «Abrir ficha» en su «⋮» sería repetirlo.
        recordActions={compact ? actions.filter((action) => action.id !== "open") : actions}
        noMatch={{
          title: hasFilter ? t("products.emptyFiltered") : t("products.emptySearch"),
          onClear: hasFilter ? () => setFilters({ categoria: null, aviso: null }) : undefined,
          clearLabel: t("products.clearFilters"),
        }}
        renderListItem={(row, state) => (
          <ListItem
            leading={
              <span className="flex items-center gap-3">
                {state.checkbox}
                <ProductGlyph imageUrl={row.imageUrl} />
              </span>
            }
            title={row.name}
            description={[categoryName(categories, row.categoryId), row.brand].filter(Boolean).join(" · ")}
            meta={<span className="font-medium tabular-nums text-text-primary">{formatMoney(row.branchPrice ?? row.price)}</span>}
            // Casi todos están activos: en el teléfono la insignia sale solo en el que no.
            badge={compact && row.active ? undefined : <ProductActiveBadge active={row.active} />}
            actions={state.menu}
            selected={state.selected}
            onClick={compact && !state.checkbox ? () => navigate(`/productos/${row.id}`) : undefined}
          />
        )}
      />

      <ScreenActions moreLabel={t("action.more")} selectedCount={selected.size} onClearSelection={clearSelection} actions={railActions} gender="m" isBlocked={drawer !== null || removing !== null} />

      {drawers}

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        variant="destructive"
        title={t("products.remove.title", { name: removing?.name ?? "" })}
        description={t("products.remove.hint")}
        confirmLabel={t("action.delete")}
        loading={remove.isPending}
        onConfirm={() => {
          if (!removing) return;
          remove.mutate(removing.id, {
            onSuccess: () => {
              toast.success(t("products.remove.done"), { description: removing.name });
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
