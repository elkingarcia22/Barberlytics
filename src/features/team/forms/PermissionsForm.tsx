import { RotateCcw } from "@/icons/glyphs/RotateCcw";
import { useAppT } from "@/app/i18n";
import { PermissionMatrix, type PermissionBlock, type PermissionColumnSpec, type PermissionValue } from "@/components/forms";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/typography";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useCompactViewport } from "@/lib/viewport";
import { PERMISSION_BLOCKS, PERMISSION_COLUMN_KEYS, PERMISSION_COLUMNS, ROLE_DEFAULT_PERMISSIONS, permissionSummary } from "../permissionsCatalog";
import type { Permissions, TeamRole } from "../types";

/**
 * La pestaña Permisos: la matriz de esa persona. Nace copiada del rol y se
 * personaliza aquí; «Restablecer» vuelve a los del rol.
 */

export interface PermissionsFormProps {
  role: TeamRole;
  value: Permissions;
  onChange?: (value: Permissions) => void;
  /** A qué vuelve «Restablecer»: los de su rol en esta barbería. Sin él, los de fábrica. */
  defaults?: Permissions;
}

export function PermissionsForm({ role, value, onChange, defaults = ROLE_DEFAULT_PERMISSIONS[role] }: PermissionsFormProps) {
  const t = useAppT();
  const compact = useCompactViewport();
  const summary = permissionSummary(value);
  const blocks = PERMISSION_BLOCKS.map((block) => ({
    id: block.id,
    label: t(block.labelKey),
    rows: block.rows.map((row) => ({ id: row.id, label: t(row.labelKey), columns: row.columns })),
  }));
  const columns = PERMISSION_COLUMNS.map((column) => ({ id: column, label: t(PERMISSION_COLUMN_KEYS[column]) }));

  return (
    <div className="space-y-3" data-testid="permissions-form">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <Text variant="muted">{t("teamMember.permissions.hint")}</Text>
        </span>
        <span className="flex items-center gap-2">
          <Badge variant="neutral">{t("teamMember.permissions.summary", { granted: summary.granted, total: summary.total })}</Badge>
          {onChange && (
            <Button type="button" variant="outline" size="sm" onClick={() => onChange(defaults)}>
              <RotateCcw /> {t("teamMember.permissions.reset")}
            </Button>
          )}
        </span>
      </div>
      {compact ? <PermissionList blocks={blocks} columns={columns} value={value} onChange={onChange} /> : <PermissionMatrix blocks={blocks} columns={columns} value={value} onChange={onChange} />}
    </div>
  );
}

interface PermissionListProps {
  blocks: readonly PermissionBlock[];
  columns: readonly PermissionColumnSpec[];
  value: Permissions;
  onChange?: (value: Permissions) => void;
}

/**
 * La matriz en el teléfono: una fila por función con lo que puede hacer escrito («Ver, Crear»), en vez de cinco
 * columnas de casillas que no caben. Al personalizar, cada acción es un botón que se enciende.
 */
function PermissionList({ blocks, columns, value, onChange }: PermissionListProps) {
  const t = useAppT();
  return (
    <div className="flex flex-col gap-stack" data-testid="permissions-list">
      {blocks.map((block) => (
        <section key={block.id} className="flex flex-col gap-2">
          <Text variant="label">{block.label}</Text>
          <ListItemGroup aria-label={block.label}>
            {block.rows.map((row) => {
              const available = columns.filter((column) => row.columns.includes(column.id));
              const granted = available.filter((column) => (value as PermissionValue)[row.id]?.[column.id]);
              if (!onChange) {
                return <ListItem key={row.id} title={row.label} description={granted.length === 0 ? t("teamMember.permissions.none") : granted.map((column) => column.label).join(", ")} />;
              }
              const pick = (next: string[]) => onChange({ ...value, [row.id]: Object.fromEntries(available.map((column) => [column.id, next.includes(column.id)])) });
              return (
                <div key={row.id} role="listitem" className="flex flex-col gap-2 border-b border-border/60 px-4 py-3 last:border-b-0">
                  <Text as="span" size="sm" weight="medium">
                    {row.label}
                  </Text>
                  <ToggleGroup type="multiple" variant="outline" className="w-full flex-wrap gap-2" aria-label={row.label} value={granted.map((column) => column.id)} onValueChange={pick}>
                    {available.map((column) => (
                      <ToggleGroupItem key={column.id} value={column.id} className="h-11 flex-1">
                        {column.label}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
              );
            })}
          </ListItemGroup>
        </section>
      ))}
    </div>
  );
}
