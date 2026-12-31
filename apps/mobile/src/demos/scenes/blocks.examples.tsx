import { router, Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { RailAction } from "~/vaho/actions";
import { ActionFooter, DashboardSection, MetricRow, SettingsIndex, useDetailDrawer, useSettingsDrawer, useTaskPanel } from "~/vaho/blocks";
import { BarList, CompositionDonut, DeltaPill, formatNumber, MetricCard, SparklineChart } from "~/vaho/charts";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { SkeletonRow, toast } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { Field, FormSheet, Input, PhoneInput, SettingsBlock, SettingsSwitch } from "~/vaho/forms";
import { InfoCard, Stat } from "~/vaho/layout";
import { DataList, ListItem, ListSection } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { confirm } from "~/vaho/overlays";
import { PanelQuestion, PickerField, type PickerFieldHandle } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { RadioGroup, SegmentedControl } from "~/vaho/selection";
import { Text } from "~/vaho/typography";

import { defineScenes } from "./types";

/** Dentro de la ficha la cabecera del sistema va apagada; en estas pantallas es parte de la muestra. */
const HEADER = { headerShown: true };

/* ── ModuleShell ───────────────────────────────────────────────────────────────────────── */

function ClientsModule() {
  const [tab, setTab] = React.useState("list");
  const clients = [
    { name: "Carlos Pérez", lastVisit: "Vino hace 6 días" },
    { name: "Mateo Vargas", lastVisit: "Vino hace 12 días" },
    { name: "Julián Ríos", lastVisit: "Vino hace 20 días" },
  ];
  const late = [
    { name: "Andrés Gómez", lastVisit: "Hace 52 días que no viene" },
    { name: "Santiago Mejía", lastVisit: "Hace 63 días que no viene" },
  ];
  const createClient: RailAction = { id: "new", label: "Crear cliente", icon: "plus", scope: ["screen"], primary: true, create: true, onSelect: () => toast.success("Abre el cliente nuevo") };

  return (
    <>
      <Stack.Screen options={HEADER} />
      <ModuleScreen
        title="Clientes"
        description="Quién viene, quién dejó de venir y a quién llamar."
        tabs={[
          { id: "list", label: "Lista" },
          { id: "followup", label: "Seguimiento" },
          { id: "retention", label: "Retención" },
        ]}
        tab={tab}
        onTabChange={setTab}
        actions={tab === "list" ? [createClient] : []}
      >
        {tab === "retention" ? (
          <MetricRow
            label="Cómo va la clientela"
            items={[
              { label: "Vuelven", value: "68 %", delta: 4, deltaLabel: "+4" },
              { label: "Se perdieron", value: 5 },
            ]}
          />
        ) : (
          <ListSection>
            {(tab === "list" ? clients : late).map((client) => (
              <ListItem key={client.name} leading={<Avatar name={client.name} size="md" />} title={client.name} description={client.lastVisit} onPress={() => toast(`Abre la ficha de ${client.name}`)} />
            ))}
          </ListSection>
        )}
      </ModuleScreen>
    </>
  );
}

function WorkHoursScreen() {
  const actions: readonly RailAction[] = [
    { id: "new", label: "Nuevo horario", icon: "plus", scope: ["screen"], primary: true, create: true, onSelect: () => toast.success("Abre el horario nuevo") },
    { id: "copy", label: "Copiar semana anterior", icon: "copy", scope: ["screen"], onSelect: () => toast.success("Semana copiada") },
  ];

  return (
    <>
      <Stack.Screen options={HEADER} />
      <ModuleScreen title="Horas de trabajo" actions={actions}>
        <ListSection>
          <ListItem leading={<Avatar name="Mateo Vargas" size="md" />} title="Mateo Vargas" description="9:00 a. m. a 7:00 p. m." />
          <ListItem leading={<Avatar name="Julián Ríos" size="md" />} title="Julián Ríos" description="10:00 a. m. a 6:00 p. m." />
        </ListSection>
      </ModuleScreen>
    </>
  );
}

function ClientRecord() {
  const [client, setClient] = React.useState<{ name: string; lastVisit: string; visits: number } | null>(null);

  // Aquí va tu consulta.
  React.useEffect(() => {
    if (client) return;
    const timer = setTimeout(() => setClient({ name: "Carlos Pérez", lastVisit: "Vino hace 6 días", visits: 14 }), 1500);
    return () => clearTimeout(timer);
  }, [client]);

  return (
    <>
      <Stack.Screen options={HEADER} />
      {client ? (
        <ModuleScreen title={client.name} description={client.lastVisit} meta={<StatusBadge status="active" label="Al día" />} actions={[{ id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], onSelect: () => setClient(null) }]}>
          <InfoCard title="Su ritmo">
            <Stat label="Visitas" value={String(client.visits)} hint="Suele venir cada 21 días" />
          </InfoCard>
        </ModuleScreen>
      ) : (
        <ModuleScreen title="Cliente">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </ModuleScreen>
      )}
    </>
  );
}

