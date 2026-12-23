import * as Clipboard from "expo-clipboard";
import { Image } from "expo-image";
import * as React from "react";
import { View } from "react-native";

import { SelectionToolbar } from "~/vaho/actions";
import { BarList } from "~/vaho/charts";
import { IconTile, SectionHeader } from "~/vaho/data-display";
import { share } from "~/vaho/device/share";
import { toast } from "~/vaho/feedback";
import { FilterChips } from "~/vaho/filters";
import { Field, Input } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { InfoCard, InfoCardSkeleton, Stat } from "~/vaho/layout";
import { ListItem, ListSection } from "~/vaho/lists";
import { Carousel, EmptyGalleryState, Gallery, ImageGrid, openMedia, PreviewCard, shareUrl, type MediaItem } from "~/vaho/media";
import { confirm, Menu, useActionSheet } from "~/vaho/overlays";
import { PanelBox, PanelBoxHead } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { Switch } from "~/vaho/selection";
import { Text } from "~/vaho/typography";
import { AttachmentList, FilePreview, pickImages, takePhoto, type FileItem } from "~/vaho/upload";

import { defineScenes } from "./types";

/* Fotos dibujadas aquí mismo: el ejemplo no pide nada a la red. En la app, `src` es la dirección de la foto. */

function drawnPhoto(background: string, skin: string, hair: string, beard = ""): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="${background}"/><path d="M90 600c0-120 90-170 210-170s210 50 210 170z" fill="#1f2937"/><rect x="250" y="360" width="100" height="110" rx="40" fill="${skin}"/><ellipse cx="300" cy="280" rx="105" ry="130" fill="${skin}"/><path d="${hair}" fill="#2b1d16"/><path d="${beard}" fill="#2b1d16"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SHORT_HAIR = "M190 270c-10-110 50-150 110-150s120 40 110 150c-20-60-50-80-110-80s-90 20-110 80z";
const HIGH_HAIR = "M195 250c-20-130 60-175 130-165 70 5 100 70 80 165-15-45-45-60-105-60s-90 15-105 60z";
const FULL_BEARD = "M196 300c0 90 50 125 104 125s104-35 104-125c-15 35-40 50-104 50s-89-15-104-50z";

const FADE_PHOTO = drawnPhoto("#94a3b8", "#d9a47c", SHORT_HAIR);
const BEARD_PHOTO = drawnPhoto("#c9a27e", "#c98d64", SHORT_HAIR, FULL_BEARD);
const TEXTURE_PHOTO = drawnPhoto("#8fa897", "#e6b892", HIGH_HAIR);
const COMBO_PHOTO = drawnPhoto("#a096b5", "#a86f4a", HIGH_HAIR, FULL_BEARD);
const CLASSIC_PHOTO = drawnPhoto("#d6b26a", "#d9a47c", HIGH_HAIR);
const SCISSORS_PHOTO = drawnPhoto("#7fa9bb", "#8d5a3b", SHORT_HAIR, FULL_BEARD);

const WORKS: readonly MediaItem[] = [
  { id: "fade", src: FADE_PHOTO, alt: "Corte degradado bajo", title: "Corte degradado bajo", meta: "12 dic · Mateo Vargas" },
  { id: "beard", src: BEARD_PHOTO, alt: "Barba perfilada", title: "Barba perfilada", meta: "10 dic · Mateo Vargas" },
  { id: "texture", src: TEXTURE_PHOTO, alt: "Corte con textura", title: "Corte con textura", meta: "9 dic · Mateo Vargas" },
  { id: "combo", src: COMBO_PHOTO, alt: "Corte y barba", title: "Corte y barba", meta: "7 dic · Mateo Vargas" },
  { id: "classic", src: CLASSIC_PHOTO, alt: "Corte clásico", title: "Corte clásico", meta: "5 dic · Mateo Vargas" },
  { id: "scissors", src: SCISSORS_PHOTO, alt: "Corte corto a tijera", title: "Corte corto a tijera", meta: "3 dic · Mateo Vargas" },
];

/* Confirmar */

