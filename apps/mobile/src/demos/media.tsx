import { Image } from "expo-image";
import * as React from "react";
import { View } from "react-native";

import { toast } from "~/vaho/feedback";
import { Carousel, Gallery, ImageGrid, ImageGridList, openMedia, PreviewCard } from "~/vaho/media";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { AttachmentList, FilePreview, type FileItem } from "~/vaho/upload";

import type { DemoEntry } from "./forms";
import { PHOTOS } from "./panelData";

/** Las demos de fotos y archivos de la ola G. Se suman a PANEL_DEMOS. */
const FILES: readonly FileItem[] = [
  { id: "1", name: "Contrato de arriendo del local 2026.pdf", size: 2_457_600, type: "application/pdf", uri: "https://example.com/contrato.pdf" },
  { id: "2", name: "fachada.jpg", size: 845_000, type: "image/jpeg", uri: PHOTOS[0].src },
  { id: "3", name: "inventario.xlsx", size: 48_200, type: "application/vnd.ms-excel", status: "uploading", progress: 60 },
  { id: "4", name: "recibo-luz.pdf", size: 120_000, type: "application/pdf", status: "error", error: "Se cortó la conexión" },
];

function GalleryDemo() {
  return (
    <View className="gap-section">
      <Gallery title="Trabajos de Andrés" description="Toca una para verla grande" items={PHOTOS} action={<Button size="sm" variant="ghost" onPress={() => toast("Abre la cámara")}>Subir</Button>} />
      <Gallery title="Trabajos de Mateo" items={[]} emptyDescription="Sus fotos salen aquí cuando suba la primera." />
    </View>
  );
}

function GridDemo() {
  const [selected, setSelected] = React.useState<string[]>([PHOTOS[1].id]);
  return (
    <View className="gap-3">
      <Text size="sm" tone="muted">
        {`${selected.length} de ${PHOTOS.length} marcadas`}
      </Text>
      <ImageGrid items={PHOTOS} selecting selectedIds={selected} onSelectionChange={setSelected} />
      <ImageGrid items={[]} loading />
    </View>
  );
}

/** Los trabajos de un año: 300 fotos, y solo se montan las que se ven. */
const YEAR_OF_WORK = Array.from({ length: 300 }, (_, index) => ({ ...PHOTOS[index % PHOTOS.length], id: String(index) }));

function GridListDemo() {
  const [selected, setSelected] = React.useState<string[]>([]);
  return (
    <ImageGridList
      items={YEAR_OF_WORK}
      selectedIds={selected}
      onSelectionChange={setSelected}
      header={
        <Text size="sm" tone="muted" className="px-page pt-3">
          {selected.length > 0 ? `${selected.length} de ${YEAR_OF_WORK.length} marcadas` : "Mantén pulsada una para marcarla."}
        </Text>
      }
    />
  );
}

function PreviewDemo() {
  const [selected, setSelected] = React.useState(true);
  return (
    <View className="gap-stack">
      <PreviewCard
        title="Fachada del Centro"
        meta="Subida el 3 dic"
        src={PHOTOS[0].src}
        onPress={() => openMedia(PHOTOS)}
        actions={{ items: [{ id: "cover", label: "Poner de portada" }, { id: "delete", label: "Eliminar", destructive: true }], onSelect: () => toast.success("Listo") }}
      />
      <PreviewCard title="Sala de espera" src={PHOTOS[1].src} selected={selected} onSelectedChange={setSelected} />
      <PreviewCard title="Sin foto todavía" meta="Súbela desde el computador" src={null} />
    </View>
  );
}

function CarouselDemo() {
  return (
    <Carousel itemLabel="Foto">
      {PHOTOS.slice(0, 5).map((photo) => (
        <View key={photo.id} className="overflow-hidden rounded-2xl bg-muted">
          <Image source={{ uri: photo.src }} style={{ width: "100%", height: 260 }} contentFit="cover" accessibilityLabel={photo.alt} />
        </View>
      ))}
    </Carousel>
  );
}

function AttachmentDemo() {
  const [files, setFiles] = React.useState(FILES);
  const remove = (file: FileItem) => setFiles((all) => all.filter((other) => other.id !== file.id));
  return (
    <View className="gap-section">
      <AttachmentList files={files} onRemove={remove} onRetry={() => toast("Subiendo otra vez")} />
      <AttachmentList files={files} variant="compact" onRemove={remove} />
      <AttachmentList files={files} variant="grid" />
    </View>
  );
}

function FileDemo() {
  return (
    <View className="gap-3">
      {FILES.map((file) => (
        <FilePreview key={file.id} file={file} onRemove={() => toast("Archivo quitado")} onRetry={() => toast("Subiendo otra vez")} />
      ))}
      <View className="flex-row">
        <FilePreview file={FILES[0]} variant="compact" />
      </View>
    </View>
  );
}

export const MEDIA_DEMOS: Readonly<Record<string, DemoEntry>> = {
  gallery: { title: "Galería", Demo: GalleryDemo },
  "image-grid": { title: "Rejilla de fotos", Demo: GridDemo },
  "image-grid-list": { title: "Pantalla de fotos", Demo: GridListDemo, fullScreen: true },
  "media-preview": { title: "Visor", Demo: () => <Button onPress={() => openMedia(PHOTOS, 1)}>Ver las fotos</Button> },
  "preview-card": { title: "PreviewCard", Demo: PreviewDemo },
  carousel: { title: "Carousel", Demo: CarouselDemo },
  "attachment-list": { title: "Archivos", Demo: AttachmentDemo },
  "file-preview": { title: "FilePreview", Demo: FileDemo },
};
