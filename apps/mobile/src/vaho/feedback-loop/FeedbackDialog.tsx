import { Image } from "expo-image";
import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { FEEDBACK_PLACEHOLDER, FEEDBACK_TEXT, FEEDBACK_TYPE_LABEL, FEEDBACK_TYPES, MAX_ATTACHMENTS, tooShort, type FeedbackType } from "@/components/feedback-loop/feedbackText";
import { toast } from "~/vaho/feedback/toast";
import { Field, FormSheet, SettingsBlock, SettingsSwitch, Textarea } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { SegmentedControl, Select } from "~/vaho/selection";
import { Text } from "~/vaho/typography";
import { AttachmentList } from "~/vaho/upload/AttachmentList";
import type { FileItem } from "~/vaho/upload/fileItem";
import { pickImages, shrinkToFit } from "~/vaho/upload/pickFiles";

import type { FeedbackRequest } from "./feedbackStore";

/**
 * FeedbackDialog (ola I): contar algo del producto, en una hoja a pantalla completa. La captura ya viene
 * tomada; el video se graba con el teléfono y se elige de Fotos. Si el envío falla, todo se conserva.
 */
export type FeedbackDialogProps = FeedbackRequest;

const TYPE_OPTIONS = FEEDBACK_TYPES.map(({ value }) => ({ value, label: FEEDBACK_TYPE_LABEL[value] }));
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export function FeedbackDialog({ sections = [], defaultSection, context, capture, onSubmit, minLength = 5, maxLength = 1000 }: FeedbackDialogProps) {
  const [type, setType] = React.useState<FeedbackType>("improvement");
  const [section, setSection] = React.useState(defaultSection ?? sections[0]?.value ?? "");
  const [comment, setComment] = React.useState("");
  const [shot, setShot] = React.useState<FileItem | null>(capture ?? null);
  const [files, setFiles] = React.useState<readonly FileItem[]>([]);
  const [includePage, setIncludePage] = React.useState(true);
  const [canContact, setCanContact] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = React.useState("");
  const [fileError, setFileError] = React.useState("");
  const trimmed = comment.trim();
  const room = MAX_ATTACHMENTS - files.length - (shot ? 1 : 0);

  // Se cierra cuando la hoja ya sabe que no hay nada que perder; si no, preguntaría si descartar.
  React.useEffect(() => {
    if (status === "sent") router.back();
  }, [status]);

  const addFiles = async () => {
    setFileError("");
    try {
      const picked = await pickImages({ multiple: true, limit: room, video: true });
      const ready = await Promise.all(picked.slice(0, room).map((file) => shrinkToFit(file, MAX_IMAGE_BYTES)));
      const tooBig = ready.find((file) => file.size > (file.type.startsWith("video/") ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES));
      if (tooBig) setFileError(`${tooBig.name} pesa demasiado. Elige uno más corto.`);
      else setFiles((current) => [...current, ...ready]);
    } catch {
      setFileError("No se pudo abrir el archivo. Inténtalo de nuevo.");
    }
  };

  const submit = async () => {
    if (trimmed.length < minLength) {
      setError(tooShort(minLength));
      throw new Error("comentario corto");
    }
    setError("");
    setStatus("sending");
    try {
      const outcome = await onSubmit({ type, section, comment: trimmed, attachments: shot ? [shot, ...files] : files, includePage: includePage && Boolean(context), canContact });
      if (outcome === "queued") toast.success("Comentario guardado", { description: "Sin conexión: se envía al volver el internet." });
      else toast.success(FEEDBACK_TEXT.successTitle, { description: FEEDBACK_TEXT.successDescription });
      setStatus("sent");
    } catch (cause) {
      setStatus("idle");
      setError(cause instanceof Error && cause.message ? cause.message : FEEDBACK_TEXT.genericError);
      throw cause;
    }
  };

  return (
    <FormSheet title="Contar algo" description={FEEDBACK_TEXT.description} submitLabel="Enviar" onSubmit={submit} pending={status === "sending"} dirty={status === "idle" && (Boolean(trimmed) || files.length > 0)}>
      <SegmentedControl options={TYPE_OPTIONS} value={type} onChange={(next) => setType(next as FeedbackType)} accessibilityLabel="Tipo de comentario" disabled={status !== "idle"} />
      {sections.length > 1 ? (
        <Field label="Sobre qué">
          <Select options={sections} value={section} onValueChange={setSection} inSheet />
        </Field>
      ) : null}
      <Field label="Comentario" error={error || undefined}>
        <Textarea
          value={comment}
          onChangeText={(next) => {
            setComment(next);
            setError("");
          }}
          placeholder={FEEDBACK_PLACEHOLDER[type]}
          maxLength={maxLength}
          minRows={4}
        />
      </Field>
      <View className="gap-3">
        {shot ? (
          <View className="flex-row items-center gap-3">
            <Image source={{ uri: shot.uri }} style={{ width: 88, height: 88, borderRadius: 12 }} contentFit="cover" contentPosition="top" accessibilityLabel={`Captura de la pantalla ${context ?? "anterior"}`} />
            <View className="flex-1 items-start gap-1">
              <Text weight="medium">Captura de la pantalla</Text>
              <Text size="sm" tone="muted">
                Quítala si se ven datos de un cliente.
              </Text>
              <Button variant="link" size="sm" onPress={() => setShot(null)} accessibilityLabel="Quitar la captura">
                Quitar
              </Button>
            </View>
          </View>
        ) : null}
        {files.length > 0 ? <AttachmentList files={files} variant="compact" onRemove={(file) => setFiles((current) => current.filter((item) => item.id !== file.id))} /> : null}
        <Button variant="outline" onPress={addFiles} disabled={room <= 0 || status !== "idle"}>
          <ThemaIcon name="attach" size="sm" />
          <Text>Agregar foto o video</Text>
        </Button>
        {fileError ? (
          <Text size="sm" tone="negative" role="alert">
            {fileError}
          </Text>
        ) : null}
      </View>
      <SettingsBlock title="Al enviar" footer="Lo lee el equipo de producto.">
        {context ? <SettingsSwitch label="Decir dónde estabas" hint={context} checked={includePage} onCheckedChange={setIncludePage} /> : null}
        <SettingsSwitch label="Pueden escribirme sobre esto" checked={canContact} onCheckedChange={setCanContact} />
      </SettingsBlock>
    </FormSheet>
  );
}
