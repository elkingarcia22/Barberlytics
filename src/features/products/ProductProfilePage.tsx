import * as React from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowLeft } from "@/icons/glyphs/ArrowLeft";
import { Barcode } from "@/icons/glyphs/Barcode";
import { CalendarClock } from "@/icons/glyphs/CalendarClock";
import { FolderTree } from "@/icons/glyphs/FolderTree";
import { Globe } from "@/icons/glyphs/Globe";
import { Pencil } from "@/icons/glyphs/Pencil";
import { Percent } from "@/icons/glyphs/Percent";
import { Power } from "@/icons/glyphs/Power";
import { PowerOff } from "@/icons/glyphs/PowerOff";
import { ShoppingBag } from "@/icons/glyphs/ShoppingBag";
import { Tag } from "@/icons/glyphs/Tag";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { Truck } from "@/icons/glyphs/Truck";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { QueryBoundary } from "@/lib/query";
import { ScreenActions } from "@/components/app-shell";
import { type RailActionSpec } from "@/components/action-rail";
import { EmptyState, LoadingRegion, SkeletonDetail } from "@/components/feedback";
import { ConfirmDialog } from "@/components/overlays";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/typography";
import { useAccess } from "@/features/access";
import { BranchAvailabilityCard } from "@/features/catalog/BranchAvailability";
import { CatalogGalleryCard } from "@/features/catalog/CatalogGalleryCard";
import { catalogAccess } from "@/features/catalog/catalogAccess";
import { useCatalogTax } from "@/features/catalog/useCatalogTax";
import { useMoney } from "@/features/calendar/calendarFormat";
import { marginOf } from "@/features/services/servicesUtils";
import { InfoRow } from "@/features/team/teamShared";
import { useBranchId } from "@/features/team/teamUtils";
import { ProductFormDrawer } from "./ProductFormDrawer";
import { categoryName, profitOf } from "./productsHome";
import { ProductActiveBadge, ProductGlyph, ProductVisibilityBadge, SellableBadge } from "./productsShared";
import { useProductQuery, useProductsQuery, useRemoveProduct, useSetProductsActive } from "./queries";
import type { CatalogProduct, ProductCategory } from "./types";
import { InfoCard } from "@/components/layout";
import { MetricRow, ModuleShell } from "@/components/blocks";

/**
 * La ficha de un producto, en una sola pantalla: lo que antes estaba
 * repartido entre «General» y «Avanzado». Arriba los números —precio de
 * venta, de compra, lo que deja cada unidad y el margen—; debajo qué es,
 * de quién se compra y cómo se vende.
 */

const DATE_LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };

/** El camino hasta la ficha: la lista y, cuando llega, el nombre. */
function useCrumbs() {
  const t = useAppT();
  const navigate = useNavigate();
  return (name: string) => [{ label: t("products.title"), onClick: () => navigate("/productos") }, name];
}

export function ProductProfilePage() {
  const crumbs = useCrumbs();
  const t = useAppT();
  const navigate = useNavigate();
  const { id = "" } = useParams();
  const branchId = useBranchId();
  const product = useProductQuery(id, branchId);
  const catalog = useProductsQuery(branchId);

  return (
    <QueryBoundary
      query={product}
      loading={
        <ModuleShell breadcrumbs={crumbs(t("products.profile.title"))}>
          <LoadingRegion label={t("products.profile.title")} data-testid="product-loading">
            <SkeletonDetail />
          </LoadingRegion>
        </ModuleShell>
      }
      error={(error, retry) => (
        <ModuleShell breadcrumbs={crumbs(t("products.profile.title"))}>
          <EmptyState
            title={t("products.profile.notFound")}
            description={`${t("products.profile.notFoundHint")} ${describeError(error).description}`}
            action={
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => navigate("/productos")}>
                  <ArrowLeft /> {t("products.profile.back")}
                </Button>
                <Button onClick={retry}>{t("common.retry")}</Button>
              </div>
            }
          />
        </ModuleShell>
      )}
    >
      {(data) => <ProductProfile product={data} categories={catalog.data?.categories ?? []} branchId={branchId} />}
    </QueryBoundary>
  );
}

