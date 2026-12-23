import * as React from "react";
import { View } from "react-native";

import { Avatar, Card } from "~/vaho/data-display";
import { AttentionAction, AttentionCenter, AttentionStrip, EmptyState, SkeletonAttentionCenter, SkeletonFilterRow, SkeletonTabbedDrawer, toast, type AttentionTopic } from "~/vaho/feedback";
import { FeedbackCampaign, FeedbackDialog, useFeedbackEntry } from "~/vaho/feedback-loop";
import { Input } from "~/vaho/forms";
import { ListItem, ListSection } from "~/vaho/lists";
import { EmptyGalleryState, Gallery, ImageGrid, MediaViewer, openMedia, PreviewCard, type MediaItem } from "~/vaho/media";
import { Button, Spinner } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { AttachmentList, FilePreview, FileUpload, UploadProgress, type FileItem } from "~/vaho/upload";

import { Live } from "../Live";
import { BEARD_PHOTO, CLASSIC_PHOTO, COMBO_PHOTO, CROP_PHOTO, CUT_AND_BEARD_PHOTO, FADE_PHOTO, MATEO_PHOTO, OIL_PHOTO, POMADE_PHOTO, SHARP_FADE_PHOTO, SHOP_PHOTO, SIDE_PART_PHOTO, TAPER_PHOTO, WAX_PHOTO } from "../photos";
import { defineScenes } from "./types";

const noop = () => undefined;
const say = (text: string) => () => void toast.success(text);

const WORKS: readonly MediaItem[] = [
  { id: "fade", src: SHARP_FADE_PHOTO, alt: "Fade bajo con raya marcada a navaja", title: "Fade bajo con raya", meta: "Mateo · 12 dic" },
  { id: "taper", src: TAPER_PHOTO, alt: "Taper clásico con volumen arriba", title: "Taper clásico", meta: "Mateo · 10 dic" },
  { id: "barba", src: CLASSIC_PHOTO, alt: "Barba perfilada con línea de mejilla", title: "Barba perfilada", meta: "Camilo · 9 dic" },
  { id: "crop", src: CROP_PHOTO, alt: "Crop texturizado con fade medio", title: "Crop texturizado", meta: "Daniela · 7 dic" },
  { id: "clasico", src: SIDE_PART_PHOTO, alt: "Corte clásico peinado de lado", title: "Corte clásico", meta: "Mateo · 5 dic" },
  { id: "combo", src: CUT_AND_BEARD_PHOTO, alt: "Corte con barba arreglada", title: "Corte + barba", meta: "Camilo · 3 dic" },
];
const FIRST_WORKS = WORKS.slice(0, 3);
const SERVICES: readonly MediaItem[] = [
  { id: "fade", src: FADE_PHOTO, alt: "Fade", title: "Fade", meta: "45 min · $38.000" },
  { id: "barba", src: BEARD_PHOTO, alt: "Barba", title: "Barba", meta: "30 min · $25.000" },
  { id: "completo", src: COMBO_PHOTO, alt: "Corte y barba", title: "Corte y barba", meta: "60 min · $45.000" },
];
const PRODUCTS: readonly MediaItem[] = [
  { id: "pomada", src: POMADE_PHOTO, alt: "Pomada mate", title: "Pomada mate", meta: "$42.000" },
  { id: "aceite", src: OIL_PHOTO, alt: "Aceite de barba", title: "Aceite de barba", meta: "$36.000" },
  { id: "cera", src: WAX_PHOTO, alt: "Cera de peinado", title: "Cera de peinado", meta: "$38.000" },
];
const REFERENCE: readonly MediaItem[] = [{ id: "referencia", src: CROP_PHOTO, alt: "Crop texturizado con fade medio", title: "Referencia de Julián Torres", meta: "La trajo para su cita del sábado con Mateo." }];

const LATE: AttentionTopic = {
  id: "alejando",
  icon: "trendDown",
  label: "Se están alejando",
  hint: "Pasó su ritmo de visita y no tienen cita.",
  count: 3,
  tone: "negative",
  action: { label: "Escribir a todos", icon: "send", onSelect: say("Mensajes listos") },
  cases: [
    { id: "santiago", title: "Santiago Pérez", leading: <Avatar name="Santiago Pérez" />, description: "Venía cada 3 semanas · hace 6", meta: "hace 42 días", action: { label: "Agendar", icon: "calendarAdd", onSelect: say("Cita agendada") } },
    { id: "mateo", title: "Mateo Rojas", leading: <Avatar name="Mateo Rojas" />, description: "Corte y barba · siempre con Camilo", meta: "hace 35 días", action: { label: "Agendar", icon: "calendarAdd", onSelect: say("Cita agendada") } },
    { id: "andres", title: "Andrés Gómez", leading: <Avatar name="Andrés Gómez" />, description: "Cliente desde 2024", meta: "hace 30 días", detail: <Text tone="secondary">Dejó una reseña de 3 estrellas en su última visita: la espera fue larga.</Text> },
  ],
};
const UNCONFIRMED: AttentionTopic = {
  id: "confirmar",
  icon: "clock",
  label: "Citas sin confirmar",
  hint: "Son de mañana y el cliente no respondió el recordatorio.",
  count: 2,
  tone: "warning",
  cases: [
    { id: "julian", title: "Julián Torres", leading: <Avatar name="Julián Torres" />, description: "Mañana 9:00 a. m. · con Daniela", action: { label: "Llamar", icon: "phone", onSelect: say("Llamando a Julián") } },
    { id: "felipe", title: "Felipe Castro", leading: <Avatar name="Felipe Castro" />, description: "Mañana 4:30 p. m. · con Mateo", action: { label: "Llamar", icon: "phone", onSelect: say("Llamando a Felipe") } },
  ],
};
const BIRTHDAYS: AttentionTopic = { id: "cumple", icon: "star", label: "Cumplen años esta semana", hint: "Un mensaje con un detalle los trae de vuelta.", count: 4, tone: "brand", onOpen: say("Abre los cumpleaños") };
const NO_PHONE: AttentionTopic = { id: "celular", icon: "phone", label: "Sin celular registrado", hint: "No reciben recordatorios.", count: 7, tone: "neutral", onOpen: say("Abre los clientes sin celular") };
const REVIEWS: AttentionTopic = { id: "resenas", icon: "thumbsDown", label: "Reseñas por responder", hint: "Llevan más de dos días sin respuesta.", count: 1, tone: "warning", onOpen: say("Abre las reseñas") };
const UNPAID: AttentionTopic = {
  id: "cobrar",
  icon: "cashRegister",
  label: "Cuentas sin cobrar",
  hint: "Quedaron abiertas de días anteriores.",
  count: 1,
  tone: "negative",
  cases: [{ id: "felipe", title: "Felipe Cano", leading: <Avatar name="Felipe Cano" />, description: "Corte y barba · 20 dic", meta: "$45.000", action: { label: "Cobrar", icon: "wallet", onSelect: say("Cuenta cobrada") } }],
};
const TOPICS: readonly AttentionTopic[] = [LATE, UNCONFIRMED, BIRTHDAYS, NO_PHONE, REVIEWS];

