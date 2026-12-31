import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { TEMPLATE_GROUPS } from "~/demos/panelData";
import type { RailAction } from "~/vaho/actions";
import { ActionFooter, DashboardSection, MetricRow, SettingsIndex, useDetailDrawer, useSettingsDrawer, useTaskPanel, type DetailHero, type FooterAction, type MetricRowItem, type SettingsIndexItem, type TaskHead } from "~/vaho/blocks";
import { BarList, ChartCard, CompositionDonut, DeltaPill, SparklineChart } from "~/vaho/charts";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { SkeletonRow, toast } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { Field, FormSheet, Input, PhoneInput, SettingsBlock, SettingsSwitch, Stepper, Textarea } from "~/vaho/forms";
import { Stat } from "~/vaho/layout";
import { DataList, ListItem, ListSection, type DataListAction, type DataListServer, type ListItemSpec } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { confirm, DrawerSection, Menu, RecordScreen, useActionSheet } from "~/vaho/overlays";
import { PanelCard, PanelCardHead, PanelField, PanelQuestion, PanelSubpage, PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { TimeSlotPicker } from "~/vaho/scheduling";
import { RadioGroup, SelectionScreen } from "~/vaho/selection";
import { TemplateTile, useTemplateCatalog } from "~/vaho/templates";
import { Text } from "~/vaho/typography";

import { Live } from "../Live";
import { defineScenes } from "./types";

const NOOP = () => undefined;
const say = (text: string) => () => void toast.success(text);
/** Dentro de la ficha la cabecera del sistema va apagada; en estas pantallas es parte de la muestra. */
const HEADER = { headerShown: true };

/* ── Datos ─────────────────────────────────────────────────────────────────────────────── */

interface Client {
  id: string;
  name: string;
  barber: string;
  lastVisit: string;
  visits: number;
  rhythm: "active" | "pending" | "inactive";
}
const CLIENTS: readonly Client[] = [
  { id: "1", name: "Santiago Pérez", barber: "Mateo", lastVisit: "1 nov", visits: 4, rhythm: "active" },
  { id: "2", name: "Mateo Rojas", barber: "Daniela", lastVisit: "4 nov", visits: 11, rhythm: "active" },
  { id: "3", name: "Andrés Gómez", barber: "Camilo", lastVisit: "7 nov", visits: 18, rhythm: "pending" },
  { id: "4", name: "Julián Torres", barber: "Mateo", lastVisit: "10 nov", visits: 25, rhythm: "active" },
  { id: "5", name: "Sebastián Castro", barber: "Daniela", lastVisit: "13 nov", visits: 9, rhythm: "inactive" },
  { id: "6", name: "Felipe Moreno", barber: "Camilo", lastVisit: "16 nov", visits: 16, rhythm: "pending" },
  { id: "7", name: "Nicolás Herrera", barber: "Mateo", lastVisit: "19 nov", visits: 23, rhythm: "active" },
  { id: "8", name: "Daniel Vargas", barber: "Daniela", lastVisit: "22 nov", visits: 7, rhythm: "active" },
  { id: "9", name: "Alejandro Ríos", barber: "Camilo", lastVisit: "25 nov", visits: 14, rhythm: "pending" },
  { id: "10", name: "Tomás Mejía", barber: "Mateo", lastVisit: "28 nov", visits: 21, rhythm: "active" },
  { id: "11", name: "Camilo Ortiz", barber: "Daniela", lastVisit: "3 nov", visits: 5, rhythm: "inactive" },
  { id: "12", name: "David Salazar", barber: "Camilo", lastVisit: "6 nov", visits: 12, rhythm: "pending" },
];
const TO_CALL = CLIENTS.filter((client) => client.rhythm === "pending");
/** «+57» y diez dígitos. */
const PHONE_LENGTH = 13;
const CLIENT_IDS = ["1", "2", "3", "4"];
/** Lo que enseña la ficha al pasar de un cliente a otro con las flechas. */
const RECORDS: Record<string, { name: string; detail: string; visits: string; last: string }> = {
  "1": { name: "Santiago Pérez", detail: "300 123 4567 · Sede Centro", visits: "7", last: "12 dic" },
  "2": { name: "Mateo Rojas", detail: "311 222 3344 · Sede Norte", visits: "12", last: "9 dic" },
  "3": { name: "Andrés Gómez", detail: "320 555 1020 · Sede Centro", visits: "3", last: "1 dic" },
  "4": { name: "Julián Torres", detail: "301 555 0199 · Sede Norte", visits: "25", last: "10 dic" },
};
const recordHead = (id: string) => ({ title: RECORDS[id].name, titleLeading: <Avatar name={RECORDS[id].name} size="lg" />, description: RECORDS[id].detail });
const RHYTHM_LABEL = { active: "Al día", pending: "Toca llamar", inactive: "Se perdió" } as const;
const clientId = (client: Client) => client.id;
const openClient = (client: Client) => void toast(`Abre la ficha de ${client.name}`);
const clientText = (client: Client) => client.name;
const clientItem = (client: Client): ListItemSpec => ({
  leading: <Avatar name={client.name} size="md" />,
  title: client.name,
  description: `${client.barber} · última visita ${client.lastVisit}`,
  meta: `${client.visits} visitas`,
  badge: <StatusBadge status={client.rhythm} label={RHYTHM_LABEL[client.rhythm]} />,
});
const CLIENT_ACTIONS: readonly DataListAction<Client>[] = [
  { id: "call", label: "Llamar", icon: "phone", tone: "positive", swipe: "leading", onPress: say("Llamada iniciada") },
  { id: "message", label: "Mensaje", icon: "chat", swipe: "trailing", bulk: true, onPress: say("Mensaje enviado") },
];
const SERVER_TOTAL = 128;
/** El servidor de la muestra: busca entre los que ya llegaron y los siguientes siguen en camino. */
const serverFor = (search: string, onSearchChange: (text: string) => void): DataListServer => ({ total: SERVER_TOTAL, hasMore: true, loadingMore: true, onLoadMore: say("Llegan más clientes"), search, onSearchChange, resetKey: "" });
const findClients = (search: string) => CLIENTS.filter((client) => client.name.toLowerCase().includes(search.trim().toLowerCase()));

const VIEWS = [
  { value: "all", label: "Todos", count: 12 },
  { value: "pending", label: "Toca llamar", count: 4 },
  { value: "inactive", label: "Se perdieron", count: 2 },
];
const CATEGORIES = [
  { value: "all", label: "Todas", count: 24 },
  { value: "cortes", label: "Cortes", count: 9 },
  { value: "barba", label: "Barba", count: 6 },
  { value: "color", label: "Color", count: 4 },
  { value: "combos", label: "Combos", count: 3 },
];
const SIX_CATEGORIES = [...CATEGORIES, { value: "ninos", label: "Niños", count: 2 }];
const UNCOUNTED = [
  { value: "all", label: "Todas", count: 24 },
  { value: "cortes", label: "Cortes", count: 9 },
  { value: "color", label: "Color" },
];
const BILL_STATUS = [
  { value: "all", label: "Todas", count: 18 },
  { value: "paid", label: "Pagada", count: 14 },
  { value: "due", label: "Por cobrar", count: 4 },
];

const TREND = [28, 31, 30, 34, 36, 35, 38].map((value, index) => ({ label: `Semana ${index + 1}`, value }));
const RETURNED: MetricRowItem = { label: "Volvieron este mes", value: 38, caption: "de 52 que tocaba", icon: "refresh", tone: "positive", delta: 6, deltaLabel: "+6" };
const DRIFTING: MetricRowItem = { label: "Se están alejando", value: 5, caption: "pasaron su ritmo", icon: "warning", tone: "negative" };
const NEWCOMERS: MetricRowItem = { label: "Nuevos", value: 14, caption: "9 con cita en línea", icon: "users" };
const OCCUPANCY: MetricRowItem = { label: "Ocupación", value: "71 %", caption: "de las horas abiertas", icon: "calendar" };
const WEEK: ChartSpec = {
  categories: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  series: [{ id: "booked", label: "Citas", kind: "bar", values: [14, 12, 18, 19, 27, 31] }],
  summary: "El sábado fue el día más lleno: 31 citas",
};
const SERVICES = [
  { id: "corte", label: "Corte", value: 96 },
  { id: "barba", label: "Barba", value: 61 },
  { id: "combo", label: "Corte y barba", value: 48 },
  { id: "cejas", label: "Cejas", value: 19 },
];
const BOOKED_BY = [
  { id: "online", label: "En línea", value: 186 },
  { id: "phone", label: "Por teléfono", value: 94 },
  { id: "walkin", label: "Sin cita", value: 51 },
];

const MODULE_TABS = [
  { id: "followup", label: "Seguimiento" },
  { id: "list", label: "Lista" },
  { id: "metrics", label: "Métricas" },
];
const PENDING_TABS = [
  { id: "followup", label: "Seguimiento", count: 4, badge: 4 },
  { id: "list", label: "Lista" },
  { id: "metrics", label: "Métricas" },
];
const RECORD_TABS = [
  { id: "summary", label: "Resumen" },
  { id: "visits", label: "Visitas" },
];
const MODULE_ACTIONS: readonly RailAction[] = [
  { id: "new", label: "Crear cliente", icon: "plus", scope: ["screen"], primary: true, onSelect: say("Abre el cliente nuevo") },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], overflow: true, onSelect: say("Clientes exportados") },
];