/* ── MetricRow ─────────────────────────────────────────────────────────────────────────── */

function MetricsWithDetail() {
  const metrics = [
    { label: "Van tarde", value: 3, people: ["Julián Mora", "Felipe Moreno", "Daniel Vargas"] },
    { label: "Volvieron", value: 2, people: ["Carlos Rojas", "Tomás Mejía"] },
  ];
  const [picked, setPicked] = React.useState(metrics[0]);
  const openDetail = useDetailDrawer({
    title: picked.label,
    hero: { eyebrow: "En diciembre", value: `${picked.value} clientes` },
    children: (
      <ListSection>
        {picked.people.map((name) => (
          <ListItem key={name} leading={<Avatar name={name} size="md" />} title={name} description="Con Mateo Ruiz" onPress={() => toast(`Abre la ficha de ${name}`)} />
        ))}
      </ListSection>
    ),
  });

  return (
    <MetricRow
      label="Cómo va la clientela"
      items={metrics.map((metric) => ({
        label: metric.label,
        value: metric.value,
        onOpen: () => {
          setPicked(metric);
          openDetail();
        },
      }))}
    />
  );
}

function MetricsFromQuery() {
  const [data, setData] = React.useState<{ returned: number; fresh: number; charged: number } | null>(null);
  const canSeeMoney = true;

  // Aquí va tu consulta.
  React.useEffect(() => {
    if (data) return;
    const timer = setTimeout(() => setData({ returned: 18, fresh: 24, charged: 2480000 }), 1500);
    return () => clearTimeout(timer);
  }, [data]);

  return (
    <View className="gap-4">
      <MetricRow
        label="Resultados"
        loading={!data}
        items={[
          canSeeMoney && { label: "Cobrado", icon: "chart", value: data && `$ ${formatNumber(data.charged)}` },
          { label: "Volvieron", icon: "refresh", value: data?.returned },
          { label: "Nuevos", icon: "users", value: data?.fresh },
        ]}
      />
      <Button variant="outline" disabled={!data} onPress={() => setData(null)}>
        Actualizar
      </Button>
    </View>
  );
}

/* ── DashboardSection ──────────────────────────────────────────────────────────────────── */

