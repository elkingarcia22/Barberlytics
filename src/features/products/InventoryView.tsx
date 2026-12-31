import { ScreenActions } from "@/components/app-shell";
import * as React from "react";
import { ClipboardCheck } from "@/icons/glyphs/ClipboardCheck";
import { History } from "@/icons/glyphs/History";
import { PackageMinus } from "@/icons/glyphs/PackageMinus";
import { PackagePlus } from "@/icons/glyphs/PackagePlus";
import { PackageX } from "@/icons/glyphs/PackageX";
import { TriangleAlert } from "@/icons/glyphs/TriangleAlert";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { QueryBoundary } from "@/lib/query";
import { useCompactViewport } from "@/lib/viewport";
import { type RailActionSpec } from "@/components/action-rail";
import { DataListBlock } from "@/components/blocks";
import { ListItem } from "@/components/data-display/ListItem";
import { AttentionCenter, LoadingRegion, SkeletonTable } from "@/components/feedback";
import { AttentionSkeleton } from "@/features/catalog/CatalogHomeSkeleton";
import { formatAgo } from "@/features/customers/customersUtils";
import { inventoryCells, inventoryColumns } from "./inventoryHome";
import { StockBadge } from "./StockBadge";
import { STOCK_STATUS_KEYS, useInventory, type ManualKind, type StockItem, type StockStatus } from "./inventory";
import { ProductGlyph } from "./productsShared";
import { StockHistoryDialog } from "./StockHistoryDialog";
import { StockMovementDialog } from "./StockMovementDialog";

export interface InventoryViewProps {
  branchId: string;
  /** Entradas, conteos, mermas y el mínimo son de quien edita el catálogo; recepción solo consulta. */
  canEdit: boolean;
  /** El filtro por estado vive en la URL de la página. */
  status: StockStatus | null;
}

const PAGE_SIZE = 10;

/** Los temas de existencias, del más urgente al menos. */
const STOCK_TOPICS = [
  { status: "out", icon: PackageX, hintKey: "inventory.alert.outHint", tone: "negative" },
  { status: "low", icon: TriangleAlert, hintKey: "inventory.alert.lowHint", tone: "warning" },
] as const;

/**
 * Las existencias de la sucursal. Arriba, lo que hay que reponer (bajo el mínimo o agotado: lo
 * agotado ya no se ofrece en la reserva en línea); abajo, cada producto con cuántas hay, cuántas se
 * vendieron en 30 días y para cuántos días alcanzan a ese ritmo.
 */
export function InventoryView(props: InventoryViewProps) {
  const query = useInventory(props.branchId);
  return (
    <QueryBoundary query={query} loading={<InventorySkeleton />}>
      {(data) => <InventoryBody {...props} items={data.items} />}
    </QueryBoundary>
  );
}

/** Las existencias mientras llegan: «Por atender» arriba y la tabla de productos con su cabecera. */
function InventorySkeleton() {
  const t = useAppT();
  return (
    <LoadingRegion label={t("inventory.history.title")} className="flex flex-col gap-section" data-testid="inventory-loading">
      <AttentionSkeleton />
      <SkeletonTable rows={PAGE_SIZE} columns={5} />
    </LoadingRegion>
  );
}

type Dialog = { kind: "move"; of: ManualKind; productId: string | null; nonce: number } | { kind: "history"; item: StockItem };

