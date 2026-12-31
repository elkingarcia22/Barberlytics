import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { Info } from "@/icons/glyphs/Info";
import { TriangleAlert } from "@/icons/glyphs/TriangleAlert";
import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { describeError, isApiError } from "@/lib/api";
import { QueryBoundary, toastError } from "@/lib/query";
import { ConfirmDialog } from "@/components/overlays";
import { useDeleteMyUser } from "@/features/team/rolePermissions";
import { Field } from "@/components/forms";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { LoadingRegion } from "@/components/feedback";
import { useAccess } from "@/features/access";
import { useAuth } from "@/features/auth";
import { SettingsCard } from "../SettingsFormParts";
import { settingsApi } from "../settingsApi";
import { useSettingsSection } from "../settingsQueries";
import { companySchema } from "../settingsTypes";
import { FormDrawer } from "@/components/blocks";

const LOSSES: readonly AppMessageKey[] = ["cfg.delete.loss.clients", "cfg.delete.loss.calendar", "cfg.delete.loss.team", "cfg.delete.loss.sales", "cfg.delete.loss.plan"];

/**
 * Eliminar cuenta. Es lo único de la configuración que no se puede deshacer,
 * así que antes de pedir la confirmación dice qué se pierde, y la
 * confirmación obliga a escribir el nombre de la empresa: un clic de más no
 * borra un negocio.
 *
 * Borrar el negocio es solo del dueño. Para el resto la tarjeta es «Eliminar
 * mi usuario»: quitar su acceso sin tocar el negocio (en producción el barbero
 * veía una tarjeta que, por su texto, borraba la barbería entera).
 */
export function DeleteAccountSettings() {
  const { role } = useAccess();
  return role === "owner" ? <DeleteBusiness /> : <DeleteMyUser />;
}

/** Quitar el propio acceso: se escribe el nombre para confirmar, la ficha queda inactiva y la sesión se cierra. */
function DeleteMyUser() {
  const t = useAppT();
  const { user, logout } = useAuth();
  const remove = useDeleteMyUser();
  const [isOpen, setIsOpen] = React.useState(false);
  const name = user?.name ?? "";
  return (
    <SettingsCard title={t("cfg.deleteUser.title")} description={t("cfg.deleteUser.hint")}>
      <Alert data-testid="delete-user">
        <Info />
        <AlertTitle>{t("cfg.deleteUser.howTitle")}</AlertTitle>
        <AlertDescription>{t("cfg.deleteUser.how")}</AlertDescription>
      </Alert>
      <div>
        <Button type="button" variant="destructive" onClick={() => setIsOpen(true)} data-testid="delete-user-open">
          {t("cfg.deleteUser.title")}
        </Button>
      </div>
      <ConfirmDialog
        open={isOpen}
        onOpenChange={setIsOpen}
        variant="destructive"
        title={t("cfg.deleteUser.confirmTitle")}
        description={t("cfg.deleteUser.confirmHint")}
        confirmationText={name}
        confirmLabel={t("cfg.deleteUser.title")}
        onConfirm={() => remove.mutate(name, { onSuccess: () => void logout(), onError: (error) => toastError(error) })}
      />
    </SettingsCard>
  );
}

function DeleteBusiness() {
  const t = useAppT();
  const company = useSettingsSection("company", companySchema);
  const { logout } = useAuth();
  const remove = useMutation({ mutationFn: settingsApi.deleteAccount });
  const [open, setOpen] = React.useState(false);
  const [typed, setTyped] = React.useState("");
  const [error, setError] = React.useState<string | undefined>();

  const close = (next: boolean) => {
    setOpen(next);
    if (!next) {
      setTyped("");
      setError(undefined);
    }
  };

  return (
    <QueryBoundary
      query={company}
      loading={
        /* La tarjeta ya se sabe; lo que espera es el nombre de la barbería que se pide escribir para confirmar. */
        <SettingsCard title={t("cfg.delete.title")} description={t("cfg.delete.hint")} className="border-status-negative/30">
          <LoadingRegion className="flex flex-col gap-4">
            <div className="flex flex-col gap-2.5 rounded-lg border border-border/60 p-4">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-4/5" />
              <Skeleton className="h-3 w-3/5" />
              <Skeleton className="h-3 w-2/3" />
            </div>
            <Skeleton className="h-9 w-40 rounded-lg" />
          </LoadingRegion>
        </SettingsCard>
      }
    >
      {(data) => {
        const matches = typed.trim() === data.name;
        const submit = () => {
          if (!matches) return;
          remove.mutate(typed.trim(), {
            /* La cuenta ya no existe: la sesión se cierra y `RequireAuth` lleva al acceso. */
            onSuccess: () => void logout(),
            onError: (failure) => setError(isApiError(failure) && failure.fieldErrors?.confirmation ? failure.fieldErrors.confirmation[0] : describeError(failure).description),
          });
        };
        return (
          <>
            <SettingsCard title={t("cfg.delete.title")} description={t("cfg.delete.hint")} className="border-status-negative/30">
              <Alert variant="destructive">
                <TriangleAlert />
                <AlertTitle>{t("cfg.delete.warningTitle")}</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc space-y-1 pl-4">
                    {LOSSES.map((key) => (
                      <li key={key}>{t(key)}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
              <div>
                <Button type="button" variant="destructive" onClick={() => setOpen(true)} data-testid="delete-account-open">
                  {t("cfg.delete.action")}
                </Button>
              </div>
            </SettingsCard>

            <FormDrawer
              as="modal"
              open={open}
              title={t("cfg.delete.confirmTitle")}
              description={t("cfg.delete.confirmHint", { name: data.name })}
              onClose={() => close(false)}
              submitLabel={t("cfg.delete.confirm")}
              tone="danger"
              disabled={!matches}
              pending={remove.isPending}
              onSubmit={submit}
              submitTestId="delete-account-confirm"
            >
              <Field label={t("cfg.delete.typeName")} error={error}>
                <Input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" spellCheck={false} data-testid="delete-account-input" />
              </Field>
            </FormDrawer>
          </>
        );
      }}
    </QueryBoundary>
  );
}