function ClientsDashboard() {
  const [period, setPeriod] = React.useState("week");
  const byPeriod = {
    week: { services: [38, 24, 13], channels: [41, 22, 12] },
    month: { services: [148, 96, 54], channels: [172, 81, 45] },
  };
  const { services, channels } = period === "week" ? byPeriod.week : byPeriod.month;

  return (
    <View className="gap-section">
      <MetricRow
        label="Cómo va la clientela"
        items={[
          { label: "Visitas", value: 357, delta: 8, deltaLabel: "+8 %" },
          { label: "Nuevos", value: 24, delta: 3, deltaLabel: "+3" },
        ]}
      />
      <DashboardSection title="Qué piden" description="Los servicios y por dónde llegan">
        <SegmentedControl
          aria-label="Periodo"
          options={[
            { value: "week", label: "Semana" },
            { value: "month", label: "Mes" },
          ]}
          value={period}
          onValueChange={setPeriod}
        />
        <BarList
          title="Lo más pedido"
          unit="citas"
          items={[
            { id: "corte", label: "Corte clásico", value: services[0] },
            { id: "combo", label: "Corte y barba", value: services[1] },
            { id: "barba", label: "Perfilado de barba", value: services[2] },
          ]}
        />
        <CompositionDonut
          title="Por dónde llegan"
          showShare
          slices={[
            { id: "online", label: "Reserva en línea", value: channels[0] },
            { id: "phone", label: "Teléfono", value: channels[1] },
            { id: "walkin", label: "Sin cita", value: channels[2] },
          ]}
        />
      </DashboardSection>
    </View>
  );
}

/* ── FilterTiles ───────────────────────────────────────────────────────────────────────── */

function ServiceCatalog() {
  const [category, setCategory] = React.useState("all");
  const services = [
    { id: "1", name: "Corte clásico", category: "corte", minutes: 30, price: 30000 },
    { id: "2", name: "Degradado", category: "corte", minutes: 45, price: 38000 },
    { id: "3", name: "Arreglo de barba", category: "barba", minutes: 20, price: 20000 },
    { id: "4", name: "Afeitado con toalla", category: "barba", minutes: 30, price: 28000 },
    { id: "5", name: "Cubrir canas", category: "color", minutes: 60, price: 65000 },
  ];
  const countOf = (id: string) => services.filter((service) => service.category === id).length;
  const shown = category === "all" ? services : services.filter((service) => service.category === category);

  return (
    <>
      <Stack.Screen options={HEADER} />
      <DataList
        title="Servicios"
        noun="servicio"
        rows={shown}
        getRowId={(service) => service.id}
        item={(service) => ({ title: service.name, description: `${service.minutes} min`, meta: `$ ${formatNumber(service.price)}` })}
        onRowPress={(service) => toast(`Abre «${service.name}»`)}
        summary={shown.length === 1 ? "1 servicio" : `${shown.length} servicios`}
        header={
          <View className="pt-3">
            <FilterTiles
              label="Filtrar el catálogo por categoría"
              items={[
                { value: "all", label: "Todas", count: services.length },
                { value: "corte", label: "Corte", count: countOf("corte") },
                { value: "barba", label: "Barba", count: countOf("barba") },
                { value: "color", label: "Color", count: countOf("color") },
              ]}
              value={category}
              onValueChange={setCategory}
            />
          </View>
        }
      />
    </>
  );
}

function AccountsLoading() {
  const [accounts, setAccounts] = React.useState<readonly { id: string; client: string; paid: boolean; total: number }[] | null>(null);
  const [status, setStatus] = React.useState("all");

  // Aquí va tu consulta.
  React.useEffect(() => {
    if (accounts) return;
    const answer = [
      { id: "1", client: "Carlos Pérez", paid: true, total: 45000 },
      { id: "2", client: "Mateo Vargas", paid: false, total: 30000 },
      { id: "3", client: "Andrés Gómez", paid: true, total: 38000 },
    ];
    const timer = setTimeout(() => setAccounts(answer), 1500);
    return () => clearTimeout(timer);
  }, [accounts]);

  const all = accounts ?? [];
  const shown = all.filter((account) => status === "all" || account.paid === (status === "paid"));
  const refresh: RailAction = { id: "refresh", label: "Actualizar", icon: "refresh", scope: ["screen"], primary: true, onSelect: () => setAccounts(null) };

  return (
    <>
      <Stack.Screen options={HEADER} />
      <DataList
        title="Cuentas"
        noun="cuenta"
        gender="f"
        loading={!accounts}
        rows={shown}
        getRowId={(account) => account.id}
        item={(account) => ({ title: account.client, description: account.paid ? "Pagada" : "Por cobrar", meta: `$ ${formatNumber(account.total)}` })}
        onRowPress={(account) => toast(`Abre la cuenta de ${account.client}`)}
        screenActions={[refresh]}
        header={
          <View className="pt-3">
            <FilterTiles
              loading={!accounts}
              label="Filtrar las cuentas por estado"
              items={[
                { value: "all", label: "Todas", count: all.length },
                { value: "paid", label: "Pagadas", count: all.filter((account) => account.paid).length },
                { value: "pending", label: "Por cobrar", count: all.filter((account) => !account.paid).length },
              ]}
              value={status}
              onValueChange={setStatus}
            />
          </View>
        }
      />
    </>
  );
}