const KB = 1024;
const PRICES: FileItem = { id: "precios", name: "lista-de-precios.pdf", size: 420 * KB, type: "application/pdf" };
const PHOTO: FileItem = { id: "fachada", name: "fachada-sede-centro.png", size: 1340 * KB, type: "image/png", uri: SHOP_PHOTO };
const PHOTO_2: FileItem = { id: "fade", name: "fade-bajo.jpg", size: 620 * KB, type: "image/jpeg", uri: SHARP_FADE_PHOTO };
const SHEET: FileItem = { id: "nomina", name: "nomina-septiembre.xlsx", size: 96 * KB, type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
const CONTRACT: FileItem = { id: "contrato", name: "contrato-camilo.docx", size: 58 * KB, type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
const GALLERY_ZIP: FileItem = { id: "cortes", name: "cortes-de-la-semana.zip", size: 8200 * KB, type: "application/zip" };
const TOO_BIG: FileItem = { id: "tutorial", name: "tutorial-fade.mp4", size: 18_200 * KB, type: "video/mp4", status: "error", error: "Pesa más de 10 MB." };
const CUT_OFF: FileItem = { id: "recibo", name: "recibo-luz.pdf", size: 120 * KB, type: "application/pdf", status: "error", error: "Se cortó la conexión" };
const FILES: readonly FileItem[] = [PRICES, PHOTO, SHEET];
const KINDS: readonly FileItem[] = [PRICES, PHOTO, SHEET, CONTRACT, GALLERY_ZIP, { ...TOO_BIG, status: "ready", error: undefined }];

const SECTIONS = [
  { value: "agenda", label: "Calendario y agenda" },
  { value: "cobro", label: "Cobro" },
  { value: "falta", label: "Algo que falta" },
];
const failToSend = () => Promise.reject(new Error("No se pudo enviar. Tu comentario sigue aquí; inténtalo de nuevo."));
const sendNothing = () => Promise.resolve();

/** Quita un archivo y ofrece recuperarlo. */
const dropFile = (files: readonly FileItem[], file: FileItem, onChange: (next: readonly FileItem[]) => void) => {
  onChange(files.filter((item) => item.id !== file.id));
  toast("Archivo quitado", { description: file.name, action: { label: "Deshacer", onClick: () => onChange(files) } });
};
/** El archivo que falló, ya subido. */
const uploadAgain = (files: readonly FileItem[], file: FileItem): readonly FileItem[] => files.map((item) => (item.id === file.id ? { ...item, status: "ready", error: undefined } : item));

/** El aviso ya puesto y quieto: sale arriba, donde lo pinta la app, y se va con la muestra. */
const STAY = { duration: Infinity };
function ToastInView({ show }: { show: () => string | number }) {
  const [first] = React.useState(() => show);
  React.useEffect(() => {
    const id = first();
    return () => void toast.dismiss(id);
  }, [first]);
  return <View className="h-36" />;
}

function StripAsFilter() {
  const [active, setActive] = React.useState<string | null>("confirmar");
  const toggle = (id: string) => setActive(active === id ? null : id);
  return (
    <AttentionStrip label="Citas por atender" icon="warning" title="6 citas piden atención" detail="Toca un motivo para filtrar la agenda">
      <AttentionAction icon="clock" label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" active={active === "confirmar"} onPress={() => toggle("confirmar")} />
      <AttentionAction icon="cashRegister" label="Sin cobrar" hint="Terminaron y la cuenta sigue abierta." value={2} tone="negative" active={active === "cobrar"} onPress={() => toggle("cobrar")} />
    </AttentionStrip>
  );
}

function EmptySearch() {
  const [query, setQuery] = React.useState("keratina");
  const found = ["Corte clásico", "Arreglo de barba", "Corte de niño"].filter((name) => name.toLowerCase().includes(query.toLowerCase()));
  return (
    <View className="gap-3">
      <Input value={query} onChangeText={setQuery} inputMode="search" clearable accessibilityLabel="Buscar un servicio" />
      {found.length === 0 ? (
        <EmptyState icon="search" iconTone="blue" title={`Sin resultados para «${query}»`} description="Revisa cómo está escrito o prueba con otra palabra." action={<Button variant="outline" onPress={() => setQuery("")}>Limpiar la búsqueda</Button>} />
      ) : (
        <ListSection>
          {found.map((name) => <ListItem key={name} title={name} />)}
        </ListSection>
      )}
    </View>
  );
}

function ToastKinds() {
  return (
    <View className="gap-2 pt-24">
      <Button variant="outline" onPress={() => toast("Recordatorio enviado", { description: "Santiago Pérez lo recibirá por SMS." })}>Normal</Button>
      <Button variant="outline" onPress={() => toast.success("Cita agendada", { description: "Mateo Rojas · jueves 10:00 a. m. con Daniela." })}>Éxito</Button>
      <Button variant="outline" onPress={() => toast.info("Hay una versión nueva de la reserva")}>Info</Button>
      <Button variant="outline" onPress={() => toast.warning("La caja cierra en 15 minutos")}>Aviso</Button>
      <Button variant="outline" onPress={() => toast.error("No se pudo cobrar", { description: "La tarjeta fue rechazada. Prueba otro medio." })}>Error</Button>
    </View>
  );
}

function ToastWithAction() {
  const cancel = () =>
    toast("Cita cancelada", {
      description: "Andrés Gómez, mañana a las 10:30",
      action: { label: "Deshacer", onClick: () => toast.success("Cita recuperada") },
    });
  return (
    <View className="pt-36">
      <Button variant="outline" onPress={cancel}>Cancelar la cita</Button>
    </View>
  );
}

function CampaignCase() {
  const [round, setRound] = React.useState(1);
  return (
    <View className="gap-3">
      <FeedbackCampaign campaign={{ id: `escena-agenda-${round}`, name: "el calendario nuevo", sections: SECTIONS }} context="Calendario" done />
      <Button variant="ghost" size="sm" onPress={() => setRound(round + 1)}>Mostrar de nuevo</Button>
    </View>
  );
}

function FeedbackRow() {
  const open = useFeedbackEntry();
  return (
    <ListSection>
      <ListItem title="Contar algo" description="Qué funciona y qué falta" accessory="chevron" separator={false} onPress={() => void open({ context: "Calendario", capture: false })} />
    </ListSection>
  );
}

function OneFile() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([]);
  return <FileUpload accept={[".pdf"]} files={files} onFilesChange={setFiles} label="Elegir la lista de precios" hint="Solo PDF, hasta 5 MB." maxSizeMB={5} />;
}

function SeveralFiles() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([PRICES]);
  return <FileUpload accept={[".pdf", ".xlsx", ".jpg"]} files={files} onFilesChange={setFiles} label="Agregar soportes" hint="Hasta 3 archivos de 10 MB." multiple maxFiles={3} />;
}

