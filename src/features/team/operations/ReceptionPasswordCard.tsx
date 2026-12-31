import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { useAppT } from "@/app/i18n";
import { ConfirmDialog, ModalShell } from "@/components/overlays";
import { Field } from "@/components/forms";
import { Text } from "@/components/typography";
import { InfoCard } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SwitchRow } from "@/features/settings/SettingsFormParts";
import { useLocale } from "@/i18n";
import { Copy } from "@/icons/glyphs/Copy";
import { api, describeError } from "@/lib/api";
import { copyText } from "@/lib/copyText";
import type { TeamMember } from "../types";

const statusSchema = z.object({ enabled: z.boolean(), updatedAt: z.string().nullable(), updatedBy: z.string().nullable() });
type PasswordStatus = z.infer<typeof statusSchema>;
const createdSchema = statusSchema.extend({ password: z.string() });
const WHEN: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", hour: "numeric", minute: "2-digit" };

function usePasswordAccess(memberId: string) {
  const queryClient = useQueryClient();
  const queryKey = ["team", "member", memberId, "password"];
  const path = `/team/members/${memberId}/password`;
  const store = (status: PasswordStatus) => queryClient.setQueryData<PasswordStatus>(queryKey, status);
  return {
    status: useQuery({ queryKey, queryFn: ({ signal }) => api.get(path, { schema: statusSchema, signal }) }),
    // La contraseña no se guarda en la caché: vive en la ventana que la muestra y se va con ella.
    generate: useMutation({
      mutationFn: () => api.post<z.infer<typeof createdSchema>>(path, undefined, { schema: createdSchema }),
      onSuccess: ({ enabled, updatedAt, updatedBy }) => store({ enabled, updatedAt, updatedBy }),
    }),
    remove: useMutation({ mutationFn: () => api.delete<void>(path), onSuccess: () => store({ enabled: false, updatedAt: null, updatedBy: null }) }),
  };
}

/** Dejar que recepción entre con contraseña: se genera sola, se ve una vez y se puede cambiar o quitar. */
export function ReceptionPasswordCard({ member }: { member: TeamMember }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { status, generate, remove } = usePasswordAccess(member.id);
  const [asking, setAsking] = React.useState<"regenerate" | "off" | null>(null);
  const [password, setPassword] = React.useState<string | null>(null);
  const isBusy = generate.isPending || remove.isPending;
  const fail = (error: unknown) => toast.error(describeError(error).title, { description: describeError(error).description });
  const create = () => generate.mutate(undefined, { onSuccess: (created) => setPassword(created.password), onError: fail });
  const name = member.firstName;

  const copy = async () => {
    if (password && (await copyText(password))) toast.success(t("teamMember.password.copied"));
    else toast.error(t("pages.error.copyFailed"));
  };

  return (
    <InfoCard title={t("teamMember.password.title")} description={t("teamMember.password.hint")} className="mt-section">
      <SwitchRow
        label={t("teamMember.password.switch")}
        checked={status.data?.enabled ?? false}
        disabled={!status.data || isBusy}
        onCheckedChange={(next) => (next ? create() : setAsking("off"))}
        testId="reception-password"
      >
        {status.data?.enabled && status.data.updatedAt && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <Text variant="muted">{t("teamMember.password.updated", { date: formatDate(new Date(status.data.updatedAt), WHEN), name: status.data.updatedBy ?? "" })}</Text>
            <Button type="button" variant="outline" size="sm" disabled={isBusy} onClick={() => setAsking("regenerate")}>
              {t("teamMember.password.regenerate")}
            </Button>
          </div>
        )}
      </SwitchRow>
      {status.isError && (
        <Text tone="negative" className="mt-2">
          {describeError(status.error).description}
        </Text>
      )}
      <ConfirmDialog
        open={asking !== null}
        onOpenChange={(open) => !open && setAsking(null)}
        variant={asking === "off" ? "destructive" : "default"}
        title={t(asking === "off" ? "teamMember.password.offTitle" : "teamMember.password.regenerateTitle")}
        description={asking === "off" ? t("teamMember.password.offHint", { name }) : t("teamMember.password.regenerateHint")}
        confirmLabel={t(asking === "off" ? "teamMember.password.off" : "teamMember.password.regenerate")}
        cancelLabel={t("account.cancel")}
        onConfirm={() => (asking === "off" ? remove.mutate(undefined, { onSuccess: () => toast.success(t("teamMember.password.offDone")), onError: fail }) : create())}
      />
      {/* Solo se cierra con «Listo»: tocar fuera sin haberla copiado obligaría a generar otra. */}
      <ModalShell
        open={password !== null}
        size="sm"
        showCloseButton={false}
        title={t("teamMember.password.newTitle", { name })}
        description={t("teamMember.password.newHint")}
        actions={
          <Button type="button" onClick={() => setPassword(null)} data-testid="reception-password-done">
            {t("teamMember.password.done")}
          </Button>
        }
      >
        <div className="space-y-3">
          <Field label={t("auth.password.label")}>
            <Input readOnly value={password ?? ""} className="font-mono" onFocus={(event) => event.target.select()} data-testid="reception-password-value" />
          </Field>
          <Button type="button" variant="outline" size="sm" onClick={() => void copy()}>
            <Copy />
            {t("teamMember.password.copy")}
          </Button>
        </div>
      </ModalShell>
    </InfoCard>
  );
}
