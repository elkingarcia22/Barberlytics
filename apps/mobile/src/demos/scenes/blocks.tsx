import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { TEMPLATE_GROUPS } from "~/demos/panelData";
import type { RailAction } from "~/vaho/actions";
import { ActionFooter, DashboardSection, MetricRow, SettingsIndex, useDetailDrawer, useSettingsDrawer, useTaskPanel, type DetailHero, type FooterAction, type SettingsIndexItem, type TaskHead } from "~/vaho/blocks";
import { BarList, ChartCard, DeltaPill, SparklineChart } from "~/vaho/charts";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { SkeletonRow, toast } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { Field, FormSheet, Input, PhoneInput, SettingsBlock, SettingsSwitch, Stepper, Textarea } from "~/vaho/forms";
import { InfoCard, Stat } from "~/vaho/layout";
import { DataList, ListItem, ListSection, type DataListAction, type DataListServer, type ListItemSpec } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { confirm, DrawerSection, Menu, RecordScreen, useActionSheet } from "~/vaho/overlays";
import { PanelCard, PanelCardHead, PanelQuestion, PanelSubpage, PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { TimeSlotPicker } from "~/vaho/scheduling";
import { RadioGroup, SelectionScreen } from "~/vaho/selection";
import { TemplateTile, useTemplateCatalog } from "~/vaho/templates";
import { Text } from "~/vaho/typography";

import { defineScenes } from "./types";

const NOOP = () => undefined;
const say = (text: string) => () => void toast.success(text);
/** Dentro de la ficha la cabecera del sistema va apagada; en estas pantallas es parte de la muestra. */
const HEADER = { headerShown: true };

/* ── Datos ─────────────────────────────────────────────────────────────────────────────── */

interface Client {
  id: string;
  name: string;
  phone: string;
  lastVisit: string;
  risk?: boolean;
}
const CLIENTS: readonly Client[] = [
  { id: "1", name: "Carlos Pérez", phone: "300 123 4567", lastVisit: "hace 6 días" },
  { id: "2", name: "Mateo Vargas", phone: "301 456 7812", lastVisit: "hace 12 días" },
  { id: "3", name: "Andrés Gómez", phone: "310 987 6543", lastVisit: "hace 52 días", risk: true },
  { id: "4", name: "Julián Ríos", phone: "315 222 1840", lastVisit: "hace 20 días" },
  { id: "5", name: "Santiago Mejía", phone: "320 654 0912", lastVisit: "hace 63 días", risk: true },
  { id: "6", name: "Felipe Duarte", phone: "311 730 4421", lastVisit: "hace 3 días" },
];
const AT_RISK = CLIENTS.filter((client) => client.risk);
const CLIENT_IDS = ["1", "2", "3", "4"];
const clientId = (client: Client) => client.id;
const clientText = (client: Client) => `${client.name} ${client.phone}`;
const clientItem = (client: Client): ListItemSpec => ({
  leading: <Avatar name={client.name} size="md" />,
  title: client.name,
  description: `${client.phone} · ${client.lastVisit}`,
  badge: client.risk ? <StatusBadge status="warning" label="En riesgo" /> : undefined,
});
const CLIENT_ACTIONS: readonly DataListAction<Client>[] = [
  { id: "call", label: "Llamar", icon: "phone", tone: "positive", swipe: "leading", onPress: say("Llamada iniciada") },
  { id: "message", label: "Mensaje", icon: "chat", swipe: "trailing", bulk: true, onPress: say("Mensaje enviado") },
];
const SERVER: DataListServer = { total: 128, hasMore: true, loadingMore: true, onLoadMore: NOOP, search: "", onSearchChange: NOOP, resetKey: "" };

const VIEWS = [
  { value: "all", label: "Todos", count: 6 },
  { value: "risk", label: "En riesgo", count: 2 },
];
const CATEGORIES = [
  { value: "all", label: "Todas", count: 24 },
  { value: "corte", label: "Corte", count: 9 },
  { value: "barba", label: "Barba", count: 6 },
  { value: "color", label: "Color", count: 4 },
];
const SIX_CATEGORIES = [...CATEGORIES, { value: "cejas", label: "Cejas", count: 3 }, { value: "facial", label: "Facial", count: 2 }];
const UNCOUNTED = [
  { value: "all", label: "Todas", count: 24 },
  { value: "corte", label: "Corte", count: 9 },
  { value: "color", label: "Color" },
];
const APPOINTMENT_STATUS = [
  { value: "all", label: "Todas", count: 24 },
  { value: "confirmed", label: "Confirmadas", count: 17 },
  { value: "pending", label: "Sin confirmar", count: 5 },
];

const TREND = [12, 14, 13, 17, 16, 21, 24].map((value, index) => ({ label: `${15 + index} dic`, value }));
const WEEK: ChartSpec = {
  categories: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  series: [{ id: "booked", label: "Citas", kind: "bar", values: [14, 12, 18, 19, 27, 31] }],
  summary: "El sábado fue el día más lleno: 31 citas",
};
const SERVICES = [
  { id: "corte", label: "Corte clásico", value: 148 },
  { id: "barba", label: "Corte y barba", value: 96 },
  { id: "perfilado", label: "Perfilado de barba", value: 54 },
];

const MODULE_TABS = [
  { id: "list", label: "Lista" },
  { id: "followup", label: "Seguimiento" },
  { id: "retention", label: "Retención" },
];
const PENDING_TABS = [
  { id: "list", label: "Lista" },
  { id: "followup", label: "Seguimiento", count: 4, badge: 4 },
  { id: "retention", label: "Retención" },
];
const RECORD_TABS = [
  { id: "summary", label: "Resumen" },
  { id: "visits", label: "Visitas", count: 14 },
  { id: "purchases", label: "Compras" },
  { id: "notes", label: "Notas" },
];
const MODULE_ACTIONS: readonly RailAction[] = [
  { id: "new", label: "Crear cliente", icon: "plus", scope: ["screen"], primary: true, onSelect: say("Abre el cliente nuevo") },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], overflow: true, onSelect: say("Clientes exportados") },
];

const BOOK: FooterAction = { id: "book", label: "Agendar", onSelect: say("Abre la cita nueva") };
const WRITE: FooterAction = { id: "write", label: "Escribirle", onSelect: say("Abre el mensaje") };
const SNOOZE: FooterAction = { id: "snooze", label: "Recordar en una semana", onSelect: say("Recordatorio guardado") };
const DROP: FooterAction = { id: "drop", label: "No insistir más", tone: "danger", onSelect: say("Caso cerrado") };

const RULES: readonly SettingsIndexItem[] = [
  { id: "away", icon: "clock", tone: "warning", title: "Van tarde", summary: "A los 45 días sin venir" },
  { id: "birthday", icon: "award", title: "Cumpleaños", summary: "Un mensaje ese día" },
  { id: "vip", icon: "star", title: "Cliente frecuente", summary: "Apagada", off: true },
];
const AWAY_DAYS = ["30", "45", "60"].map((value) => ({ value, label: `${value} días` }));