function ProductProfile({ product, categories, branchId }: { product: CatalogProduct; categories: readonly ProductCategory[]; branchId: string }) {
  const t = useAppT();
  const crumbs = useCrumbs();
  const navigate = useNavigate();
  const { formatNumber, formatDate } = useLocale();
  const formatMoney = useMoney();
  const setActive = useSetProductsActive(branchId);
  const remove = useRemoveProduct();
  const [editing, setEditing] = React.useState(false);
  const [confirmRemove, setConfirmRemove] = React.useState(false);
  // Recepción abre la ficha para vender: precio de venta sí; costo, ganancia y margen no.
  const { canToggle, canDelete, canEdit, seesMoney } = catalogAccess(useAccess(), "products");

  const tax = useCatalogTax();
  const margin = marginOf(product);
  const profit = profitOf(product);
  const percent = (value: number) => `${formatNumber(value, { maximumFractionDigits: 1 })}%`;
  const notSet = t("products.profile.notSet");

  const toggleActive = React.useCallback(() => {
    const turningOn = !product.active;
    setActive.mutate(
      { productIds: [product.id], active: turningOn },
      {
        onSuccess: () => toast.success(t(turningOn ? "products.activated" : "products.deactivated", { count: 1 }), { description: t(turningOn ? "products.activatedHint" : "products.deactivatedHint") }),
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
      }
    );
  }, [product.active, product.id, setActive, t]);

  const actions = React.useMemo<readonly RailActionSpec[]>(
    () => [
      ...(!canToggle
        ? []
        : product.active
        ? [{ id: "deactivate", label: t("products.action.deactivate"), icon: <PowerOff className="size-5" strokeWidth={2} />, scope: ["screen"] as const, onSelect: toggleActive }]
        : [{ id: "activate", label: t("products.action.activate"), icon: <Power className="size-5" strokeWidth={2} />, scope: ["screen"] as const, onSelect: toggleActive }]),
      ...(canDelete ? [{ id: "delete", label: t("action.delete"), icon: <Trash2 className="size-5" strokeWidth={2} />, scope: ["screen"] as const, tone: "danger" as const, overflow: true, onSelect: () => setConfirmRemove(true) }] : []),
      ...(canEdit ? [{ id: "edit", label: t("action.edit"), icon: <Pencil className="size-4" strokeWidth={2.5} />, scope: ["screen"] as const, primary: true, onSelect: () => setEditing(true) }] : []),
    ],
    [canDelete, canEdit, canToggle, product.active, t, toggleActive]
  );

  return (
    <ModuleShell
      breadcrumbs={crumbs(product.name)}
      leading={<ProductGlyph size="xl" imageUrl={product.imageUrl} />}
      title={
        <span className="flex flex-wrap items-center gap-2">
          {product.name}
          <ProductActiveBadge active={product.active} />
          <SellableBadge sellable={product.sellable} />
        </span>
      }
      description={[categoryName(categories, product.categoryId), product.brand, formatMoney(product.branchPrice ?? product.price)].filter(Boolean).join(" · ")}
    >
      <div className="space-y-section">
        <MetricRow
        label={t("products.profile.numbersAria")}
        items={[
          { label: t("products.column.price"), value: formatMoney(product.branchPrice ?? product.price), caption: tax.captionOf(product), tone: "brand", icon: "chart" },
          seesMoney && { label: t("products.column.cost"), value: product.cost === null ? "—" : formatMoney(product.cost), caption: product.cost === null ? t("products.profile.costMissing") : t("products.profile.costCaption"), hint: t("products.profile.costHint"), tone: "warning", icon: "file" },
          seesMoney && { label: t("products.profile.profit"), value: profit === null ? "—" : formatMoney(profit), caption: profit === null ? t("products.profile.marginMissing") : t("products.profile.profitCaption"), tone: "positive", icon: "award" },
          seesMoney && { label: t("products.column.margin"), value: margin === null ? "—" : percent(margin), caption: margin === null ? t("products.profile.marginMissing") : t("products.profile.marginCaption"), hint: t("products.pulse.marginHint"), tone: "brand", icon: "chart" },
        ]}
      />

        <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-stack">
            <InfoCard title={t("products.profile.about")}>
              <Text tone={product.description ? "default" : "muted"}>{product.description || t("products.profile.noDescription")}</Text>
            </InfoCard>
            <CatalogGalleryCard photos={product.gallery ?? []} name={product.name} />
            <InfoCard title={t("products.profile.supply")} description={t("products.profile.supplyHint")}>
              <InfoRow icon={<Tag />} label={t("products.form.brand")}>
                {product.brand ?? notSet}
              </InfoRow>
              <InfoRow icon={<Truck />} label={t("products.form.distributor")}>
                {product.distributor ?? notSet}
              </InfoRow>
              <InfoRow icon={<Barcode />} label={t("products.form.sku")}>
                {product.sku ? <span className="font-mono text-xs">{product.sku}</span> : notSet}
              </InfoRow>
            </InfoCard>
            <BranchAvailabilityCard activeBranchIds={product.activeBranchIds ?? []} />
          </div>

          <InfoCard title={t("products.profile.selling")}>
            <InfoRow icon={<FolderTree />} label={t("products.column.category")}>
              {categoryName(categories, product.categoryId)}
            </InfoRow>
            <InfoRow icon={<ShoppingBag />} label={t("products.form.sellable")}>
              {t(product.sellable ? "products.profile.sellableOn" : "products.profile.sellableOff")}
            </InfoRow>
            <InfoRow icon={<Globe />} label={t("products.form.public")}>
              <span className="flex flex-wrap items-center gap-2">
                <ProductVisibilityBadge visibility={product.visibility} />
                {t(product.visibility === "public" ? "products.profile.publicOn" : "products.profile.publicOff")}
              </span>
            </InfoRow>
            <InfoRow icon={<Percent />} label={t("catalog.tax")}>
              {tax.nameOf(product)}
            </InfoRow>
            <InfoRow icon={<CalendarClock />} label={t("products.profile.createdAt")}>
              {formatDate(new Date(product.createdAt), DATE_LONG)}
            </InfoRow>
          </InfoCard>
        </div>
      </div>

      <ScreenActions moreLabel={t("action.more")} actions={actions} selectedCount={0} onClearSelection={() => undefined} isBlocked={editing || confirmRemove} />

      <ProductFormDrawer open={editing} onOpenChange={setEditing} product={product} categories={categories} branchId={branchId} />

      <ConfirmDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        variant="destructive"
        title={t("products.remove.title", { name: product.name })}
        description={t("products.remove.hint")}
        confirmLabel={t("action.delete")}
        loading={remove.isPending}
        onConfirm={() =>
          remove.mutate(product.id, {
            onSuccess: () => {
              toast.success(t("products.remove.done"), { description: product.name });
              navigate("/productos");
            },
            onError: (error) => {
              toast.error(describeError(error).title, { description: describeError(error).description });
              setConfirmRemove(false);
            },
          })
        }
      />
    </ModuleShell>
  );
}