const BOOK: FooterAction = { id: "book", label: "Agendar", onSelect: say("Abre la cita nueva") };
const WRITE: FooterAction = { id: "write", label: "Escribir", onSelect: say("Abre el mensaje") };
const SNOOZE: FooterAction = {
  id: "snooze",
  label: "Dejar para luego",
  options: [
    { id: "3", label: "En 3 días", onSelect: say("Vuelve en 3 días") },
    { id: "7", label: "En una semana", onSelect: say("Vuelve en una semana") },
  ],
};
const DONE: FooterAction = { id: "done", label: "Marcar como hecho", menuOnly: true, onSelect: say("Caso hecho") };
const DROP: FooterAction = { id: "drop", label: "No insistir más", tone: "danger", onSelect: say("Caso cerrado") };

const RULES: readonly SettingsIndexItem[] = [
  { id: "away", icon: "clock", tone: "warning", title: "Van tarde", summary: "Escribir a los 7 días de pasar su ritmo" },
  { id: "birthday", icon: "star", title: "Cumpleaños", summary: "Un mensaje 3 días antes" },
  { id: "first", icon: "users", title: "Primera visita", summary: "Apagado", off: true },
];
const openRule = (id: string) => void toast(`Abre «${RULES.find((rule) => rule.id === id)?.title ?? id}»`);
const AWAY_DAYS = ["7", "15", "30"].map((value) => ({ value, label: `${value} días` }));