function FilesWithError() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([PRICES, CUT_OFF]);
  const retry = (file: FileItem) => setFiles(files.map((item) => (item.id === file.id ? { ...item, status: "ready", error: undefined } : item)));
  return <FileUpload accept="document" files={files} onFilesChange={setFiles} label="Agregar documentos" multiple onRetry={retry} />;
}

function ProfilePhoto() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([]);
  return <FileUpload files={files} onFilesChange={setFiles} label="Elegir tu foto de perfil" hint="La encuadras al elegirla." crop="circle" allowCamera maxSizeMB={2} />;
}

/** La foto ya encuadrada y el botón para elegir otra. */
function CroppedPhoto({ src, name, label, crop }: { src: string; name: string; label: string; crop: "square" | "circle" }) {
  const [files, setFiles] = React.useState<readonly FileItem[]>([]);
  return (
    <View className="gap-4">
      <View className="items-center">
        <Avatar size="xl" name={name} src={files[0]?.uri ?? src} className={crop === "square" ? "rounded-2xl" : undefined} />
      </View>
      <FileUpload files={files} onFilesChange={setFiles} label={label} hint="La encuadras al elegirla." crop={crop} allowCamera={crop === "circle"} />
    </View>
  );
}

function RemovableFiles() {
  const [files, setFiles] = React.useState(FILES);
  return (
    <View className="gap-2">
      {files.map((file) => (
        <FilePreview key={file.id} file={file} onRemove={() => setFiles(files.filter((item) => item.id !== file.id))} />
      ))}
    </View>
  );
}

function RemovableList() {
  const [files, setFiles] = React.useState(FILES);
  return <AttachmentList files={files} onRemove={(file) => setFiles(files.filter((item) => item.id !== file.id))} />;
}

function StepUpload() {
  const [value, setValue] = React.useState(40);
  return (
    <View className="gap-3">
      <UploadProgress value={value} status={value >= 100 ? "success" : "uploading"} label="Foto del corte" description="2,4 MB" />
      <Button variant="outline" onPress={() => setValue(value >= 100 ? 0 : value + 20)}>{value >= 100 ? "Empezar otra vez" : "Avanzar"}</Button>
    </View>
  );
}

function PickCover() {
  const [cover, setCover] = React.useState(["fade"]);
  return <Gallery title="Portada del perfil" description="Elige una foto" items={WORKS} selecting selectedIds={cover} onSelectionChange={(ids) => setCover(ids.slice(-1))} />;
}