function DeleteMarkedServices() {
  const [services, setServices] = React.useState([
    { id: "classic", name: "Corte clásico", detail: "Tiene citas esta semana", booked: true },
    { id: "towel", name: "Afeitado con toalla", detail: "Sin citas", booked: false },
    { id: "brows", name: "Perfilado de cejas", detail: "Sin citas", booked: false },
  ]);
  const [marked, setMarked] = React.useState<readonly string[]>(["towel", "brows"]);
  const toggle = (id: string) => setMarked(marked.includes(id) ? marked.filter((other) => other !== id) : [...marked, id]);
  const hasBooked = services.some((service) => service.booked && marked.includes(service.id));
  return (
    <View className="flex-1 bg-background">
      <View className="flex-1 p-page">
        <ListSection title="Servicios">
          {services.map((service) => (
            <ListItem key={service.id} title={service.name} description={service.detail} selected={marked.includes(service.id)} accessory="check" onPress={() => toggle(service.id)} />
          ))}
        </ListSection>
      </View>
      <SelectionToolbar
        selectedCount={marked.length}
        onDone={() => setMarked([])}
        actions={[
          {
            id: "delete",
            icon: "close",
            label: "Borrar",
            tone: "danger",
            scope: ["single", "bulk"],
            blockedReason: hasBooked ? "Corte clásico tiene citas esta semana" : null,
            confirm: {
              title: marked.length === 1 ? "¿Borrar 1 servicio?" : `¿Borrar ${marked.length} servicios?`,
              description: "Salen del catálogo y no se pueden recuperar.",
              confirmLabel: "Borrar",
            },
            onSelect: () => setServices(services.filter((service) => !marked.includes(service.id))),
          },
        ]}
      />
    </View>
  );
}

function PublishBookingPage() {
  const [isPublished, setIsPublished] = React.useState(false);
  const publish = async () => {
    const isSure = await confirm({
      title: "¿Publicar tu página de reservas?",
      message: "Quien tenga el enlace podrá agendar de inmediato.",
      confirmLabel: "Publicar",
    });
    if (isSure) setIsPublished(true);
  };
  return (
    <Button disabled={isPublished} onPress={publish}>
      {isPublished ? "Página publicada" : "Publicar página"}
    </Button>
  );
}

/* Menús */

function ServiceActions() {
  const [services, setServices] = React.useState([
    { id: "1", name: "Corte clásico", detail: "30 min · $ 30.000", booked: true },
    { id: "2", name: "Arreglo de barba", detail: "20 min · $ 20.000", booked: false },
  ]);
  const run = async (action: string, service: (typeof services)[number]) => {
    if (action === "duplicate") setServices([...services, { ...service, id: String(Date.now()), name: `${service.name} (copia)`, booked: false }]);
    if (action === "share") await share({ message: `${service.name}, ${service.detail}` });
    if (action === "delete" && (await confirm({ title: `¿Borrar ${service.name}?`, message: "Sale del catálogo y no se puede recuperar.", confirmLabel: "Borrar", destructive: true }))) {
      setServices(services.filter((other) => other.id !== service.id));
    }
  };
  return (
    <ListSection title="Servicios">
      {services.map((service) => (
        <ListItem
          key={service.id}
          title={service.name}
          description={service.detail}
          actions={
            <Menu
              title={service.name}
              accessibilityLabel={`Más acciones de ${service.name}`}
              items={[
                { id: "duplicate", label: "Duplicar" },
                { id: "share", label: "Compartir" },
                { id: "delete", label: "Borrar", destructive: true, disabled: service.booked },
              ]}
              onSelect={(action) => void run(action, service)}
            />
          }
        />
      ))}
    </ListSection>
  );
}

function ShareBookingPage() {
  const url = "https://barberlytics.com/reservar/centro";
  const run = async (action: string) => {
    if (action === "open") openMedia(WORKS);
    if (action === "send") await share({ message: "Reserva tu corte aquí", url });
    if (action === "copy") {
      await Clipboard.setStringAsync(url);
      toast.success("Enlace copiado");
    }
  };
  return (
    <ListSection>
      <ListItem
        leading={<IconTile icon="link" />}
        title="Página de reservas"
        description="Sucursal Centro"
        actions={
          <Menu
            title="Página de reservas"
            accessibilityLabel="Más acciones de la página de reservas"
            items={[
              { id: "open", label: "Ver sus fotos" },
              {
                id: "share",
                label: "Compartir",
                children: [
                  { id: "copy", label: "Copiar enlace" },
                  { id: "send", label: "Enviar a un cliente" },
                ],
              },
            ]}
            onSelect={(action) => void run(action)}
          />
        }
      />
    </ListSection>
  );
}

