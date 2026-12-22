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

import { defineScenes } from "./types";

const noop = () => undefined;
const say = (text: string) => () => void toast.success(text);

/** Fotos dibujadas aquí mismo: la muestra no pide nada a la red. */
function drawing(from: string, to: string, shape: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/>${shape}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
const portrait = (skin: string, hair: string, beard: string) =>
  `<path d="M90 600c0-120 90-170 210-170s210 50 210 170z" fill="#1f2937"/><rect x="250" y="360" width="100" height="110" rx="40" fill="${skin}"/><ellipse cx="300" cy="280" rx="105" ry="130" fill="${skin}"/><path d="${hair}" fill="#2b1d16"/><path d="${beard}" fill="#2b1d16"/>`;
const jar = (body: string, lid: string) => `<rect x="190" y="250" width="220" height="200" rx="28" fill="${body}"/><rect x="180" y="190" width="240" height="75" rx="18" fill="${lid}"/><rect x="225" y="315" width="150" height="70" rx="10" fill="#ffffff" fill-opacity="0.85"/>`;

const SHORT_HAIR = "M190 270c-10-110 50-150 110-150s120 40 110 150c-20-60-50-80-110-80s-90 20-110 80z";
const HIGH_HAIR = "M195 250c-20-130 60-175 130-165 70 5 100 70 80 165-15-45-45-60-105-60s-90 15-105 60z";
const FULL_BEARD = "M196 300c0 90 50 125 104 125s104-35 104-125c-15 35-40 50-104 50s-89-15-104-50z";
const NO_BEARD = "M0 0";

const FADE = drawing("#cbd5e1", "#64748b", portrait("#d9a47c", SHORT_HAIR, NO_BEARD));
const BEARD = drawing("#e7d3bd", "#a8764f", portrait("#c98d64", SHORT_HAIR, FULL_BEARD));
const TEXTURE = drawing("#c7d2c4", "#5f7a68", portrait("#e6b892", HIGH_HAIR, NO_BEARD));
const COMBO = drawing("#d6cfe3", "#6d6286", portrait("#a86f4a", HIGH_HAIR, FULL_BEARD));

const WORKS: readonly MediaItem[] = [
  { id: "fade", src: FADE, alt: "Corte degradado bajo", title: "Corte degradado bajo", meta: "12 dic · Mateo Vargas" },
  { id: "barba", src: BEARD, alt: "Barba perfilada", title: "Barba perfilada", meta: "10 dic · Mateo Vargas" },
  { id: "textura", src: TEXTURE, alt: "Corte con textura", title: "Corte con textura", meta: "9 dic · Mateo Vargas" },
  { id: "combo", src: COMBO, alt: "Corte y barba", title: "Corte y barba", meta: "7 dic · Mateo Vargas" },
  { id: "clasico", src: drawing("#f1dfb8", "#b98b3a", portrait("#d9a47c", HIGH_HAIR, NO_BEARD)), alt: "Corte clásico", title: "Corte clásico", meta: "5 dic · Mateo Vargas" },
  { id: "corto", src: drawing("#bfdbe6", "#3f7288", portrait("#8d5a3b", SHORT_HAIR, FULL_BEARD)), alt: "Corte corto a tijera", title: "Corte corto a tijera", meta: "3 dic · Mateo Vargas" },
];
const SERVICES: readonly MediaItem[] = [
  { id: "corte", src: FADE, alt: "Corte clásico", title: "Corte clásico", meta: "30 min · $ 30.000" },
  { id: "arreglo", src: BEARD, alt: "Arreglo de barba", title: "Arreglo de barba", meta: "20 min · $ 20.000" },
  { id: "completo", src: COMBO, alt: "Corte y barba", title: "Corte y barba", meta: "45 min · $ 45.000" },
];
const PRODUCTS: readonly MediaItem[] = [
  { id: "pomada", src: drawing("#e2e8f0", "#94a3b8", jar("#334155", "#0f172a")), alt: "Pomada mate", title: "Pomada mate", meta: "$ 42.000" },
  { id: "aceite", src: drawing("#fdeccf", "#d9a441", jar("#92400e", "#451a03")), alt: "Bálsamo de barba", title: "Bálsamo de barba", meta: "$ 36.000" },
  { id: "cera", src: drawing("#d5e8dc", "#6b9b80", jar("#14532d", "#052e16")), alt: "Cera de peinado", title: "Cera de peinado", meta: "$ 38.000" },
];
const REFERENCE: readonly MediaItem[] = [{ id: "referencia", src: TEXTURE, alt: "Corte con textura", title: "Referencia de Julián Torres", meta: "La trajo para su cita del sábado" }];

const LATE: AttentionTopic = {
  id: "ritmo",
  icon: "clock",
  label: "Se pasaron de su ritmo",
  hint: "Venían cada mes y ya van más de 45 días.",
  count: 2,
  tone: "negative",
  cases: [
    { id: "hernan", title: "Hernán Moreno", leading: <Avatar name="Hernán Moreno" />, description: "Corte · vino hace 52 días", action: { label: "Escribir", icon: "chat", onSelect: say("Mensaje listo") } },
    { id: "camilo", title: "Camilo Restrepo", leading: <Avatar name="Camilo Restrepo" />, description: "Corte y barba · vino hace 47 días", action: { label: "Escribir", icon: "chat", onSelect: say("Mensaje listo") } },
  ],
};
const UNCONFIRMED: AttentionTopic = {
  id: "confirmar",
  icon: "calendar",
  label: "Citas sin confirmar",
  hint: "Son para mañana y no respondieron.",
  count: 1,
  tone: "warning",
  cases: [{ id: "andres", title: "Andrés Gómez", leading: <Avatar name="Andrés Gómez" />, description: "Mañana, 10:30 · Corte y barba", action: { label: "Recordar", icon: "send", onSelect: say("Recordatorio enviado") } }],
};
const BIRTHDAYS: AttentionTopic = {
  id: "cumple",
  icon: "award",
  label: "Cumplen años esta semana",
  hint: "Un saludo a tiempo los trae de vuelta.",
  count: 1,
  tone: "brand",
  cases: [{ id: "juan", title: "Juan Pablo Ríos", leading: <Avatar name="Juan Pablo Ríos" />, description: "Cumple el 24 de diciembre", action: { label: "Saludar", icon: "chat", onSelect: say("Saludo listo") } }],
};
const NO_PHONE: AttentionTopic = {
  id: "celular",
  icon: "phone",
  label: "Clientes sin celular",
  hint: "No les llegan los recordatorios.",
  count: 1,
  tone: "neutral",
  cases: [{ id: "samuel", title: "Samuel Ruiz", leading: <Avatar name="Samuel Ruiz" />, description: "Vino el 18 de diciembre", action: { label: "Agregar", icon: "phone", onSelect: say("Celular guardado") } }],
};
const UNPAID: AttentionTopic = {
  id: "cobrar",
  icon: "cashRegister",
  label: "Cuentas sin cobrar",
  hint: "Quedaron abiertas de días anteriores.",
  count: 1,
  tone: "negative",
  cases: [{ id: "felipe", title: "Felipe Cano", leading: <Avatar name="Felipe Cano" />, description: "Corte y barba · 20 dic", meta: "$ 45.000", action: { label: "Cobrar", icon: "wallet", onSelect: say("Cuenta cobrada") } }],
};
const TOPICS: readonly AttentionTopic[] = [LATE, UNCONFIRMED, BIRTHDAYS, NO_PHONE];

const CONTRACT: FileItem = { id: "contrato", name: "Contrato de arriendo.pdf", size: 2_457_600, type: "application/pdf" };
const PHOTO: FileItem = { id: "foto", name: "fachada.jpg", size: 845_000, type: "image/jpeg", uri: FADE };
const PHOTO_2: FileItem = { id: "foto2", name: "sillas.jpg", size: 620_000, type: "image/jpeg", uri: BEARD };
const SHEET: FileItem = { id: "inventario", name: "inventario.xlsx", size: 48_200, type: "application/vnd.ms-excel" };
const TOO_BIG: FileItem = { id: "video", name: "local.mp4", size: 64_000_000, type: "video/mp4", status: "error", error: "Pesa más de 50 MB" };
const CUT_OFF: FileItem = { id: "recibo", name: "recibo-luz.pdf", size: 120_000, type: "application/pdf", status: "error", error: "Se cortó la conexión" };
const FILES: readonly FileItem[] = [CONTRACT, PHOTO, SHEET];
const KINDS: readonly FileItem[] = [
  PHOTO,
  CONTRACT,
  SHEET,
  { id: "respaldo", name: "fotos-2026.zip", size: 18_400_000, type: "application/zip" },
  { id: "nota", name: "nota de voz.m4a", size: 410_000, type: "audio/mp4" },
  { id: "recorrido", name: "recorrido.mp4", size: 24_000_000, type: "video/mp4" },
];

const SECTIONS = [
  { value: "agenda", label: "Agenda" },
  { value: "clientes", label: "Clientes" },
];
const failToSend = () => Promise.reject(new Error("No se pudo enviar. Tu comentario sigue aquí; inténtalo de nuevo."));
const sendNothing = () => Promise.resolve();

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
      <Button variant="outline" onPress={() => toast("Recordatorio enviado")}>Normal</Button>
      <Button variant="outline" onPress={() => toast.success("Cita agendada")}>Éxito</Button>
      <Button variant="outline" onPress={() => toast.info("Hay una versión nueva de la reserva")}>Info</Button>
      <Button variant="outline" onPress={() => toast.warning("La caja cierra en 15 minutos")}>Aviso</Button>
      <Button variant="outline" onPress={() => toast.error("No se pudo cobrar")}>Error</Button>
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
      <FeedbackCampaign campaign={{ id: `escena-agenda-${round}`, name: "la nueva agenda", sections: SECTIONS }} context="Agenda" done />
      <Button variant="ghost" size="sm" onPress={() => setRound(round + 1)}>Mostrar de nuevo</Button>
    </View>
  );
}

