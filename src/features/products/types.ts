import { z } from "zod";
import type { AppMessageKey } from "@/app/i18n/types";

export const productVisibilitySchema = z.enum(["public", "private"]);
export type ProductVisibility = z.infer<typeof productVisibilitySchema>;

export const productCategorySchema = z.object({ id: z.string(), name: z.string(), description: z.string(), imageUrl: z.string().nullable().optional() });
export type ProductCategory = z.infer<typeof productCategorySchema>;

export const catalogProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  categoryId: z.string(),
  /** Precio de venta. */
  price: z.number(),
  /** El precio en la sucursal activa si no es el general; `null` = el general. */
  branchPrice: z.number().nullable().optional(),
  /** Precio de compra; `null` si no se ha registrado. */
  cost: z.number().nullable(),
  /** Su impuesto de Configuración, `NO_TAX_GROUP` si no lleva, o `null` si usa el de la sucursal. */
  taxGroupId: z.string().nullable().optional(),
  /** Lo que suma ese impuesto; lo calcula el servidor. */
  taxRate: z.number().nullable(),
  /** Las sucursales donde está activo. */
  activeBranchIds: z.array(z.string()).optional(),
  sku: z.string().nullable(),
  brand: z.string().nullable(),
  distributor: z.string().nullable(),
  /** Si el cliente lo ve al reservar en línea. */
  visibility: productVisibilitySchema,
  /** Si los barberos pueden venderlo desde su caja. */
  sellable: z.boolean(),
  /** Si se vende en la sucursal activa. */
  active: z.boolean(),
  /** La foto del producto; sin ella se pinta el icono. */
  imageUrl: z.string().nullable().optional(),
  /** Hasta cinco fotos más, para la ficha. */
  gallery: z.array(z.string()).optional(),
  createdAt: z.string(),
});
export type CatalogProduct = z.infer<typeof catalogProductSchema>;

export const productsCatalogSchema = z.object({ categories: z.array(productCategorySchema), items: z.array(catalogProductSchema) });
export type ProductsCatalog = z.infer<typeof productsCatalogSchema>;

/** La categoría a la que caen los productos cuando se borra la suya. */
export const UNCATEGORIZED_PRODUCT_ID = "pcat_none";

/** Lo que captura el formulario. Los mensajes son claves del diccionario. */
export const productInputSchema = z.object({
  name: z.string().trim().min(2, "products.form.error.name"),
  description: z.string().trim(),
  categoryId: z.string().min(1, "products.form.error.category"),
  price: z.number({ error: "products.form.error.price" }).min(0, "products.form.error.price"),
  branchPrice: z.number().min(0, "products.form.error.price").nullable(),
  cost: z.number().min(0, "products.form.error.cost").nullable(),
  taxGroupId: z.string().nullable(),
  /** Las sucursales donde queda activo. */
  activeBranchIds: z.array(z.string()),
  sku: z.string().trim(),
  brand: z.string().trim(),
  distributor: z.string().trim(),
  visibility: productVisibilitySchema,
  sellable: z.boolean(),
  /** Enlace o imagen subida (data URL); `null` = sin foto. */
  imageUrl: z.string().nullable(),
  /** Las demás fotos: enlaces o imágenes subidas (data URL). */
  gallery: z.array(z.string()).max(5),
});
export type ProductInput = z.infer<typeof productInputSchema>;

export const emptyProductInput = (categoryId: string, branchId: string): ProductInput => ({ name: "", description: "", categoryId, price: Number.NaN, branchPrice: null, cost: null, taxGroupId: null, sku: "", brand: "", distributor: "", visibility: "public", sellable: true, imageUrl: null, gallery: [], activeBranchIds: [branchId] });

export function inputFromProduct(product: CatalogProduct): ProductInput {
  return { name: product.name, description: product.description, categoryId: product.categoryId, price: product.price, branchPrice: product.branchPrice ?? null, cost: product.cost, taxGroupId: product.taxGroupId ?? null, sku: product.sku ?? "", brand: product.brand ?? "", distributor: product.distributor ?? "", visibility: product.visibility, sellable: product.sellable, imageUrl: product.imageUrl ?? null, gallery: product.gallery ?? [], activeBranchIds: product.activeBranchIds ?? [] };
}

export interface ProductCategoryInput {
  name: string;
  description: string;
  imageUrl: string | null;
}

/** Los productos que entran a una categoría y los que salen de ella a «Sin categoría». */
export interface ProductCategoryChange {
  add: string[];
  remove: string[];
}

export const PRODUCT_VISIBILITY_KEYS: Readonly<Record<ProductVisibility, AppMessageKey>> = { public: "products.visibility.public", private: "products.visibility.private" };
