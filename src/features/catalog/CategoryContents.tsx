import * as React from "react";
import { ListItem } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback/EmptyState";
import { SearchField } from "@/components/search";
import { SelectableRow } from "@/components/selection/SelectableRow";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { useAppT } from "@/app/i18n";
import { matchesSearchText } from "@/lib/search/personSearch";

/** Las páginas de dentro del panel de categorías: lo que contiene una y elegir qué va en ella. */

/** Un servicio, un combo o un producto visto desde su categoría. */
export interface CategoryItem {
  id: string;
  name: string;
  categoryId: string;
  /** Lo que ayuda a reconocerlo: la duración, la marca. */
  detail?: string;
  /** Su foto o su icono. */
  leading: React.ReactNode;
  active: boolean;
}

export interface CategoryContentsProps {
  items: readonly CategoryItem[];
  /** Lo que se lee cuando no tiene nada. */
  empty: string;
  onOpenItem: (id: string) => void;
}

/** Lo que hay en una categoría; cada fila abre su ficha. */
export function CategoryContents({ items, empty, onOpenItem }: CategoryContentsProps) {
  const t = useAppT();
  if (items.length === 0) return <EmptyState variant="inline" title={empty} />;
  return (
    <div className="space-y-2" data-testid="category-contents">
      {items.map((item) => (
        <ListItem
          key={item.id}
          leading={item.leading}
          title={item.name}
          description={item.detail}
          badge={item.active ? undefined : <Badge variant="neutral">{t("catalog.branchOff")}</Badge>}
          onClick={() => onOpenItem(item.id)}
        />
      ))}
    </div>
  );
}

export interface CategoryPickerProps {
  categoryId: string;
  /** Todo el catálogo: lo de otra categoría también se puede traer. */
  items: readonly CategoryItem[];
  categoryNameOf: (categoryId: string) => string;
  selected: readonly string[];
  onChange: (selected: string[]) => void;
  label: string;
}

/** Marcar y desmarcar lo que va en la categoría, con buscador. Lo marcado se conserva al buscar. */
export function CategoryPicker({ categoryId, items, categoryNameOf, selected, onChange, label }: CategoryPickerProps) {
  const t = useAppT();
  const [query, setQuery] = React.useState("");
  const shown = items.filter((item) => matchesSearchText(`${item.name} ${item.detail ?? ""}`, query.trim()));
  return (
    <div className="flex flex-col gap-3">
      <SearchField size="sm" value={query} onChange={setQuery} placeholder={label} data-testid="category-pick-search" />
      {shown.length === 0 ? (
        <EmptyState variant="inline" title={t("catalog.categoryNoMatch", { query: query.trim() })} />
      ) : (
        <div role="group" aria-label={label} className="flex flex-col gap-1">
          {shown.map((item) => {
            const isChecked = selected.includes(item.id);
            const detail = item.categoryId === categoryId ? item.detail : t("catalog.categoryNow", { name: categoryNameOf(item.categoryId) });
            return (
              <SelectableRow key={item.id} role="checkbox" checked={isChecked} label={item.name} leading={item.leading} onClick={() => onChange(isChecked ? selected.filter((id) => id !== item.id) : [...selected, item.id])}>
                <Text as="span" size="sm" weight="medium">
                  {item.name}
                </Text>
                {detail && (
                  <Text as="span" size="ui" tone="muted">
                    {detail}
                  </Text>
                )}
              </SelectableRow>
            );
          })}
        </div>
      )}
    </div>
  );
}
