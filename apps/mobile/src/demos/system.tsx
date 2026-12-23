import { addMinutes, setHours, setMinutes, startOfDay } from "date-fns";
import { ProfileCrop } from "./CropperSample";
import { MATEO_PHOTO } from "./photos";
import * as React from "react";
import { View } from "react-native";

import { useSession } from "~/session/SessionProvider";
import { ProcessCenterButton, ProcessList, publishProcess, updateProcess, type ShellProcess } from "~/vaho/app-shell";
import { LockScreen, NotificationAccessRow, NotificationPrompt, OfflineBanner, offerBiometrics, quickActionsFor, requestNotifications, share } from "~/vaho/device";
import { toast } from "~/vaho/feedback";
import { FeedbackCampaign, useFeedbackEntry } from "~/vaho/feedback-loop";
import { ListItem, ListSection } from "~/vaho/lists/ListItem";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { SegmentedControl } from "~/vaho/selection";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { CameraCapture, FileUpload, UploadProgress, type CapturedShot, type FileItem } from "~/vaho/upload";
import { AgendaWidgetPreview, VisitActivityPreview, agendaAt, endLiveVisit, signedOutAgenda, startLiveVisit, updateAgendaWidget, visitProps, type AgendaVisit, type LiveVisit } from "~/vaho/widgets";

import type { DemoEntry } from "./forms";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <Text variant="eyebrow">{title}</Text>
      {children}
    </View>
  );
}

const SECTIONS = [
  { value: "agenda", label: "Agenda" },
  { value: "clientes", label: "Clientes" },
];
const CAMPAIGN = { id: "demo-agenda", name: "la nueva agenda", sections: SECTIONS };

function UploadProgressDemo() {
  const [value, setValue] = React.useState(35);
  const [status, setStatus] = React.useState<"uploading" | "success">("uploading");
  React.useEffect(() => {
    if (status !== "uploading") return;
    const timer = setInterval(() => setValue((now) => Math.min(100, now + 5)), 400);
    return () => clearInterval(timer);
  }, [status]);
  if (value >= 100 && status === "uploading") setStatus("success");
  return (
    <View className="gap-section">
      <UploadProgress value={value} status={status} label="Foto del corte" description="2,4 MB" />
      <UploadProgress value={0} status="validating" label="Lista de clientes.csv" />
      <UploadProgress value={60} status="paused" label="Fotos del catálogo" />
      <UploadProgress value={60} status="error" label="Video del local" error="El archivo pesa más de 50 MB." onRetry={() => toast("Subiendo otra vez")} />
    </View>
  );
}

function FileUploadDemo() {
  const [photos, setPhotos] = React.useState<readonly FileItem[]>([]);
  const [sheets, setSheets] = React.useState<readonly FileItem[]>([]);
  return (
    <View className="gap-section">
      <Group title="Fotos">
        <FileUpload files={photos} onFilesChange={setPhotos} label="Agregar fotos del corte" hint="Hasta 3 fotos." multiple maxFiles={3} allowCamera />
      </Group>
      <Group title="Archivos">
        <FileUpload accept={[".csv", ".xlsx"]} files={sheets} onFilesChange={setSheets} label="Elegir la lista del equipo" hint="CSV o Excel, hasta 10 MB." />
      </Group>
    </View>
  );
}

const SHOTS = [
  { id: "front", label: "Frente" },
  { id: "side", label: "Lado" },
  { id: "back", label: "Atrás" },
];

function CameraDemo() {
  const [shots, setShots] = React.useState<readonly CapturedShot[]>([]);
  return <CameraCapture shots={SHOTS} value={shots} onCapture={setShots} />;
}

function ShareDemo() {
  return (
    <Button onPress={() => void share({ title: "Reserva en Centro", message: "Reserva conmigo en Centro:", url: "https://barberlytics.com" })}>
      <ThemaIcon name="share" size="sm" tone="inverse" />
      <Text>Compartir mi enlace</Text>
    </Button>
  );
}