const AWAY_HERO: DetailHero = {
  eyebrow: "Pasaron su ritmo de siempre",
  value: "5 clientes",
  trend: <DeltaPill value={12} tone="negative" />,
  stats: [
    { label: "Dejan al año", value: "$ 2.700.000" },
    { label: "Promedio sin venir", value: "69 días" },
  ],
};
const LATE = ["Julián Torres", "Felipe Moreno", "Andrés Gómez"];
const LOST = ["Camilo Díaz", "Mateo Rojas"];
const AWAY = "Con Mateo · hace 2 meses";
const SALE_HEAD: TaskHead = { eyebrow: "Por cobrar", title: "Santiago Pérez", lead: "Corte y barba con Mateo" };
const WALK_IN: TaskHead = { eyebrow: "Venta sin cita", title: "Hoy · 3:00 p. m.", lead: "Con Mateo · 75 min" };

const BARBERS = [
  { value: "Mateo Ruiz", label: "Mateo Ruiz", detail: "Senior · libre a las 3:00 p. m.", leading: <Avatar name="Mateo Ruiz" size="sm" /> },
  { value: "Andrés Beltrán", label: "Andrés Beltrán", detail: "Master · libre a las 4:30 p. m.", leading: <Avatar name="Andrés Beltrán" size="sm" /> },
];
const EXTRAS = [
  { value: "corte", label: "Corte", detail: "45 min · $ 45.000" },
  { value: "barba", label: "Barba", detail: "30 min · $ 23.000" },
  { value: "cejas", label: "Cejas", detail: "15 min · $ 12.000" },
];
const KNOWN_CLIENTS = [
  { value: "julian", label: "Julián Torres", detail: "Frecuente · 300 123 45 67" },
  { value: "felipe", label: "Felipe Moreno", detail: "Nuevo · 301 555 12 34" },
];
const FIRST_DAY = new Date(2026, 11, 22);
const CHOSEN_TIME = new Date(2026, 11, 22, 10, 30);
const REFUND_STEPS = [
  { id: "reason", label: "Motivo" },
  { id: "amount", label: "Monto" },
];