/* ── DetailDrawer ──────────────────────────────────────────────────────────────────────── */

function MetricToDetail() {
  const [person, setPerson] = React.useState<string | null>(null);
  const listOf = (names: readonly string[]) => (
    <ListSection>
      {names.map((name) => (
        <ListItem key={name} leading={<Avatar name={name} size="md" />} title={name} description="Con Mateo Ruiz" accessory="chevron" onPress={() => setPerson(name)} />
      ))}
    </ListSection>
  );
  const openDetail = useDetailDrawer({
    title: "Se están alejando",
    description: "Toda la barbería · diciembre",
    hero: {
      eyebrow: "Pasaron su ritmo de siempre",
      value: "5 clientes",
      trend: <DeltaPill value={2} label="+2" tone="negative" />,
      stats: [
        { label: "Dejan al año", value: "$ 2.700.000" },
        { label: "Promedio sin venir", value: "69 días" },
      ],
    },
    tabs: [
      { id: "late", label: "Van tarde", count: 3, body: listOf(["Julián Mora", "Felipe Moreno", "Daniel Vargas"]) },
      { id: "lost", label: "Se perdieron", count: 2, body: listOf(["Carlos Rojas", "Tomás Mejía"]) },
    ],
    subpage: person ? { title: person, onBack: () => setPerson(null), content: <Text>Venía cada tres semanas, siempre con Mateo.</Text> } : null,
    destination: { id: "followup", label: "Ver en Seguimiento", onSelect: () => toast.success("Abre Seguimiento") },
  });
  const open = () => {
    setPerson(null);
    openDetail();
  };

  return <MetricCard label="Se están alejando" value={5} tone="negative" caption="Toca para ver quiénes" onOpen={open} />;
}

function HeroWithChart() {
  const weeks = [2, 1, 3, 2, 4, 5].map((value, index) => ({ label: `Semana ${index + 1}`, value }));
  const open = useDetailDrawer({
    title: "Se están alejando",
    hero: {
      eyebrow: "Pasaron su ritmo de siempre",
      value: "5 clientes",
      lead: "Hace seis semanas eran dos",
      trend: <DeltaPill value={3} label="+3" tone="negative" />,
      stats: [
        { label: "Dejan al año", value: "$ 2.700.000", tone: "negative" },
        { label: "Promedio sin venir", value: "69 días" },
      ],
    },
    chart: <SparklineChart data={weeks} height={120} tone="negative" />,
  });
  return (
    <Button variant="outline" onPress={open}>
      Ver la cifra
    </Button>
  );
}