function InventoryBody({ branchId, canEdit, status, items }: InventoryViewProps & { items: readonly StockItem[] }) {
  const t = useAppT();
  const { formatRelativeTime } = useLocale();
  const compact = useCompactViewport();
  const [selected, setSelected] = React.useState<ReadonlySet<string>>(new Set());
  const [dialog, setDialog] = React.useState<Dialog | null>(null);

  const rows = React.useMemo(() => (status ? items.filter((item) => item.status === status) : items), [items, status]);
  const single = selected.size === 1 ? items.find((item) => selected.has(item.productId)) : undefined;
  const columns = React.useMemo(() => inventoryColumns(t), [t]);
  const cells = React.useMemo(
    () =>
      inventoryCells(t, {
        formatAgo: (iso) => formatAgo(iso, formatRelativeTime),
      }),
    [t, formatRelativeTime]
  );

  const openMove = React.useCallback((of: ManualKind, productId: string | null) => setDialog({ kind: "move", of, productId, nonce: Date.now() }), []);
  const actions = React.useMemo<readonly RailActionSpec[]>(
    () => [
      ...(canEdit
        ? ([
            {
              id: "receive",
              label: t("inventory.action.receive"),
              icon: <PackagePlus className="size-4" strokeWidth={2.5} />,
              scope: ["screen", "single"],
              primary: true,
              onSelect: () => openMove("receive", single?.productId ?? null),
            },
            {
              id: "count",
              label: t("inventory.action.count"),
              icon: <ClipboardCheck className="size-5" strokeWidth={2} />,
              scope: ["screen", "single"],
              onSelect: () => openMove("count", single?.productId ?? null),
            },
            {
              id: "waste",
              label: t("inventory.action.waste"),
              icon: <PackageMinus className="size-5" strokeWidth={2} />,
              scope: ["single"],
              overflow: true,
              onSelect: () => openMove("waste", single?.productId ?? null),
            },
          ] satisfies RailActionSpec[])
        : []),
      {
        id: "history",
        label: t("inventory.action.history"),
        icon: <History className="size-5" strokeWidth={2} />,
        scope: ["single"],
        onSelect: () => single && setDialog({ kind: "history", item: single }),
      },
    ],
    [canEdit, openMove, single, t]
  );

  return (
    <>
      <AttentionCenter
        className="mb-section shrink-0"
        label={t("inventory.alert.aria")}
        calmTitle={t("inventory.alert.calmTitle")}
        calmDetail={t("inventory.alert.calmDetail")}
        // Lo agotado primero: ya no se ofrece en la reserva en línea.
        topics={STOCK_TOPICS.map((topic) => {
          const cases = items.filter((item) => item.status === topic.status);
          return {
            id: topic.status,
            icon: topic.icon,
            label: t(STOCK_STATUS_KEYS[topic.status]),
            hint: t(topic.hintKey),
            count: cases.length,
            tone: topic.tone,
            cases: cases.map((item) => ({
              id: item.productId,
              title: item.name,
              leading: <ProductGlyph imageUrl={item.imageUrl} />,
              description: t("inventory.listLine", { count: item.onHand, min: item.min, sold: item.sold30 }),
              action: canEdit ? { label: t("inventory.action.receive"), icon: <PackagePlus />, onSelect: () => openMove("receive", item.productId) } : undefined,
              onView: () => setDialog({ kind: "history", item }),
            })),
          };
        })}
        data-testid="inventory-alert"
      />

      <DataListBlock
        tableId="productos-existencias"
        hostsScreenActions
        title={t("inventory.listTitle")}
        noun={t("products.noun")}
        gender="m"
        rows={rows}
        columns={columns}
        cells={cells}
        getRowId={(row) => row.productId}
        getRowLabel={(row) => row.name}
        searchBy={(row) => `${row.name} ${row.sku ?? ""}`}
        searchPlaceholder={t("products.searchPlaceholder")}
        pageSize={PAGE_SIZE}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        // En pantalla chica la fila abre su historial: no hace falta también en el «⋮».
        recordActions={compact ? actions.filter((action) => action.id !== "history") : actions}
        noMatch={items.length > 0 ? { title: t("inventory.empty") } : undefined}
        renderListItem={(row, state) => (
          <ListItem
            leading={
              <span className="flex items-center gap-3">
                {state.checkbox}
                <ProductGlyph imageUrl={row.imageUrl} />
              </span>
            }
            title={row.name}
            description={t(compact ? "inventory.listLineShort" : "inventory.listLine", {
              count: row.onHand,
              min: row.min,
              sold: row.sold30,
            })}
            badge={<StockBadge status={row.status} label={t(STOCK_STATUS_KEYS[row.status])} />}
            actions={state.menu}
            selected={state.selected}
            onClick={compact && !state.checkbox ? () => setDialog({ kind: "history", item: row }) : undefined}
          />
        )}
      />

      <ScreenActions moreLabel={t("action.more")} selectedCount={selected.size} onClearSelection={() => setSelected(new Set())} actions={actions} gender="m" isBlocked={dialog !== null} />

      {dialog?.kind === "move" && <StockMovementDialog key={dialog.nonce} open onOpenChange={(open) => !open && setDialog(null)} branchId={branchId} items={items} productId={dialog.productId} kind={dialog.of} />}
      {dialog?.kind === "history" && <StockHistoryDialog open onOpenChange={(open) => !open && setDialog(null)} branchId={branchId} item={dialog.item} canEdit={canEdit} />}
    </>
  );
}
