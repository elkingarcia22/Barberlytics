import * as React from "react";
import { useNavigate } from "react-router";
import { Package } from "@/icons/glyphs/Package";
import { useAppT } from "@/app/i18n";
import { CategoriesDrawer, type CategoriesDrawerMessages } from "@/features/catalog/CategoriesDrawer";
import { ProductGlyph } from "./productsShared";
import { useAssignProductCategory, useRemoveProductCategory, useSaveProductCategory } from "./queries";
import { UNCATEGORIZED_PRODUCT_ID, type CatalogProduct, type ProductCategory } from "./types";

export interface ProductCategoriesDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: readonly ProductCategory[];
  items: readonly CatalogProduct[];
  /** Las casillas de categorías de quien mira; recepción solo las consulta. */
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
}

/** Las categorías de productos: el panel compartido del catálogo, con sus textos y sus mutaciones. */
export function ProductCategoriesDrawer({ open, onOpenChange, categories, items, canCreate, canEdit, canDelete }: ProductCategoriesDrawerProps) {
  const t = useAppT();
  const navigate = useNavigate();
  const assign = useAssignProductCategory();
  const save = useSaveProductCategory();
  const remove = useRemoveProductCategory();

  const messages = React.useMemo<CategoriesDrawerMessages>(
    () => ({
      title: t("products.category.title"),
      hint: t("products.category.hint"),
      formHint: t("products.category.formHint"),
      newLabel: t("products.category.new"),
      createTitle: t("products.category.new"),
      editTitle: t("products.category.editTitle"),
      create: t("products.category.create"),
      save: t("products.form.save"),
      back: t("products.category.back"),
      name: t("products.form.name"),
      description: t("products.form.description"),
      nameError: t("products.category.error.name"),
      uncategorizedHint: t("products.category.uncategorizedHint"),
      created: t("products.category.created"),
      saved: t("products.category.saved"),
      removed: t("products.category.removed"),
      remove: t("action.delete"),
      empty: t("products.category.empty"),
      pickTitle: t("products.category.pick"),
      pickHint: t("products.category.pickHint"),
      pickSearch: t("products.category.pickSearch"),
      assigned: t("products.category.assigned"),
      count: (count) => t("products.category.count", { count }),
      editAria: (name) => t("products.category.editAria", { name }),
      removeAria: (name) => t("products.category.removeAria", { name }),
      removeTitle: (name) => t("products.category.removeTitle", { name }),
      removeHint: (count) => t("products.category.removeHint", { count }),
    }),
    [t]
  );

  return (
    <CategoriesDrawer
      open={open}
      onOpenChange={onOpenChange}
      categories={categories}
      items={items.map((item) => ({ id: item.id, name: item.name, categoryId: item.categoryId, detail: item.brand ?? undefined, leading: <ProductGlyph imageUrl={item.imageUrl} />, active: item.active }))}
      onOpenItem={(id) => navigate(`/productos/${id}`)}
      photoIcon={<Package />}
      onAssign={(id, change) => assign.mutateAsync({ id, change })}
      assigning={assign.isPending}
      fixedId={UNCATEGORIZED_PRODUCT_ID}
      messages={messages}
      saving={save.isPending}
      removing={remove.isPending}
      onSave={(id, input) => save.mutateAsync({ id, input: { name: input.name, description: input.description, imageUrl: input.imageUrl } })}
      onRemove={(id) => remove.mutateAsync(id)}
      canCreate={canCreate}
      canEdit={canEdit}
      canDelete={canDelete}
    />
  );
}