function ClientsMenuButton() {
  const { show } = useActionSheet();
  const openOptions = () =>
    show({
      title: "Clientes",
      options: [
        { label: "Agregar cliente", onPress: () => toast("Abre la ficha nueva") },
        { label: "Exportar la lista", onPress: () => toast("Preparando la lista…") },
      ],
    });
  return (
    <Button variant="outline" onPress={openOptions}>
      <ThemaIcon name="users" size="sm" />
      <Text>Clientes</Text>
    </Button>
  );
}

/* Cajas y tarjetas */

function AppointmentServices() {
  const [services, setServices] = React.useState([
    { id: "cut", name: "Corte clásico", detail: "30 min · $ 30.000" },
    { id: "beard", name: "Arreglo de barba", detail: "20 min · $ 20.000" },
    { id: "brows", name: "Perfilado de cejas", detail: "10 min · $ 10.000" },
  ]);
  return (
    <PanelBox divided>
      {services.map((service) => (
        <PanelBoxHead
          key={service.id}
          title={service.name}
          description={service.detail}
          action={
            services.length > 1 ? (
              <Button variant="ghost" size="icon-sm" aria-label={`Quitar ${service.name}`} onPress={() => setServices(services.filter((other) => other.id !== service.id))}>
                <ThemaIcon name="close" size="sm" tone="muted" />
              </Button>
            ) : null
          }
        />
      ))}
    </PanelBox>
  );
}

function BookForSon() {
  const [isOn, setIsOn] = React.useState(false);
  const [name, setName] = React.useState("");
  return (
    <View className="gap-stack">
      <PanelBox onPress={() => setIsOn(!isOn)} checked={isOn} accessibilityLabel="Agendar también a su hijo">
        <PanelBoxHead title="Agendar también a su hijo" description="La misma hora, con otro barbero" action={<Switch checked={isOn} onCheckedChange={setIsOn} />} />
      </PanelBox>
      {isOn ? (
        <Field label="Nombre del niño">
          <Input value={name} onChangeText={setName} placeholder="Samuel" />
        </Field>
      ) : null}
    </View>
  );
}

function RhythmWithDetail() {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <InfoCard
      title="Su ritmo"
      actions={
        <Button size="sm" variant="outline" onPress={() => setIsOpen(!isOpen)}>
          {isOpen ? "Ver menos" : "Ver detalle"}
        </Button>
      }
    >
      <View className="flex-row flex-wrap gap-4">
        <Stat label="Visitas" value="14" />
        <Stat label="Vuelve cada" value="24 días" />
        {isOpen ? <Stat label="Gasta por visita" value="$ 48.000" /> : null}
        {isOpen ? <Stat label="No vino" value="1" /> : null}
      </View>
    </InfoCard>
  );
}

function RhythmWhileLoading() {
  const [isLoading, setIsLoading] = React.useState(true);
  return (
    <View className="gap-stack">
      {isLoading ? (
        <InfoCardSkeleton title="Su ritmo" rows={2} />
      ) : (
        <InfoCard title="Su ritmo">
          <View className="flex-row flex-wrap gap-4">
            <Stat label="Visitas" value="14" />
            <Stat label="Vuelve cada" value="24 días" />
          </View>
        </InfoCard>
      )}
      <Button variant="outline" onPress={() => setIsLoading(!isLoading)}>
        {isLoading ? "Mostrar los datos" : "Volver a cargar"}
      </Button>
    </View>
  );
}

/* Fotos */

function RecentWorks() {
  return (
    <View>
      <SectionHeader
        title="Trabajos recientes"
        description="Lo último de Mateo"
        action={
          <Button size="sm" variant="outline" onPress={() => openMedia(WORKS)}>
            Ver todos
          </Button>
        }
      />
      <Carousel itemLabel="Trabajo">
        {WORKS.map((work, index) => (
          <PreviewCard key={work.id} title={work.alt} meta={work.meta} src={work.src} onPress={() => openMedia(WORKS, index)} />
        ))}
      </Carousel>
    </View>
  );
}