function FeedbackRow() {
  const open = useFeedbackEntry();
  return (
    <ListSection>
      <ListItem title="Contar algo" description="Qué funciona y qué falta" accessory="chevron" separator={false} onPress={() => void open({ context: "Agenda", capture: false })} />
    </ListSection>
  );
}

function OneFile() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([]);
  return <FileUpload accept={[".pdf"]} files={files} onFilesChange={setFiles} label="Elegir el contrato" hint="Solo PDF, hasta 5 MB." maxSizeMB={5} />;
}

function SeveralFiles() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([CONTRACT]);
  return <FileUpload accept={[".pdf", ".xlsx", ".jpg"]} files={files} onFilesChange={setFiles} label="Agregar soportes" hint="Hasta 3 archivos de 10 MB." multiple maxFiles={3} />;
}

function FilesWithError() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([CONTRACT, CUT_OFF]);
  const retry = (file: FileItem) => setFiles(files.map((item) => (item.id === file.id ? { ...item, status: "ready", error: undefined } : item)));
  return <FileUpload accept="document" files={files} onFilesChange={setFiles} label="Agregar documentos" multiple onRetry={retry} />;
}

function ProfilePhoto() {
  const [files, setFiles] = React.useState<readonly FileItem[]>([]);
  return <FileUpload files={files} onFilesChange={setFiles} label="Elegir tu foto de perfil" hint="La encuadras al elegirla." crop="circle" allowCamera maxSizeMB={2} />;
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
      single: { note: "Con un solo tema, `title` pone la frase de la pantalla y al tocarla vas directo a sus casos.", render: () => <AttentionCenter label="Por cobrar" title="1 cuenta sin cobrar ($ 45.000)" topics={[UNPAID]} calmTitle="Todo cobrado" calmDetail="No quedan cuentas abiertas." /> },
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
            <AttentionStrip tone="negative" label="Cierre" icon="warning" title="La caja de ayer sigue abierta" detail="Faltan $ 120.000 por cuadrar" />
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
            <AttentionAction icon="clock" label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" onPress={noop} />
            <AttentionAction icon="cashRegister" label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" onPress={noop} />
          </AttentionStrip>
        ),
      },
      active: {
        note: "`active` pinta encendido el que filtra la lista; el lector dice que está elegido.",
        render: () => (
          <AttentionStrip label="Citas por atender" icon="warning" title="6 citas piden atención" detail="Ves solo las que faltan por confirmar">
            <AttentionAction icon="clock" label="Sin confirmar" hint="No respondieron el recordatorio." value={4} tone="warning" active onPress={noop} />
            <AttentionAction icon="cashRegister" label="Sin cobrar" hint="La cuenta sigue abierta." value={2} tone="negative" onPress={noop} />
          </AttentionStrip>
        ),
      },
      alone: { render: () => <AttentionStrip label="Avisos" icon="warning" title="6 citas piden atención" detail="Revisa antes de abrir" /> },
    },
  },
  "empty-state": {
    tipos: {
      first: { render: () => <EmptyState icon="scissors" title="Aún no hay servicios" description="Crea el primero para que tus clientes puedan reservar." action={<Button>Crear servicio</Button>} /> },
      "no-results": { render: () => <EmptyState icon="search" iconTone="blue" title="Ningún cliente coincide" description="Prueba con menos filtros." action={<Button variant="outline">Quitar filtros</Button>} /> },
      done: { render: () => <EmptyState icon="success" iconTone="green" title="No hay cuentas por cobrar" description="Todo lo de hoy quedó pagado." /> },
      plain: { note: "Sin icono, para espacios cortos como una hoja a media altura.", render: () => <EmptyState title="Sin notas" description="Lo que anotes de este cliente queda aquí." /> },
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
      first: { render: () => <EmptyState icon="calendar" title="Aún no hay citas" description="Cuando alguien reserve, aparece aquí." action={<Button>Crear cita</Button>} /> },
      filtered: { render: () => <EmptyState icon="filter" iconTone="blue" title="Ninguna cita con estos filtros" action={<Button variant="outline">Quitar filtros</Button>} /> },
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
      default: { render: () => <ToastInView show={() => toast("Recordatorio enviado", STAY)} /> },
      success: { note: "Confirma lo que acaba de pasar, y el teléfono vibra.", render: () => <ToastInView show={() => toast.success("Cita agendada", STAY)} /> },
      info: { render: () => <ToastInView show={() => toast.info("Hay una versión nueva de la reserva", STAY)} /> },
      warning: { render: () => <ToastInView show={() => toast.warning("La caja cierra en 15 minutos", STAY)} /> },
      error: { render: () => <ToastInView show={() => toast.error("No se pudo cobrar", { ...STAY, description: "Revisa la conexión e intenta de nuevo." })} /> },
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
      action: { render: () => <ToastInView show={() => toast("Cita cancelada", { ...STAY, description: "Andrés Gómez, mañana a las 10:30", action: { label: "Deshacer", onClick: noop } })} /> },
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
      "no-tour": { label: "Tras unas visitas", note: "Sale arriba de la pantalla cuando ya la usaron unas veces, nunca a la primera.", render: () => <FeedbackCampaign campaign={{ id: "escena-visitas", name: "la nueva agenda" }} context="Agenda" offerAfter={{ visits: 1 }} /> },
      manual: { label: "Al terminar una tarea", note: "`done` la ofrece justo al acabar, sin contar visitas.", render: () => <FeedbackCampaign campaign={{ id: "escena-tarea", name: "el cobro en una pantalla" }} context="Cobro" done /> },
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
      context: { full: true, label: "Con la pantalla", note: "`context` y la captura viajan con el comentario, salvo que las quites.", render: () => <FeedbackDialog context="Agenda" capture={PHOTO} onSubmit={sendNothing} /> },
      labels: { skip: "En la app los textos son fijos: no hay `labels`." },
    },
    casos: {
      menu: { label: "Desde Más", note: "Una fila de «Más» abre la hoja; no hay botón flotante.", render: () => <FeedbackRow /> },
      campaign: { note: "«Contar» abre la hoja con las secciones de lo que se lanzó.", render: () => <CampaignCase /> },
      failure: { full: true, note: "Escribe algo y toca «Enviar»: sale el motivo y lo escrito se queda.", render: () => <FeedbackDialog context="Agenda" onSubmit={failToSend} /> },
    },
  },
  "file-upload": {
    tipos: {
      single: { render: () => <FileUpload accept="document" files={[]} onFilesChange={noop} label="Elegir la factura" /> },
      multiple: { render: () => <FileUpload accept="document" files={[CONTRACT, SHEET]} onFilesChange={noop} label="Agregar soportes" hint="Hasta 3 archivos." multiple maxFiles={3} /> },
      rules: { render: () => <FileUpload accept={[".pdf"]} maxSizeMB={5} files={[]} onFilesChange={noop} label="Elegir el contrato" hint="Solo PDF, hasta 5 MB." /> },
    },
    casos: {
      single: { note: "Abre Archivos ya filtrado por tipo. Si algo no sirve, lo dice al volver.", render: () => <OneFile /> },
      multiple: { note: "Cada elección se suma a la anterior. Al llegar a `maxFiles`, el botón se apaga y lo dice.", render: () => <SeveralFiles /> },
      prefilled: { label: "Con archivos y uno que falló", note: "El error va en su archivo, con «Intentar de nuevo» debajo.", render: () => <FilesWithError /> },
    },
    estados: {
      empty: { render: () => <FileUpload files={[]} onFilesChange={noop} label="Elegir la foto del corte" hint="Hasta 10 MB." /> },
      chosen: { render: () => <FileUpload accept="document" files={[CONTRACT]} onFilesChange={noop} /> },
      error: { note: "El error va en el archivo que falló, no en el botón.", render: () => <FileUpload accept="document" files={[CUT_OFF]} onFilesChange={noop} onRetry={noop} /> },
      disabled: { render: () => <FileUpload accept="document" files={[CONTRACT]} onFilesChange={noop} disabled /> },
    },
  },
  "file-preview": {
    tipos: {
      card: { hug: true, note: "Para la rejilla de fotos: la imagen llena el cuadro.", render: () => <View className="h-28 w-28"><FilePreview file={PHOTO} variant="card" /></View> },
      row: { note: "En una lista: nombre, peso y tipo. Tocarla abre el archivo.", render: () => <FilePreview file={CONTRACT} variant="row" onRemove={noop} /> },
      compact: { hug: true, render: () => <FilePreview file={CONTRACT} variant="compact" /> },
    },
    casos: {
      kinds: { note: "El icono sale del tipo o de la extensión: foto, PDF, hoja de cálculo, comprimido, audio y video.", render: () => <View className="gap-2">{KINDS.map((file) => <FilePreview key={file.id} file={file} />)}</View> },
      removable: { note: "La equis quita el archivo. Mantenerlo pulsado ofrece lo mismo.", render: () => <RemovableFiles /> },
      error: {
        note: "El motivo ocupa el lugar del peso; si se puede repetir, el botón va debajo.",
        render: () => (
          <View className="gap-2">
            <FilePreview file={TOO_BIG} onRemove={say("Archivo quitado")} />
            <FilePreview file={CUT_OFF} onRemove={say("Archivo quitado")} onRetry={say("Subiendo otra vez")} />
          </View>
        ),
      },
    },
    estados: {
      rest: { render: () => <FilePreview file={CONTRACT} /> },
      removable: { render: () => <FilePreview file={CONTRACT} onRemove={noop} /> },
      error: { render: () => <FilePreview file={CUT_OFF} onRemove={noop} onRetry={noop} /> },
      disabled: { note: "No se abre y no sale la equis.", render: () => <FilePreview file={CONTRACT} onRemove={noop} disabled /> },
    },
  },
  "attachment-list": {
    tipos: {
      list: { note: "Filas a lo ancho, con el nombre y el peso.", render: () => <AttachmentList files={FILES} /> },
      grid: { note: "Solo las fotos van en rejilla; los demás archivos salen debajo, en filas.", render: () => <AttachmentList files={[PHOTO, PHOTO_2, CONTRACT]} variant="grid" /> },
      compact: { note: "Una fila que se desliza, al pie de un mensaje.", render: () => <AttachmentList files={FILES} variant="compact" /> },
    },
    casos: {
      list: { note: "`onRemove` recibe el archivo; quien la usa filtra su lista.", render: () => <RemovableList /> },
      grid: { label: "Rejilla de fotos", note: "Tres por fila. Tocar una la abre en el visor.", render: () => <AttachmentList files={[PHOTO, PHOTO_2, SHEET]} variant="grid" onRemove={say("Archivo quitado")} /> },
      compact: { render: () => <AttachmentList files={FILES} variant="compact" onRemove={say("Archivo quitado")} /> },
      empty: { render: () => <AttachmentList files={[]} emptyState={<EmptyState icon="file" title="Aún no hay soportes" description="Adjunta la factura para guardar el gasto." action={<Button size="sm">Adjuntar</Button>} />} /> },
    },
    estados: {
      full: { render: () => <AttachmentList files={FILES} /> },
      removable: { render: () => <AttachmentList files={FILES} onRemove={noop} /> },
      empty: { render: () => <AttachmentList files={[]} /> },
      disabled: { render: () => <AttachmentList files={FILES} onRemove={noop} disabled /> },
    },
  },
  "upload-progress": {
    tipos: {
      uploading: { render: () => <UploadProgress status="uploading" value={42} label="Subiendo clientes…" /> },
      validating: { note: "Lo que pasa después de subir: sin barra, porque no se sabe cuánto falta.", render: () => <UploadProgress status="validating" value={100} label="Lista de clientes.csv" /> },
      success: { render: () => <UploadProgress status="success" value={100} label="Clientes importados" description="480 clientes" /> },
      error: { render: () => <UploadProgress status="error" value={60} label="No se pudo importar" error="La fila 18 no tiene celular." /> },
    },
    casos: {
      simulated: { label: "Paso a paso", note: "La pieza solo pinta: el valor lo pone quien sube el archivo. Toca «Avanzar» hasta el final.", render: () => <StepUpload /> },
      minimal: { label: "Sin porcentaje", note: "`showValue={false}` deja el nombre y la barra. El nombre siempre va.", render: () => <UploadProgress status="uploading" value={30} label="fachada.jpg" showValue={false} /> },
    },
    estados: {
      idle: { skip: "En la app, mientras no empieza la subida no se pinta nada." },
      uploading: { render: () => <UploadProgress status="uploading" value={42} label="Subiendo clientes…" description="Lista de clientes.csv" /> },
      validating: { render: () => <UploadProgress status="validating" value={100} label="Revisando filas…" /> },
      success: { render: () => <UploadProgress status="success" value={100} label="Clientes importados" /> },
      error: { render: () => <UploadProgress status="error" value={60} label="No se pudo importar" error="Se cortó la conexión." onRetry={noop} /> },
    },
  },
  "image-cropper": {
    tipos: {
      square: { note: "`crop=\"square\"`: eliges la foto y el recorte del teléfono se abre solo.", render: () => <FileUpload files={[]} onFilesChange={noop} label="Elegir la foto del servicio" hint="La encuadras al elegirla." crop="square" /> },
      round: { note: "`crop=\"circle\"`: la foto de perfil. La guía redonda solo sale en Android.", render: () => <FileUpload files={[]} onFilesChange={noop} label="Elegir tu foto de perfil" hint="La encuadras al elegirla." crop="circle" allowCamera /> },
      wide: { skip: "El recorte del teléfono es cuadrado: la portada se encuadra desde la web." },
      simple: { skip: "Los controles del recorte los pone el teléfono: no hay extras que quitar." },
    },
    casos: {
      dialog: { label: "Elegir y encuadrar", note: "Tomas la foto o la eliges, la encuadras y queda debajo. Si pesa de más, se reduce sola.", render: () => <ProfilePhoto /> },
    },
    estados: {
      rect: { skip: "El recorte lo pinta el teléfono, a pantalla completa." },
      round: { skip: "El recorte lo pinta el teléfono, a pantalla completa." },
      wide: { skip: "El recorte del teléfono es cuadrado: la portada se encuadra desde la web." },
    },
  },
  "image-grid": {
    tipos: {
      cards: { skip: "En la app las miniaturas van sin texto: el título y los datos salen en el visor." },
      compact: { label: "Miniaturas", note: "La única forma en la app: cuadradas, tres por fila y sin texto encima.", render: () => <ImageGrid items={WORKS} /> },
      bento: { skip: "En la app todas las fotos miden lo mismo." },
    },
    casos: {
      catalog: { note: "Tocar una abre el visor, con la duración y el precio al pie.", render: () => <ImageGrid items={SERVICES} /> },
      mixed: { skip: "En la app la rejilla es solo de fotos: los archivos van en AttachmentList." },
    },
    estados: {
      rest: { render: () => <ImageGrid items={WORKS} /> },
      selected: { note: "`selectedIds` tiñe la foto y marca su casilla.", render: () => <ImageGrid items={WORKS} selecting selectedIds={["barba", "combo"]} onSelectionChange={noop} /> },
      "no-photo": { skip: "En la app la rejilla es solo de fotos: no hay celdas sin imagen." },
      disabled: { skip: "La rejilla de la app no se deshabilita." },
    },
  },
  gallery: {
    tipos: {
      header: { note: "Título, descripción y una acción a la derecha.", render: () => <Gallery title="Trabajos de Mateo" description="Toca una para verla grande" items={WORKS} action={<Button size="sm" variant="outline">Subir</Button>} /> },
      select: { note: "Con `selecting` y un solo id: elige la portada.", render: () => <Gallery title="Portada del perfil" items={WORKS} selecting selectedIds={["fade"]} onSelectionChange={noop} /> },
      empty: { note: "Sin fotos sale su estado vacío.", render: () => <Gallery title="Trabajos de Camilo" items={[]} emptyDescription="Sus fotos salen aquí cuando suba la primera." /> },
    },
    casos: {
      products: { note: "El precio de cada uno sale en el visor.", render: () => <Gallery title="Productos" items={PRODUCTS} action={<Button size="sm" variant="ghost" onPress={say("Abre la cámara")}>Subir</Button>} /> },
      services: { label: "Elegir la portada", note: "Al marcar otra foto, la anterior se desmarca.", render: () => <PickCover /> },
    },
    estados: {
      full: { render: () => <Gallery title="Trabajos de Mateo" items={WORKS} /> },
      loading: { render: () => <Gallery title="Trabajos de Mateo" items={[]} loading /> },
      empty: { render: () => <Gallery title="Trabajos de Camilo" items={[]} emptyDescription="Sus fotos salen aquí cuando suba la primera." action={<Button size="sm" variant="outline">Subir</Button>} /> },
    },
  },
  "preview-card": {
    tipos: {
      photo: { note: "Foto a lo ancho, título y datos.", render: () => <PreviewCard title="Corte y barba" meta="45 min · $ 45.000" src={COMBO} onPress={noop} /> },
      selectable: { note: "`onSelectedChange` pone la casilla, siempre a la vista.", render: () => <PreviewCard title="Corte clásico" meta="30 min · $ 30.000" src={FADE} selected onSelectedChange={noop} /> },
      file: { label: "Sin foto", note: "Sin `src`, un icono ocupa el sitio de la foto.", render: () => <PreviewCard title="Corte de niño" meta="Todavía sin foto" src={null} onPress={noop} /> },
    },
    casos: {
      actions: {
        note: "Van en el «⋯». Mantener pulsada la tarjeta ofrece las mismas.",
        render: () => (
          <PreviewCard
            title="Corte y barba"
            meta="45 min · $ 45.000"
            src={COMBO}
            onPress={() => openMedia(SERVICES, 2)}
            actions={{ items: [{ id: "edit", label: "Editar" }, { id: "delete", label: "Eliminar", destructive: true }], onSelect: say("Listo") }}
          />
        ),
      },
      video: { skip: "En la app la tarjeta es para fotos: un video va en FilePreview, con su icono." },
    },
    estados: {
      rest: { render: () => <PreviewCard title="Arreglo de barba" meta="20 min · $ 20.000" src={BEARD} onPress={noop} /> },
      selected: { note: "Borde primario y la casilla marcada.", render: () => <PreviewCard title="Arreglo de barba" meta="20 min · $ 20.000" src={BEARD} selected onSelectedChange={noop} /> },
      disabled: { note: "No responde al toque y el «⋯» no sale.", render: () => <PreviewCard title="Pomada mate" meta="Agotada" src={PRODUCTS[0].src} onPress={noop} disabled /> },
    },
  },
  "media-preview": {
    tipos: {
      image: { full: true, note: "Un visor a pantalla completa: la foto entera, con su título al pie.", render: () => <MediaViewer items={WORKS} onClose={noop} /> },
      file: { skip: "El visor de la app es solo de fotos: un documento lo abre el teléfono." },
      empty: { skip: "En la app el visor se abre desde una foto: nunca está sin nada elegido." },
    },
    casos: {
      override: { full: true, note: "El título y los datos al pie salen de cada foto.", render: () => <MediaViewer items={REFERENCE} onClose={noop} /> },
      "custom-empty": { skip: "En la app el visor se abre desde una foto: nunca está sin nada elegido." },
    },
    estados: {
      empty: { skip: "En la app el visor se abre desde una foto: nunca está sin nada elegido." },
      loading: { skip: "Es un momento: un indicador sobre negro hasta que llega la foto." },
      shown: { full: true, label: "Con foto", render: () => <MediaViewer items={WORKS} initialIndex={1} onClose={noop} /> },
    },
  },
  "empty-gallery-state": {
    tipos: {
      default: { note: "Sin props: icono, título y texto generales.", render: () => <EmptyGalleryState /> },
      first: { note: "Nunca hubo fotos: la tomas o la eliges de tus fotos.", render: () => <EmptyGalleryState title="Mateo aún no tiene fotos" description="Sube su primer trabajo para mostrarlo en la reserva." onTakePhoto={noop} onPickPhoto={noop} /> },
      filters: { render: () => <EmptyGalleryState title="Ninguna foto coincide" description="Prueba con otro barbero u otro servicio." action={<Button variant="outline">Quitar filtros</Button>} /> },
    },
    casos: {
      services: { note: "En el catálogo, con la acción de elegir una foto.", render: () => <EmptyGalleryState title="Sin fotos de servicios" description="Un servicio con foto se entiende mejor." onPickPhoto={say("Abre tus fotos")} /> },
      "in-gallery": { note: "Gallery trae el suyo: se cambia con `emptyTitle` y `emptyDescription`.", render: () => <Gallery title="Trabajos de Camilo" items={[]} emptyTitle="Camilo aún no tiene fotos" emptyDescription="Sus trabajos salen aquí cuando suba el primero." action={<Button size="sm" variant="outline" onPress={say("Abre tus fotos")}>Subir</Button>} /> },
    },
  },
});