const AWAY_HERO: DetailHero = {
  eyebrow: "Pasaron su ritmo",
  value: "5 clientes",
  lead: "No vuelven desde hace más de lo que acostumbran",
  trend: <DeltaPill value={2} label="+2" tone="negative" />,
  stats: [
    { label: "Dejaron de gastar", value: "$ 240.000", tone: "negative" },
    { label: "Con cita próxima", value: "1" },
  ],
};
const SALE_HEAD: TaskHead = { eyebrow: "Por cobrar", title: "Carlos Pérez", lead: "Corte y barba con Andrés" };
const PAY_OPTIONS = [
  { value: "cash", label: "En efectivo" },
  { value: "card", label: "Con tarjeta" },
];

const BARBERS = ["Mateo Ruiz", "Andrés Gómez", "Julián Ríos"].map((name) => ({ value: name, label: name, leading: <Avatar name={name} size="sm" /> }));
const EXTRAS = [
  { value: "corte", label: "Corte clásico", detail: "30 min · $ 30.000" },
  { value: "barba", label: "Arreglo de barba", detail: "20 min · $ 20.000" },
  { value: "cejas", label: "Perfilado de cejas", detail: "10 min · $ 12.000" },
];
const FIRST_DAY = new Date(2026, 11, 22);
const CHOSEN_TIME = new Date(2026, 11, 22, 10, 30);
const REFUND_STEPS = [
  { id: "reason", label: "Motivo" },
  { id: "amount", label: "Monto" },
];

function ClientRows({ clients = CLIENTS.slice(0, 3), onOpen }: { clients?: readonly Client[]; onOpen?: (name: string) => void }) {
  return (
    <ListSection>
      {clients.map((client) => (
        <ListItem key={client.id} leading={<Avatar name={client.name} size="md" />} title={client.name} description={`Vino ${client.lastVisit}`} onPress={onOpen ? () => onOpen(client.name) : undefined} />
      ))}
    </ListSection>
  );
}

/* ── ConfirmDialog ─────────────────────────────────────────────────────────────────────── */

function ConfirmReminder() {
  const ask = async () => {
    if (await confirm({ title: "¿Enviar el recordatorio?", message: "Le llega a Andrés por SMS.", confirmLabel: "Enviar" })) toast.success("Recordatorio enviado");
  };
  return <Button variant="outline" onPress={ask}>Enviar recordatorio</Button>;
}

function ConfirmCancel() {
  const ask = async () => {
    if (await confirm({ title: "¿Cancelar la cita?", message: "Andrés recibe un SMS con el aviso.", confirmLabel: "Cancelar la cita", cancelLabel: "Mantener", destructive: true })) toast.success("Cita cancelada");
  };
  return <Button variant="destructive" onPress={ask}>Cancelar la cita</Button>;
}

function ConfirmThenWork() {
  const [pending, setPending] = React.useState(false);
  const archive = async () => {
    if (await confirm({ title: "¿Archivar la campaña?", message: "Deja de salir en la lista.", confirmLabel: "Archivar" })) setPending(true);
  };
  return <Button variant="outline" loading={pending} loadingLabel="Archivando…" onPress={archive}>Archivar la campaña</Button>;
}

function TypeToConfirm() {
  const [name, setName] = React.useState("");
  return (
    <FormSheet title="Borrar la sucursal" tone="danger" submitLabel="Borrar la sucursal" disabled={name !== "Sucursal Norte"} onSubmit={say("Sucursal borrada")}>
      <Text>Se borran su agenda y sus horarios. No se puede deshacer.</Text>
      <Field label="Escribe «Sucursal Norte» para confirmar">
        <Input value={name} onChangeText={setName} autoCapitalize="words" />
      </Field>
    </FormSheet>
  );
}

function ThreeWaysOut() {
  const { show } = useActionSheet();
  const leave = () =>
    show({
      title: "Tienes cambios sin guardar",
      cancelLabel: "Seguir editando",
      options: [
        { label: "Guardar y salir", onPress: say("Cambios guardados") },
        { label: "Salir sin guardar", destructive: true, onPress: NOOP },
      ],
    });
  return <Button variant="outline" onPress={leave}>Salir del editor</Button>;
}

/* ── TemplateCatalogDrawer ─────────────────────────────────────────────────────────────── */

function CatalogGallery() {
  const { open } = useTemplateCatalog({ groups: TEMPLATE_GROUPS, onUseTemplate: (template) => void toast.success(`Usas «${template.name}»`) });
  return <Button onPress={open}>Ver las plantillas</Button>;
}

function CatalogDetail() {
  const { openTemplate } = useTemplateCatalog({ groups: TEMPLATE_GROUPS, onUseTemplate: (template) => void toast.success(`Usas «${template.name}»`) });
  return <Button variant="outline" onPress={() => openTemplate("cumple")}>Saludo de cumpleaños</Button>;
}

/* ── FilterTiles y DataListBlock ───────────────────────────────────────────────────────── */

function CategoryTiles() {
  const [category, setCategory] = React.useState("all");
  return <FilterTiles label="Categorías" items={SIX_CATEGORIES} value={category} onChange={setCategory} />;
}

function ChosenTile() {
  const [category, setCategory] = React.useState("barba");
  return <FilterTiles label="Categorías" items={CATEGORIES} value={category} onChange={setCategory} />;
}

function ListWithViews() {
  const [view, setView] = React.useState("risk");
  return (
    <>
      <Stack.Screen options={HEADER} />
      <DataList
        title="Clientes"
        noun="cliente"
        rows={view === "risk" ? AT_RISK : CLIENTS}
        getRowId={clientId}
        item={clientItem}
        header={
          <View className="pt-3">
            <FilterTiles label="Vistas" items={VIEWS} value={view} onChange={setView} />
          </View>
        }
      />
    </>
  );
}

/* ── DetailDrawer ──────────────────────────────────────────────────────────────────────── */

function DetailPeople() {
  const open = useDetailDrawer({
    title: "Se están alejando",
    description: "Diciembre · Sucursal Centro",
    hero: AWAY_HERO,
    tabs: [
      { id: "month", label: "Este mes", count: 3, body: <ClientRows /> },
      { id: "before", label: "Antes", count: 2, body: <ClientRows clients={AT_RISK} /> },
    ],
    destination: { id: "followup", label: "Ver en Seguimiento", onSelect: say("Abre Seguimiento") },
  });
  return <Button onPress={open}>Ver quiénes se alejan</Button>;
}

