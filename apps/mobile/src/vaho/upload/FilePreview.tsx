import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";

import { Progress } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ContextMenu, type MenuItem } from "~/vaho/overlays";
import { Button, VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { shareUrl } from "~/vaho/media";

import { fileFacts, openFile, type FileItem } from "./fileItem";

/**
 * FilePreview: un archivo con su nombre y cuánto pesa (ola G). Tocarlo lo abre; mantenerlo ofrece abrir,
 * compartir y quitar. `row` en una lista, `compact` en una fila que se desliza, `card` en una rejilla: una foto la llena y un documento enseña su ficha.
 */
export interface FilePreviewProps {
  file: FileItem;
  variant?: "row" | "compact" | "card";
  onRemove?: () => void;
  onRetry?: () => void;
  disabled?: boolean;
}

export function FilePreview({ file, variant = "row", onRemove, onRetry, disabled = false }: FilePreviewProps) {
  const { kind, icon, detail } = fileFacts(file);
  const uploading = file.status === "uploading";
  const failed = file.status === "error" || Boolean(file.error);
  const under = uploading ? `Subiendo, ${Math.round(file.progress ?? 0)} %` : failed ? (file.error ?? "No se pudo subir") : detail;
  const canOpen = Boolean(file.uri) && !uploading && !disabled;
  const label = [file.name, under].join(", ");
  const items: MenuItem[] = [
    ...(canOpen ? [{ id: "open", label: "Abrir" }, { id: "share", label: "Compartir" }] : []),
    ...(onRemove && !disabled ? [{ id: "remove", label: "Quitar", destructive: true }] : []),
  ];
  const select = (id: string) => {
    if (id === "open") openFile(file);
    else if (id === "share" && file.uri) void shareUrl(file.uri, file.name);
    else if (id === "remove") onRemove?.();
  };
  const remove =
    onRemove && !disabled ? (
      <Button variant="ghost" size="icon-xs" aria-label={`Quitar ${file.name}`} onPress={onRemove}>
        <ThemaIcon name="close" size="sm" tone="muted" />
      </Button>
    ) : null;
  const pressable = { onPress: canOpen ? () => openFile(file) : undefined, disabled, accessibilityRole: canOpen ? ("button" as const) : undefined, accessibilityLabel: label };

  if (variant === "card" && !(kind === "image" && file.uri)) {
    return (
      <View className={cn("overflow-hidden rounded-xl border bg-card", failed ? "border-destructive/40" : "border-border/60")}>
        <ContextMenu title={file.name} items={items} onSelect={select}>
          <VahoPressable {...pressable} className="gap-3 p-4" pressedClassName="active:bg-muted">
            <View className="size-12 items-center justify-center rounded-xl border border-border/60 bg-muted">
              <ThemaIcon name={icon} tone={failed ? "negative" : "primary"} />
            </View>
            <View className="gap-0.5">
              <Text weight="semibold" numberOfLines={1} ellipsizeMode="middle">
                {file.name}
              </Text>
              <Text size="xs" tone={failed ? "negative" : "muted"} tabular>
                {under}
              </Text>
            </View>
            {uploading ? <Progress value={file.progress ?? 0} label={`Subiendo ${file.name}`} className="h-1" /> : null}
          </VahoPressable>
        </ContextMenu>
        {remove ? <View className="absolute right-2 top-2">{remove}</View> : null}
      </View>
    );
  }
  if (variant === "card") {
    return (
      <View className="flex-1 overflow-hidden rounded-lg border border-border/60 bg-muted">
        <ContextMenu title={file.name} items={items} onSelect={select}>
          <VahoPressable {...pressable} className="flex-1 items-center justify-center" pressedClassName="active:opacity-80">
            <Image source={{ uri: file.uri }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
            {uploading || failed ? (
              <View className="absolute inset-x-0 bottom-0 bg-surface px-1.5 py-1">
                <Text size="xs" tone={failed ? "negative" : "muted"} maxScale={MAX_SCALE.chrome} numberOfLines={1}>
                  {failed ? "No se subió" : `${Math.round(file.progress ?? 0)} %`}
                </Text>
              </View>
            ) : null}
          </VahoPressable>
        </ContextMenu>
        {remove ? <View className="absolute right-1 top-1 rounded-full bg-surface">{remove}</View> : null}
      </View>
    );
  }
  const compact = variant === "compact";
  const row = (
    <View className="flex-row items-center">
      <ContextMenu title={file.name} items={items} onSelect={select}>
        <VahoPressable {...pressable} className={cn("flex-row items-center gap-3 px-3", compact ? "min-h-11 shrink" : "min-h-14 flex-1 py-2")} pressedClassName="active:bg-muted">
          <View className="shrink-0">
            <ThemaIcon name={icon} size={compact ? "sm" : "md"} tone={failed ? "negative" : "muted"} />
          </View>
          <View className={cn("shrink", !compact && "flex-1 gap-0.5")}>
            <Text weight={compact ? "normal" : "medium"} size={compact ? "sm" : "base"} numberOfLines={1} ellipsizeMode="middle">
              {file.name}
            </Text>
            {compact ? null : (
              <Text size="xs" tone={failed ? "negative" : "muted"} tabular>
                {under}
              </Text>
            )}
            {uploading && !compact ? <Progress value={file.progress ?? 0} label={`Subiendo ${file.name}`} className="mt-1 h-1" /> : null}
          </View>
        </VahoPressable>
      </ContextMenu>
      {remove ? <View className="pr-2">{remove}</View> : null}
    </View>
  );
  return (
    <View className={cn("overflow-hidden rounded-xl border bg-card", failed ? "border-destructive/40" : "border-border/60", compact && "max-w-60")}>
      {row}
      {/* Debajo y no al lado: junto a la equis dejaba el nombre en tres letras. */}
      {failed && onRetry && !disabled && !compact ? (
        <View className="items-start pb-2 pl-12">
          <Button variant="link" size="xs" onPress={onRetry} accessibilityLabel={`Intentar de nuevo con ${file.name}`}>
            Intentar de nuevo
          </Button>
        </View>
      ) : null}
    </View>
  );
}