function OfflineDemo() {
  const [state, setState] = React.useState("offline");
  const [pending, setPending] = React.useState(2);
  const change = (next: string) => {
    setState(next);
    setPending(next === "offline" ? 2 : 0);
  };
  return (
    <View className="gap-section">
      <SegmentedControl
        options={[
          { value: "online", label: "En línea" },
          { value: "offline", label: "Sin conexión" },
        ]}
        value={state}
        onChange={change}
        accessibilityLabel="Conexión"
      />
      <View className="min-h-24 overflow-hidden rounded-2xl border border-border/60 bg-card">
        <OfflineBanner online={state === "online"} pending={pending} lastSync={setMinutes(setHours(new Date(), 9), 40)} />
        <ListItem title="Andrés Gómez" description="Corte y barba · 10:30" separator={false} onPress={() => toast("Abre la cita de Andrés")} />
      </View>
    </View>
  );
}

function FeedbackDialogDemo() {
  const open = useFeedbackEntry();
  return (
    <Button variant="outline" onPress={() => void open({ context: "Agenda", sections: SECTIONS })}>
      Contar algo
    </Button>
  );
}

function CampaignDemo() {
  return <FeedbackCampaign campaign={CAMPAIGN} context="Agenda" offerAfter={{ visits: 1 }} />;
}

const PROCESSES: readonly ShellProcess[] = [
  { id: "fotos", title: "Subiendo fotos del catálogo", meta: "6 de 10", progress: 60, icon: "upload" },
  { id: "equipo", title: "Importando el equipo", meta: "En espera", icon: "users" },
  { id: "clientes", title: "Clientes importados", meta: "480 clientes", done: true, actionLabel: "Ver", onAction: () => toast("Abriste los clientes") },
  { id: "video", title: "Video del local", meta: "Pesa más de 50 MB", failed: true, actionLabel: "Intentar de nuevo", onAction: () => toast("Subiendo otra vez") },
];

function ProcessDemo() {
  const run = () => {
    publishProcess({ id: "demo", title: "Subiendo la foto del corte", meta: "0 de 1", progress: 0, icon: "upload" });
    [30, 70].forEach((progress, index) => setTimeout(() => updateProcess("demo", { progress }), (index + 1) * 700));
    setTimeout(() => updateProcess("demo", { done: true, progress: undefined, meta: "Lista en la ficha" }), 2400);
  };
  return (
    <View className="gap-section">
      <View className="flex-row items-center gap-3">
        <ProcessCenterButton />
        <Button variant="outline" onPress={run}>
          Subir una foto
        </Button>
      </View>
      <ProcessList processes={PROCESSES} />
      <Group title="Sin nada">
        <ProcessList processes={[]} />
      </Group>
    </View>
  );
}

function NotificationDemo() {
  return (
    <View className="gap-section">
      <NotificationPrompt topic="llegadas" onDone={() => toast("Listo, puedes cambiarlo en Configuración")} />
      <ListSection title="En Configuración">
        <NotificationAccessRow access="denied" />
      </ListSection>
      <Button variant="outline" onPress={() => void requestNotifications().then((access) => toast(access === "denied" ? "Sin permiso de avisos" : "Avisos activados"))}>
        Pedir el permiso
      </Button>
    </View>
  );
}

function BiometricDemo() {
  const [failed, setFailed] = React.useState(false);
  return <LockScreen method="Face ID" failed={failed} onUnlock={() => setFailed(!failed)} onUseCode={() => void offerBiometrics().then((on) => toast(on ? "Activado" : "Entras con el código"))} />;
}

function QuickActionsDemo() {
  return (
    <View className="gap-section">
      <ListSection title="Dueño y recepción">
        {quickActionsFor("owner").map((action) => (
          <ListItem key={action.id} title={action.title} onPress={() => toast(`Abre «${action.title}»`)} />
        ))}
      </ListSection>
      <ListSection title="Barbero">
        {quickActionsFor("barbero-comision").map((action) => (
          <ListItem key={action.id} title={action.title} onPress={() => toast(`Abre «${action.title}»`)} />
        ))}
      </ListSection>
    </View>
  );
}