function NewsBanner() {
  const news = [
    { id: "combo", title: "Corte y barba", detail: "Los martes, $ 38.000", src: COMBO_PHOTO },
    { id: "kids", title: "Corte de niño", detail: "Ahora también los domingos", src: TEXTURE_PHOTO },
    { id: "member", title: "Tu membresía", detail: "Cuatro cortes al mes", src: FADE_PHOTO },
  ];
  return (
    <Carousel itemLabel="Novedad">
      {news.map((item) => (
        <View key={item.id} className="overflow-hidden rounded-2xl bg-card">
          <Image source={{ uri: item.src }} style={{ width: "100%", aspectRatio: 16 / 9 }} contentFit="cover" accessible={false} />
          <View className="gap-0.5 p-4">
            <Text weight="semibold">{item.title}</Text>
            <Text size="sm" tone="muted">
              {item.detail}
            </Text>
          </View>
        </View>
      ))}
    </Carousel>
  );
}

function ServicePhotos() {
  const services: readonly MediaItem[] = [
    { id: "classic", src: CLASSIC_PHOTO, alt: "Corte clásico", title: "Corte clásico", meta: "30 min · $ 30.000" },
    { id: "beard", src: BEARD_PHOTO, alt: "Arreglo de barba", title: "Arreglo de barba", meta: "20 min · $ 20.000" },
    { id: "combo", src: COMBO_PHOTO, alt: "Corte y barba", title: "Corte y barba", meta: "45 min · $ 45.000" },
  ];
  return <ImageGrid items={services} />;
}

function PickReference() {
  const [reference, setReference] = React.useState<MediaItem | null>(null);
  return (
    <View className="gap-stack">
      <Text tone="secondary">{reference ? `Referencia: ${reference.alt}` : "Toca la foto que se parece a lo que quiere."}</Text>
      <ImageGrid items={WORKS} onItemPress={setReference} />
    </View>
  );
}

function FeaturedWork() {
  const [featured, ...others] = WORKS;
  return (
    <View className="gap-stack">
      <PreviewCard title={featured.alt} meta={featured.meta} src={featured.src} onPress={() => openMedia(WORKS)} />
      <ImageGrid items={others} onItemPress={(_, index) => openMedia(WORKS, index + 1)} />
    </View>
  );
}

function DeletePhotos() {
  const [photos, setPhotos] = React.useState(WORKS);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const count = selectedIds.length === 1 ? "1 foto" : `${selectedIds.length} fotos`;
  const remove = async () => {
    if (!(await confirm({ title: `¿Borrar ${count}?`, message: "No se pueden recuperar.", confirmLabel: "Borrar", destructive: true }))) return;
    setPhotos(photos.filter((photo) => !selectedIds.includes(photo.id)));
    setSelectedIds([]);
  };
  if (photos.length === 0) return <EmptyGalleryState />;
  return (
    <View className="gap-stack">
      <ImageGrid items={photos} selectedIds={selectedIds} onSelectionChange={setSelectedIds} />
      <Button variant="destructive" disabled={selectedIds.length === 0} onPress={remove}>
        {selectedIds.length === 0 ? "Borrar fotos" : `Borrar ${count}`}
      </Button>
    </View>
  );
}

function PhotosAndFiles() {
  const files: readonly FileItem[] = [
    { id: "front", name: "fachada.jpg", size: 845_000, type: "image/jpeg", uri: CLASSIC_PHOTO },
    { id: "lease", name: "Contrato del local.pdf", size: 2_457_600, type: "application/pdf", uri: "https://example.com/contrato.pdf" },
    { id: "tour", name: "recorrido.mp4", size: 18_400_000, type: "video/mp4", uri: "https://example.com/recorrido.mp4" },
  ];
  return <AttachmentList files={files} variant="grid" />;
}

function WorksWithUpload() {
  const [works, setWorks] = React.useState(WORKS);
  const upload = async () => {
    const files = await pickImages({ multiple: true });
    setWorks((all) => [...files.map((file) => ({ id: file.id, src: file.uri ?? "", alt: file.name })), ...all]);
  };
  return (
    <Gallery
      title="Trabajos de Mateo"
      description="Salen en su perfil de la reserva"
      action={
        <Button size="sm" onPress={upload}>
          Subir
        </Button>
      }
      items={works}
    />
  );
}

