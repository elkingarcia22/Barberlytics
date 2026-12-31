import { useAppT } from "@/app/i18n";
import type { Company } from "@/components/app-shell";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { Text } from "@/components/typography";
import { Switch } from "@/components/ui/switch";

/**
 * El paso Sucursales del alta: en cuáles trabaja la persona. Entra marcada la
 * de la cabecera y hace falta al menos una. Después se cambia en «Activar equipo».
 */

export interface BranchesFormProps {
  branches: readonly Company[];
  value: readonly string[];
  onToggle: (branchId: string, on: boolean) => void;
  error?: string;
}

export function BranchesForm({ branches, value, onToggle, error }: BranchesFormProps) {
  const t = useAppT();
  return (
    <div className="space-y-3" data-testid="branches-form">
      <Text variant="muted">{t("teamCreate.branchesHint")}</Text>
      <Text variant="muted" aria-live="polite">
        {t("teamCreate.branchesCount", { count: branches.filter((branch) => value.includes(branch.id)).length, total: branches.length })}
      </Text>
      <ListItemGroup>
        {branches.map((branch) => (
          <ListItem key={branch.id} title={branch.name} description={branch.meta} actions={<Switch aria-label={branch.name} checked={value.includes(branch.id)} onCheckedChange={(on) => onToggle(branch.id, on)} />} />
        ))}
      </ListItemGroup>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