function PendingCalls() {
  const [late, setLate] = React.useState<readonly string[]>(["Julián Mora", "Felipe Moreno"]);
  const [lost, setLost] = React.useState<readonly string[]>(["Carlos Rojas"]);
  const listOf = (names: readonly string[], onCalled: (name: string) => void) => (
    <ListSection>
      {names.map((name) => (
        <ListItem
          key={name}
          title={name}
          description="Con Mateo Ruiz"
          actions={
            <Button size="sm" variant="outline" accessibilityLabel={`Ya llamé a ${name}`} onPress={() => onCalled(name)}>
              Ya llamé
            </Button>
          }
        />
      ))}
    </ListSection>
  );
  const open = useDetailDrawer({
    title: "Por llamar",
    tabs: [
      { id: "late", label: "Van tarde", count: late.length, body: listOf(late, (called) => setLate((names) => names.filter((name) => name !== called))) },
      { id: "lost", label: "Se perdieron", count: lost.length, body: listOf(lost, (called) => setLost((names) => names.filter((name) => name !== called))) },
    ],
    empty: "Nadie por ahora",
  });
  return (
    <Button variant="outline" onPress={open}>
      Ver a quién llamar
    </Button>
  );
}

/* ── FormDrawer ────────────────────────────────────────────────────────────────────────── */

function AddTagSheet() {
  const [tag, setTag] = React.useState("");
  const [pending, setPending] = React.useState(false);

  const save = async () => {
    setPending(true);
    // Aquí se guarda.
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setPending(false);
    toast.success(`Etiqueta «${tag.trim()}» guardada`);
    if (router.canGoBack()) router.back();
  };

  return (
    <FormSheet title="Agregar etiqueta" description="Julián Torres" submitLabel="Guardar etiqueta" disabled={!tag.trim()} pending={pending} onSubmit={save}>
      <Field label="Etiqueta" required>
        <Input value={tag} onChangeText={setTag} placeholder="Prefiere tijera" />
      </Field>
    </FormSheet>
  );
}

function CreateClientSheet() {
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);
  const errors = {
    name: name.trim() ? undefined : "Escribe su nombre",
    email: !email || /^\S+@\S+\.\S+$/.test(email) ? undefined : "Revisa el correo: le falta algo",
  };

  const create = () => {
    setSubmitted(true);
    if (errors.name || errors.email) return;
    toast.success(`${name.trim()} ya está en tus clientes`);
    if (router.canGoBack()) router.back();
  };

  return (
    <FormSheet title="Crear cliente" submitLabel="Crear cliente" onSubmit={create}>
      <Field label="Nombre" required error={submitted ? errors.name : undefined}>
        <Input value={name} onChangeText={setName} placeholder="Andrés Gómez" autoCapitalize="words" />
      </Field>
      <Field label="Celular" description="Para enviarle sus recordatorios.">
        <PhoneInput value={phone} onValueChange={setPhone} />
      </Field>
      <Field label="Correo" error={submitted ? errors.email : undefined}>
        <Input value={email} onChangeText={setEmail} inputMode="email" placeholder="andres@correo.com" />
      </Field>
    </FormSheet>
  );
}

/* ── SettingsDrawer ────────────────────────────────────────────────────────────────────── */