function ChooseCover() {
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const chosen = WORKS.find((work) => work.id === selectedIds[0]);
  return (
    <Gallery
      title="Elige la portada"
      action={
        <Button size="sm" disabled={!chosen} onPress={() => toast.success("Portada guardada", { description: chosen?.alt })}>
          Usar portada
        </Button>
      }
      items={WORKS}
      selecting
      selectedIds={selectedIds}
      onSelectionChange={(ids) => setSelectedIds(ids.slice(-1))}
    />
  );
}

function EmptyShopGallery() {
  const [photos, setPhotos] = React.useState<readonly MediaItem[]>([]);
  const upload = async () => {
    const files = await pickImages({ multiple: true });
    setPhotos((all) => [...all, ...files.map((file) => ({ id: file.id, src: file.uri ?? "", alt: file.name }))]);
  };
  return (
    <Gallery
      title="Fotos de la sucursal"
      items={photos}
      emptyTitle="Esta sucursal aún no tiene fotos"
      emptyDescription="Sube la primera para que salga en la reserva."
      action={
        <Button size="sm" variant="outline" onPress={upload}>
          Subir
        </Button>
      }
    />
  );
}

function ChooseStyle() {
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const styles = [
    { id: "fade", title: "Degradado bajo", meta: "45 min", src: FADE_PHOTO },
    { id: "texture", title: "Con textura", meta: "40 min", src: TEXTURE_PHOTO },
  ];
  return (
    <View className="gap-stack">
      {styles.map((style) => (
        <PreviewCard
          key={style.id}
          title={style.title}
          meta={style.meta}
          src={style.src}
          selected={style.id === selectedId}
          onSelectedChange={(isSelected) => setSelectedId(isSelected ? style.id : null)}
        />
      ))}
    </View>
  );
}

function WorkWithActions() {
  const [works, setWorks] = React.useState(WORKS.slice(0, 2));
  const run = async (action: string, work: MediaItem) => {
    if (action === "view") openMedia([work]);
    if (action === "share") await shareUrl(work.src, work.alt);
    if (action === "delete" && (await confirm({ title: "¿Borrar esta foto?", message: "No se puede recuperar.", confirmLabel: "Borrar", destructive: true }))) {
      setWorks(works.filter((other) => other.id !== work.id));
    }
  };
  if (works.length === 0) return <EmptyGalleryState />;
  return (
    <View className="gap-stack">
      {works.map((work) => (
        <PreviewCard
          key={work.id}
          title={work.alt}
          meta={work.meta}
          src={work.src}
          onPress={() => openMedia([work])}
          actions={{
            items: [
              { id: "view", label: "Ver" },
              { id: "share", label: "Compartir" },
              { id: "delete", label: "Borrar", destructive: true },
            ],
            onSelect: (action) => void run(action, work),
          }}
        />
      ))}
    </View>
  );
}

function WorksList() {
  return (
    <ListSection title="Trabajos de Mateo">
      {WORKS.slice(0, 4).map((work, index) => (
        <ListItem
          key={work.id}
          leading={<Image source={{ uri: work.src }} style={{ width: 40, height: 40 }} contentFit="cover" />}
          title={work.alt}
          description={work.meta}
          onPress={() => openMedia(WORKS, index)}
        />
      ))}
    </ListSection>
  );
}

function FirstPhotos() {
  const [photos, setPhotos] = React.useState<readonly MediaItem[]>([]);
  const add = (files: readonly FileItem[]) => setPhotos((all) => [...all, ...files.map((file) => ({ id: file.id, src: file.uri ?? "", alt: file.name }))]);
  const takeOne = async () => {
    const photo = await takePhoto();
    if (photo) add([photo]);
  };
  if (photos.length > 0) return <ImageGrid items={photos} />;
  return (
    <EmptyGalleryState
      title="Aún no hay fotos del corte"
      description="Guarda cómo quedó para repetirlo en la próxima cita."
      onTakePhoto={takeOne}
      onPickPhoto={async () => add(await pickImages({ multiple: true }))}
    />
  );
}