function DetailSingleList() {
  const open = useDetailDrawer({
    title: "Se están alejando",
    hero: AWAY_HERO,
    tabs: [{ id: "month", label: "Este mes", count: 3, body: <ClientRows /> }],
  });
  return <Button variant="outline" onPress={open}>Ver la lista</Button>;
}

function DetailResolve() {
  const open = useDetailDrawer({
    title: "Reseña de Andrés",
    hero: { eyebrow: "Calificó su visita", value: "2 de 5", lead: "«Esperé veinte minutos»" },
    actions: <Button fullWidth onPress={say("Reseña resuelta")}>Marcar resuelta</Button>,
  });
  return <Button variant="outline" onPress={open}>Ver la reseña</Button>;
}

function DetailMorePlaces() {
  const open = useDetailDrawer({
    title: "Se están alejando",
    hero: AWAY_HERO,
    destination: { id: "followup", label: "Ver en Seguimiento", onSelect: say("Abre Seguimiento") },
    moreDestinations: [{ id: "retention", label: "Ver en Retención", onSelect: say("Abre Retención") }],
  });
  return <Button variant="outline" onPress={open}>Ver el detalle</Button>;
}

function DetailPerson() {
  const [client, setClient] = React.useState<string | null>("Andrés Gómez");
  const open = useDetailDrawer({
    title: "Se están alejando",
    hero: AWAY_HERO,
    tabs: [{ id: "month", label: "Este mes", count: 3, body: <ClientRows onOpen={setClient} /> }],
    subpage: client ? { title: client, onBack: () => setClient(null), content: <Text>Venía cada tres semanas, siempre con Mateo.</Text> } : null,
  });
  return <Button variant="outline" onPress={open}>Ver a Andrés</Button>;
}

function DetailLoading() {
  const open = useDetailDrawer({ title: "Se están alejando", loading: true });
  return <Button variant="outline" onPress={open}>Abrir cargando</Button>;
}

function DetailEmpty() {
  const open = useDetailDrawer({ title: "Se están alejando", hero: { eyebrow: "Pasaron su ritmo", value: "0 clientes" }, tabs: [], empty: "Todos volvieron a tiempo este mes." });
  return <Button variant="outline" onPress={open}>Abrir sin nadie</Button>;
}

/* ── FormDrawer ────────────────────────────────────────────────────────────────────────── */

function CreateClient() {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  return (
    <FormSheet title="Crear cliente" submitLabel="Crear cliente" disabled={!name.trim()} onSubmit={say("Cliente creado")}>
      <Field label="Nombre" required>
        <Input value={name} onChangeText={setName} placeholder="Andrés Gómez" />
      </Field>
      <Field label="Celular" description="Para enviarle sus recordatorios.">
        <PhoneInput value={phone} onValueChange={setPhone} />
      </Field>
    </FormSheet>
  );
}

function AddTag() {
  const [tag, setTag] = React.useState("Frecuente");
  return (
    <FormSheet title="Añadir etiqueta" submitLabel="Guardar etiqueta" disabled={!tag.trim()} onSubmit={say("Etiqueta guardada")}>
      <Field label="Etiqueta">
        <Input value={tag} onChangeText={setTag} />
      </Field>
    </FormSheet>
  );
}

function RefundInSteps() {
  const [step, setStep] = React.useState(0);
  const [reason, setReason] = React.useState("El corte no quedó como lo pidió.");
  const [amount, setAmount] = React.useState("45000");
  const isLast = step === REFUND_STEPS.length - 1;
  return (
    <FormSheet
      title="Devolución"
      header={<Stepper steps={REFUND_STEPS} current={step} />}
      submitLabel={isLast ? "Devolver" : "Continuar"}
      onBack={isLast ? () => setStep(0) : undefined}
      onSubmit={isLast ? say("Devolución registrada") : () => setStep(1)}
    >
      {isLast ? (
        <Field label="Monto">
          <Input value={amount} onChangeText={setAmount} inputMode="numeric" prefix="$" />
        </Field>
      ) : (
        <Field label="Por qué se devuelve">
          <Textarea value={reason} onChangeText={setReason} />
        </Field>
      )}
    </FormSheet>
  );
}

/* ── SettingsDrawer ────────────────────────────────────────────────────────────────────── */

function SettingsWithTabs() {
  const [saved, setSaved] = React.useState(true);
  const [reminders, setReminders] = React.useState(saved);
  const [tab, setTab] = React.useState("rules");
  const open = useSettingsDrawer({
    title: "Configurar fidelización",
    tabs: [{ id: "rules", label: "Reglas" }, { id: "notices", label: "Avisos" }],
    tab,
    onTabChange: setTab,
    dirty: reminders !== saved,
    onSave: () => setSaved(reminders),
    onDiscard: () => setReminders(saved),
    children:
      tab === "rules" ? (
        <SettingsIndex items={RULES} onOpen={say("Abre la regla")} />
      ) : (
        <SettingsBlock title="Avisos">
          <SettingsSwitch label="Recordarle su cita" hint="Un mensaje el día antes" checked={reminders} onCheckedChange={setReminders} />
        </SettingsBlock>
      ),
  });
  return <Button onPress={open}>Configurar fidelización</Button>;
}

function SettingsRulePage() {
  const [saved, setSaved] = React.useState("45");
  const [days, setDays] = React.useState(saved);
  const [isRuleOpen, setIsRuleOpen] = React.useState(true);
  const open = useSettingsDrawer({
    title: "Configurar momentos",
    dirty: days !== saved,
    onSave: () => setSaved(days),
    onDiscard: () => setDays(saved),
    page: isRuleOpen
      ? {
          title: "Van tarde",
          onBack: () => setIsRuleOpen(false),
          content: (
            <PanelQuestion title="¿A los cuántos días sin venir?">
              <RadioGroup aria-label="Días sin venir" options={AWAY_DAYS} value={days} onValueChange={setDays} />
            </PanelQuestion>
          ),
        }
      : null,
    children: <SettingsIndex items={RULES} onOpen={() => setIsRuleOpen(true)} />,
  });
  return <Button variant="outline" onPress={open}>Cambiar «Van tarde»</Button>;
}

function SettingsSingle() {
  const [saved, setSaved] = React.useState(true);
  const [reminders, setReminders] = React.useState(false);
  const open = useSettingsDrawer({
    title: "Configurar avisos",
    dirty: reminders !== saved,
    onSave: () => setSaved(reminders),
    onDiscard: () => setReminders(saved),
    children: (
      <SettingsBlock title="Citas">
        <SettingsSwitch label="Recordarle su cita" hint="Un mensaje el día antes" checked={reminders} onCheckedChange={setReminders} />
      </SettingsBlock>
    ),
  });
  return <Button variant="outline" onPress={open}>Configurar avisos</Button>;
}

function SettingsLoading() {
  const open = useSettingsDrawer({ title: "Configurar momentos", loading: true, dirty: false, onSave: NOOP, onDiscard: NOOP });
  return <Button variant="outline" onPress={open}>Abrir cargando</Button>;
}