const DAY = startOfDay(new Date(2026, 11, 22));
const at = (hours: number, minutes = 0) => setMinutes(setHours(DAY, hours), minutes);
const VISITS: readonly AgendaVisit[] = [
  { id: "1", startsAt: at(10, 30), endsAt: at(11, 15), clientName: "Andrés Gómez", service: "Corte y barba" },
  { id: "2", startsAt: at(11, 30), endsAt: at(12), clientName: "Camilo Restrepo", service: "Corte" },
  { id: "3", startsAt: at(15), endsAt: at(16), clientName: "Hernán Moreno", service: "Color" },
];

function HomeWidgetDemo() {
  const { theme } = useVahoTheme();
  const { branch } = useSession();
  const source = { visits: VISITS, branchName: branch?.name ?? "", accent: theme.colors.primary };
  return (
    <View className="gap-section">
      <View className="flex-row flex-wrap gap-3">
        <AgendaWidgetPreview props={agendaAt(source, at(9))} />
        <AgendaWidgetPreview props={agendaAt(source, at(17))} />
        <AgendaWidgetPreview props={signedOutAgenda(theme.colors.primary)} />
      </View>
      <Button variant="outline" onPress={() => { updateAgendaWidget(source, at(9)); toast("Widget al día"); }}>
        Poner al día el widget
      </Button>
    </View>
  );
}

function LiveActivityDemo() {
  const { theme } = useVahoTheme();
  const accent = theme.colors.primary;
  const visit: LiveVisit = { id: "1", clientName: "Andrés Gómez", service: "Corte y barba", startsAt: at(10, 30), endsAt: at(11, 15), next: { startsAt: at(11, 30), clientName: "Camilo Restrepo" } };
  const start = async () => {
    const now = new Date();
    const started = await startLiveVisit({ ...visit, startsAt: now, endsAt: addMinutes(now, 45) }, accent);
    toast(started ? "En la pantalla bloqueada" : "Este teléfono no la muestra");
  };
  return (
    <View className="gap-section">
      <Group title="En curso">
        <VisitActivityPreview props={visitProps(visit, accent)} now={at(10, 47)} />
      </Group>
      <Group title="Al terminar">
        <VisitActivityPreview props={visitProps(visit, accent, true)} now={at(11, 15)} />
      </Group>
      <View className="flex-row flex-wrap gap-3">
        <Button onPress={() => void start()}>Empezar servicio</Button>
        <Button variant="outline" onPress={() => void endLiveVisit(visit, accent)}>
          Terminar
        </Button>
      </View>
    </View>
  );
}

export const SYSTEM_DEMOS: Readonly<Record<string, DemoEntry>> = {
  "upload-progress": { title: "Subida en curso", Demo: UploadProgressDemo },
  "file-upload": { title: "Elegir archivos", Demo: FileUploadDemo },
  "image-cropper": { title: "Encuadrar la foto", Demo: () => <ProfileCrop uri={MATEO_PHOTO} name="Mateo" /> },
  "camera-capture": { title: "Fotos del corte", Demo: CameraDemo },
  "share-sheet": { title: "Compartir", Demo: ShareDemo },
  "offline-banner": { title: "Sin conexión", Demo: OfflineDemo },
  "feedback-dialog": { title: "Contar algo", Demo: FeedbackDialogDemo },
  "feedback-campaign": { title: "Pedir opinión", Demo: CampaignDemo },
  "process-center": { title: "Procesos", Demo: ProcessDemo },
  "notification-prompt": { title: "Permiso de avisos", Demo: NotificationDemo },
  "biometric-gate": { title: "Entrar con Face ID", Demo: BiometricDemo, fullScreen: true },
  "quick-actions": { title: "Atajos del icono", Demo: QuickActionsDemo },
  "home-widget": { title: "Mi agenda de hoy", Demo: HomeWidgetDemo },
  "live-activity": { title: "Cita en curso", Demo: LiveActivityDemo },
};
