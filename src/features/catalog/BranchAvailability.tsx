import * as React from "react";
import { useAppT } from "@/app/i18n";
import type { Company } from "@/components/app-shell";
import { InfoCard } from "@/components/layout";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useManagedBranches } from "./useManagedBranches";

/**
 * En qué sucursales está activo un servicio, un combo o un producto. Solo se enseña a quien maneja
 * más de una: con una sola, basta con activarlo o desactivarlo.
 */

function BranchName({ branch }: { branch: Company }) {
  return (
    <span className="block min-w-0">
      <Text as="span" size="sm" className="block truncate font-medium">
        {branch.name}
      </Text>
      {branch.meta && (
        <Text as="span" variant="muted" className="block truncate text-xs">
          {branch.meta}
        </Text>
      )}
    </span>
  );
}

export interface BranchAvailabilityFieldProps {
  /** Las sucursales donde queda activo, también las que no maneja quien edita. */
  value: readonly string[];
  onChange: (value: string[]) => void;
  testId?: string;
}

/** En el formulario: un interruptor por sucursal y «Activar en todas». */
export function BranchAvailabilityField({ value, onChange, testId = "catalog-branches" }: BranchAvailabilityFieldProps) {
  const t = useAppT();
  const id = React.useId();
  const branches = useManagedBranches();
  if (branches.length < 2) return null;
  const isAll = branches.every((branch) => value.includes(branch.id));

  return (
    <section className="space-y-3" aria-labelledby={id} data-testid={testId}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Text id={id} variant="label">
            {t("catalog.branches")}
          </Text>
          <Text variant="muted">{t("catalog.branchesHint")}</Text>
        </div>
        <Button type="button" size="xs" variant="outline" disabled={isAll} onClick={() => onChange([...new Set([...value, ...branches.map((branch) => branch.id)])])} data-testid={`${testId}-all`}>
          {t("catalog.branchesAll")}
        </Button>
      </div>
      <ul className="divide-y divide-border/60">
        {branches.map((branch) => (
          <li key={branch.id} className="flex items-center justify-between gap-4 py-2.5 pointer-coarse:min-h-11">
            <label htmlFor={`${id}-${branch.id}`} className="min-w-0 flex-1 cursor-pointer">
              <BranchName branch={branch} />
            </label>
            <Switch id={`${id}-${branch.id}`} checked={value.includes(branch.id)} onCheckedChange={(checked) => onChange(checked ? [...value, branch.id] : value.filter((item) => item !== branch.id))} data-testid={`${testId}-${branch.id}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface BranchAvailabilityCardProps {
  activeBranchIds: readonly string[];
}

/** En la ficha, solo para consultar: cada sucursal y si está activo ahí. */
export function BranchAvailabilityCard({ activeBranchIds }: BranchAvailabilityCardProps) {
  const t = useAppT();
  const branches = useManagedBranches();
  if (branches.length < 2) return null;
  return (
    <InfoCard title={t("catalog.branches")} description={t("catalog.branchesHint")} testId="catalog-branches-card">
      {/* Filas sueltas: en el teléfono una lista agrupada pinta su propia caja dentro de la tarjeta. */}
      <ul className="divide-y divide-border/60">
        {branches.map((branch) => {
          const isActive = activeBranchIds.includes(branch.id);
          return (
            <li key={branch.id} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <BranchName branch={branch} />
              <Badge variant={isActive ? "positive" : "neutral"}>{t(isActive ? "catalog.branchOn" : "catalog.branchOff")}</Badge>
            </li>
          );
        })}
      </ul>
    </InfoCard>
  );
}