function ClientRows({ names = LATE.slice(0, 2), detail = "Con Mateo", onOpen }: { names?: readonly string[]; detail?: string; onOpen?: (name: string) => void }) {
  return (
    <ListSection>
      {names.map((name) => (
        <ListItem key={name} leading={<Avatar name={name} size="md" />} title={name} description={detail} onPress={onOpen ? () => onOpen(name) : say(`Abre la ficha de ${name}`)} />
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
    <FormSheet title="¿Borrar la Sucursal Norte?" tone="danger" description="Se borran su horario y sus 3 sillas." submitLabel="Borrar sucursal" disabled={name !== "Sucursal Norte"} onSubmit={say("Sucursal borrada")}>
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
      cancelLabel: "Seguir aquí",
      options: [
        { label: "Guardar y salir", onPress: say("Cambios guardados") },
        { label: "Salir sin guardar", destructive: true, onPress: say("Saliste sin guardar") },
      ],
    });
  return <Button variant="outline" onPress={leave}>Salir del editor</Button>;
}

/* ── TemplateCatalogDrawer ─────────────────────────────────────────────────────────────── */

function CatalogGallery() {
  const { open } = useTemplateCatalog({ groups: TEMPLATE_GROUPS, onUseTemplate: (template) => void toast.success(`Usas «${template.name}»`) });
  return <Button onPress={open}>Ver plantillas</Button>;
}

function CatalogDetail() {
  const { openTemplate } = useTemplateCatalog({ groups: TEMPLATE_GROUPS, onUseTemplate: (template) => void toast.success(`Usas «${template.name}»`) });
  return <Button variant="outline" onPress={() => openTemplate("cumple")}>Usar «Cumpleaños»</Button>;
}

/* ── FilterTiles y DataListBlock ───────────────────────────────────────────────────────── */

function CategoryTiles() {
  const [category, setCategory] = React.useState("all");
  return <FilterTiles label="Categorías" items={SIX_CATEGORIES} value={category} onValueChange={setCategory} />;
}

function ChosenTile() {
  const [category, setCategory] = React.useState("barba");
  return <FilterTiles label="Categorías" items={CATEGORIES} value={category} onValueChange={setCategory} />;
}

function ListWithViews() {
  const [view, setView] = React.useState("all");
  return (
    <>
      <Stack.Screen options={HEADER} />
      <DataList
        title="Clientes"
        noun="cliente"
        rows={view === "all" ? CLIENTS : CLIENTS.filter((client) => client.rhythm === view)}
        getRowId={clientId}
        item={clientItem}
        onRowPress={openClient}
        header={
          <View className="pt-3">
            <FilterTiles label="Vistas" items={VIEWS} value={view} onValueChange={setView} />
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
    description: "Toda la barbería · diciembre",
    hero: AWAY_HERO,
    tabs: [
      { id: "late", label: "Van tarde", count: 3, body: <ClientRows names={LATE} detail={AWAY} /> },
      { id: "lost", label: "Se perdieron", count: 2, body: <ClientRows names={LOST} detail={AWAY} /> },
    ],
    destination: { id: "followup", label: "Ver en Seguimiento", onSelect: say("Abre Seguimiento") },
  });
  return <Button onPress={open}>Ver quiénes se alejan</Button>;
}

function DetailSingleList() {
  const open = useDetailDrawer({
    title: "Se están alejando",
    hero: AWAY_HERO,
    tabs: [{ id: "late", label: "Van tarde", count: 3, body: <ClientRows names={LATE} detail={AWAY} /> }],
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
    tabs: [{ id: "late", label: "Van tarde", count: 3, body: <ClientRows names={LATE} detail={AWAY} onOpen={setClient} /> }],
    subpage: client ? { title: client, onBack: () => setClient(null), content: <Text>Venía cada tres semanas, siempre con Mateo.</Text> } : null,
  });
  return <Button variant="outline" onPress={open}>Ver a Andrés</Button>;
}

function DetailLoading() {
  const open = useDetailDrawer({ title: "Se están alejando", loading: true });
  return <Button variant="outline" onPress={open}>Abrir cargando</Button>;
}

function DetailEmpty() {
  const open = useDetailDrawer({ title: "Se están alejando", hero: { eyebrow: "Pasaron su ritmo de siempre", value: "0 clientes" }, tabs: [], empty: "Todos volvieron a tiempo este mes." });
  return <Button variant="outline" onPress={open}>Abrir sin nadie</Button>;
}

/* ── FormDrawer ────────────────────────────────────────────────────────────────────────── */

function CreateClient() {
  const [name, setName] = React.useState("Julián Torres");
  const [phone, setPhone] = React.useState("+573001234567");
  const [email, setEmail] = React.useState("");
  return (
    <FormSheet title="Crear cliente" description="Con el nombre y el celular basta" submitLabel="Crear cliente" disabled={!name.trim()} onSubmit={say("Cliente creado")}>
      <Field label="Nombre" required>
        <Input value={name} onChangeText={setName} placeholder="Julián Torres" />
      </Field>
      <Field label="Celular" required>
        <PhoneInput value={phone} onValueChange={setPhone} />
      </Field>
      <Field label="Correo" description="Para enviarle el recibo">
        <Input value={email} onChangeText={setEmail} inputMode="email" placeholder="nombre@correo.com" />
      </Field>
    </FormSheet>
  );
}

function AddTag() {
  const [tag, setTag] = React.useState("Novios");
  return (
    <FormSheet title="Agregar etiqueta" description="Julián Torres" submitLabel="Guardar etiqueta" disabled={!tag.trim()} onSubmit={say("Etiqueta guardada")}>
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
  const [drafts, setDrafts] = React.useState(saved);
  const [tab, setTab] = React.useState("when");
  const open = useSettingsDrawer({
    title: "Configurar seguimiento",
    description: "A quién avisar y cuándo",
    tabs: [{ id: "when", label: "Cuándo avisar" }, { id: "general", label: "General" }],
    tab,
    onTabChange: setTab,
    dirty: drafts !== saved,
    onSave: () => setSaved(drafts),
    onDiscard: () => setDrafts(saved),
    children:
      tab === "when" ? (
        <SettingsIndex title="Momentos" hint="2 de 3 activos" items={RULES} onOpen={openRule} />
      ) : (
        <SettingsBlock title="General">
          <SettingsSwitch label="Escribir el borrador con IA" hint="Lo revisas antes de enviarlo" checked={drafts} onCheckedChange={setDrafts} />
        </SettingsBlock>
      ),
  });
  return <Button onPress={open}>Configurar seguimiento</Button>;
}

function SettingsRulePage() {
  const [saved, setSaved] = React.useState("7");
  const [days, setDays] = React.useState(saved);
  const [isRuleOpen, setIsRuleOpen] = React.useState(true);
  const open = useSettingsDrawer({
    title: "Configurar seguimiento",
    dirty: days !== saved,
    onSave: () => setSaved(days),
    onDiscard: () => setDays(saved),
    page: isRuleOpen
      ? {
          title: "Van tarde",
          onBack: () => setIsRuleOpen(false),
          content: (
            <PanelQuestion title="¿A los cuántos días de pasar su ritmo?">
              <RadioGroup aria-label="Días de pasar su ritmo" options={AWAY_DAYS} value={days} onValueChange={setDays} />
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
  const open = useSettingsDrawer({ title: "Configurar seguimiento", loading: true, dirty: false, onSave: NOOP, onDiscard: NOOP });
  return <Button variant="outline" onPress={open}>Abrir cargando</Button>;
}

function SettingsFailed() {
  const open = useSettingsDrawer({ title: "Configurar seguimiento", error: "Revisa tu conexión.", onRetry: say("Reglas al día"), dirty: false, onSave: NOOP, onDiscard: NOOP });
  return <Button variant="outline" onPress={open}>Abrir con error</Button>;
}

/* ── TaskPanel ─────────────────────────────────────────────────────────────────────────── */

function WalkInQuestions() {
  return (
    <>
      <PanelQuestion title="¿Quién vino?">
        <PanelField eyebrow="Cliente" value="Cliente de paso" detail="Sin ficha" icon="users" round onOpen={say("Abre los clientes")} />
      </PanelQuestion>
      <PanelQuestion title="¿Qué se hizo?">
        <PanelField eyebrow="Servicios" value="Corte + Barba" detail="75 min · $ 68.000" icon="scissors" onOpen={say("Abre los servicios")} />
      </PanelQuestion>
    </>
  );
}

function SaleTask() {
  const open = useTaskPanel({
    title: "Venta sin cita",
    head: WALK_IN,
    summary: { label: "2 servicios · 75 min", value: "$ 68.000" },
    action: { label: "Registrar y cobrar", onPress: say("Venta registrada") },
    children: <WalkInQuestions />,
  });
  return <Button variant="outline" onPress={open}>Registrar venta sin cita</Button>;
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
    head: { eyebrow: "Esperando hace 10 minutos", title: "Santiago Pérez", lead: "Corte y barba con Mateo" },
    summary: { label: "Total", value: "$ 68.000" },
    action: { label: "Cobrar $ 68.000", onPress: say("Pago registrado") },
  });
  return <Button variant="outline" onPress={open}>Cobrar a quien espera</Button>;
}

function TaskWithPage() {
  const [note, setNote] = React.useState("");
  const [isAdding, setIsAdding] = React.useState(false);
  const open = useTaskPanel({
    title: "Cobrar",
    head: SALE_HEAD,
    action: { label: "Cobrar $ 68.000", onPress: say("Pago registrado") },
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
  const open = useTaskPanel({ title: "Venta sin cita", head: { ...WALK_IN, lead: "Elige qué se hizo y quién lo hizo" }, action: { label: "Elige un servicio", disabled: true, onPress: say("Venta registrada") } });
  return <Button variant="outline" onPress={open}>Abrir sin servicio</Button>;
}

function TaskLoading() {
  const open = useTaskPanel({ title: "Cobrar", head: SALE_HEAD, loading: true });
  return <Button variant="outline" onPress={open}>Abrir cargando</Button>;
}

/* ── PickerField ───────────────────────────────────────────────────────────────────────── */

function PickBarber() {
  const [barber, setBarber] = React.useState("Mateo Ruiz");
  return <PickerField field={{ eyebrow: "Barbero", value: barber, detail: BARBERS.find((option) => option.value === barber)?.detail, round: true }} list={{ title: "¿Con quién?", options: BARBERS, value: barber, onValueChange: (next) => setBarber(String(next)) }} />;
}

function PickServices() {
  const [picked, setPicked] = React.useState<readonly string[]>(["corte", "barba"]);
  const names = EXTRAS.filter((extra) => picked.includes(extra.value)).map((extra) => extra.label);
  return (
    <PickerField
      field={{ eyebrow: "Servicios", value: names.join(" + "), placeholder: "Elige los servicios", detail: `${picked.length} elegidos`, icon: "scissors" }}
      list={{ title: "Servicios", multiple: true, options: EXTRAS, value: picked, onValueChange: (next) => setPicked([...next]), summary: (ids) => ({ label: "Elegidos", value: String(ids.length) }) }}
    />
  );
}

function PickTime() {
  const [time, setTime] = React.useState(CHOSEN_TIME);
  return (
    <>
      <Stack.Screen options={HEADER} />
      <PanelSubpage title="¿Cuándo?" footer={<Button fullWidth onPress={say("Hora elegida")}>Usar esta hora</Button>}>
        <TimeSlotPicker value={time} onValueChange={setTime} startDate={FIRST_DAY} daysCount={14} startHour={9} endHour={19} />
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
      default: { hug: true, label: "Confirmar algo normal", note: "Abre la alerta del sistema, en el centro.", render: () => <ConfirmReminder /> },
      destructive: { hug: true, label: "Lo que no se deshace", note: "El teléfono vibra al abrirla y el botón sale en rojo.", render: () => <ConfirmCancel /> },
    },
    estados: {
      ready: {
        full: true,
        note: "El nombre coincide: el botón ya responde.",
        render: () => (
          <Live start="Sucursal Norte">
            {(value, setValue) => (
              <FormSheet title="¿Borrar la Sucursal Norte?" tone="danger" description="Se borran su horario y sus 3 sillas." submitLabel="Borrar sucursal" disabled={value !== "Sucursal Norte"} onSubmit={say("Sucursal borrada")}>
                <Field label="Escribe «Sucursal Norte» para confirmar">
                  <Input value={value} onChangeText={setValue} />
                </Field>
              </FormSheet>
            )}
          </Live>
        ),
      },
      typed: {
        full: true,
        render: () => (
          <Live start="Sucursal">
            {(value, setValue) => (
              <FormSheet title="¿Borrar la Sucursal Norte?" tone="danger" description="Se borran su horario y sus 3 sillas." submitLabel="Borrar sucursal" disabled={value !== "Sucursal Norte"} onSubmit={say("Sucursal borrada")}>
                <Field label="Escribe «Sucursal Norte» para confirmar">
                  <Input value={value} onChangeText={setValue} />
                </Field>
              </FormSheet>
            )}
          </Live>
        ),
      },
      loading: {
        full: true,
        note: "El botón gira y la hoja no se cierra a la mitad.",
        render: () => (
          <FormSheet title="¿Borrar la Sucursal Norte?" tone="danger" description="Se borran su horario y sus 3 sillas." submitLabel="Borrar sucursal" pending onSubmit={say("Listo")}>
            <Field label="Escribe «Sucursal Norte» para confirmar">
              <Input defaultValue="Sucursal Norte" />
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
          <DrawerSection icon="scissors" title="Servicios de la cita" hint="Lo que se le hace hoy." badge="2" action={<Button size="sm" variant="outline" onPress={say("Abre los servicios")}>Agregar</Button>}>
            <View className="flex-row justify-between"><Text>Corte clásico</Text><Text tone="muted">30 min</Text></View>
            <View className="flex-row justify-between"><Text>Perfilado de barba</Text><Text tone="muted">20 min</Text></View>
          </DrawerSection>
        ),
      },
      plain: {
        render: () => (
          <DrawerSection icon="users" tone="neutral" title="Quién atiende" hint="Barberos de la Sucursal Centro hoy.">
            <Text>Mateo, Daniela y Camilo.</Text>
          </DrawerSection>
        ),
      },
      collapsible: {
        render: () => (
          <DrawerSection icon="clock" tone="neutral" title="Horario fijo de la sucursal" hint="De referencia." collapsible>
            <Text>Martes a sábado, 9:00 a 19:00.</Text>
          </DrawerSection>
        ),
      },
      ai: {
        render: () => (
          <DrawerSection icon="sparkles" tone="ai" title="Sugerencia de Clipper" hint="Según sus últimas visitas.">
            <Text>Ofrecerle el perfilado de barba: lo pidió 5 de 7 veces.</Text>
          </DrawerSection>
        ),
      },
    },
    casos: {
      action: {
        note: "La acción opera sobre el contenido y vive en la cabecera. Con letra grande baja bajo el título.",
        render: () => (
          <DrawerSection icon="users" title="Barberos" hint="Quién hace este servicio" badge="2" action={<Button size="sm" variant="outline" onPress={say("Abre el equipo")}>Agregar</Button>}>
            {BARBERS.map((barber) => <Text key={barber.value}>{barber.label}</Text>)}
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
          <DrawerSection icon="clock" tone="neutral" title="Horario fijo de la sucursal" hint="De referencia." collapsible defaultOpen>
            <Text>Martes a sábado, 9:00 a 19:00.</Text>
          </DrawerSection>
        ),
      },
      closed: {
        render: () => (
          <DrawerSection icon="clock" tone="neutral" title="Horario fijo de la sucursal" hint="De referencia." collapsible>
            <Text>Martes a sábado, 9:00 a 19:00.</Text>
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
            <Live start="1">
              {(id, setId) => (
                <RecordScreen ids={CLIENT_IDS} openId={id} onOpenChange={setId} {...recordHead(id)} prevLabel="Cliente anterior" nextLabel="Cliente siguiente">
                  <View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value={RECORDS[id].visits} /><Stat label="Última" value={RECORDS[id].last} /></View>
                </RecordScreen>
              )}
            </Live>
          </>
        ),
      },
      middle: {
        full: true,
        note: "Las dos flechas y el «2 de 4» en la cabecera, que se anuncia al cambiar.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <Live start="2">
              {(id, setId) => (
                <RecordScreen ids={CLIENT_IDS} openId={id} onOpenChange={setId} {...recordHead(id)} prevLabel="Cliente anterior" nextLabel="Cliente siguiente">
                  <View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value={RECORDS[id].visits} /><Stat label="Última" value={RECORDS[id].last} /></View>
                </RecordScreen>
              )}
            </Live>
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
            <Live start="3">
              {(id, setId) => (
                <RecordScreen ids={CLIENT_IDS} openId={id} onOpenChange={setId} {...recordHead(id)} footer={<ActionFooter actions={[BOOK, WRITE, DROP]} />}>
                  <View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value={RECORDS[id].visits} /><Stat label="Última" value={RECORDS[id].last} /></View>
                </RecordScreen>
              )}
            </Live>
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
            <Live start="followup">
              {(tab, setTab) => (
                <ModuleScreen title="Clientes" description="Quién viene, quién dejó de venir y a quién llamar." tabs={MODULE_TABS} tab={tab} onTabChange={setTab}>
                  <ClientRows />
                </ModuleScreen>
              )}
            </Live>
          </>
        ),
      },
      record: {
        full: true,
        note: "Su nombre es el título. El camino de vuelta es «Atrás», sin migas.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <Live start="summary">
              {(tab, setTab) => (
                <ModuleScreen title="Julián Torres" description="Viene cada 24 días con Mateo." tabs={RECORD_TABS} tab={tab} onTabChange={setTab}>
                  <ClientRows />
                </ModuleScreen>
              )}
            </Live>
          </>
        ),
      },
      single: {
        full: true,
        note: "Sin pestañas no hay tira. El estado va debajo de la descripción.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Vuelve en diciembre" description="Salió hace 6 días · 120 clientes" meta={<StatusBadge status="info" label="Midiendo" />}>
              <ClientRows />
            </ModuleScreen>
          </>
        ),
      },
    },
    casos: {
      catalog: {
        full: true,
        label: "Una lista del catálogo",
        note: "A todo el ancho del teléfono: aquí no hay anchos de página.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Servicios" description="Catálogo">
              <ListSection>
                <ListItem title="Corte clásico" description="45 min · $ 45.000" onPress={say("Abre el servicio «Corte clásico»")} />
                <ListItem title="Degradado" description="50 min · $ 50.000" onPress={say("Abre el servicio «Degradado»")} />
                <ListItem title="Barba" description="30 min · $ 30.000" onPress={say("Abre el servicio «Barba»")} />
                <ListItem title="Corte + barba" description="70 min · $ 68.000" onPress={say("Abre el servicio «Corte + barba»")} />
              </ListSection>
            </ModuleScreen>
          </>
        ),
      },
      actions: {
        full: true,
        note: "La principal va a lo ancho y el resto, en «⋮».",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <ModuleScreen title="Clientes" actions={MODULE_ACTIONS}>
              <ClientRows />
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
            <Live start="followup">
              {(tab, setTab) => (
                <ModuleScreen title="Clientes" tabs={PENDING_TABS} tab={tab} onTabChange={setTab}>
                  <ClientRows />
                </ModuleScreen>
              )}
            </Live>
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
            <Live start="followup">
              {(tab, setTab) => (
                <ModuleScreen title="Clientes" tabs={MODULE_TABS} tab={tab} onTabChange={setTab}>
                  <ClientRows />
                </ModuleScreen>
              )}
            </Live>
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
        render: () => <MetricRow label="Cómo va la clientela" items={[RETURNED, DRIFTING, NEWCOMERS, OCCUPANCY]} />,
      },
      three: {
        note: "Si son impares, la primera ocupa la fila entera.",
        render: () => <MetricRow label="Cómo va la clientela" items={[RETURNED, DRIFTING, NEWCOMERS]} />,
      },
      stacked: {
        label: "Junto a una gráfica",
        note: "En el teléfono no van al lado: la gráfica arriba y las cifras debajo.",
        render: () => (
          <View className="gap-stack">
            <BarList title="Servicios más pedidos" items={SERVICES} unit="citas" />
            <MetricRow label="Cómo va la clientela" items={[RETURNED, DRIFTING]} />
          </View>
        ),
      },
    },
    casos: {
      trend: {
        render: () => (
          <MetricRow
            label="Cómo va la clientela"
            items={[
              { ...RETURNED, chart: <SparklineChart data={TREND} height={44} />, chartPlacement: "bottom" },
              { ...NEWCOMERS, chart: <SparklineChart data={TREND} height={44} />, chartPlacement: "bottom" },
            ]}
          />
        ),
      },
      permission: { render: () => <MetricRow label="Tu semana" items={[{ label: "Visitas", value: 38 }, false, { label: "Nuevos", value: 4 }]} /> },
      open: {
        render: () => (
          <MetricRow
            label="Cómo va la clientela"
            items={[
              { ...DRIFTING, onOpen: say("Abre quiénes se están alejando") },
              { ...RETURNED, onOpen: say("Abre quiénes volvieron") },
            ]}
          />
        ),
      },
    },
    estados: {
      loading: { note: "El título en su sitio; la cifra, en silueta.", render: () => <MetricRow loading label="Cómo va la clientela" items={[RETURNED, DRIFTING, NEWCOMERS]} /> },
      ready: { render: () => <MetricRow label="Cómo va la clientela" items={[RETURNED, DRIFTING, NEWCOMERS]} /> },
      none: {
        note: "Dice «Sin datos» y por qué, nunca un cero que no es cierto.",
        render: () => <MetricRow label="Satisfacción" items={[{ label: "Calificación", value: null, caption: "Aún nadie ha calificado" }, NEWCOMERS]} />,
      },
    },
  },
  "dashboard-section": {
    tipos: {
      both: {
        label: "Sección con gráficas",
        note: "Las gráficas que responden la misma pregunta, una por fila. En tableta, dos.",
        render: () => (
          <DashboardSection title="Qué piden" description="Los servicios y por dónde llegan">
            <BarList title="Servicios más pedidos" items={SERVICES} unit="citas" />
            <CompositionDonut title="Cómo reservaron" slices={BOOKED_BY} />
          </DashboardSection>
        ),
      },
      grid: { skip: "En la app no hay rejilla suelta: la sección ya reparte sus gráficas." },
      section: {
        note: "Con una sola pieza a todo el ancho.",
        render: () => (
          <DashboardSection title="Qué piden" description="Los servicios y por dónde llegan">
            <BarList title="Servicios más pedidos" items={SERVICES} unit="citas" />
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
            <BarList title="Servicios más pedidos" items={SERVICES} unit="citas" />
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
      plain: { note: "Solo el nombre y cuántos, en una fila que se desliza.", render: () => <Live start="all">{(value, setValue) => <FilterTiles label="Categorías" items={CATEGORIES} value={value} onValueChange={setValue} />}</Live> },
      icons: { note: "Sin icono en el teléfono: el nombre y la cuenta bastan.", render: () => <Live start="all">{(value, setValue) => <FilterTiles label="Estado de las cuentas" items={BILL_STATUS} value={value} onValueChange={setValue} />}</Live> },
      action: { skip: "En la app esa acción va en la fila de acciones de la pantalla." },
    },
    casos: {
      six: { note: "Siguen en una sola fila: las que sobran se ven al deslizar.", render: () => <CategoryTiles /> },
      chosen: { note: "La elegida se rellena. La primera quita el filtro.", render: () => <ChosenTile /> },
      nocount: { render: () => <Live start="all">{(value, setValue) => <FilterTiles label="Categorías" items={UNCOUNTED} value={value} onValueChange={setValue} />}</Live> },
    },
    estados: {
      known: { skip: "En la app, mientras carga, salen siluetas aunque los nombres ya se sepan." },
      unknown: { label: "Cargando", note: "Cuatro siluetas del tamaño de los filtros.", render: () => <FilterTiles loading label="Categorías" items={[]} value="all" onValueChange={say("Filtra la lista")} /> },
      ready: { render: () => <Live start="all">{(value, setValue) => <FilterTiles label="Categorías" items={CATEGORIES} value={value} onValueChange={setValue} />}</Live> },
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
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} searchBy={clientText} selectable actions={CLIENT_ACTIONS} summary="12 clientes" onRowPress={openClient} />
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
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} onRowPress={openClient} />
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
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} searchBy={clientText} selectable actions={CLIENT_ACTIONS} onRowPress={openClient} />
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
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} summary="12 clientes · 4 por llamar" onRowPress={openClient} />
          </>
        ),
      },
      server: {
        full: true,
        note: "Cada tramo llega al bajar. Si uno falla, lo que ya llegó se queda y se ofrece intentar de nuevo.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <Live start="">{(value, setValue) => <DataList title="Clientes" noun="cliente" rows={findClients(value)} getRowId={clientId} item={clientItem} server={serverFor(value, setValue)} summary="128 clientes" onRowPress={openClient} />}</Live>
          </>
        ),
      },
      "read-only": {
        full: true,
        note: "Sin buscador, sin selección y sin acciones: solo las filas.",
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <DataList title="Toca llamar" noun="cliente" rows={TO_CALL} getRowId={clientId} item={clientItem} onRowPress={openClient} />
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
            <DataList title="Clientes" noun="cliente" rows={CLIENTS} getRowId={clientId} item={clientItem} onRowPress={openClient} />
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
      more: { hug: true, note: "Los demás destinos van en «⋮», no como otro botón.", render: () => <DetailMorePlaces /> },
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
          <Live start="">
            {(value, setValue) => (
              <FormSheet title="Crear cliente" submitLabel="Crear cliente" disabled={!value.trim()} onSubmit={say("Cliente creado")}>
                <Field label="Nombre" required><Input value={value} onChangeText={setValue} placeholder="Julián Torres" /></Field>
              </FormSheet>
            )}
          </Live>
        ),
      },
      ready: {
        full: true,
        render: () => (
          <FormSheet title="Crear cliente" submitLabel="Crear cliente" onSubmit={say("Cliente creado")}>
            <Field label="Nombre" required><Input defaultValue="Julián Torres" /></Field>
          </FormSheet>
        ),
      },
      pending: {
        full: true,
        note: "`pending`: el botón gira y la hoja no se cierra a la mitad.",
        render: () => (
          <FormSheet title="Crear cliente" submitLabel="Crear cliente" pending onSubmit={say("Listo")}>
            <Field label="Nombre" required><Input defaultValue="Julián Torres" /></Field>
          </FormSheet>
        ),
      },
      error: {
        full: true,
        render: () => (
          <FormSheet title="Crear cliente" submitLabel="Crear cliente" onSubmit={say("Cliente creado")}>
            <Field label="Nombre" required><Input defaultValue="Julián Torres" /></Field>
            <Live start="+5730012345">{(value, setValue) => <Field label="Celular" error={value.length < PHONE_LENGTH ? "Escribe el celular con 10 dígitos" : undefined}><PhoneInput value={value} onValueChange={setValue} /></Field>}</Live>
          </FormSheet>
        ),
      },
    },
  },
  "settings-drawer": {
    tipos: {
      drawer: { hug: true, label: "useSettingsDrawer", note: "El botón abre un modal con pestañas, un borrador y un solo guardado.", render: () => <SettingsWithTabs /> },
      index: { note: "Cada regla con lo que dice hoy. Se usa también en una pantalla.", render: () => <SettingsIndex title="Momentos" hint="2 de 3 activos" items={RULES} onOpen={openRule} /> },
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
            <PanelCardHead eyebrow="Venta sin cita" title="Hoy · 3:00 p. m." lead="Con Mateo · 75 min" />
            <WalkInQuestions />
            <View className="flex-row justify-between">
              <Text tone="secondary">2 servicios · 75 min</Text>
              <Text weight="semibold" tabular>$ 68.000</Text>
            </View>
            <Button onPress={say("Venta registrada")}>Registrar y cobrar</Button>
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
            <Live<string | null> start={null}>{(value, setValue) => <SelectionScreen key={value} request={{ title: "Cliente", mode: "single", options: KNOWN_CLIENTS, value, onValueChange: (next) => setValue(String(next)), search: false, footerAction: { label: "Crear cliente", icon: "userAdd", onPress: say("Abre el cliente nuevo") } }} />}</Live>
          </>
        ),
      },
      custom: { full: true, note: "Un calendario o unas notas van en su propia página, con `PanelField` y `PanelSubpage`.", render: () => <PickTime /> },
    },
    estados: {
      empty: { render: () => <Live start="">{(value, setValue) => <PickerField field={{ eyebrow: "Barbero", value, placeholder: "Elige un barbero", round: true }} list={{ title: "¿Con quién?", options: BARBERS, value: value || null, onValueChange: (next) => setValue(String(next)) }} />}</Live> },
      chosen: { render: () => <Live start="Mateo Ruiz">{(value, setValue) => <PickerField field={{ eyebrow: "Barbero", value, detail: value === "Mateo Ruiz" ? "Senior" : "Master", round: true }} list={{ title: "¿Con quién?", options: BARBERS, value, onValueChange: (next) => setValue(String(next)) }} />}</Live> },
      open: {
        full: true,
        note: "La lista ocupa su pantalla y marca la que está puesta.",
        render: () => <Live start="Mateo Ruiz">{(value, setValue) => <SelectionScreen key={value} request={{ title: "¿Con quién?", mode: "single", description: "¿Con quién?", options: BARBERS, value, onValueChange: (next) => setValue(String(next)) }} />}</Live>,
      },
      locked: {
        note: "No abre y dice por qué debajo del dato.",
        render: () => <PickerField field={{ eyebrow: "Barbero", value: "Mateo Ruiz", round: true, locked: true, lockedHint: "Solo puedes agendar en tu columna" }} list={{ title: "¿Con quién?", options: BARBERS, value: "Mateo Ruiz", onValueChange: NOOP }} />,
      },
    },
  },
  "action-footer": {
    tipos: {
      end: { label: "Dos y el menú", note: "La principal a lo ancho, una más al lado y el resto en el «⋯».", render: () => <ActionFooter actions={[BOOK, WRITE, SNOOZE, DONE, DROP]} /> },
      stretch: { label: "Una y el menú", note: "Con `menuOnly` en las demás, solo la principal queda a la vista.", render: () => <ActionFooter actions={[BOOK, { ...WRITE, menuOnly: true }, { ...SNOOZE, menuOnly: true }]} /> },
      menu: { hug: true, label: "Menu", render: () => <Menu items={[{ id: "write", label: "Escribir" }, { id: "drop", label: "No insistir más", destructive: true }]} onSelect={(id) => toast(id === "write" ? "Abre el mensaje" : "Caso cerrado")} /> },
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