function FollowUpSettings() {
  const [saved, setSaved] = React.useState({
    late: { on: true, days: "7" },
    first: { on: true, days: "1" },
    birthday: { on: false, days: "1" },
    dailySummary: true,
  });
  const [draft, setDraft] = React.useState(saved);
  const [tab, setTab] = React.useState("moments");
  const [ruleId, setRuleId] = React.useState<"late" | "first" | "birthday" | null>(null);
  const [pending, setPending] = React.useState(false);

  const rules = [
    { id: "late", icon: "clock", tone: "warning", title: "Van tarde", when: "después", of: "de pasar su ritmo" },
    { id: "first", icon: "users", tone: "primary", title: "Primera visita", when: "después", of: "de su visita" },
    { id: "birthday", icon: "award", tone: "primary", title: "Cumpleaños", when: "antes", of: "de su día" },
  ] as const;
  const rule = rules.find((candidate) => candidate.id === ruleId);
  const daysText = (days: string) => (days === "1" ? "1 día" : `${days} días`);

  const save = async () => {
    setPending(true);
    // Aquí se guarda.
    await new Promise((resolve) => setTimeout(resolve, 800));
    setSaved(draft);
    setPending(false);
    toast.success("Ajustes guardados");
  };

  const open = useSettingsDrawer({
    title: "Configurar seguimiento",
    tabs: [
      { id: "moments", label: "Momentos" },
      { id: "notices", label: "Avisos" },
    ],
    tab,
    onTabChange: setTab,
    dirty: JSON.stringify(draft) !== JSON.stringify(saved),
    pending,
    onSave: save,
    onDiscard: () => setDraft(saved),
    labels: { dirty: "Hay cambios sin guardar", clean: "Todo guardado", save: "Guardar" },
    page: rule
      ? {
          title: rule.title,
          onBack: () => setRuleId(null),
          content: (
            <>
              <SettingsBlock title="Mensaje">
                <SettingsSwitch label="Enviar el mensaje" checked={draft[rule.id].on} onCheckedChange={(on) => setDraft({ ...draft, [rule.id]: { ...draft[rule.id], on } })} />
              </SettingsBlock>
              <PanelQuestion title={`¿Cuántos días ${rule.when} ${rule.of}?`}>
                <RadioGroup
                  aria-label="Días"
                  options={["1", "3", "7"].map((value) => ({ value, label: daysText(value) }))}
                  value={draft[rule.id].days}
                  onValueChange={(days) => setDraft({ ...draft, [rule.id]: { ...draft[rule.id], days } })}
                />
              </PanelQuestion>
            </>
          ),
        }
      : null,
    children:
      tab === "moments" ? (
        <SettingsIndex
          title="Momentos"
          hint={`${rules.filter(({ id }) => draft[id].on).length} de ${rules.length} activos`}
          items={rules.map(({ id, icon, tone, title, when }) => ({
            id,
            icon,
            tone,
            title,
            summary: draft[id].on ? `Mensaje ${daysText(draft[id].days)} ${when}` : "Apagado",
            off: !draft[id].on,
          }))}
          onOpen={(id) => setRuleId(rules.find((candidate) => candidate.id === id)?.id ?? null)}
        />
      ) : (
        <SettingsBlock title="Para el equipo">
          <SettingsSwitch label="Resumen del día" hint="A quién escribir, cada mañana" checked={draft.dailySummary} onCheckedChange={(dailySummary) => setDraft({ ...draft, dailySummary })} />
        </SettingsBlock>
      ),
  });

  return <Button onPress={open}>Configurar seguimiento</Button>;
}

/* ── TaskPanel ─────────────────────────────────────────────────────────────────────────── */

function WalkInSale() {
  const services = [
    { id: "corte", name: "Corte clásico", minutes: 30, price: 30000 },
    { id: "barba", name: "Arreglo de barba", minutes: 20, price: 20000 },
    { id: "cejas", name: "Perfilado de cejas", minutes: 10, price: 12000 },
  ];
  const [picked, setPicked] = React.useState<readonly string[]>([]);
  const chosen = services.filter((service) => picked.includes(service.id));
  const total = chosen.reduce((sum, service) => sum + service.price, 0);
  const isMissing = chosen.length === 0;

  const open = useTaskPanel({
    title: "Venta sin cita",
    head: { eyebrow: "Venta sin cita", title: "Hoy · 3:00 p. m.", lead: isMissing ? "Elige qué se hizo" : "Con Mateo Ruiz" },
    summary: isMissing ? null : { label: chosen.length === 1 ? "1 servicio" : `${chosen.length} servicios`, value: `$ ${formatNumber(total)}` },
    action: {
      label: isMissing ? "Elige un servicio" : "Registrar y cobrar",
      disabled: isMissing,
      onPress: () => {
        router.back();
        setPicked([]);
        toast.success("Venta registrada");
      },
    },
    children: (
      <PanelQuestion title="¿Qué se hizo?">
        <PickerField
          field={{ eyebrow: "Servicios", value: chosen.map((service) => service.name).join(", "), placeholder: "Elige los servicios", icon: "scissors" }}
          list={{
            title: "¿Qué se hizo?",
            multiple: true,
            inSheet: true,
            options: services.map((service) => ({ value: service.id, label: service.name, detail: `${service.minutes} min · $ ${formatNumber(service.price)}` })),
            value: picked,
            onValueChange: (next) => setPicked([...next]),
          }}
        />
      </PanelQuestion>
    ),
  });

  return <Button onPress={open}>Registrar una venta</Button>;
}