export const FEEDBACK_SCENES = defineScenes({
  "attention-center": {
    tipos: {
      closed: { label: "Con pendientes", note: "Cuántos temas y casos hay, y el más urgente.", render: () => <AttentionCenter label="Por atender" topics={TOPICS} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> },
      open: { skip: "En la app los temas se abren en su propia pantalla, no dentro de la tarjeta." },
      calm: { note: "Sin casos: tono positivo y la frase de calma. No se toca.", render: () => <AttentionCenter label="Por atender" topics={[]} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> },
    },
    casos: {
      open: { label: "Abre su pantalla", note: "Tócala: salen los temas, cada tema con sus casos. El orden en que se pasan es la prioridad.", render: () => <AttentionCenter label="Por atender" topics={TOPICS} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> },
      single: { note: "Con un solo tema, `title` pone la frase de la pantalla y al tocarla vas directo a sus casos.", render: () => <AttentionCenter label="Por cobrar" title="1 cuenta sin cobrar ($45.000)" topics={[UNPAID]} calmTitle="Todo cobrado" calmDetail="No quedan cuentas abiertas." /> },
    },
    estados: {
      closed: { label: "Con pendientes", render: () => <AttentionCenter label="Por atender" topics={TOPICS} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> },
      open: { skip: "En la app los temas se abren en su propia pantalla, no dentro de la tarjeta." },
      few: { note: "La misma tarjeta: solo cambia la cuenta.", render: () => <AttentionCenter label="Por atender" topics={[UNCONFIRMED, BIRTHDAYS]} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> },
      calm: { render: () => <AttentionCenter label="Por atender" topics={[]} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> },
    },
  },
  "attention-strip": {
    tipos: {
      warning: { render: () => <AttentionStrip tone="warning" label="Avisos" icon="warning" title="6 citas piden atención" detail="Revisa antes de abrir" /> },
      negative: { render: () => <AttentionStrip tone="negative" label="Avisos" icon="cashRegister" title="2 cuentas sin cobrar" detail="Ciérralas antes del cuadre" /> },
      brand: { render: () => <AttentionStrip tone="brand" label="Avisos" icon="calendarAdd" title="3 huecos libres esta tarde" detail="Ofrécelos a la lista de espera" /> },
      positive: { render: () => <AttentionStrip tone="positive" label="Avisos" icon="success" title="Día al día" detail="Todas las citas confirmadas" /> },
      neutral: { render: () => <AttentionStrip tone="neutral" label="Avisos" icon="clock" title="Cierre de caja a las 8:00 p. m." detail="Recordatorio diario" /> },
    },
    casos: {
      "as-filter": { render: () => <StripAsFilter /> },
      tones: {
        render: () => (
          <View className="gap-3">
            <AttentionStrip tone="positive" label="Todo al día" icon="success" title="Todo al día" detail="No queda nada por confirmar" />
            <AttentionStrip tone="brand" label="Novedad" icon="info" title="Ya puedes vender paquetes" detail="Ármalos desde Servicios" />
            <AttentionStrip tone="negative" label="Cierre" icon="warning" title="La caja de ayer sigue abierta" detail="Faltan $120.000 por cuadrar" />
            <AttentionStrip tone="neutral" label="Cerrado" icon="clock" title="El 25 no se abre" detail="La reserva en línea está cerrada" />
          </View>
        ),
      },
      "action-tones": {
        note: "Cada motivo colorea su icono. La fila se desliza si no caben.",
        render: () => (
          <AttentionStrip tone="brand" label="Recordatorios" icon="notification" title="1.240 recordatorios este mes" detail="Agrupados por resultado">
            <AttentionAction icon="success" label="Confirmados" hint="Respondieron que vienen." value={1024} tone="positive" onPress={say("Confirmados")} />
            <AttentionAction icon="clock" label="Sin respuesta" hint="Les llegó y no respondieron." value={198} tone="warning" onPress={say("Sin respuesta")} />
            <AttentionAction icon="error" label="No llegaron" hint="El número no es válido." value={18} tone="negative" onPress={say("No llegaron")} />
          </AttentionStrip>
        ),
      },
    },
    estados: {
      rest: {
        render: () => (
          <AttentionStrip label="Citas por atender" icon="warning" title="6 citas piden atención" detail="Revisa antes de abrir">
            <AttentionAction icon="clock" label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" onPress={say("Abre las citas sin confirmar")} />
            <AttentionAction icon="cashRegister" label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" onPress={say("Abre las cuentas sin cobrar")} />
          </AttentionStrip>
        ),
      },
      active: {
        note: "`active` pinta encendido el que filtra la lista; el lector dice que está elegido.",
        render: () => (
          <Live<string | null> start="confirm">
            {(value, setValue) => (
              <AttentionStrip label="Citas por atender" icon="warning" title="6 citas piden atención" detail={value === "confirm" ? "Ves solo las que faltan por confirmar" : value === "charge" ? "Ves solo las que faltan por cobrar" : "Ves todas las citas"}>
                <AttentionAction icon="clock" label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" active={value === "confirm"} onPress={() => setValue(value === "confirm" ? null : "confirm")} />
                <AttentionAction icon="cashRegister" label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" active={value === "charge"} onPress={() => setValue(value === "charge" ? null : "charge")} />
              </AttentionStrip>
            )}
          </Live>
        ),
      },
      alone: { render: () => <AttentionStrip label="Avisos" icon="warning" title="6 citas piden atención" detail="Revisa antes de abrir" /> },
    },
  },
  "empty-state": {
    tipos: {
      first: { render: () => <EmptyState icon="scissors" title="Aún no hay servicios" description="Crea el primero." action={<Button onPress={say("Abre el servicio nuevo")}>Crear servicio</Button>} /> },
      "no-results": { render: () => <EmptyState icon="search" iconTone="blue" title="Ningún cliente coincide" description="Prueba con otro nombre." action={<Button variant="outline" onPress={say("Filtros quitados")}>Quitar filtros</Button>} /> },
      done: { render: () => <EmptyState icon="success" iconTone="green" title="No hay cuentas por cobrar" /> },
      plain: { note: "Sin icono, para espacios cortos como una hoja a media altura.", render: () => <EmptyState title="Sin notas" description="Lo que escribas sobre este cliente se guarda aquí." /> },
    },
    casos: {
      filtered: { note: "Hay datos pero ninguno pasa los filtros: sin icono y con la acción de quitarlos.", render: () => <EmptyState title="Nadie cumple estos filtros" action={<Button size="sm" variant="outline" onPress={say("Filtros quitados")}>Quitar filtros</Button>} /> },
      inline: { skip: "La app no tiene la variante en una línea: el vacío va centrado." },
      basic: { render: () => <EmptyState icon="star" title="Sin reseñas todavía" description="Cuando un cliente opine de su visita, aparece aquí." /> },
      search: { render: () => <EmptySearch /> },
      "two-actions": { skip: "En la app el estado vacío lleva una acción como mucho." },
      compact: {
        label: "Dentro de una tarjeta",
        note: "No trae marco propio: el borde lo pone la tarjeta.",
        render: () => (
          <Card>
            <EmptyState title="Sin visitas" description="Este cliente aún no ha venido." />
          </Card>
        ),
      },
    },
    estados: {
      first: { render: () => <EmptyState icon="calendar" title="Aún no hay citas" description="Cuando alguien reserve, aparece aquí." action={<Button onPress={say("Abre la cita nueva")}>Crear cita</Button>} /> },
      filtered: { render: () => <EmptyState icon="filter" iconTone="blue" title="Ninguna cita con estos filtros" action={<Button variant="outline" onPress={say("Filtros quitados")}>Quitar filtros</Button>} /> },
      cleared: { render: () => <EmptyState icon="success" iconTone="green" title="Ya atendiste a todos" description="No queda nadie por llamar hoy." /> },
    },
  },
  spinner: {
    tipos: {
      default: { hug: true, label: "textMuted", note: "Sobre superficies: el gris del texto apagado.", render: () => <Spinner tone="textMuted" /> },
      primary: { hug: true, note: "El de fábrica en la app: el color de marca.", render: () => <Spinner /> },
      inverse: { hug: true, label: "En un botón", note: "`loading` lo pone solo, con el color de la letra del botón.", render: () => <Button loading loadingLabel="Guardando…">Guardar</Button> },
    },
    casos: {
      button: { hug: true, note: "`loading` lo pone delante del texto y el botón deja de responder.", render: () => <Button loading loadingLabel="Cobrando…">Cobrar</Button> },
      inline: {
        hug: true,
        render: () => (
          <View className="flex-row items-center gap-2">
            <Spinner tone="textMuted" label="Enviando" />
            <Text>Enviando recordatorios…</Text>
          </View>
        ),
      },
      ghost: { hug: true, note: "Toma el color de la letra, sobre fondo claro.", render: () => <Button variant="outline" loading loadingLabel="Exportando…">Exportar</Button> },
    },
  },
  "thema-toaster": {
    tipos: {
      default: { render: () => <ToastInView show={() => toast("Enlace copiado", { ...STAY, description: "Compártelo por SMS o en Instagram." })} /> },
      success: { note: "Confirma lo que acaba de pasar, y el teléfono vibra.", render: () => <ToastInView show={() => toast.success("Cita agendada", { ...STAY, description: "Carlos Rojas · mañana a las 10:30 con Mateo." })} /> },
      info: { render: () => <ToastInView show={() => toast.info("Recordatorio enviado", { ...STAY, description: "Andrés recibirá un SMS 2 horas antes." })} /> },
      warning: { render: () => <ToastInView show={() => toast.warning("Cita guardada con choque", { ...STAY, description: "Mateo ya tiene una cita a las 10:30." })} /> },
      error: { render: () => <ToastInView show={() => toast.error("No se pudo enviar el SMS", { ...STAY, description: "El número de Julián no es válido." })} /> },
    },
    casos: {
      kinds: { note: "Cada tipo trae su icono. Salen arriba, para no tapar las pestañas ni el pulgar.", render: () => <ToastKinds /> },
      "with-action": { note: "Una acción para deshacer; la descripción dice de quién se trata.", render: () => <ToastWithAction /> },
      loading: { skip: "En la app el aviso solo cuenta el final: la espera va en el botón o en Procesos." },
      promise: { skip: "En la app el aviso solo cuenta el final: la espera va en el botón o en Procesos." },
    },
    estados: {
      loading: { skip: "En la app el aviso solo cuenta el final: la espera va en el botón o en Procesos." },
      promise: { skip: "En la app el aviso solo cuenta el final: la espera va en el botón o en Procesos." },
      action: { render: () => <ToastInView show={() => toast("Cita cancelada", { ...STAY, description: "Andrés Gómez, mañana a las 10:30", action: { label: "Deshacer", onClick: () => toast.success("Cita recuperada") } })} /> },
    },
  },
  "screen-skeletons": {
    tipos: {
      attention: { note: "La tarjeta de «Por atender»: su icono y las dos líneas.", render: () => <SkeletonAttentionCenter /> },
      filters: { note: "Una fila que se desliza, con anchos distintos como los de verdad.", render: () => <SkeletonFilterRow count={3} /> },
      drawer: { label: "Hoja con pestañas", note: "Las pestañas a lo ancho y, debajo, una lista o un formulario.", render: () => <SkeletonTabbedDrawer tabs={2} body="list" rows={4} /> },
      bars: { skip: "En la app la silueta de una gráfica la pone su tarjeta, con `loading`." },
    },
    casos: {
      form: { render: () => <SkeletonTabbedDrawer body="form" rows={3} /> },
      tabs: { render: () => <SkeletonTabbedDrawer tabs={3} rows={3} /> },
      boundary: { skip: "QueryBoundary es de la web: en la app cada pantalla decide qué silueta pinta." },
    },
    estados: {
      loading: { render: () => <SkeletonAttentionCenter /> },
      ready: { render: () => <AttentionCenter label="Por atender" topics={TOPICS} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> },
    },
  },
  "feedback-campaign": {
    tipos: {
      tour: { skip: "En la app no hay recorrido guiado: la campaña es una tarjeta arriba de la pantalla." },
      "no-tour": { label: "Tras unas visitas", note: "Sale arriba de la pantalla cuando ya la usaron unas veces, nunca a la primera.", render: () => <FeedbackCampaign campaign={{ id: "escena-visitas", name: "el calendario nuevo" }} context="Calendario" offerAfter={{ visits: 1 }} /> },
      manual: { label: "Al terminar una tarea", note: "`done` la ofrece justo al acabar, sin contar visitas.", render: () => <FeedbackCampaign campaign={{ id: "escena-tarea", name: "el calendario nuevo" }} context="Calendario" done /> },
      used: { skip: "En la app, quien ya opinó o la cerró no la vuelve a ver." },
    },
    casos: {
      tour: { skip: "En la app no hay recorrido guiado: la campaña es una tarjeta arriba de la pantalla." },
      "no-tour": { label: "Contar o cerrar", note: "«Contar» abre la hoja de comentarios. Con la equis se va y no insiste.", render: () => <CampaignCase /> },
      manual: { skip: "En la app no hay recorrido guiado que lanzar." },
    },
  },
  "feedback-dialog": {
    tipos: {
      plain: { full: true, note: "Una hoja a pantalla completa: tipo y comentario. Sin secciones no se pregunta.", render: () => <FeedbackDialog onSubmit={sendNothing} /> },
      sections: { full: true, render: () => <FeedbackDialog sections={SECTIONS} defaultSection="agenda" onSubmit={sendNothing} /> },
      context: { full: true, label: "Con la pantalla", note: "`context` y la captura viajan con el comentario, salvo que las quites.", render: () => <FeedbackDialog context="Calendario" capture={PHOTO} onSubmit={sendNothing} /> },
      labels: { skip: "En la app los textos son fijos: no hay `labels`." },
    },
    casos: {
      menu: { label: "Desde Más", note: "Una fila de «Más» abre la hoja; no hay botón flotante.", render: () => <FeedbackRow /> },
      campaign: { note: "«Contar» abre la hoja con las secciones de lo que se lanzó.", render: () => <CampaignCase /> },
      failure: { full: true, note: "Escribe algo y toca «Enviar»: sale el motivo y lo escrito se queda.", render: () => <FeedbackDialog context="Calendario" onSubmit={failToSend} /> },
    },
  },
  "file-upload": {
    tipos: {
      single: { render: () => <Live<readonly FileItem[]> start={[]}>{(value, setValue) => <FileUpload accept="document" files={value} onFilesChange={setValue} label="Elegir el contrato" />}</Live> },
      multiple: { render: () => <Live<readonly FileItem[]> start={[PHOTO, GALLERY_ZIP]}>{(value, setValue) => <FileUpload accept="document" files={value} onFilesChange={setValue} label="Añadir fotos del local" multiple maxFiles={3} />}</Live> },
      rules: { render: () => <Live<readonly FileItem[]> start={[]}>{(value, setValue) => <FileUpload accept={[".pdf"]} maxSizeMB={5} files={value} onFilesChange={setValue} label="Elegir la lista de precios" hint="Solo PDF, hasta 5 MB." />}</Live> },
    },
    casos: {
      single: { note: "Abre Archivos ya filtrado por tipo. Si algo no sirve, lo dice al volver.", render: () => <OneFile /> },
      multiple: { note: "Cada elección se suma a la anterior. Al llegar a `maxFiles`, el botón se apaga y lo dice.", render: () => <SeveralFiles /> },
      prefilled: { label: "Con archivos y uno que falló", note: "El error va en su archivo, con «Intentar de nuevo» debajo.", render: () => <FilesWithError /> },
    },
    estados: {
      empty: { render: () => <Live<readonly FileItem[]> start={[]}>{(value, setValue) => <FileUpload files={value} onFilesChange={setValue} label="Elegir la foto del corte" hint="Hasta 10 MB." />}</Live> },
      chosen: { render: () => <Live<readonly FileItem[]> start={[PRICES]}>{(value, setValue) => <FileUpload accept="document" files={value} onFilesChange={setValue} />}</Live> },
      error: { note: "El error va en el archivo que falló, no en el botón.", render: () => <Live<readonly FileItem[]> start={[CUT_OFF]}>{(value, setValue) => <FileUpload accept="document" files={value} onFilesChange={setValue} onRetry={(file) => setValue(uploadAgain(value, file))} />}</Live> },
      disabled: { render: () => <FileUpload accept="document" files={[PRICES]} onFilesChange={noop} disabled /> },
    },
  },
  "file-preview": {
    tipos: {
      card: { hug: true, note: "En una rejilla, para reconocer el tipo de un vistazo. Una foto llena el cuadro.", render: () => <View className="w-52"><FilePreview file={PRICES} variant="card" /></View> },
      row: { note: "En una lista: nombre, peso y tipo. Tocarla abre el archivo.", render: () => <Live<readonly FileItem[]> start={[SHEET]}>{(value, setValue) => <>{value.map((file) => <FilePreview key={file.id} file={file} variant="row" onRemove={() => dropFile(value, file, setValue)} />)}</>}</Live> },
      compact: { hug: true, render: () => <FilePreview file={PHOTO} variant="compact" /> },
    },
    casos: {
      kinds: { note: "El icono sale del tipo o de la extensión: PDF, foto, hoja de cálculo, documento, comprimido y video.", render: () => <View className="gap-2">{KINDS.map((file) => <FilePreview key={file.id} file={file} />)}</View> },
      removable: { note: "La equis quita el archivo. Mantenerlo pulsado ofrece lo mismo.", render: () => <RemovableFiles /> },
      error: {
        note: "El motivo ocupa el lugar del peso; si se puede repetir, el botón va debajo.",
        render: () => (
          <Live<readonly FileItem[]> start={[TOO_BIG, CUT_OFF]}>
            {(value, setValue) => (
              <View className="gap-2">
                {value.map((file) => (
                  <FilePreview key={file.id} file={file} onRemove={() => dropFile(value, file, setValue)} onRetry={file.id === CUT_OFF.id ? () => setValue(uploadAgain(value, file)) : undefined} />
                ))}
              </View>
            )}
          </Live>
        ),
      },
    },
    estados: {
      rest: { render: () => <FilePreview file={PRICES} /> },
      removable: { render: () => <Live<readonly FileItem[]> start={[PRICES]}>{(value, setValue) => <>{value.map((file) => <FilePreview key={file.id} file={file} onRemove={() => dropFile(value, file, setValue)} />)}</>}</Live> },
      error: { render: () => <Live<readonly FileItem[]> start={[CUT_OFF]}>{(value, setValue) => <>{value.map((file) => <FilePreview key={file.id} file={file} onRemove={() => dropFile(value, file, setValue)} onRetry={() => setValue(uploadAgain(value, file))} />)}</>}</Live> },
      disabled: { note: "No se abre y no sale la equis.", render: () => <FilePreview file={PRICES} onRemove={noop} disabled /> },
    },
  },
  "attachment-list": {
    tipos: {
      list: { note: "Filas a lo ancho, con el nombre y el peso.", render: () => <AttachmentList files={[CONTRACT, PRICES]} /> },
      grid: { note: "Solo las fotos van en rejilla; los demás archivos salen debajo, en filas.", render: () => <AttachmentList files={FILES} variant="grid" /> },
      compact: { note: "Una fila que se desliza, al pie de un mensaje.", render: () => <AttachmentList files={FILES} variant="compact" /> },
    },
    casos: {
      list: { note: "`onRemove` recibe el archivo; quien la usa filtra su lista.", render: () => <RemovableList /> },
      grid: { label: "Rejilla de fotos", note: "Tres por fila. Tocar una la abre en el visor.", render: () => <Live<readonly FileItem[]> start={[PHOTO, PHOTO_2, SHEET]}>{(value, setValue) => <AttachmentList files={value} variant="grid" onRemove={(file) => dropFile(value, file, setValue)} />}</Live> },
      compact: { render: () => <Live<readonly FileItem[]> start={FILES}>{(value, setValue) => <AttachmentList files={value} variant="compact" onRemove={(file) => dropFile(value, file, setValue)} />}</Live> },
      empty: { render: () => <AttachmentList files={[]} emptyState={<EmptyState icon="file" title="Aún no hay soportes" description="Adjunta la factura para guardar el gasto." action={<Button size="sm" onPress={say("Abre tus archivos")}>Adjuntar</Button>} />} /> },
    },
    estados: {
      full: { render: () => <AttachmentList files={FILES} /> },
      removable: { render: () => <Live<readonly FileItem[]> start={FILES}>{(value, setValue) => <AttachmentList files={value} onRemove={(file) => dropFile(value, file, setValue)} />}</Live> },
      empty: { render: () => <AttachmentList files={[]} /> },
      disabled: { render: () => <AttachmentList files={FILES} onRemove={noop} disabled /> },
    },
  },
  "upload-progress": {
    tipos: {
      uploading: { render: () => <UploadProgress status="uploading" value={42} label="Subiendo clientes…" description="312 filas" /> },
      validating: { note: "Lo que pasa después de subir: sin barra, porque no se sabe cuánto falta.", render: () => <UploadProgress status="validating" value={100} label="Revisando filas…" description="312 filas" /> },
      success: { render: () => <UploadProgress status="success" value={100} label="Clientes importados" description="310 nuevos · 2 repetidos" /> },
      error: { render: () => <UploadProgress status="error" value={60} label="No se pudo importar" error="La fila 18 no tiene celular." /> },
    },
    casos: {
      simulated: { label: "Paso a paso", note: "La pieza solo pinta: el valor lo pone quien sube el archivo. Toca «Avanzar» hasta el final.", render: () => <StepUpload /> },
      minimal: { label: "Sin porcentaje", note: "`showValue={false}` deja el nombre y la barra. El nombre siempre va.", render: () => <UploadProgress status="uploading" value={30} label="fachada-sede-centro.png" showValue={false} /> },
    },
    estados: {
      idle: { skip: "En la app, mientras no empieza la subida no se pinta nada." },
      uploading: { render: () => <UploadProgress status="uploading" value={42} label="Subiendo clientes…" description="312 filas" /> },
      validating: { render: () => <UploadProgress status="validating" value={100} label="Revisando filas…" /> },
      success: { render: () => <UploadProgress status="success" value={100} label="Clientes importados" description="310 nuevos · 2 repetidos" /> },
      error: { render: () => <Live start={false}>{(value, setValue) => <UploadProgress status={value ? "uploading" : "error"} value={60} label={value ? "Subiendo clientes…" : "No se pudo importar"} error="Se cortó la conexión." onRetry={() => setValue(true)} />}</Live> },
    },
  },
  "image-grid": {
    tipos: {
      cards: { skip: "En la app las miniaturas van sin texto: el título y los datos salen en el visor." },
      compact: { label: "Miniaturas", note: "La única forma en la app: cuadradas, tres por fila y sin texto encima.", render: () => <ImageGrid items={FIRST_WORKS} /> },
      bento: { skip: "En la app todas las fotos miden lo mismo." },
    },
    casos: {
      catalog: { note: "Tocar una abre el visor, con la duración y el precio al pie.", render: () => <ImageGrid items={SERVICES} /> },
      mixed: { skip: "En la app la rejilla es solo de fotos: los archivos van en AttachmentList." },
    },
    estados: {
      rest: { render: () => <ImageGrid items={WORKS} /> },
      selected: { note: "`selectedIds` tiñe la foto y marca su casilla.", render: () => <Live start={["barba", "combo"]}>{(value, setValue) => <ImageGrid items={WORKS} selecting selectedIds={value} onSelectionChange={setValue} />}</Live> },
      "no-photo": { skip: "En la app la rejilla es solo de fotos: no hay celdas sin imagen." },
      disabled: { skip: "La rejilla de la app no se deshabilita." },
    },
  },
  gallery: {
    tipos: {
      header: { note: "Título, descripción y una acción a la derecha.", render: () => <Gallery title="Trabajos de Mateo" description="6 fotos en su perfil" items={FIRST_WORKS} action={<Button size="sm" variant="outline" onPress={say("Abre tus fotos")}>Subir fotos</Button>} /> },
      select: { note: "Con `selecting` y un solo id: elige la portada.", render: () => <Live start={["taper"]}>{(value, setValue) => <Gallery title="Portada del perfil" items={FIRST_WORKS} selecting selectedIds={value} onSelectionChange={(ids) => setValue(ids.slice(-1))} action={<Button size="sm" onPress={say("Portada guardada")}>Usar portada</Button>} />}</Live> },
      empty: { note: "Sin fotos sale su estado vacío.", render: () => <Gallery title="Trabajos de Camilo" items={[]} emptyTitle="Camilo aún no tiene fotos" emptyDescription="Sus fotos salen aquí cuando suba la primera." action={<Button size="sm" variant="outline" onPress={say("Abre tus fotos")}>Subir fotos</Button>} /> },
    },
    casos: {
      products: { note: "El precio de cada uno sale en el visor.", render: () => <Gallery title="Productos" items={PRODUCTS} action={<Button size="sm" variant="ghost" onPress={say("Abre la cámara")}>Subir</Button>} /> },
      services: { label: "Elegir la portada", note: "Al marcar otra foto, la anterior se desmarca.", render: () => <PickCover /> },
    },
    estados: {
      full: { render: () => <Gallery title="Trabajos de Mateo" items={WORKS} /> },
      loading: { render: () => <Gallery title="Trabajos de Mateo" items={[]} loading /> },
      empty: { render: () => <Gallery title="Trabajos de Camilo" items={[]} emptyDescription="Sus fotos salen aquí cuando suba la primera." action={<Button size="sm" variant="outline" onPress={say("Abre tus fotos")}>Subir</Button>} /> },
    },
  },
  "preview-card": {
    tipos: {
      photo: { note: "Foto a lo ancho, título y datos.", render: () => <PreviewCard title="Fade" meta="45 min · $38.000" src={FADE_PHOTO} onPress={() => openMedia(SERVICES, 0)} /> },
      selectable: { note: "`onSelectedChange` pone la casilla, siempre a la vista.", render: () => <Live start={true}>{(value, setValue) => <PreviewCard title="Aceite de barba" meta="$36.000" src={OIL_PHOTO} selected={value} onSelectedChange={setValue} />}</Live> },
      file: { label: "Sin foto", note: "Sin `src`, un icono ocupa el sitio de la foto.", render: () => <PreviewCard title="Lista de precios 2027" meta="PDF · 320 KB" src={null} onPress={say("Abre la lista de precios")} /> },
    },
    casos: {
      actions: {
        note: "Van en el «⋯». Mantener pulsada la tarjeta ofrece las mismas.",
        render: () => (
          <PreviewCard
            title="Corte y barba"
            meta="60 min · $45.000"
            src={COMBO_PHOTO}
            onPress={() => openMedia(SERVICES, 2)}
            actions={{ items: [{ id: "edit", label: "Editar" }, { id: "delete", label: "Eliminar", destructive: true }], onSelect: (id) => toast(id === "delete" ? "Servicio eliminado" : "Abre el servicio para editarlo") }}
          />
        ),
      },
      video: { skip: "En la app la tarjeta es para fotos: un video va en FilePreview, con su icono." },
    },
    estados: {
      rest: { render: () => <PreviewCard title="Barba" meta="30 min · $25.000" src={BEARD_PHOTO} onPress={() => openMedia(SERVICES, 1)} /> },
      selected: { note: "Borde primario y la casilla marcada.", render: () => <Live start={true}>{(value, setValue) => <PreviewCard title="Barba" meta="30 min · $25.000" src={BEARD_PHOTO} selected={value} onSelectedChange={setValue} />}</Live> },
      disabled: { note: "No responde al toque y el «⋯» no sale.", render: () => <PreviewCard title="Pomada mate" meta="Agotada" src={PRODUCTS[0].src} onPress={noop} disabled /> },
    },
  },
  "media-preview": {
    tipos: {
      image: { full: true, note: "Un visor a pantalla completa: la foto entera, con su título al pie.", render: () => <MediaViewer items={WORKS.slice(0, 1)} onClose={say("Se cierra el visor")} /> },
      file: { skip: "El visor de la app es solo de fotos: un documento lo abre el teléfono." },
      empty: { skip: "En la app el visor se abre desde una foto: nunca está sin nada elegido." },
    },
    casos: {
      override: { full: true, note: "El título y los datos al pie salen de cada foto.", render: () => <MediaViewer items={REFERENCE} onClose={say("Se cierra el visor")} /> },
      "custom-empty": { skip: "En la app el visor se abre desde una foto: nunca está sin nada elegido." },
    },
    estados: {
      empty: { skip: "En la app el visor se abre desde una foto: nunca está sin nada elegido." },
      loading: { skip: "Es un momento: un indicador sobre negro hasta que llega la foto." },
      shown: { full: true, label: "Con foto", render: () => <MediaViewer items={WORKS} initialIndex={1} onClose={say("Se cierra el visor")} /> },
    },
  },
  "empty-gallery-state": {
    tipos: {
      default: { note: "Sin props: icono, título y texto generales.", render: () => <EmptyGalleryState /> },
      first: { note: "Nunca hubo fotos: la tomas o la eliges de tus fotos.", render: () => <EmptyGalleryState title="Mateo aún no tiene fotos" description="Sube sus mejores trabajos: los clientes los ven al reservar." onTakePhoto={say("Abre la cámara")} onPickPhoto={say("Abre tus fotos")} /> },
      filters: { render: () => <EmptyGalleryState title="Ninguna foto coincide" description="Prueba con otro barbero o quita el filtro de fecha." action={<Button variant="outline" onPress={say("Filtros quitados")}>Quitar filtros</Button>} /> },
    },
    casos: {
      services: { note: "En el catálogo, con la acción de elegir una foto.", render: () => <EmptyGalleryState title="Sin fotos de servicios" description="Un servicio con foto se entiende mejor." onPickPhoto={say("Abre tus fotos")} /> },
      "in-gallery": { note: "Gallery trae el suyo: se cambia con `emptyTitle` y `emptyDescription`.", render: () => <Gallery title="Trabajos de Camilo" items={[]} emptyTitle="Camilo aún no tiene fotos" emptyDescription="Sus trabajos salen aquí cuando suba el primero." action={<Button size="sm" variant="outline" onPress={say("Abre tus fotos")}>Subir</Button>} /> },
    },
  },
});
