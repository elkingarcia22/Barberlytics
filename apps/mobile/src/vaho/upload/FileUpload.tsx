import * as React from "react";
import { View } from "react-native";

import { validateFiles } from "@/components/upload/uploadUtils";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useActionSheet } from "~/vaho/overlays/ActionSheetProvider";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { useLatest } from "~/vaho/useLatest";

import { AttachmentList } from "./AttachmentList";
import type { FileItem } from "./fileItem";
import { pickDocuments, pickImages, shrinkToFit, takePhoto, type CropMode } from "./pickFiles";

/**
 * FileUpload: elegir archivos con el selector del sistema (ola I). Un botón a lo ancho y, debajo, lo
 * elegido. Sin zona de arrastre: en el teléfono no se suelta nada. Lo que no sirve se dice al volver.
 */
export interface FileUploadProps {
  /** `image` abre Fotos; `document` y una lista de tipos (`[".csv", ".pdf"]`), Archivos. */
  accept?: "image" | "document" | readonly string[];
  files: readonly FileItem[];
  onFilesChange: (files: FileItem[]) => void;
  /** Lo que dice el botón: «Elegir la foto del corte». */
  label?: string;
  hint?: string;
  multiple?: boolean;
  maxSizeMB?: number;
  maxFiles?: number;
  /** Suma «Tomar foto»: el botón pregunta cámara o Fotos. */
  allowCamera?: boolean;
  /** Encuadra la foto: `circle` para la de perfil. */
  crop?: CropMode;
  onRetry?: (file: FileItem) => void;
  disabled?: boolean;
}

const MB = 1024 * 1024;

async function pickAndShrink(pick: () => Promise<readonly FileItem[]>, maxBytes: number): Promise<FileItem[]> {
  const picked = await pick();
  return Promise.all(picked.map((file) => shrinkToFit(file, maxBytes)));
}

export function FileUpload({ accept = "image", files, onFilesChange, label, hint, multiple = false, maxSizeMB = 10, maxFiles, allowCamera = false, crop, onRetry, disabled = false }: FileUploadProps) {
  const { show } = useActionSheet();
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  // Elegir y reducir tarda: al volver se suma a lo que hay entonces, no a lo que había al abrir el selector.
  const latest = useLatest({ files, onFilesChange });
  const isImage = accept === "image";
  const isFull = multiple && maxFiles !== undefined && files.length >= maxFiles;
  const replacing = !multiple && files.length > 0;
  const text = label ?? (isImage ? "Elegir una foto" : "Elegir un archivo");

  const add = async (pick: () => Promise<readonly FileItem[]>) => {
    setError("");
    setBusy(true);
    // Al fallar avisa y al cancelar no hace nada; en los dos casos el botón deja de girar.
    const ready = await pickAndShrink(pick, maxSizeMB * MB).catch(() => null);
    setBusy(false);
    if (!ready) setError("No se pudo abrir el archivo. Inténtalo de nuevo.");
    else if (ready.length > 0) {
      const rules = { accept: isImage ? "image/*" : typeof accept === "string" ? undefined : accept.join(","), maxSizeMB, maxFiles, multiple };
      const result = validateFiles(ready, rules, multiple ? latest.current.files.length : 0);
      if (!result.isValid) setError(result.error ?? "Ese archivo no sirve.");
      else latest.current.onFilesChange(multiple ? [...latest.current.files, ...ready] : [...ready]);
    }
  };

  const fromLibrary = () => add(() => pickImages({ multiple, limit: maxFiles === undefined ? undefined : maxFiles - files.length, crop }));
  const fromCamera = () => add(async () => [await takePhoto({ crop })].filter((file) => file !== null));
  const choose = () => {
    if (!isImage) return void add(() => pickDocuments({ accept: typeof accept === "string" ? [] : accept, multiple }));
    if (!allowCamera) return void fromLibrary();
    show({ title: text, options: [{ label: "Tomar foto", onPress: () => void fromCamera() }, { label: "Elegir de Fotos", onPress: () => void fromLibrary() }] });
  };

  return (
    <View className="gap-2">
      <Button variant="outline" fullWidth onPress={choose} loading={busy} disabled={disabled || isFull} accessibilityLabel={text}>
        <ThemaIcon name={isImage ? (allowCamera ? "camera" : "image") : "attach"} size="sm" />
        <Text>{replacing ? (isImage ? "Cambiar la foto" : "Cambiar el archivo") : text}</Text>
      </Button>
      {error ? (
        <Text size="sm" tone="negative" role="alert">
          {error}
        </Text>
      ) : hint || isFull ? (
        <Text size="sm" tone="muted">
          {isFull ? `Ya van ${maxFiles}, el máximo.` : hint}
        </Text>
      ) : null}
      {files.length > 0 ? <AttachmentList files={files} disabled={disabled} onRetry={onRetry} onRemove={(file) => onFilesChange(files.filter((item) => item.id !== file.id))} /> : null}
    </View>
  );
}