/* ── PickerField ───────────────────────────────────────────────────────────────────────── */

function BookingFields() {
  const clients = [
    { value: "1", label: "Carlos Pérez", detail: "300 123 4567" },
    { value: "2", label: "Mateo Vargas", detail: "301 456 7812" },
    { value: "3", label: "Andrés Gómez", detail: "310 987 6543" },
  ];
  const services = [
    { value: "corte", label: "Corte clásico", detail: "30 min · $ 30.000", price: 30000 },
    { value: "barba", label: "Arreglo de barba", detail: "20 min · $ 20.000", price: 20000 },
    { value: "cejas", label: "Perfilado de cejas", detail: "10 min · $ 12.000", price: 12000 },
  ];
  const barbers = ["Mateo Ruiz", "Julián Ríos"].map((name) => ({ value: name, label: name, leading: <Avatar name={name} size="sm" /> }));

  const [clientId, setClientId] = React.useState<string | null>(null);
  const [serviceIds, setServiceIds] = React.useState<readonly string[]>([]);
  const [barber, setBarber] = React.useState<string | null>(null);
  const servicesField = React.useRef<PickerFieldHandle>(null);

  const client = clients.find((option) => option.value === clientId);
  const chosen = services.filter((service) => serviceIds.includes(service.value));
  const totalOf = (ids: readonly string[]) => `$ ${formatNumber(services.filter((service) => ids.includes(service.value)).reduce((sum, service) => sum + service.price, 0))}`;

  return (
    <View className="gap-3">
      <PickerField
        field={{ eyebrow: "Cliente", value: client?.label ?? "", detail: client?.detail, placeholder: "Elige al cliente", round: true }}
        list={{
          title: "¿Quién viene?",
          options: clients,
          value: clientId,
          onValueChange: (next) => setClientId(String(next)),
          search: true,
          searchPlaceholder: "Nombre o celular",
          emptyMessage: "Nadie coincide",
          footerAction: { label: "Crear cliente", icon: "userAdd", onPress: () => toast.success("Abre el cliente nuevo") },
        }}
        next={() => servicesField.current?.open()}
      />
      <PickerField
        ref={servicesField}
        field={{ eyebrow: "Servicios", value: chosen.map((service) => service.label).join(", "), detail: chosen.length > 0 ? totalOf(serviceIds) : undefined, placeholder: "Elige los servicios", icon: "scissors" }}
        list={{
          title: "¿Qué se va a hacer?",
          multiple: true,
          options: services,
          value: serviceIds,
          onValueChange: (next) => setServiceIds([...next]),
          summary: (ids) => (ids.length > 0 ? { label: "Total", value: totalOf(ids) } : null),
        }}
      />
      <PickerField
        field={{ eyebrow: "Barbero", value: barber ?? "", placeholder: "Elige al barbero", round: true }}
        list={{ title: "¿Con quién?", options: barbers, value: barber, onValueChange: (next) => setBarber(String(next)) }}
      />
    </View>
  );
}

/* ── ActionFooter ──────────────────────────────────────────────────────────────────────── */

