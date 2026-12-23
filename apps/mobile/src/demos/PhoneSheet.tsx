import * as React from "react";
import { View } from "react-native";

import { Avatar } from "~/vaho/data-display";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem, ListSection } from "~/vaho/lists";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

import { PhoneFrame } from "./PhoneFrame";

const noop = () => undefined;

interface PhoneSheetProps {
  title: string;
  description?: string;
  /** El verbo del pie. Sin él, la hoja solo se lee y se cierra con la X. */
  submitLabel?: string;
  pending?: boolean;
  disabled?: boolean;
  /** Llega casi arriba: un formulario de tres campos o más. */
  tall?: boolean;
  children?: React.ReactNode;
}

/** Un teléfono con la hoja ya arriba, para las muestras de la doc: «Cancelar» arriba, un solo botón abajo. */
export function PhoneSheet({ title, description, submitLabel, pending = false, disabled = false, tall = false, children }: PhoneSheetProps) {
  const row = (name: string, detail: string) => <ListItem key={name} leading={<Avatar name={name} />} title={name} description={detail} />;
  return (
    <PhoneFrame behind={tall ? <View className="h-1" /> : <ListSection>{[row("Andrés Gómez", "Corte y barba · 10:30"), row("Julián Torres", "Corte clásico · 11:15")]}</ListSection>}>
      <View className={tall ? "grow rounded-t-[28px] border-t border-border bg-background" : "rounded-t-[28px] border-t border-border bg-background"}>
        <View className="mt-2.5 h-1 w-10 self-center rounded-full bg-border-strong" />
        <View className="min-h-12 flex-row items-center gap-2 px-4 pt-1">
          <Text size="lg" weight="semibold" accessibilityRole="header" className="flex-1">
            {title}
          </Text>
          {submitLabel ? (
            <Button variant="ghost" size="sm" disabled={pending} onPress={noop} className="-mr-3">
              Cancelar
            </Button>
          ) : (
            <Button variant="ghost" size="icon-sm" aria-label="Cerrar" onPress={noop} className="-mr-2">
              <ThemaIcon name="close" size="sm" tone="muted" />
            </Button>
          )}
        </View>
        <View className={tall ? "grow gap-4 px-4 pb-5" : "gap-4 px-4 pb-5"}>
          {description ? <Text size="sm" tone="secondary">{description}</Text> : null}
          {children}
        </View>
        {submitLabel ? (
          <View className="border-t border-border/60 px-4 pb-6 pt-3">
            <Button fullWidth loading={pending} loadingLabel="Guardando…" disabled={disabled} onPress={noop}>
              {submitLabel}
            </Button>
          </View>
        ) : null}
      </View>
    </PhoneFrame>
  );
}