function FilteredWorks() {
  const [barber, setBarber] = React.useState<string | null>("Daniela Osorio");
  const works = barber ? WORKS.filter((work) => work.meta?.includes(barber)) : WORKS;
  return (
    <View className="gap-stack">
      <FilterChips filters={barber ? [{ id: "barber", label: barber, onRemove: () => setBarber(null) }] : []} />
      {works.length > 0 ? (
        <ImageGrid items={works} />
      ) : (
        <EmptyGalleryState
          title="Ninguna foto coincide"
          description="Prueba con otro barbero o quita el filtro."
          action={
            <Button variant="outline" onPress={() => setBarber(null)}>
              Quitar filtro
            </Button>
          }
        />
      )}
    </View>
  );
}

/** «Código › Ejemplos»: usos enteros, para copiar y partir de ahí. */
export const LAYOUT_EXAMPLES = defineScenes({
  "alert-dialog": {
    ejemplos: {
      table: {
        full: true,
        note: "El título cuenta lo marcado y el motivo de bloqueo cambia con la selección. La pregunta es la alerta del sistema.",
        render: () => <DeleteMarkedServices />,
      },
      "custom-trigger": {
        hug: true,
        label: "Desde tu propio botón",
        note: "`confirm` no trae botón: lo llamas desde el tuyo y te dice si la persona confirmó.",
        render: () => <PublishBookingPage />,
      },
      vertical: { skip: "En la app no hay barra vertical, y la alerta siempre sale en el centro: la coloca el teléfono." },
    },
  },
  "dropdown-menu": {
    ejemplos: {
      basic: {
        note: "El menú se cierra al elegir y llama a `onSelect` con el id. Una opción con `disabled` se ve atenuada: Corte clásico tiene citas y no se puede borrar.",
        render: () => <ServiceActions />,
      },
      "sub-items": {
        label: "Opciones dentro de otra",
        note: "Con `children`, «Compartir» abre un segundo nivel en vez de llamar a `onSelect`. Solo hay uno.",
        render: () => <ShareBookingPage />,
      },
      "custom-icon": {
        hug: true,
        label: "Icono y nombre propios",
        note: "`Menu` siempre es el «⋯». Para abrir las opciones desde otro botón, usa `useActionSheet`.",
        render: () => <ClientsMenuButton />,
      },
      vertical: { skip: "En la app no hay barra vertical: el menú lo coloca el teléfono." },
    },
  },
  "panel-box": {
    ejemplos: {
      list: { render: () => <AppointmentServices /> },
      switch: { note: "Con `onPress` y `checked`, tocar cualquier parte de la caja lo enciende. El campo sale debajo.", render: () => <BookForSon /> },
    },
  },
  "info-card": {
    ejemplos: {
      actions: { note: "La acción va a la derecha del título: un botón, una insignia. Con letra grande baja debajo.", render: () => <RhythmWithDetail /> },
      accent: {
        render: () => (
          <InfoCard accent title="Lo que más se hace" description="Los últimos doce meses">
            <BarList
              unit="citas"
              items={[
                { id: "combo", label: "Corte y barba", value: 182 },
                { id: "classic", label: "Corte clásico", value: 146 },
                { id: "beard", label: "Arreglo de barba", value: 61 },
              ]}
            />
          </InfoCard>
        ),
      },
      loading: { render: () => <RhythmWhileLoading /> },
    },
  },
  carousel: {
    ejemplos: {
      cards: { note: "El caso típico: título, acción a la derecha y una tarjeta por página.", render: () => <RecentWorks /> },
      hero: { label: "Banner con puntos", note: "Una novedad por página y los puntos debajo. Al llegar a la última no vuelve a empezar.", render: () => <NewsBanner /> },
      vertical: { skip: "En la app solo va de lado: en vertical se desplaza la pantalla." },
    },
  },
  "image-grid": {
    ejemplos: {
      cards: { label: "Con título y datos", note: "Las miniaturas van sin texto. Tocar una abre el visor, con su título y sus datos al pie.", render: () => <ServicePhotos /> },
      compact: { label: "Elegir una foto", note: "Con `onItemPress` decides qué pasa al tocar: aquí elige la referencia en vez de abrir el visor.", render: () => <PickReference /> },
      bento: { label: "Una destacada", note: "En la rejilla todas miden lo mismo. La destacada va encima, en una PreviewCard, y el visor las recorre todas.", render: () => <FeaturedWork /> },
      selectable: { note: "Mantén pulsada una foto para empezar a marcar. `selectedIds` y `onSelectionChange` viven en la pantalla.", render: () => <DeletePhotos /> },
      icons: { label: "Fotos y otros archivos", note: "La rejilla es solo de fotos. Si hay documentos o videos, AttachmentList los pone debajo, con su icono y su nombre.", render: () => <PhotosAndFiles /> },
    },
  },
  gallery: {
    ejemplos: {
      section: { label: "Sección con una acción", note: "Título, descripción y un botón a la derecha. «Subir» abre tus fotos y las suma a la galería.", render: () => <WorksWithUpload /> },
      "single-select": { note: "Con un solo id en `selectedIds` la galería sirve para elegir. El botón se enciende al marcar una.", render: () => <ChooseCover /> },
      empty: { note: "Con `items` vacío sale el estado vacío. Cambia sus textos con `emptyTitle` y `emptyDescription`; la acción va en la cabecera.", render: () => <EmptyShopGallery /> },
    },
  },
  "preview-card": {
    ejemplos: {
      basic: { note: "Sin `onPress` ni `onSelectedChange`, la tarjeta solo informa.", render: () => <PreviewCard title="Corte y barba" meta="45 min · $ 45.000" src={COMBO_PHOTO} /> },
      selectable: { note: "Con `onSelectedChange` sale la casilla, siempre a la vista. `selected` la marca y resalta el borde.", render: () => <ChooseStyle /> },
      actions: { note: "Van en el «⋯» y también al mantener pulsada la tarjeta. Tocar el «⋯» no abre la foto.", render: () => <WorkWithActions /> },
      kinds: {
        label: "Sin foto y deshabilitada",
        note: "Sin `src` sale un icono en su sitio. `disabled` la atenúa y no responde al toque.",
        render: () => (
          <View className="gap-stack">
            <PreviewCard title="Corte de niño" meta="Todavía sin foto" />
            <PreviewCard title="Afeitado con toalla" meta="No disponible esta semana" src={BEARD_PHOTO} disabled />
          </View>
        ),
      },
    },
  },
  "media-preview": {
    ejemplos: {
      image: {
        label: "Abrir una foto",
        note: "Toca la tarjeta: la foto se abre a pantalla completa, con su título al pie y «Compartir» arriba a la derecha.",
        render: () => <PreviewCard title={WORKS[0].alt} meta={WORKS[0].meta} src={WORKS[0].src} onPress={() => openMedia([WORKS[0]])} />,
      },
      document: {
        label: "Un documento",
        note: "El visor es solo de fotos. Un documento va en FilePreview: al tocarlo sale la hoja del teléfono para abrirlo o enviarlo.",
        render: () => <FilePreview file={{ id: "lease", name: "Contrato del local 2026.pdf", size: 2_202_010, type: "application/pdf", uri: "https://example.com/contrato.pdf" }} />,
      },
      "master-detail": { label: "De la lista a la foto", note: "En el teléfono no caben juntas: tocar una fila abre el visor en esa foto y se pasa a las demás con el dedo.", render: () => <WorksList /> },
      dialog: {
        hug: true,
        label: "Desde un botón",
        note: "`openMedia` recibe las fotos y en cuál empezar. El visor es una pantalla aparte: no va dentro de una hoja.",
        render: () => (
          <Button variant="outline" onPress={() => openMedia(WORKS, 2)}>
            Ver los trabajos
          </Button>
        ),
      },
    },
  },
  "empty-gallery-state": {
    ejemplos: {
      default: { render: () => <EmptyGalleryState /> },
      "with-action": { note: "Tomar la foto o elegirla. Con la primera, la rejilla ocupa su lugar.", render: () => <FirstPhotos /> },
      filters: { note: "Cuando el vacío viene de un filtro, la acción correcta es quitarlo, no subir otra foto.", render: () => <FilteredWorks /> },
    },
  },
});
