import * as React from "react";
import { View } from "react-native";

import { t } from "~/i18n";
import { LoadFailure } from "~/register/LoadFailure";
import { useOfflineBlock } from "~/vaho/device/network";
import { Alert, EmptyState, toast, toastError } from "~/vaho/feedback";
import { FormSheet } from "~/vaho/forms";
import { InfoCardSkeleton } from "~/vaho/layout";
import { goBack } from "~/vaho/navigation";
import { Button } from "~/vaho/primitives";

import { useLoyaltyAccess } from "../useLoyaltyAccess";

interface SettingsGateProps<T> {
  query: { data: T | undefined; error: Error | null; refetch: () => unknown };
  /** La dirección no lleva a ningún ajuste. */
  missing?: boolean;
  children: (data: T) => React.ReactNode;
}

/** Una hoja de ajustes puede abrirse por un enlace: quien no puede ve por qué, y nada se edita sin lo guardado delante. */
export function SettingsGate<T>({ query, missing = false, children }: SettingsGateProps<T>) {
  const { cannotConfigure } = useLoyaltyAccess();
  // El borrador nace de lo primero que llegó: si se vuelve a pedir mientras se escribe, lo escrito se queda.
  const [first, setFirst] = React.useState<{ data: T } | null>(null);
  if (!first && query.data !== undefined) setFirst({ data: query.data });
  if (first && !cannotConfigure && !missing) return <>{children(first.data)}</>;
  const back = <Button variant="outline" onPress={goBack}>Volver</Button>;
  return (
    <View className="flex-1 justify-center bg-background p-page">
      {cannotConfigure ? (
        <EmptyState icon="lock" title="No tienes acceso" description={cannotConfigure} action={back} />
      ) : missing ? (
        <EmptyState icon="settings" title="Ese ajuste no existe" action={back} />
      ) : query.error ? (
        <LoadFailure error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <InfoCardSkeleton rows={6} />
      )}
    </View>
  );
}

interface SettingsSheetProps {
  title: string;
  description?: string;
  dirty: boolean;
  /** Algo de lo escrito no se puede guardar; el campo dice qué. */
  invalid?: boolean;
  pending: boolean;
  onSave: () => Promise<unknown>;
  children: React.ReactNode;
}

/** El molde de cada ajuste: sus campos y «Guardar», que se enciende cuando hay algo que guardar. */
export function SettingsSheet({ title, description, dirty, invalid = false, pending, onSave, children }: SettingsSheetProps) {
  const offline = useOfflineBlock("Guardar");
  const [isSaved, setSaved] = React.useState(false);
  React.useEffect(() => {
    if (isSaved) goBack();
  }, [isSaved]);
  const submit = async () => {
    if (isSaved) return;
    try {
      await onSave();
      toast.success(t("loyalty.settings.saved"));
      setSaved(true);
    } catch (error) {
      toastError(error);
      throw error;
    }
  };
  return (
    <FormSheet title={title} description={description} submitLabel={t("loyalty.settings.save")} onSubmit={submit} submitOnReturn={false} dirty={dirty && !isSaved} pending={pending && !isSaved} disabled={isSaved || !dirty || invalid || Boolean(offline)}>
      {offline ? <Alert tone="warning" title={offline} /> : null}
      {children}
    </FormSheet>
  );
}

/** Si el borrador ya no dice lo mismo que lo guardado. */
export const isChanged = (draft: unknown, saved: unknown): boolean => JSON.stringify(draft) !== JSON.stringify(saved);
