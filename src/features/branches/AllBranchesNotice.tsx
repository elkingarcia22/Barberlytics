import { useAppT } from "@/app/i18n";
import { Text } from "@/components/typography";
import { useBranches } from "./useBranches";

export interface AllBranchesNoticeProps {
  branchId: string;
}

/** Con «Todas» en la cabecera, una pantalla que trabaja una sucursal a la vez dice cuál se está viendo. */
export function AllBranchesNotice({ branchId }: AllBranchesNoticeProps) {
  const t = useAppT();
  const name = useBranches().find((branch) => branch.id === branchId)?.name ?? "";
  return (
    <Text variant="caption" className="mb-3" data-testid="branch-all-notice">
      {t("branch.allNotice", { name })}
    </Text>
  );
}