function SettingsFailed() {
  const open = useSettingsDrawer({ title: "Configurar momentos", error: "Revisa tu conexión.", onRetry: say("Reglas al día"), dirty: false, onSave: NOOP, onDiscard: NOOP });
  return <Button variant="outline" onPress={open}>Abrir con error</Button>;
}

/* ── TaskPanel ─────────────────────────────────────────────────────────────────────────── */

function SaleTask() {
  const [method, setMethod] = React.useState("cash");
  const open = useTaskPanel({
    title: "Cobrar",
    head: SALE_HEAD,
    summary: { label: "Total", value: "$ 45.000" },
    action: { label: "Cobrar $ 45.000", onPress: say("Pago registrado") },
    children: (
      <PanelQuestion title="¿Cómo paga?">
        <RadioGroup aria-label="Cómo paga" options={PAY_OPTIONS} value={method} onValueChange={setMethod} />
      </PanelQuestion>
    ),
  });
  return <Button onPress={open}>Cobrar la cita</Button>;
}

function ReadTask() {
  const open = useTaskPanel({
    title: "Tu semana",
    head: { eyebrow: "Del 21 al 27 de diciembre", title: "38 citas", lead: "El viernes es tu día más lleno" },
    action: { label: "Ver toda la semana", onPress: say("Abre la agenda") },
    children: <ClientRows />,
  });
  return <Button variant="outline" onPress={open}>Repasar la semana</Button>;
}

function WaitingTask() {
  const open = useTaskPanel({
    title: "Cobrar",
    tone: "warning",
    head: { eyebrow: "Esperando hace 10 minutos", title: "Carlos Pérez", lead: "Corte y barba con Andrés" },
    summary: { label: "Total", value: "$ 45.000" },
    action: { label: "Cobrar $ 45.000", onPress: say("Pago registrado") },
  });
  return <Button variant="outline" onPress={open}>Cobrar a quien espera</Button>;
}

function TaskWithPage() {
  const [note, setNote] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);
  const open = useTaskPanel({
    title: "Cobrar",
    head: SALE_HEAD,
    action: { label: "Cobrar $ 45.000", onPress: say("Pago registrado") },
    page: isAdding
      ? {
          title: "Añadir nota",
          onBack: () => setIsAdding(false),
          content: (
            <Field label="Nota">
              <Textarea value={note} onChangeText={setNote} placeholder="Degradado bajo" />
            </Field>
          ),
          footer: <Button fullWidth onPress={() => setIsAdding(false)}>Guardar nota</Button>,
        }
      : null,
    children: <Button variant="outline" onPress={() => setIsAdding(true)}>Añadir nota</Button>,
  });
  return <Button variant="outline" onPress={open}>Cobrar con una nota</Button>;
}

function TaskMissing() {
  const open = useTaskPanel({ title: "Venta sin cita", head: { eyebrow: "Venta nueva", title: "Carlos Pérez" }, action: { label: "Elige un servicio", disabled: true, onPress: NOOP } });
  return <Button variant="outline" onPress={open}>Abrir sin servicio</Button>;
}

function TaskLoading() {
  const open = useTaskPanel({ title: "Cobrar", head: SALE_HEAD, loading: true });
  return <Button variant="outline" onPress={open}>Abrir cargando</Button>;
}

/* ── PickerField ───────────────────────────────────────────────────────────────────────── */

function PickBarber() {
  const [barber, setBarber] = React.useState("Mateo Ruiz");
  return <PickerField field={{ eyebrow: "Barbero", value: barber, round: true }} list={{ title: "¿Con quién?", options: BARBERS, value: barber, onChange: (next) => setBarber(String(next)) }} />;
}

function PickServices() {
  const [picked, setPicked] = React.useState<readonly string[]>(["corte", "barba"]);
  const names = EXTRAS.filter((extra) => picked.includes(extra.value)).map((extra) => extra.label);
  return (
    <PickerField
      field={{ eyebrow: "Servicios", value: names.join(", "), placeholder: "Elige los servicios", detail: `${picked.length} elegidos`, icon: "scissors" }}
      list={{ title: "Servicios", multiple: true, options: EXTRAS, value: picked, onChange: (next) => setPicked([...next]), summary: (ids) => ({ label: "Elegidos", value: String(ids.length) }) }}
    />
  );
}

function PickTime() {
  const [time, setTime] = React.useState(CHOSEN_TIME);
  return (
    <>
      <Stack.Screen options={HEADER} />
      <PanelSubpage title="¿Cuándo?" footer={<Button fullWidth onPress={say("Hora elegida")}>Usar esta hora</Button>}>
        <TimeSlotPicker value={time} onChange={setTime} startDate={FIRST_DAY} daysCount={14} startHour={9} endHour={19} />
      </PanelSubpage>
    </>
  );
}

