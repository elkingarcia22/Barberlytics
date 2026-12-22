import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import type { UploadProgressStatus } from "@/components/upload/uploadTypes";
import { Progress } from "~/vaho/feedback/Progress";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, Spinner } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

/**
 * UploadProgress: cómo va una subida (ola I). Las mismas props que la web y un estado más: `paused`, sin
 * conexión. El lector la lee como barra y solo se anuncia el final; ahí también vibra.
 */
export interface UploadProgressProps {
  /** De 0 a 100. */
  value: number;
  status?: UploadProgressStatus | "paused";
  label?: string;
  description?: string;
  error?: string;
  showValue?: boolean;
  onRetry?: () => void;
}

export function UploadProgress({ value, status = "uploading", label = "Subiendo el archivo", description, error, showValue = true, onRetry }: UploadProgressProps) {
  const failed = status === "error";
  const done = status === "success";
  const under = failed ? (error ?? "No se pudo subir.") : status === "paused" ? "En pausa, sin conexión. Sigue sola al volver." : status === "validating" ? "Revisando el archivo…" : description;
  const announced = React.useRef(status);
  React.useEffect(() => {
    if (announced.current === status) return;
    announced.current = status;
    if (status !== "success" && status !== "error") return;
    haptic(status);
    AccessibilityInfo.announceForAccessibility(status === "success" ? `${label}: listo` : `${label}: ${under}`);
  }, [status, label, under]);
  if (status === "idle") return null;
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-3">
        {status === "validating" ? <Spinner size="small" /> : <ThemaIcon name={done ? "success" : failed ? "error" : status === "paused" ? "pause" : "upload"} tone={done ? "positive" : failed ? "negative" : "muted"} />}
        <Text weight="medium" className="flex-1" numberOfLines={2}>
          {label}
        </Text>
        {showValue && !failed && !done && status !== "validating" ? (
          <Text tone="secondary" tabular>
            {Math.round(value)} %
          </Text>
        ) : null}
      </View>
      {failed || done || status === "validating" ? null : <Progress value={value} label={label} />}
      {under ? (
        <Text size="sm" tone={failed ? "negative" : "muted"}>
          {under}
        </Text>
      ) : null}
      {failed && onRetry ? (
        <View className="flex-row">
          <Button variant="outline" onPress={onRetry}>
            Intentar de nuevo
          </Button>
        </View>
      ) : null}
    </View>
  );
}
