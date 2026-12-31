import * as React from "react";
import { Building2 } from "@/icons/glyphs/Building2";
import { Pencil } from "@/icons/glyphs/Pencil";
import { ToggleRight } from "@/icons/glyphs/ToggleRight";
import { Trash2 } from "@/icons/glyphs/Trash2";
import { toast } from "sonner";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { describeError } from "@/lib/api";
import { ActionFooter } from "@/components/blocks";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { ConfirmDialog, DrawerShell } from "@/components/overlays";
import { Skeleton } from "@/components/ui/skeleton";
import { Text } from "@/components/typography";
import { IconTile } from "@/components/utility";
import { useAccess } from "@/features/access";
import { useBranchStatus, useBranchSummary } from "../settingsQueries";
import type { Branch } from "../settingsTypes";

export interface BranchDetailDrawerProps {
  branch: Branch;
  onClose: () => void;
  onEdit: () => void;
  onRemove: () => void;
}

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const EMPTY = "—";

/**
 * La ficha de una sucursal: cuántos clientes y cuánta gente tiene, hasta cuándo va la licencia, sus fotos y sus
 * datos. Editar, desactivar y borrar van en el pie, y solo para el dueño.
 */
export function BranchDetailDrawer({ branch, onClose, onEdit, onRemove }: BranchDetailDrawerProps) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const isOwner = useAccess().role === "owner";
  const summary = useBranchSummary(branch.id);
  const status = useBranchStatus();
  const [confirming, setConfirming] = React.useState(false);
  const isActive = branch.status === "active";

  const change = () =>
    status.mutate(
      { id: branch.id, status: isActive ? "inactive" : "active" },
      {
        onSuccess: () => toast.success(t(isActive ? "cfg.branches.deactivated" : "cfg.branches.activated"), { description: branch.name }),
        onError: (error) => toast.error(describeError(error).title, { description: describeError(error).description }),
        onSettled: () => setConfirming(false),
      }
    );

  const figures = [
    { label: t("cfg.branches.customers"), value: summary.data && formatNumber(summary.data.customers) },
    { label: t("cfg.branches.teamLabel"), value: summary.data && formatNumber(summary.data.team) },
    { label: t("cfg.branches.license"), value: summary.data && formatDate(new Date(`${summary.data.licenseUntil}T12:00:00`), DATE_OPTIONS) },
  ];
  const facts: readonly { label: string; value: string }[] = [
    { label: t("cfg.branches.address"), value: [branch.address, branch.city, branch.state, branch.zipcode].filter(Boolean).join(", ") },
    { label: t("cfg.company.phone"), value: branch.phone },
    { label: t("cfg.company.legalName"), value: branch.legalName },
    { label: t("cfg.company.identification"), value: branch.taxId },
    { label: t("cfg.pricing.currencyField"), value: branch.currency },
    { label: t("cfg.business.timezone"), value: branch.timezone.replace("_", " ") },
  ];

  return (
    <>
      <DrawerShell
        open
        onOpenChange={(open) => !open && onClose()}
        size="md"
        compactAs="page"
        leading={<IconTile icon={<Building2 />} tone="primary" />}
        title={branch.name}
        description={[branch.city, branch.state].filter(Boolean).join(", ")}
        actions={
          isOwner ? (
            <ActionFooter
              testId="branch-actions"
              actions={[
                { id: "edit", label: t("action.edit"), icon: <Pencil />, onSelect: onEdit, testId: "branch-edit" },
                { id: "status", label: t(isActive ? "cfg.branches.deactivate" : "cfg.branches.activate"), icon: <ToggleRight />, onSelect: () => (isActive ? setConfirming(true) : change()), testId: "branch-status" },
                { id: "delete", label: t("action.delete"), icon: <Trash2 />, tone: "danger", onSelect: onRemove, testId: "branch-delete" },
              ]}
              busy={status.isPending}
            />
          ) : undefined
        }
      >
        <div className="space-y-5" data-testid="branch-detail">
          <StatusBadge status={isActive ? "active" : "inactive"} label={t(isActive ? "cfg.active" : "cfg.inactive")} />
          <dl className="grid grid-cols-3 gap-3 rounded-xl bg-surface-subtle p-4">
            {figures.map((figure) => (
              <div key={figure.label} className="min-w-0">
                <dt className="text-ui text-text-muted">{figure.label}</dt>
                <dd className="text-sm font-semibold tabular-nums text-text-primary">{figure.value ?? (summary.isError ? EMPTY : <Skeleton className="mt-1 h-4 w-12" />)}</dd>
              </div>
            ))}
          </dl>
          {branch.photos.length > 0 && (
            <ul className="grid grid-cols-3 gap-2">
              {branch.photos.map((src, index) => (
                <li key={`${index}-${src.slice(-24)}`} className="aspect-square overflow-hidden rounded-lg border border-border/60">
                  <img src={src} alt={t("cfg.branches.photoAlt", { name: branch.name, index: index + 1 })} className="size-full object-cover" />
                </li>
              ))}
            </ul>
          )}
          {branch.description && <Text variant="muted" className="lg:line-clamp-1">{branch.description}</Text>}
          <dl className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            {facts.map((fact) => (
              <div key={fact.label} className="min-w-0">
                <dt className="text-ui text-text-muted">{fact.label}</dt>
                <dd className="break-words text-sm text-text-primary">{fact.value || EMPTY}</dd>
              </div>
            ))}
          </dl>
          {branch.googleMaps && (
            <a href={branch.googleMaps} target="_blank" rel="noreferrer" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
              {t("cfg.branches.openMaps")}
            </a>
          )}
        </div>
      </DrawerShell>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        variant="warning"
        title={t("cfg.branches.deactivateTitle", { name: branch.name })}
        description={t("cfg.branches.deactivateHint")}
        confirmLabel={t("cfg.branches.deactivate")}
        loading={status.isPending}
        onConfirm={change}
      />
    </>
  );
}