function FollowUpCase() {
  const snooze = (when: string) => () => toast.success(`Vuelve a la lista ${when}`);
  const stopAsking = async () => {
    const isSure = await confirm({ title: "¿No insistir más?", message: "Julián no vuelve a salir en Seguimiento.", confirmLabel: "No insistir más", destructive: true });
    if (isSure) toast.success("Caso cerrado");
  };

  return (
    <ActionFooter
      actions={[
        { id: "book", label: "Agendar", onSelect: () => toast.success("Abre la cita nueva") },
        { id: "write", label: "Escribir", onSelect: () => toast.success("Abre el mensaje") },
        {
          id: "snooze",
          label: "Dejar para luego",
          options: [
            { id: "tomorrow", label: "Mañana", onSelect: snooze("mañana") },
            { id: "week", label: "En una semana", onSelect: snooze("en una semana") },
            { id: "month", label: "En un mes", onSelect: snooze("en un mes") },
          ],
        },
        { id: "done", label: "Marcar como hecho", menuOnly: true, onSelect: () => toast.success("Caso hecho") },
        { id: "stop", label: "No insistir más", tone: "danger", onSelect: stopAsking },
      ]}
    />
  );
}

/** «Código › Ejemplos»: usos enteros, para copiar y partir de ahí. */
export const BLOCKS_EXAMPLES = defineScenes({
  "module-shell": {
    ejemplos: {
      module: { full: true, note: "Cambia de pestaña. «Crear cliente» solo está en la lista.", render: () => <ClientsModule /> },
      "page-actions": { full: true, note: "Lo principal va a lo ancho y «Copiar semana anterior», a su lado.", render: () => <WorkHoursScreen /> },
      loading: { full: true, note: "La cabecera dice «Cliente» y pasa a su nombre al llegar los datos. «Actualizar», en el «⋯», lo repite.", render: () => <ClientRecord /> },
    },
  },
  "metric-row": {
    ejemplos: {
      open: { note: "Toca una: su detalle abre su pantalla.", render: () => <MetricsWithDetail /> },
      query: { note: "Los títulos no esperan a los datos. Toca «Actualizar» para verlo otra vez.", render: () => <MetricsFromQuery /> },
    },
  },
  "dashboard-section": {
    ejemplos: {
      board: { note: "El control va encima y cambia las dos gráficas, una por fila.", render: () => <ClientsDashboard /> },
    },
  },
  "filter-tiles": {
    ejemplos: {
      list: { full: true, note: "Toca una categoría: cambian la lista y su total.", render: () => <ServiceCatalog /> },
      loading: { full: true, label: "Mientras llegan las cuentas", note: "Los filtros y las filas cargan a la vez, en silueta. «Actualizar», en el «⋯», lo repite.", render: () => <AccountsLoading /> },
    },
  },
  "detail-drawer": {
    ejemplos: {
      full: { render: () => <MetricToDetail /> },
      hero: { hug: true, label: "La cifra y su gráfica", note: "Sin listas ni botón al pie: la hoja solo explica el número.", render: () => <HeroWithChart /> },
      tabs: { hug: true, note: "Toca «Ya llamé»: la pestaña vacía se va y, si queda una, no hay tira.", render: () => <PendingCalls /> },
    },
  },
  "form-drawer": {
    ejemplos: {
      modal: { full: true, label: "Una pregunta, en hoja corta", note: "Escribe y guarda. Mientras guarda no se puede cerrar.", render: () => <AddTagSheet /> },
      rhf: { full: true, label: "Con sus validaciones", note: "Toca «Crear cliente» sin llenar nada: cada campo dice qué le falta.", render: () => <CreateClientSheet /> },
    },
  },
  "settings-drawer": {
    ejemplos: {
      full: { hug: true, render: () => <FollowUpSettings /> },
    },
  },
  "task-panel": {
    ejemplos: {
      sale: { hug: true, render: () => <WalkInSale /> },
    },
  },
  "picker-field": {
    ejemplos: {
      chain: { note: "Al elegir al cliente se abren los servicios, que suman su total. Después, el barbero.", render: () => <BookingFields /> },
    },
  },
  "action-footer": {
    ejemplos: {
      case: { note: "Agendar es lo recomendado. En el «⋯», «Dejar para luego» pregunta hasta cuándo.", render: () => <FollowUpCase /> },
    },
  },
});