export const BLOCKS_SCENES = defineScenes({
  "confirm-dialog": {
    tipos: {
      default: { skip: "Es la alerta del sistema: solo se pinta en el teléfono." },
      destructive: { skip: "Es la alerta del sistema: solo se pinta en el teléfono." },
      typed: { full: true, note: "La alerta del sistema no lleva campo: se abre una hoja y el botón espera el nombre exacto.", render: () => <TypeToConfirm /> },
      three: { skip: "Son tres salidas en la hoja de acciones, que solo se ve al abrirla: está en Casos." },
    },
    casos: {
      async: { hug: true, note: "La alerta se cierra al tocar. Lo que tarda se ve en el botón que la abrió.", render: () => <ConfirmThenWork /> },
      typed: { full: true, note: "Una hoja con el campo. El botón se enciende al escribir el nombre exacto.", render: () => <TypeToConfirm /> },
      "three-buttons": { hug: true, label: "Tres salidas", note: "Con más de dos salidas, la hoja de acciones en vez de la alerta.", render: () => <ThreeWaysOut /> },
      default: { hug: true, label: "Confirmar algo normal", note: "Abre la alerta del sistema. En esta vista previa sale la del navegador.", render: () => <ConfirmReminder /> },
      destructive: { hug: true, label: "Lo que no se deshace", note: "El teléfono vibra al abrirla y el botón sale en rojo.", render: () => <ConfirmCancel /> },
    },
    estados: {
      ready: {
        full: true,
        note: "El nombre coincide: el botón ya responde.",
        render: () => (
          <FormSheet title="Borrar la sucursal" tone="danger" submitLabel="Borrar la sucursal" onSubmit={NOOP}>
            <Field label="Escribe «Sucursal Norte» para confirmar">
              <Input value="Sucursal Norte" />
            </Field>
          </FormSheet>
        ),
      },
      typed: {
        full: true,
        render: () => (
          <FormSheet title="Borrar la sucursal" tone="danger" submitLabel="Borrar la sucursal" disabled onSubmit={NOOP}>
            <Field label="Escribe «Sucursal Norte» para confirmar">
              <Input value="Sucursal" />
            </Field>
          </FormSheet>
        ),
      },
      loading: {
        full: true,
        note: "El botón gira y la hoja no se cierra a la mitad.",
        render: () => (
          <FormSheet title="Borrar la sucursal" tone="danger" submitLabel="Borrar la sucursal" pending onSubmit={NOOP}>
            <Field label="Escribe «Sucursal Norte» para confirmar">
              <Input value="Sucursal Norte" />
            </Field>
          </FormSheet>
        ),
      },
    },
  },
  "drawer-section": {
    tipos: {
      action: {
        note: "La acción a la derecha del título y el recuento junto a la pista.",
        render: () => (
          <DrawerSection icon="scissors" title="Servicios" hint="Lo que puede reservar" badge="2" action={<Button size="sm" variant="outline">Añadir</Button>}>
            <Text>Corte clásico, corte y barba.</Text>
          </DrawerSection>
        ),
      },
      plain: {
        render: () => (
          <DrawerSection icon="users" tone="neutral" title="Equipo" hint="Quién hace este servicio">
            <Text>Mateo Ruiz y Andrés Gómez.</Text>
          </DrawerSection>
        ),
      },
      collapsible: {
        render: () => (
          <DrawerSection icon="settings" tone="neutral" title="Más opciones" hint="Casi nunca se cambian" badge="4 opciones" collapsible>
            <Text>Color en la agenda, código, impuesto y comisión.</Text>
          </DrawerSection>
        ),
      },
      ai: {
        render: () => (
          <DrawerSection icon="sparkles" tone="ai" title="Sugerencias de Clipper" hint="A partir de sus últimas visitas">
            <Text>Ofrécele el arreglo de barba: lo pidió tres veces seguidas.</Text>
          </DrawerSection>
        ),
      },
    },
    casos: {
      action: {
        note: "La acción opera sobre el contenido y vive en la cabecera. Con letra grande baja bajo el título.",
        render: () => (
          <DrawerSection icon="users" title="Barberos" hint="Quién hace este servicio" badge="2" action={<Button size="sm" variant="outline" onPress={say("Abre el equipo")}>Añadir</Button>}>
            {CLIENTS.slice(0, 2).map((person) => <Text key={person.id}>{person.name}</Text>)}
          </DrawerSection>
        ),
      },
      collapsible: {
        render: () => (
          <DrawerSection icon="sparkles" tone="ai" title="Sugerencias de Clipper" hint="Dos mensajes para que vuelva" collapsible defaultOpen>
            <Text>«Andrés, ya toca corte. ¿Te guardo el viernes?»</Text>
            <Text>«Hace siete semanas que no vienes. Te esperamos».</Text>
          </DrawerSection>
        ),
      },
      sticky: { skip: "En el teléfono la cabecera baja con su contenido: fija le quitaría sitio." },
    },
    estados: {
      open: {
        render: () => (
          <DrawerSection icon="settings" tone="neutral" title="Más opciones" hint="Casi nunca se cambian" collapsible defaultOpen>
            <Text>Color en la agenda, código, impuesto y comisión.</Text>
          </DrawerSection>
        ),
      },
      closed: {
        render: () => (
          <DrawerSection icon="settings" tone="neutral" title="Más opciones" hint="Casi nunca se cambian" collapsible>
            <Text>Color en la agenda, código, impuesto y comisión.</Text>
          </DrawerSection>
        ),
      },
      sticky: { skip: "En el teléfono la cabecera baja con su contenido: fija le quitaría sitio." },
    },
  },
  "record-modal": {
    tipos: {
      first: {
        full: true,
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <RecordScreen ids={CLIENT_IDS} openId="1" onOpenChange={NOOP} title="Carlos Pérez" titleLeading={<Avatar name="Carlos Pérez" size="lg" />} description="Vino hace 6 días" prevLabel="Cliente anterior" nextLabel="Cliente siguiente">
              <InfoCard title="Su ritmo"><Stat label="Visitas" value="14" /></InfoCard>
            </RecordScreen>
          </>
        ),
      },
      middle: {
        full: true,
        note: "Las dos flechas y el «2 de 4» en la cabecera, que se anuncia al cambiar.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <RecordScreen ids={CLIENT_IDS} openId="2" onOpenChange={NOOP} title="Mateo Vargas" titleLeading={<Avatar name="Mateo Vargas" size="lg" />} description="Vino hace 12 días" prevLabel="Cliente anterior" nextLabel="Cliente siguiente">
              <InfoCard title="Su ritmo"><Stat label="Visitas" value="9" /></InfoCard>
            </RecordScreen>
          </>
        ),
      },
    },
    casos: {
      rail: {
        full: true,
        label: "Con su pie de acciones",
        note: "`footer` lleva la acción que sigue; las demás esperan en el «⋯».",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <RecordScreen ids={CLIENT_IDS} openId="3" onOpenChange={NOOP} title="Andrés Gómez" titleLeading={<Avatar name="Andrés Gómez" size="lg" />} description="Vino hace 52 días" footer={<ActionFooter actions={[BOOK, WRITE, DROP]} />}>
              <InfoCard title="Su ritmo"><Stat label="Visitas" value="21" hint="Suele venir cada 21 días" /></InfoCard>
            </RecordScreen>
          </>
        ),
      },
    },
  },
  "template-catalog-drawer": {
    tipos: {
      gallery: { hug: true, note: "El botón abre un modal: la destacada arriba y los estantes debajo.", render: () => <CatalogGallery /> },
      detail: { hug: true, note: "`openTemplate` cae en la ficha de una; «Atrás» lleva a la galería.", render: () => <CatalogDetail /> },
    },
    casos: {
      compact: { hug: true, render: () => <TemplateTile template={TEMPLATE_GROUPS[1].templates[0]} variant="compact" onPress={say("Abre la plantilla")} /> },
      row: { render: () => <TemplateTile template={TEMPLATE_GROUPS[1].templates[1]} variant="row" onPress={say("Abre la plantilla")} /> },
    },
  },
  "module-shell": {
    tipos: {
      module: {
        full: true,
        note: "El título en la cabecera del sistema, una línea y una pestaña por pantalla.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Clientes" description="Quién viene, quién falta y a quién llamar." tabs={MODULE_TABS} tab="list" onTabChange={NOOP}>
              <ClientRows clients={CLIENTS} />
            </ModuleScreen>
          </>
        ),
      },
      record: {
        full: true,
        note: "Su nombre es el título. El camino de vuelta es «Atrás», sin migas.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Carlos Pérez" description="Vino hace 6 días" meta={<StatusBadge status="active" label="Al día" />} tabs={RECORD_TABS} tab="summary" onTabChange={NOOP}>
              <InfoCard title="Su ritmo"><Stat label="Visitas" value="14" hint="Suele venir cada 21 días" /></InfoCard>
            </ModuleScreen>
          </>
        ),
      },
      single: {
        full: true,
        note: "Sin pestañas no hay tira. El estado va debajo de la descripción.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Vuelve en diciembre" description="Para quien no viene hace 45 días." meta={<StatusBadge status="active" label="Activa" />}>
              <ClientRows />
            </ModuleScreen>
          </>
        ),
      },
    },
    casos: {
      actions: {
        full: true,
        note: "La principal a la vista en la cabecera y el resto en el «⋯».",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Clientes" actions={MODULE_ACTIONS}>
              <ClientRows clients={CLIENTS} />
            </ModuleScreen>
          </>
        ),
      },
      count: {
        full: true,
        note: "El número dice cuánto espera y el punto, que hay algo nuevo.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Clientes" tabs={PENDING_TABS} tab="list" onTabChange={NOOP}>
              <ClientRows clients={CLIENTS} />
            </ModuleScreen>
          </>
        ),
      },
    },
    estados: {
      ready: {
        full: true,
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Clientes" tabs={MODULE_TABS} tab="list" onTabChange={NOOP}>
              <ClientRows clients={CLIENTS} />
            </ModuleScreen>
          </>
        ),
      },
      crumbs: {
        full: true,
        note: "La cabecera dice qué es mientras llega su nombre.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Campaña">
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </ModuleScreen>
          </>
        ),
      },
      forbidden: {
        full: true,
        render: () => (
          <View className="flex-1 bg-background">
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Nómina" forbidden="Esto lo ve quien administra la barbería." />
          </View>
        ),
      },
    },
  },
  "metric-row": {
    tipos: {
      four: {
        note: "El pulso de un tablero, de dos en dos.",
        render: () => (
          <MetricRow
            label="Cómo va la clientela"
            items={[
              { label: "Visitas", value: 357, delta: 8, deltaLabel: "+8 %" },
              { label: "Nuevos", value: 24, delta: 3, deltaLabel: "+3" },
              { label: "En riesgo", value: 9, delta: 2, deltaLabel: "+2", deltaTone: "negative" },
              { label: "Volvieron", value: 5 },
            ]}
          />
        ),
      },
      three: {
        note: "Si son impares, la primera ocupa la fila entera.",
        render: () => (
          <MetricRow
            label="Resultados"
            items={[
              { label: "Ventas del mes", value: "$ 24.860.000", delta: 8, deltaLabel: "+8 %", caption: "frente a noviembre" },
              { label: "Citas", value: 357 },
              { label: "Canceladas", value: 19 },
            ]}
          />
        ),
      },
      stacked: {
        label: "Con una gráfica al lado",
        note: "Con la gráfica junto a la cifra, la fila pasa sola a una por línea.",
        render: () => (
          <MetricRow
            label="Respuestas"
            items={[
              { label: "Visitas", value: 24, chart: <SparklineChart data={TREND} width={96} /> },
              { label: "Reservas en línea", value: 21, chart: <SparklineChart data={TREND} width={96} tone="neutral" /> },
            ]}
          />
        ),
      },
    },
    casos: {
      trend: {
        render: () => (
          <MetricRow
            label="Cifras de la semana"
            items={[
              { label: "Visitas", value: 117, chart: <SparklineChart data={TREND} height={44} />, chartPlacement: "bottom" },
              { label: "Nuevos", value: 24, chart: <SparklineChart data={TREND} height={44} />, chartPlacement: "bottom" },
            ]}
          />
        ),
      },
      permission: { render: () => <MetricRow label="Tu semana" items={[{ label: "Visitas", value: 38 }, false, { label: "Nuevos", value: 4 }]} /> },
      open: {
        render: () => (
          <MetricRow
            label="Clientela"
            items={[
              { label: "En riesgo", value: 9, onOpen: say("Abre quiénes están en riesgo") },
              { label: "Volvieron", value: 5, onOpen: say("Abre quiénes volvieron") },
            ]}
          />
        ),
      },
    },
    estados: {
      loading: { note: "El título en su sitio; la cifra, en silueta.", render: () => <MetricRow loading label="Clientela" items={[{ label: "Visitas", icon: "calendar" }, { label: "Nuevos", icon: "userAdd" }]} /> },
      ready: { render: () => <MetricRow label="Clientela" items={[{ label: "Visitas", icon: "calendar", value: 357 }, { label: "Nuevos", icon: "userAdd", value: 24 }]} /> },
      none: {
        note: "Dice «Sin datos» y por qué, nunca un cero que no es cierto.",
        render: () => <MetricRow label="Satisfacción" items={[{ label: "Calificación", value: null, caption: "Aún nadie ha calificado" }, { label: "Reseñas", value: null, caption: "Llegan tras la visita" }]} />,
      },
    },
  },
  "dashboard-section": {
    tipos: {
      both: {
        label: "Sección con gráficas",
        note: "Las gráficas que responden la misma pregunta, una por fila. En tableta, dos.",
        render: () => (
          <DashboardSection title="Qué piden" description="Del lunes al sábado">
            <ChartCard title="Citas de la semana" spec={WEEK} />
            <BarList title="Lo más pedido" items={SERVICES} unit="citas" />
          </DashboardSection>
        ),
      },
      grid: { skip: "En la app no hay rejilla suelta: la sección ya reparte sus gráficas." },
      section: {
        note: "Con una sola pieza a todo el ancho.",
        render: () => (
          <DashboardSection title="Qué piden">
            <BarList title="Lo más pedido" items={SERVICES} unit="citas" />
          </DashboardSection>
        ),
      },
    },
    casos: {
      "eight-four": { skip: "En el teléfono va una gráfica por fila: no hay columnas que repartir." },
      halves: { skip: "En el teléfono va una gráfica por fila: no hay columnas que repartir." },
      full: { skip: "En el teléfono todas ocupan el ancho entero." },
      stale: {
        label: "Sin conexión",
        note: "`staleLabel` dice una vez de cuándo son las cifras.",
        render: () => (
          <DashboardSection title="Qué piden" staleLabel="Cifras de hace 2 h">
            <BarList title="Lo más pedido" items={SERVICES} unit="citas" />
          </DashboardSection>
        ),
      },
      empty: { label: "Sin nada que contar", note: "`emptyLabel` va en lugar de las gráficas.", render: () => <DashboardSection title="Qué piden" emptyLabel="Esta semana la sucursal estuvo cerrada." /> },
    },
    estados: {
      loading: {
        note: "Cada gráfica guarda su sitio con su silueta.",
        render: () => (
          <DashboardSection title="Qué piden">
            <ChartCard title="Citas de la semana" loading />
          </DashboardSection>
        ),
      },
      ready: {
        render: () => (
          <DashboardSection title="Qué piden">
            <ChartCard title="Citas de la semana" spec={WEEK} />
          </DashboardSection>
        ),
      },
    },
  },
  "filter-tiles": {
    tipos: {
      plain: { note: "Solo el nombre y cuántos, en una fila que se desliza.", render: () => <FilterTiles label="Categorías" items={CATEGORIES} value="all" onChange={NOOP} /> },
      icons: { note: "Sin icono en el teléfono: el nombre y la cuenta bastan.", render: () => <FilterTiles label="Estado de las citas" items={APPOINTMENT_STATUS} value="all" onChange={NOOP} /> },
      action: { skip: "En la app esa acción va en el «⋯» de la pantalla." },
    },
    casos: {
      six: { note: "Siguen en una sola fila: las que sobran se ven al deslizar.", render: () => <CategoryTiles /> },
      chosen: { note: "La elegida se rellena. La primera quita el filtro.", render: () => <ChosenTile /> },
      nocount: { render: () => <FilterTiles label="Categorías" items={UNCOUNTED} value="all" onChange={NOOP} /> },
    },
    estados: {
      known: { skip: "En la app, mientras carga, salen siluetas aunque los nombres ya se sepan." },
      unknown: { label: "Cargando", note: "Cuatro siluetas del tamaño de los filtros.", render: () => <FilterTiles loading label="Categorías" items={[]} value="all" onChange={NOOP} /> },
      ready: { render: () => <FilterTiles label="Categorías" items={CATEGORIES} value="all" onChange={NOOP} /> },
    },
  },
  "data-list-block": {
    tipos: {
      full: {
        full: true,
        note: "Buscador, selección, total y las acciones de cada fila al deslizar.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} searchBy={clientText} selectable actions={CLIENT_ACTIONS} summary="6 clientes" onRowPress={NOOP} />
          </>
        ),
      },
      views: { full: true, note: "Las vistas van en `header`, encima de las filas.", render: () => <ListWithViews /> },
      "read-only": {
        full: true,
        note: "Lo mínimo: filas y cómo se lee cada una.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} />
          </>
        ),
      },
      list: { skip: "En la app siempre es una lista: no hay tabla que angostar." },
    },
    casos: {
      full: {
        full: true,
        note: "Busca, desliza una fila o toca «Seleccionar» para marcar varias.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} searchBy={clientText} selectable actions={CLIENT_ACTIONS} onRowPress={say("Abre la ficha")} />
          </>
        ),
      },
      "totals-detail": {
        full: true,
        label: "Con el total y el detalle",
        note: "El total va arriba, en `summary`. El detalle de una fila se abre en su pantalla.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} summary="6 clientes · 2 en riesgo" onRowPress={say("Abre la ficha")} />
          </>
        ),
      },
      server: {
        full: true,
        note: "Cada tramo llega al bajar. Si uno falla, lo que ya llegó se queda y se ofrece intentar de nuevo.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} server={SERVER} summary="128 clientes" />
          </>
        ),
      },
      "read-only": {
        full: true,
        note: "Sin buscador, sin selección y sin acciones: solo las filas.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="En riesgo" noun="cliente" rows={AT_RISK} getRowId={clientId} item={clientItem} />
          </>
        ),
      },
      empty: {
        full: true,
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={[]} getRowId={clientId} item={clientItem} searchBy={clientText} />
          </>
        ),
      },
    },
    estados: {
      loading: {
        full: true,
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={[]} getRowId={clientId} item={clientItem} loading />
          </>
        ),
      },
      rows: {
        full: true,
        note: "Lo normal: una lista continua que se desliza.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} />
          </>
        ),
      },
      selected: { skip: "La selección empieza al tocar «Seleccionar»: se prueba en Casos." },
      empty: {
        full: true,
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Clientes" noun="cliente" rows={[]} getRowId={clientId} item={clientItem} />
          </>
        ),
      },
    },
  },
  "detail-drawer": {
    tipos: {
      drawer: { hug: true, note: "El botón abre la hoja: la cifra a media altura y, al subirla, las personas.", render: () => <DetailPeople /> },
      hero: { skip: "En la app la cabeza solo existe dentro de la hoja." },
      tabs: { skip: "En la app las pestañas solo existen dentro de la hoja." },
    },
    casos: {
      single: { hug: true, render: () => <DetailSingleList /> },
      resolve: { hug: true, render: () => <DetailResolve /> },
      more: { hug: true, note: "Los demás destinos van en el «⋯» de la cabecera, no como otro botón.", render: () => <DetailMorePlaces /> },
      subpage: { hug: true, label: "Una persona", note: "Otra página de la misma hoja, con «Volver» y sin el botón del pie.", render: () => <DetailPerson /> },
      loading: { hug: true, label: "Cargando", note: "La hoja se abre enseguida con la silueta.", render: () => <DetailLoading /> },
      empty: { hug: true, label: "Nadie", note: "`empty` dice por qué, en vez de una lista en blanco.", render: () => <DetailEmpty /> },
    },
    estados: {
      loading: { skip: "Es una hoja con su propia ruta: solo se ve al abrirla, en Casos." },
      ready: { skip: "Es una hoja con su propia ruta: solo se ve al abrirla, en Casos." },
      subpage: { skip: "Es una hoja con su propia ruta: solo se ve al abrirla, en Casos." },
      empty: { skip: "Es una hoja con su propia ruta: solo se ve al abrirla, en Casos." },
    },
  },
  "form-drawer": {
    tipos: {
      drawer: { full: true, label: "Hoja completa", note: "Para tres campos o más. «Cancelar» arriba y el verbo en el pie, sobre el teclado.", render: () => <CreateClient /> },
      modal: { full: true, label: "Hoja corta", note: "Una o dos preguntas: la ruta la abre a la medida de su contenido.", render: () => <AddTag /> },
    },
    casos: {
      icon: { skip: "En la app el botón del pie lleva solo el verbo." },
      rhf: { skip: "La app no usa React Hook Form: el formulario se envía con `onSubmit`." },
      steps: { full: true, label: "En dos pasos", note: "`header` lleva los pasos y, desde el segundo, «Atrás» sustituye a «Cancelar».", render: () => <RefundInSteps /> },
    },
    estados: {
      missing: {
        full: true,
        render: () => (
          <FormSheet title="Crear cliente" submitLabel="Crear cliente" disabled onSubmit={NOOP}>
            <Field label="Nombre" required><Input placeholder="Andrés Gómez" /></Field>
          </FormSheet>
        ),
      },
      ready: {
        full: true,
        render: () => (
          <FormSheet title="Crear cliente" submitLabel="Crear cliente" onSubmit={NOOP}>
            <Field label="Nombre" required><Input value="Andrés Gómez" /></Field>
          </FormSheet>
        ),
      },
      pending: {
        full: true,
        note: "`pending`: el botón gira y la hoja no se cierra a la mitad.",
        render: () => (
          <FormSheet title="Crear cliente" submitLabel="Crear cliente" pending onSubmit={NOOP}>
            <Field label="Nombre" required><Input value="Andrés Gómez" /></Field>
          </FormSheet>
        ),
      },
      error: {
        full: true,
        render: () => (
          <FormSheet title="Crear cliente" submitLabel="Crear cliente" onSubmit={NOOP}>
            <Field label="Nombre" required><Input value="Andrés Gómez" /></Field>
            <Field label="Celular" error="Escribe el celular con 10 dígitos"><PhoneInput value="+5730012345" /></Field>
          </FormSheet>
        ),
      },
    },
  },
  "settings-drawer": {
    tipos: {
      drawer: { hug: true, label: "useSettingsDrawer", note: "El botón abre un modal con pestañas, un borrador y un solo guardado.", render: () => <SettingsWithTabs /> },
      index: { note: "Cada regla con lo que dice hoy. Se usa también en una pantalla.", render: () => <SettingsIndex title="Momentos" hint="2 de 3 activos" items={RULES} onOpen={NOOP} /> },
    },
    casos: {
      page: { hug: true, note: "`page` entra en la pila del modal, con «Atrás». El borrador es el mismo.", render: () => <SettingsRulePage /> },
      single: { hug: true, note: "Con un solo tema no hay tira. Aquí se abre con un cambio sin guardar.", render: () => <SettingsSingle /> },
      loading: { hug: true, label: "Cargando", note: "La silueta, sin pie: todavía no hay qué guardar.", render: () => <SettingsLoading /> },
      error: { hug: true, label: "No se pudo traer", note: "Dice qué pasó y deja intentar de nuevo. Sin pie, para no guardar a ciegas.", render: () => <SettingsFailed /> },
    },
    estados: {
      clean: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
      dirty: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
      loading: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
      error: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
    },
  },
  "task-panel": {
    tipos: {
      panel: { hug: true, label: "useTaskPanel", note: "El botón abre un modal con la tarea y un solo botón final.", render: () => <SaleTask /> },
      card: {
        label: "PanelCard",
        note: "La cabeza de la tarea, para una página que no es un panel.",
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Por cobrar" title="Carlos Pérez" lead="Corte y barba con Andrés" />
            <Button>Cobrar $ 45.000</Button>
          </PanelCard>
        ),
      },
    },
    casos: {
      read: { hug: true, note: "Sin nada que enviar, el botón lleva a donde se trabaja.", render: () => <ReadTask /> },
      tone: { hug: true, render: () => <WaitingTask /> },
      subpage: { hug: true, note: "`page` entra en la pila del modal, con «Atrás» y su propio pie.", render: () => <TaskWithPage /> },
      missing: { hug: true, label: "Falta algo", note: "Apagado y con el dato que sigue como texto.", render: () => <TaskMissing /> },
      loading: { hug: true, label: "Cargando", note: "La silueta, sin pie, mientras llega la tarea.", render: () => <TaskLoading /> },
    },
    estados: {
      missing: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
      ready: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
      pending: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
      loading: { skip: "Es un modal con su propia ruta: solo se ve al abrirlo, en Casos." },
    },
  },
  "picker-field": {
    tipos: {
      one: { note: "La lista se abre en su pantalla. Tocar una la elige y vuelve.", render: () => <PickBarber /> },
      many: { note: "Cada toque guarda. El pie de la lista dice lo que va sumando.", render: () => <PickServices /> },
    },
    casos: {
      footer: {
        full: true,
        note: "`footerAction` es la última fila: si no está en la lista, se crea desde ahí.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <SelectionScreen request={{ title: "Cliente", mode: "single", options: CLIENTS.slice(0, 3).map((client) => ({ value: client.id, label: client.name, detail: client.phone })), value: null, onChange: NOOP, search: false, footerAction: { label: "Crear cliente", icon: "userAdd", onPress: say("Abre el cliente nuevo") } }} />
          </>
        ),
      },
      custom: { full: true, note: "Un calendario o unas notas van en su propia página, con `PanelField` y `PanelSubpage`.", render: () => <PickTime /> },
    },
    estados: {
      empty: { render: () => <PickerField field={{ eyebrow: "Barbero", value: "", placeholder: "Elige un barbero", round: true }} list={{ title: "¿Con quién?", options: BARBERS, value: null, onChange: NOOP }} /> },
      chosen: { render: () => <PickerField field={{ eyebrow: "Barbero", value: "Mateo Ruiz", round: true }} list={{ title: "¿Con quién?", options: BARBERS, value: "Mateo Ruiz", onChange: NOOP }} /> },
      open: {
        full: true,
        note: "La lista ocupa su pantalla y marca la que está puesta.",
        render: () => <SelectionScreen request={{ title: "¿Con quién?", mode: "single", description: "¿Con quién?", options: BARBERS, value: "Mateo Ruiz", onChange: NOOP }} />,
      },
      locked: {
        note: "No abre y dice por qué debajo del dato.",
        render: () => <PickerField field={{ eyebrow: "Barbero", value: "Mateo Ruiz", round: true, locked: true, lockedHint: "Solo puedes agendar en tu columna" }} list={{ title: "¿Con quién?", options: BARBERS, value: "Mateo Ruiz", onChange: NOOP }} />,
      },
    },
  },
  "action-footer": {
    tipos: {
      end: { label: "Dos y el menú", note: "La principal a lo ancho, una más al lado y el resto en el «⋯».", render: () => <ActionFooter actions={[BOOK, WRITE, SNOOZE]} /> },
      stretch: { label: "Una y el menú", note: "Con `menuOnly` en las demás, solo la principal queda a la vista.", render: () => <ActionFooter actions={[BOOK, { ...WRITE, menuOnly: true }, { ...SNOOZE, menuOnly: true }]} /> },
      menu: { hug: true, label: "Menu", render: () => <Menu items={[{ id: "write", label: "Escribirle" }, { id: "drop", label: "No insistir más", destructive: true }]} onSelect={NOOP} /> },
    },
    casos: {
      danger: { render: () => <ActionFooter actions={[BOOK, DROP]} /> },
      single: { label: "Dos acciones", note: "Un menú de una opción sobra: la segunda sale como botón.", render: () => <ActionFooter actions={[BOOK, WRITE]} /> },
      one: { render: () => <ActionFooter actions={[BOOK]} /> },
    },
    estados: {
      ready: { render: () => <ActionFooter actions={[BOOK, WRITE, DROP]} /> },
      busy: { render: () => <ActionFooter busy actions={[{ ...BOOK, loading: true, loadingLabel: "Agendando…" }, WRITE, DROP]} /> },
      disabled: { render: () => <ActionFooter actions={[BOOK, { ...WRITE, disabled: true }, DROP]} /> },
    },
  },
});
