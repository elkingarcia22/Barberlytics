import type * as React from "react";
import { ScrollView, View } from "react-native";

import { EmptyState } from "~/vaho/feedback";

import { FilePreview } from "./FilePreview";
import { fileFacts, type FileItem } from "./fileItem";

/**
 * AttachmentList: los archivos de algo (ola G). `list` en una columna, `compact` en una fila que se
 * desliza y `grid` solo para fotos: los demás archivos salen debajo, en filas, con su nombre a la vista.
 */
export interface AttachmentListProps {
  files: readonly FileItem[];
  variant?: "list" | "grid" | "compact";
  onRemove?: (file: FileItem) => void;
  onRetry?: (file: FileItem) => void;
  emptyState?: React.ReactNode;
  disabled?: boolean;
}

export function AttachmentList({ files, variant = "list", onRemove, onRetry, emptyState, disabled }: AttachmentListProps) {
  if (files.length === 0) return emptyState ?? <EmptyState icon="attach" title="Todavía no hay archivos" />;
  const label = `${files.length} ${files.length === 1 ? "archivo" : "archivos"}`;
  const preview = (file: FileItem, kind: "row" | "compact" | "card") => (
    <FilePreview file={file} variant={kind} disabled={disabled} onRemove={onRemove ? () => onRemove(file) : undefined} onRetry={onRetry ? () => onRetry(file) : undefined} />
  );
  if (variant === "compact") {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={label} contentContainerClassName="gap-2">
        {files.map((file) => (
          <View key={file.id}>{preview(file, "compact")}</View>
        ))}
      </ScrollView>
    );
  }
  const photos = variant === "grid" ? files.filter((file) => fileFacts(file).kind === "image") : [];
  const rows = files.filter((file) => !photos.includes(file));
  return (
    <View role="list" accessibilityLabel={label} className="gap-2">
      {photos.length > 0 ? (
        <View className="-m-1 flex-row flex-wrap">
          {photos.map((file) => (
            <View key={file.id} role="listitem" style={{ width: "33.333%", aspectRatio: 1, padding: 4 }}>
              {preview(file, "card")}
            </View>
          ))}
        </View>
      ) : null}
      {rows.map((file) => (
        <View key={file.id} role="listitem">
          {preview(file, "row")}
        </View>
      ))}
    </View>
  );
}
