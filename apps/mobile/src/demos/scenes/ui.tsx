import { Image } from "expo-image";
import { router } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { BorderBeam, MovingBorderBeam } from "~/vaho/atmosphere";
import { MetricRow, useDetailDrawer } from "~/vaho/blocks";
import { BarChart, ChartCard, MetricCard } from "~/vaho/charts";
import { Accordion, Avatar, Badge, Card, Chip, Collapsible, ProgressRing, Separator } from "~/vaho/data-display";
import { Alert, LoadingRegion, Progress, Skeleton, SkeletonAttentionCenter, SkeletonFilterRow, SkeletonRow, SkeletonTabbedDrawer, toast } from "~/vaho/feedback";
import { Field, Input, Label, NumberField, SettingsBlock, SettingsRow, SettingsSwitch, Textarea } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { InfoCardSkeleton } from "~/vaho/layout";
import { ListItem, ListSection } from "~/vaho/lists";
import { Carousel } from "~/vaho/media";
import { ThemaTabs } from "~/vaho/navigation";
import { confirm, ContextMenu, Menu, type MenuItem } from "~/vaho/overlays";
import { BarberlyticsLogo, Button } from "~/vaho/primitives";
import { CardSelection, Checkbox, RadioGroup, SegmentedControl, Select, Switch, Toggle, ToggleGroup, type SelectOption } from "~/vaho/selection";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";

import { SheetPhone } from "../SheetPhone";
import { Live } from "../Live";
import { BEARD_PHOTO, CUT_PHOTO, DANIELA_PHOTO, FADE_PHOTO, MATEO_PHOTO, PREMIUM_PHOTO, SHAVE_PHOTO } from "../photos";
import { defineScenes } from "./types";

const noop = () => undefined;

/* ---------- Datos ---------- */

const FAQ = [
  { id: "cancelar", title: "¿Puedo cancelar?", content: <Text variant="muted">Hasta 2 horas antes de la cita.</Text> },
  { id: "tarde", title: "¿Y si llego tarde?", content: <Text variant="muted">Te esperamos 10 minutos.</Text> },
  { id: "pago", title: "¿Cómo pago?", content: <Text variant="muted">Efectivo, tarjeta o transferencia.</Text> },
];

const SECTIONS = [
  { id: "horario", title: "Horario", summary: "Lun–Sáb", content: <Text variant="muted">Lunes a sábado, de 9:00 a 19:00.</Text> },
  { id: "pagos", title: "Pagos", summary: "Efectivo y tarjeta", content: <Text variant="muted">Se cobra al terminar el servicio.</Text> },
  { id: "avisos", title: "Avisos", summary: "SMS", content: <Text variant="muted">Un recordatorio 24 horas antes.</Text> },
];

const ACTIVITY = [
  {
    id: "hoy",
    title: "Actividad de hoy",
    summary: "4 sin revisar",
    content: (
      <View>
        <ListItem leading={<ThemaIcon name="appointment" size="sm" tone="primary" />} title="Reserva nueva" description="Carlos Rojas · mañana 10:30 con Mateo." meta="Justo ahora" onPress={() => toast("Abre la reserva de Carlos")} />
        <ListItem leading={<ThemaIcon name="cashRegister" size="sm" tone="positive" />} title="Cobro registrado" description="Corte y barba · $45.000 en efectivo." meta="Hace 8 min" onPress={() => toast("Abre el cobro")} />
        <ListItem leading={<ThemaIcon name="clock" size="sm" tone="warning" />} title="Llega tarde" description="Andrés Gómez avisó 15 minutos de retraso." meta="Hace 20 min" onPress={() => toast("Abre la cita de Andrés")} />
        <ListItem leading={<ThemaIcon name="warning" size="sm" tone="negative" />} title="No vino" description="Julián Mora · 9:00 con Daniela." meta="Hace 2 h" onPress={() => toast("Abre la cita de Julián")} />
      </View>
    ),
  },
];

const WORKS = [
  { name: "Fade", photo: FADE_PHOTO },
  { name: "Corte clásico", photo: CUT_PHOTO },
  { name: "Barba", photo: BEARD_PHOTO },
  { name: "Afeitado", photo: SHAVE_PHOTO },
  { name: "Premium", photo: PREMIUM_PHOTO },
];

const SERVICES = ["Corte clásico", "Arreglo de barba", "Lavado"];

const BARBERS: readonly SelectOption[] = [
  { value: "daniela", label: "Daniela Osorio" },
  { value: "mateo", label: "Mateo Ruiz" },
  { value: "camilo", label: "Camilo Vargas" },
];

const SERVICE_OPTIONS: readonly SelectOption[] = [
  { value: "cut", label: "Corte clásico" },
  { value: "beard", label: "Arreglo de barba" },
  { value: "combo", label: "Corte + barba" },
];

const BARBERS_BY_BRANCH: readonly SelectOption[] = [
  { value: "daniela", label: "Daniela Osorio", section: "Sucursal Norte" },
  { value: "camilo", label: "Camilo Vargas", section: "Sucursal Norte" },
  { value: "mateo", label: "Mateo Ruiz", section: "Sucursal Centro" },
];

const REMINDERS = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Correo" },
  { value: "none", label: "No avisar" },
];

const REMINDERS_EXPLAINED = [
  { value: "sms", label: "SMS", description: "Llega aunque no tenga datos." },
  { value: "none", label: "No avisar", description: "Solo si el cliente lo pide." },
];

const PAYMENTS = [
  { value: "cash", label: "Efectivo" },
  { value: "card", label: "Tarjeta" },
];

const VIEWS = [
  { value: "dia", label: "Día" },
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mes" },
];

const PERIODS = [
  { id: "hoy", label: "Hoy", count: "12", revenue: "$540.000" },
  { id: "semana", label: "Semana", count: "68", revenue: "$3,1 M" },
  { id: "mes", label: "Mes", count: "284", revenue: "$12,8 M" },
];

const VIEW_TABS = PERIODS.map(({ id, label }) => ({ id, label }));

const CLIENT_TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "visitas", label: "Visitas", count: 14 },
  { id: "notas", label: "Notas" },
  { id: "pagos", label: "Pagos" },
  { id: "fotos", label: "Fotos" },
  { id: "datos", label: "Datos" },
];

const STEPS = [
  { id: "datos", label: "Datos" },
  { id: "servicio", label: "Servicio" },
  { id: "pago", label: "Pago" },
];

const DAYS = [
  { value: "lun", label: "L" },
  { value: "mar", label: "M" },
  { value: "mie", label: "X" },
  { value: "jue", label: "J" },
  { value: "vie", label: "V" },
  { value: "sab", label: "S" },
  { value: "dom", label: "D" },
];

const MILESTONES = [
  { value: "3m", label: "3 meses" },
  { value: "6m", label: "6 meses" },
  { value: "1a", label: "Un año" },
  { value: "2a", label: "Dos años" },
];

const APPOINTMENT_ACTIONS: readonly MenuItem[] = [
  { id: "reschedule", label: "Reagendar" },
  { id: "notify", label: "Avisar", children: [{ id: "sms", label: "Por SMS" }, { id: "email", label: "Por correo" }] },
  { id: "cancel", label: "Cancelar la cita", destructive: true },
];

/* ---------- Muestras con estado ---------- */

/** El menú ya abierto: la hoja de la app con las mismas opciones que recibe `Menu`. */

function ControlledSections() {
  const [open, setOpen] = React.useState<readonly string[]>(["horario"]);
  return (
    <View className="gap-stack">
      <View className="flex-row gap-2">
        <Button size="sm" variant="outline" onPress={() => setOpen(SECTIONS.map((section) => section.id))}>Abrir todo</Button>
        <Button size="sm" variant="ghost" onPress={() => setOpen([])}>Cerrar todo</Button>
      </View>
      <Card className="gap-0 py-0">
        {SECTIONS.map(({ id, title, summary, content }) => (
          <Collapsible
            key={id}
            title={title}
            summary={summary}
            open={open.includes(id)}
            onOpenChange={(isOpen) => setOpen(isOpen ? [...open, id] : open.filter((other) => other !== id))}
          >
            {content}
          </Collapsible>
        ))}
      </Card>
    </View>
  );
}

function ConfirmDelete() {
  const ask = async () => {
    const isSure = await confirm({
      title: "¿Eliminar el servicio?",
      message: "Las citas que ya lo tienen no cambian.",
      confirmLabel: "Eliminar",
      destructive: true,
    });
    if (isSure) toast.success("Servicio eliminado");
  };
  return <Button variant="destructive" onPress={ask}>Eliminar servicio</Button>;
}

function ConfirmThenWait() {
  const [isDeleting, setIsDeleting] = React.useState(false);
  const remove = async () => {
    const isSure = await confirm({
      title: "¿Eliminar la plantilla «Te extrañamos»?",
      message: "Deja de enviarse a los clientes. No se puede deshacer.",
      confirmLabel: "Sí, eliminar",
      destructive: true,
    });
    if (!isSure) return;
    setIsDeleting(true);
    setTimeout(() => setIsDeleting(false), 1500);
  };
  return <Button variant="destructive" loading={isDeleting} loadingLabel="Eliminando…" onPress={remove}>Eliminar plantilla</Button>;
}

function ToggledBeam() {
  const [isActive, setIsActive] = React.useState(true);
  return (
    <View className="gap-3 rounded-2xl bg-card p-card">
      <Text weight="semibold">Plan Barbería</Text>
      <Text variant="muted">Agenda, caja y reservas en línea.</Text>
      <Button size="sm" variant="outline" onPress={() => setIsActive(!isActive)}>{isActive ? "Quitar el haz" : "Destacar el plan"}</Button>
      {isActive ? <BorderBeam radius={16} /> : null}
    </View>
  );
}

function Work({ name, photo }: { name: string; photo: string }) {
  return (
    <View className="overflow-hidden rounded-2xl border border-border bg-card">
      <Image source={{ uri: photo }} accessibilityLabel={name} contentFit="cover" style={{ width: "100%", aspectRatio: 16 / 10 }} />
      <Text weight="medium" className="px-3 py-2">{name}</Text>
    </View>
  );
}

function ControlledCarousel() {
  const [index, setIndex] = React.useState(1);
  return (
    <View className="gap-2">
      <Carousel itemLabel="Trabajo" index={index} onIndexChange={setIndex}>
        {WORKS.map((work) => <Work key={work.name} {...work} />)}
      </Carousel>
      <View className="flex-row items-center justify-between">
        <Button size="sm" variant="outline" disabled={index === 0} onPress={() => setIndex(index - 1)}>Anterior</Button>
        <Text variant="muted" tabular>{`${index + 1} de ${WORKS.length}`}</Text>
        <Button size="sm" variant="outline" disabled={index === WORKS.length - 1} onPress={() => setIndex(index + 1)}>Siguiente</Button>
      </View>
    </View>
  );
}

function SelectAllServices() {
  const [selected, setSelected] = React.useState<readonly string[]>(["Corte clásico", "Arreglo de barba"]);
  const hasAll = selected.length === SERVICES.length;
  return (
    <View>
      <Checkbox
        label="Todos los servicios"
        checked={hasAll ? true : selected.length > 0 ? "indeterminate" : false}
        onCheckedChange={() => setSelected(hasAll ? [] : SERVICES)}
      />
      <Separator />
      {SERVICES.map((name) => (
        <Checkbox
          key={name}
          label={name}
          checked={selected.includes(name)}
          onCheckedChange={(checked) => setSelected(checked === true ? [...selected, name] : selected.filter((other) => other !== name))}
        />
      ))}
    </View>
  );
}

function AppointmentMenu() {
  return (
    <ListSection>
      <ListItem
        leading={<Avatar name="Andrés Gómez" />}
        title="Andrés Gómez"
        description="Corte y barba · 10:30"
        actions={<Menu title="Cita de Andrés" accessibilityLabel="Acciones de la cita" items={APPOINTMENT_ACTIONS} onSelect={(id) => toast(id === "cancel" ? "Cita cancelada" : "Listo")} />}
      />
    </ListSection>
  );
}

function VisibleDataMenu() {
  const [visible, setVisible] = React.useState<readonly string[]>(["phone"]);
  const toggle = (id: string) => setVisible(visible.includes(id) ? visible.filter((other) => other !== id) : [...visible, id]);
  return (
    <ListSection>
      <ListItem
        title="Datos en la lista"
        description={`${visible.length} a la vista`}
        actions={
          <Menu
            title="Mostrar en la lista"
            accessibilityLabel="Elegir los datos"
            items={[
              { id: "phone", label: "Celular", checked: visible.includes("phone") },
              { id: "visit", label: "Última visita", checked: visible.includes("visit") },
              { id: "barber", label: "Barbero", checked: visible.includes("barber") },
            ]}
            onSelect={toggle}
          />
        }
      />
    </ListSection>
  );
}

function SortMenu() {
  const [sort, setSort] = React.useState("recent");
  return (
    <ListSection>
      <ListItem
        title="Orden"
        description={sort === "recent" ? "Más recientes" : "Nombre"}
        actions={
          <Menu
            title="Ordenar por"
            accessibilityLabel="Cambiar el orden"
            items={[
              { id: "recent", label: "Más recientes", checked: sort === "recent" },
              { id: "name", label: "Nombre", checked: sort === "name" },
            ]}
            onSelect={setSort}
          />
        }
      />
    </ListSection>
  );
}

const EMAIL = /^\S+@\S+\.\S+$/;

function ValidatedEmail() {
  const [email, setEmail] = React.useState("andres@");
  const isValid = email === "" || EMAIL.test(email);
  return (
    <Field label="Correo" description="Ahí llega el recibo." error={isValid ? undefined : "Escribe el correo completo: nombre@correo.com"}>
      <Input inputMode="email" value={email} onChangeText={setEmail} placeholder="nombre@correo.com" />
    </Field>
  );
}

function NotificationsLabel() {
  const [isOn, setIsOn] = React.useState(true);
  return <Switch label="Avisarme de cada reserva" checked={isOn} onCheckedChange={setIsOn} />;
}

function DurationSheet() {
  const [minutes, setMinutes] = React.useState("45");
  const open = useDetailDrawer({
    title: "Duración",
    description: "Cuánto bloquea en la agenda.",
    children: <SegmentedControl accessibilityLabel="Duración en minutos" options={["30", "45", "60", "90"].map((value) => ({ value, label: value }))} value={minutes} onChange={setMinutes} />,
  });
  return <Button variant="outline" onPress={open}>{`${minutes} min`}</Button>;
}

function PriceExplanation() {
  const open = useDetailDrawer({
    title: "¿Por qué $36.000?",
    children: <Text>Corte clásico $30.000 + 20 % de recargo de festivo.</Text>,
  });
  return <Button variant="outline" onPress={open}>¿Por qué $36.000?</Button>;
}

function ServiceFormSheet() {
  const open = useDetailDrawer({
    title: "Corte y barba",
    description: "Cambia lo que dura y lo que cuesta.",
    children: (
      <>
        <Field label="Duración"><NumberField defaultValue={45} step={5} suffix="min" unit="minutos" /></Field>
        <Field label="Precio"><NumberField defaultValue={45000} step={1000} prefix="$" unit="pesos" /></Field>
      </>
    ),
  });
  return <Button variant="outline" onPress={open}>Duración y precio</Button>;
}

function ArchiveSheet() {
  const open = useDetailDrawer({
    title: "Archivar servicio",
    description: "Deja de salir en la reserva. Las citas hechas no cambian.",
    actions: <Button fullWidth onPress={() => router.back()}>Archivar</Button>,
  });
  return <Button variant="outline" onPress={open}>Archivar servicio</Button>;
}

function PriceDetail() {
  const open = useDetailDrawer({
    title: "Cómo sale el cobro",
    hero: { eyebrow: "Total", value: "$52.000" },
    children: (
      <ListSection>
        <ListItem title="Corte y barba" meta="$45.000" />
        <ListItem title="Propina" meta="$7.000" />
      </ListSection>
    ),
  });
  return (
    <ListSection>
      <ListItem title="Andrés Gómez" description="Corte y barba" meta="$52.000" accessory="chevron" onPress={open} />
    </ListSection>
  );
}

function ReminderChoice() {
  const [reminder, setReminder] = React.useState("sms");
  return <RadioGroup aria-label="Cómo avisar" options={REMINDERS} value={reminder} onValueChange={setReminder} />;
}

function PaymentCards() {
  const [payment, setPayment] = React.useState<string | null>("card");
  return <CardSelection aria-label="Cómo paga" options={PAYMENTS} value={payment} onChange={setPayment} />;
}

function BarberSelect() {
  const [barber, setBarber] = React.useState<string | null>("daniela");
  return <Field label="Barbero"><Select options={BARBERS} value={barber} onValueChange={setBarber} /></Field>;
}

function BranchSelect() {
  const [barber, setBarber] = React.useState<string | null>("camilo");
  return <Field label="Barbero"><Select options={BARBERS_BY_BRANCH} value={barber} onValueChange={setBarber} /></Field>;
}

function TemplateSelect() {
  const [template, setTemplate] = React.useState<string | null>(null);
  return (
    <Field label="Mensaje" description="El de cumpleaños pide la fecha del cliente.">
      <Select
        placeholder="Elige un mensaje"
        options={[{ value: "reminder", label: "Recordatorio" }, { value: "comeback", label: "Te extrañamos" }, { value: "birthday", label: "Cumpleaños", disabled: true }]}
        value={template}
        onValueChange={setTemplate}
      />
    </Field>
  );
}

function SwapSkeleton() {
  const [isLoading, setIsLoading] = React.useState(true);
  return (
    <View className="gap-stack">
      {isLoading ? <SkeletonRow /> : <ClientRow />}
      <Button size="sm" variant="outline" onPress={() => setIsLoading(!isLoading)}>{isLoading ? "Mostrar el contenido" : "Volver a cargar"}</Button>
    </View>
  );
}

function ClientRow() {
  return (
    <View className="flex-row items-center gap-3 py-3">
      <Avatar name="Andrés Gómez" />
      <View className="flex-1">
        <Text weight="medium">Andrés Gómez</Text>
        <Text variant="caption">Vino hace 18 días</Text>
      </View>
    </View>
  );
}

function OnlineSwitch() {
  const [isOnline, setIsOnline] = React.useState(true);
  return <Switch label="Agenda online" description="Tus clientes reservan sin llamarte." checked={isOnline} onCheckedChange={setIsOnline} />;
}

function PreferenceList() {
  const [reminder, setReminder] = React.useState(true);
  const [promos, setPromos] = React.useState(false);
  return (
    <SettingsBlock title="Mensajes">
      <SettingsSwitch label="Recordatorio de cita" hint="24 horas antes, por SMS" checked={reminder} onCheckedChange={setReminder} />
      <SettingsSwitch label="Promociones" hint="Como mucho una al mes" checked={promos} onCheckedChange={setPromos} />
    </SettingsBlock>
  );
}

function PeriodFigures({ period }: { period: string }) {
  const { count, revenue } = PERIODS.find((item) => item.id === period) ?? PERIODS[0];
  return (
    <View className="flex-row gap-3">
      <Card className="flex-1 gap-0">
        <Text variant="caption">Citas</Text>
        <Text size="xl" weight="bold" tabular>{count}</Text>
      </Card>
      <Card className="flex-1 gap-0">
        <Text variant="caption">Ingresos</Text>
        <Text size="xl" weight="bold" tabular>{revenue}</Text>
      </Card>
    </View>
  );
}

function ViewTabs() {
  const [view, setView] = React.useState("hoy");
  return (
    <View className="gap-3">
      <ThemaTabs accessibilityLabel="Periodo" tabs={VIEW_TABS} activeTabId={view} onTabChange={setView} />
      <PeriodFigures period={view} />
    </View>
  );
}

function ClientTabs() {
  const [tab, setTab] = React.useState("resumen");
  return <ThemaTabs accessibilityLabel="Ficha del cliente" tabs={CLIENT_TABS} activeTabId={tab} onTabChange={setTab} />;
}

function StepTabs() {
  const [step, setStep] = React.useState("servicio");
  const index = STEPS.findIndex((item) => item.id === step);
  return (
    <View className="gap-stack">
      <ThemaTabs accessibilityLabel="Pasos de la cita" tabs={STEPS} activeTabId={step} onTabChange={setStep} />
      <View className="flex-row justify-between">
        <Button size="sm" variant="outline" disabled={index === 0} onPress={() => setStep(STEPS[index - 1].id)}>Anterior</Button>
        <Button size="sm" disabled={index === STEPS.length - 1} onPress={() => setStep(STEPS[index + 1].id)}>Siguiente</Button>
      </View>
    </View>
  );
}

const MAX_SMS = 60;

function SmsCounter() {
  const [text, setText] = React.useState("Hola, Andrés: te esperamos mañana a las 10:30.");
  return <Field label="Mensaje"><Textarea value={text} onChangeText={setText} maxLength={MAX_SMS} minRows={2} /></Field>;
}

const MIN_REASON = 10;

function ValidatedReason() {
  const [reason, setReason] = React.useState("");
  const [wasLeft, setWasLeft] = React.useState(false);
  const isShort = wasLeft && reason.trim().length < MIN_REASON;
  return (
    <Field label="Motivo" description="Lo lee quien aprueba la ausencia." error={isShort ? "Cuenta un poco más: al menos 10 letras." : undefined}>
      <Textarea value={reason} onChangeText={setReason} onBlur={() => setWasLeft(true)} minRows={2} />
    </Field>
  );
}

function LogoOnNav() {
  const { theme } = useVahoTheme();
  return (
    <View className="items-center rounded-2xl bg-nav p-6">
      <BarberlyticsLogo height={24} color={theme.colors.navForeground} />
    </View>
  );
}

function MoreDetails() {
  const [isOpen, setIsOpen] = React.useState(false);
  return (
    <Card>
      <Text weight="semibold">Corte y barba · $45.000</Text>
      <Collapsible title={isOpen ? "Ver menos detalles" : "Ver más detalles"} open={isOpen} onOpenChange={setIsOpen}>
        <Text variant="muted">Dura 45 minutos. Incluye lavado y toalla caliente.</Text>
      </Collapsible>
    </Card>
  );
}

function AppointmentPress() {
  return (
    <ListSection footer="Mantén pulsada la cita.">
      <ContextMenu title="Andrés Gómez" items={APPOINTMENT_ACTIONS} onSelect={(id) => toast(id === "cancel" ? "Cita cancelada" : "Listo")}>
        <ListItem leading={<Avatar name="Andrés Gómez" />} title="Andrés Gómez" description="Corte y barba · 10:30" onPress={() => toast("Abre la cita")} />
      </ContextMenu>
    </ListSection>
  );
}

function AgendaPress() {
  const [showsBreaks, setShowsBreaks] = React.useState(true);
  const [density, setDensity] = React.useState("wide");
  return (
    <ListSection footer="Mantén pulsada la fila.">
      <ContextMenu
        title="Ver en la agenda"
        items={[
          { id: "breaks", label: "Descansos", checked: showsBreaks },
          { id: "wide", label: "Filas amplias", checked: density === "wide" },
          { id: "compact", label: "Filas compactas", checked: density === "compact" },
        ]}
        onSelect={(id) => (id === "breaks" ? setShowsBreaks(!showsBreaks) : setDensity(id))}
      >
        <ListItem title="Agenda de hoy" description={density === "wide" ? "Filas amplias" : "Filas compactas"} onPress={() => toast("Abre la agenda")} />
      </ContextMenu>
    </ListSection>
  );
}

function PaidAppointmentPress() {
  return (
    <ListSection footer="Mantén pulsada la cita.">
      <ContextMenu
        title="Cita cobrada"
        items={[{ id: "receipt", label: "Enviar recibo" }, { id: "reschedule", label: "Reagendar", disabled: true }]}
        onSelect={() => toast.success("Recibo enviado")}
      >
        <ListItem title="Hernán Moreno" description="Corte · cobrada" onPress={() => toast("Abre la cita")} />
      </ContextMenu>
    </ListSection>
  );
}

function IconToggles() {
  const [on, setOn] = React.useState<readonly string[]>(["flag"]);
  const toggle = (id: string) => setOn(on.includes(id) ? on.filter((other) => other !== id) : [...on, id]);
  return (
    <View className="flex-row gap-1">
      <Toggle icon="flag" aria-label="Fijar la cita" pressed={on.includes("flag")} onPressedChange={() => toggle("flag")} />
      <Toggle icon="notification" aria-label="Avisar al cliente" pressed={on.includes("notification")} onPressedChange={() => toggle("notification")} />
      <Toggle icon="star" aria-label="Cliente frecuente" pressed={on.includes("star")} onPressedChange={() => toggle("star")} />
    </View>
  );
}

function PinnedAppointment() {
  const [isPinned, setIsPinned] = React.useState(false);
  return (
    <Card className="flex-row items-center">
      <View className="flex-1">
        <Text weight="semibold">Andrés Gómez · 10:30</Text>
        <Text variant="caption">{isPinned ? "Fijada: no se mueve al reacomodar" : "Se puede mover al reacomodar"}</Text>
      </View>
      <Toggle icon="flag" aria-label="Fijar la cita" pressed={isPinned} onPressedChange={setIsPinned} />
    </Card>
  );
}

function AppointmentChips() {
  const [on, setOn] = React.useState<readonly string[]>(["Mis citas"]);
  return (
    <View className="flex-row gap-2">
      {["Mis citas", "Sin confirmar"].map((name) => (
        <Chip key={name} selected={on.includes(name)} onPress={() => setOn(on.includes(name) ? on.filter((other) => other !== name) : [...on, name])}>{name}</Chip>
      ))}
    </View>
  );
}

function PriceChip() {
  const [isVisible, setIsVisible] = React.useState(true);
  return <Chip selected={isVisible} onPress={() => setIsVisible(!isVisible)}>Ver precios</Chip>;
}

function ViewToggle() {
  const [view, setView] = React.useState("dia");
  return <ToggleGroup type="single" aria-label="Vista de la agenda" options={VIEWS} value={view} onValueChange={setView} />;
}

function ExtrasToggle() {
  const [extras, setExtras] = React.useState<string[]>(["wash"]);
  return (
    <ToggleGroup
      type="multiple"
      aria-label="Extras del corte"
      options={[{ value: "wash", label: "Lavado" }, { value: "towel", label: "Toalla" }, { value: "brows", label: "Cejas" }]}
      value={extras}
      onValueChange={setExtras}
    />
  );
}

function WorkingDays() {
  const [days, setDays] = React.useState<string[]>(["lun", "mar", "mie", "jue", "vie"]);
  return <ToggleGroup type="multiple" aria-label="Días que trabaja" options={DAYS} value={days} onValueChange={setDays} />;
}

function MilestoneToggle() {
  const [audience, setAudience] = React.useState("all");
  const [chosen, setChosen] = React.useState<string[]>(["3m", "1a"]);
  return (
    <View className="gap-stack">
      <Field label="Avisar a"><SegmentedControl accessibilityLabel="Avisar a" options={[{ value: "all", label: "Todos" }, { value: "vip", label: "Frecuentes" }]} value={audience} onChange={setAudience} /></Field>
      <Field label="Hitos que se celebran"><ToggleGroup type="multiple" aria-label="Hitos que se celebran" options={MILESTONES} value={chosen} onValueChange={setChosen} /></Field>
    </View>
  );
}

function RemovableAlert() {
  const [isOpen, setIsOpen] = React.useState(true);
  if (!isOpen) return <Button variant="ghost" onPress={() => setIsOpen(true)}>Mostrar de nuevo</Button>;
  return (
    <Alert
      tone="info"
      title="Hay una versión nueva"
      action={<Button size="sm" variant="outline" onPress={() => setIsOpen(false)}>Entendido</Button>}
    >
      Actualiza la app para ver los últimos informes.
    </Alert>
  );
}

function SelectableCards() {
  const [plan, setPlan] = React.useState("cabina");
  return (
    <View className="gap-stack">
      {[["silla", "Silla", "Un barbero"], ["cabina", "Cabina", "Hasta cinco barberos"]].map(([id, name, detail]) => (
        <Card key={id} onPress={() => setPlan(id)} accessibilityLabel={name} className={plan === id ? "border-primary" : undefined}>
          <Text weight="semibold">{name}</Text>
          <Text variant="caption">{detail}</Text>
        </Card>
      ))}
    </View>
  );
}

export const UI_SCENES = defineScenes({
  alert: {
    tipos: {
      default: { skip: "En la app el aviso siempre lleva tono." },
      info: { render: () => <Alert tone="info" title="Nuevo horario de festivos">El 25 de diciembre la sucursal abre de 9 a 13.</Alert> },
      success: { render: () => <Alert tone="positive" title="Nómina enviada">Los 8 barberos ya tienen su comprobante.</Alert> },
      warning: { render: () => <Alert tone="warning" title="Quedan 3 citas sin confirmar">Mañana antes de las 11.</Alert> },
      destructive: { render: () => <Alert tone="negative" title="No se pudo enviar el SMS">El número de Andrés no es válido.</Alert> },
    },
    casos: {
      "no-icon": { skip: "En la app el icono siempre va: dice el tono sin depender del color." },
      dismissible: { label: "Con acción", note: "El botón va debajo del texto, donde llega el dedo.", render: () => <RemovableAlert /> },
    },
    estados: {
      failed: { render: () => <Alert tone="negative" title="No se pudo cobrar" action={<Button size="sm" variant="outline" onPress={() => toast("Cobrando de nuevo…")}>Intentar de nuevo</Button>}>Revisa la conexión.</Alert> },
      retrying: { render: () => <Alert tone="negative" title="No se pudo cobrar" action={<Button size="sm" variant="outline" loading loadingLabel="Cobrando…">Intentar de nuevo</Button>}>Revisa la conexión.</Alert> },
      solved: { render: () => <Alert tone="positive" title="Cobro registrado">$45.000 con tarjeta.</Alert> },
    },
  },
  badge: {
    tipos: {
      positive: { hug: true, render: () => <Badge variant="positive">Atendido</Badge> },
      info: { hug: true, render: () => <Badge variant="info">Confirmada</Badge> },
      warning: { hug: true, render: () => <Badge variant="warning">Llega tarde</Badge> },
      negative: { hug: true, render: () => <Badge variant="negative">No vino</Badge> },
      default: { hug: true, render: () => <Badge>Nuevo</Badge> },
      secondary: { hug: true, render: () => <Badge variant="secondary">Barba</Badge> },
      outline: { hug: true, render: () => <Badge variant="outline">45 min</Badge> },
      neutral: { hug: true, render: () => <Badge variant="neutral">Archivado</Badge> },
    },
    casos: {
      "with-icon": { hug: true, note: "El icono va delante, en talla xs.", render: () => <Badge variant="warning" icon={<ThemaIcon name="clock" size="xs" tone="warning" />}>Llega tarde</Badge> },
      count: { hug: true, render: () => <Badge variant="secondary">3</Badge> },
      link: { skip: "En la app una etiqueta no se toca: para eso está Chip." },
    },
  },
  card: {
    tipos: {
      metric: {
        render: () => (
          <Card>
            <Text variant="caption">Ingresos de hoy</Text>
            <Text size="xl" weight="bold" tabular>$540.000</Text>
            <View className="flex-row"><Badge variant="positive">+12 % vs. ayer</Badge></View>
          </Card>
        ),
      },
      action: {
        render: () => (
          <Card>
            <Text weight="semibold">3 citas sin confirmar</Text>
            <Text variant="muted">Mañana antes de las 11. Un recordatorio suele bastar.</Text>
            <Button size="sm" onPress={() => toast.success("Recordatorio enviado a 3 clientes")}>Enviar recordatorio</Button>
            <Button size="sm" variant="ghost" onPress={() => toast("Abre las citas sin confirmar")}>Ver citas</Button>
          </Card>
        ),
      },
      media: {
        render: () => (
          <Card className="gap-0 overflow-hidden p-0">
            <Image source={{ uri: FADE_PHOTO }} accessibilityLabel="Fade" contentFit="cover" style={{ width: "100%", height: 120 }} />
            <View className="gap-1 p-card">
              <Text weight="semibold">Fade</Text>
              <Text variant="caption">45 min</Text>
              <Text weight="semibold" tabular>$35.000</Text>
            </View>
          </Card>
        ),
      },
    },
    casos: {
      selectable: { render: () => <SelectableCards /> },
      stat: {
        render: () => (
          <Card>
            <View className="flex-row items-center justify-between">
              <Text variant="caption">Clientes activos</Text>
              <ThemaIcon name="users" size="sm" tone="muted" />
            </View>
            <Text size="xl" weight="bold" tabular>1.284</Text>
            <Text variant="caption" tone="positive">+12 % frente al mes anterior</Text>
          </Card>
        ),
      },
      form: {
        note: "El campo dentro de la tarjeta y la acción debajo, a lo ancho.",
        render: () => (
          <Card>
            <Text weight="semibold">Crear equipo</Text>
            <Field label="Nombre" description="Podrás invitar personas después.">
              <Input placeholder="Ventas LATAM" />
            </Field>
            <Button fullWidth onPress={() => toast.success("Equipo creado")}>Crear</Button>
          </Card>
        ),
      },
      link: {
        render: () => (
          <Card>
            <Text weight="semibold">Reporte semanal</Text>
            <Text variant="muted">Generado el lunes a las 8:00.</Text>
            <Button variant="link" className="self-start px-0" onPress={() => toast("Abre el reporte")}>Abrir reporte</Button>
          </Card>
        ),
      },
    },
    estados: {
      "card-rest": { render: () => <Card onPress={() => toast("Abre la cita de Andrés")}><Text weight="semibold">Andrés Gómez</Text><Text variant="caption">Corte y barba · 10:30</Text></Card> },
      "card-hover": { skip: "Con el dedo no hay «encima»: la tarjeta responde al pulsarla." },
      "card-picked": { note: "Borde primario; el lector dice que está elegida.", render: () => <Live start={true}>{(value, setValue) => <Card onPress={() => setValue(!value)} className={value ? "border-primary" : undefined}><Text weight="semibold">Andrés Gómez</Text><Text variant="caption">Corte y barba · 10:30</Text></Card>}</Live> },
    },
  },
  accordion: {
    tipos: {
      single: { render: () => <Accordion items={FAQ} defaultOpen={["cancelar"]} /> },
      multiple: { render: () => <Accordion type="multiple" items={FAQ} defaultOpen={["cancelar", "tarde"]} /> },
    },
    casos: {
      single: { note: "Es lo normal en el teléfono, que tiene poco alto. Tocar la abierta la cierra.", render: () => <Accordion items={FAQ} defaultOpen={["pago"]} /> },
      multiple: { note: "Cada sección se abre y se cierra sola.", render: () => <Accordion type="multiple" items={SECTIONS} defaultOpen={["horario", "pagos"]} /> },
      controlled: { note: "El estado vive fuera, en cada Collapsible: sirve para «Abrir todo».", render: () => <ControlledSections /> },
    },
    estados: {
      "accordion-closed": { note: "El título y su resumen: se decide sin abrir.", render: () => <Accordion items={SECTIONS} /> },
      "accordion-open": { note: "El contenido aparece debajo y la flecha gira.", render: () => <Accordion items={SECTIONS} defaultOpen={["horario"]} /> },
      "activity-closed": { label: "Actividad, cerrada", note: "Cerrada, dice cuántas quedan sin revisar.", render: () => <Accordion items={ACTIVITY} /> },
      "activity-open": { label: "Actividad, abierta", note: "Lo de hoy, lo más reciente arriba.", render: () => <Accordion items={ACTIVITY} defaultOpen={["hoy"]} /> },
      "accordion-disabled": { skip: "En la app una sección que no aplica no se pone." },
    },
  },
  "alert-dialog": {
    tipos: {
      destructive: { skip: "Es la alerta del sistema: solo se ve en el teléfono." },
      confirm: { skip: "Es la alerta del sistema: solo se ve en el teléfono." },
      media: { skip: "La alerta del sistema no lleva icono." },
      sm: { skip: "La alerta del sistema tiene un solo tamaño." },
    },
    casos: {
      confirm: { hug: true, note: "Abre la alerta del sistema, en el centro y con el verbo en rojo.", render: () => <ConfirmDelete /> },
      "media-sm": { skip: "La alerta del sistema no lleva icono ni cambia de tamaño." },
      async: { hug: true, label: "Confirmar y esperar", note: "La alerta se cierra al confirmar; la espera se ve en el botón.", render: () => <ConfirmThenWait /> },
    },
  },
  avatar: {
    tipos: {
      photo: { hug: true, render: () => <Avatar size="lg" name="Daniela Osorio" src={DANIELA_PHOTO} /> },
      initials: { hug: true, render: () => <Avatar size="lg" name="Julián Mora" /> },
      badge: { skip: "En la app el avatar no lleva punto: el estado se dice con texto al lado." },
      group: { skip: "En la app no hay grupo de avatares: las personas van en una lista." },
    },
    casos: {
      fallback: {
        hug: true,
        note: "Sin foto, o si falla al cargar, salen las iniciales. El nombre siempre llega al lector.",
        render: () => (
          <View className="flex-row items-end gap-3">
            <Avatar size="sm" name="Mateo Ruiz" src={null} />
            <Avatar name="Daniela Osorio" src={null} />
            <Avatar size="lg" name="Hernán Moreno" src={null} />
          </View>
        ),
      },
      badge: { skip: "En la app el avatar no lleva punto: el estado se dice con texto al lado." },
      group: { skip: "En la app no hay grupo de avatares: las personas van en una lista." },
    },
    estados: {
      photo: { hug: true, render: () => <Avatar size="lg" name="Mateo Ruiz" src={MATEO_PHOTO} /> },
      initials: { hug: true, render: () => <Avatar size="lg" name="Julián Mora" /> },
      online: { skip: "En la app el avatar no lleva punto: el estado se dice con texto al lado." },
    },
  },
  "border-beam": {
    tipos: {
      "border-beam-brand": {
        note: "El uso normal: sin colores propios, usa los de la marca en claro y en oscuro.",
        render: () => (
          <View className="gap-1 rounded-2xl bg-card p-card">
            <Text weight="semibold">Plan Barbería</Text>
            <Text variant="muted">El que más eligen las barberías de 2 sucursales.</Text>
            <BorderBeam radius={16} />
          </View>
        ),
      },
      "border-beam-default": { skip: "En la app el haz por defecto ya lleva los colores de la marca." },
      "border-beam-slow": {
        render: () => (
          <View className="gap-1 rounded-2xl bg-card p-card">
            <Text weight="semibold">Cierre del mes</Text>
            <Text variant="muted">Tu resumen está listo.</Text>
            <BorderBeam radius={16} duration={20} />
          </View>
        ),
      },
      "border-beam-double": {
        render: () => (
          <View className="gap-1 rounded-2xl bg-card p-card">
            <Text weight="semibold">Barberlytics 3.0</Text>
            <Text variant="muted">Lo nuevo, en una página.</Text>
            <BorderBeam radius={16} duration={12} />
            <BorderBeam radius={16} duration={12} delay={6} />
          </View>
        ),
      },
    },
    casos: {
      brand: {
        note: "Los colores salen del tema. El radio se pasa a mano: es el de la tarjeta.",
        render: () => (
          <View className="gap-1 rounded-2xl bg-card p-card">
            <Text weight="semibold">Clipper</Text>
            <Text variant="muted">Pregunta por tus citas o pide una idea para llenar el martes.</Text>
            <BorderBeam radius={16} />
          </View>
        ),
      },
      double: {
        render: () => (
          <View className="gap-1 rounded-2xl bg-card p-card">
            <Text weight="semibold">Plan Barbería</Text>
            <Text variant="muted">Un mes gratis si empiezas en diciembre.</Text>
            <BorderBeam radius={16} duration={12} />
            <BorderBeam radius={16} duration={12} delay={6} />
          </View>
        ),
      },
      toggle: { note: "Se pone y se quita sin mover nada alrededor.", render: () => <ToggledBeam /> },
    },
  },
  carousel: {
    tipos: {
      single: { render: () => <Carousel itemLabel="Trabajo">{WORKS.map((work) => <Work key={work.name} {...work} />)}</Carousel> },
      peek: { skip: "En la app se pasa una página entera; los puntos dicen que hay más." },
    },
    casos: {
      basic: { note: "Se pasa con el dedo. Tocar a un lado de los puntos también pasa una.", render: () => <Carousel itemLabel="Trabajo">{WORKS.map((work) => <Work key={work.name} {...work} />)}</Carousel> },
      multiple: { skip: "En el teléfono va una por página: dos no se ven bien." },
      api: { label: "Controlado", note: "Con index y onIndexChange, unos botones mueven las páginas igual que el dedo.", render: () => <ControlledCarousel /> },
      vertical: { skip: "En la app solo va de lado: en vertical se desplaza la pantalla." },
    },
  },
  checkbox: {
    tipos: {
      single: { render: () => <Checkbox label="Enviar recordatorio por SMS" defaultChecked /> },
      hint: { render: () => <Checkbox label="Cliente frecuente" description="Aparece primero en la búsqueda." defaultChecked /> },
      group: {
        note: "La de arriba queda parcial si solo hay algunas.",
        render: () => <SelectAllServices />,
      },
    },
    casos: {
      "with-label": { note: "Con label, la fila entera marca la casilla.", render: () => <Checkbox label="Acepta recibir promociones" description="Por SMS y correo. Puede darse de baja." /> },
      "select-all": { label: "Seleccionar todo", note: "La primera refleja el conjunto: vacía, parcial o completa.", render: () => <SelectAllServices /> },
    },
    estados: {
      off: { render: () => <Checkbox label="Cobrar anticipo" /> },
      on: { render: () => <Checkbox label="Cobrar anticipo" defaultChecked /> },
      mixed: { render: () => <Live<boolean | "indeterminate"> start="indeterminate">{(value, setValue) => <Checkbox label="Todos los servicios" checked={value} onCheckedChange={setValue} />}</Live> },
      disabled: { render: () => <Checkbox label="Cobrar anticipo" disabled /> },
    },
  },
  "dropdown-menu": {
    tipos: {
      actions: {
        note: "Las opciones suben en una hoja. Un submenú abre otra; la destructiva va al final.",
        render: () => (
          <SheetPhone
            title="Cita de Andrés"
            items={[
              { id: "reschedule", label: "Reagendar" },
              { id: "notify", label: "Avisar", children: [{ id: "sms", label: "Por SMS" }] },
              { id: "cancel", label: "Cancelar la cita", destructive: true },
            ]}
          />
        ),
      },
      checkbox: {
        note: "Varias a la vez: qué datos ver. Las que están puestas llevan la marca.",
        render: () => (
          <SheetPhone
            title="Mostrar en la lista"
            items={[
              { id: "phone", label: "Celular", checked: true },
              { id: "visit", label: "Última visita", checked: true },
              { id: "barber", label: "Barbero" },
            ]}
          />
        ),
      },
      radio: {
        render: () => (
          <SheetPhone
            title="Ordenar por"
            items={[
              { id: "recent", label: "Más recientes", checked: true },
              { id: "name", label: "Nombre" },
              { id: "visits", label: "Más visitas" },
            ]}
          />
        ),
      },
    },
    casos: {
      account: { label: "Acciones de una cita", note: "El «⋯» de la fila abre las opciones; «Avisar» abre un segundo nivel.", render: () => <AppointmentMenu /> },
      checkbox: { note: "Cada toque pone o quita una y cierra la hoja.", render: () => <VisibleDataMenu /> },
      radio: { label: "Opción única", note: "Una sola activa; la fila dice cuál es.", render: () => <SortMenu /> },
    },
    estados: {
      "menu-rest": { render: () => <SheetPhone title="Cita de Andrés" items={[{ id: "reschedule", label: "Reagendar" }, { id: "charge", label: "Cobrar" }, { id: "note", label: "Agregar nota" }]} /> },
      "menu-focus": { skip: "Con el dedo no hay foco: la opción responde al tocarla." },
      "menu-disabled": {
        note: "Una cita ya cobrada no se reagenda: la opción se ve atenuada y no responde.",
        render: () => <SheetPhone title="Cita cobrada" items={[{ id: "reschedule", label: "Reagendar", disabled: true }, { id: "receipt", label: "Enviar recibo" }, { id: "note", label: "Agregar nota" }]} />,
      },
    },
  },
  input: {
    tipos: {
      text: { note: "Nombres y textos cortos, con su etiqueta encima.", render: () => <Field label="Nombre"><Input placeholder="Nombre del cliente" /></Field> },
      tel: { note: "inputMode «tel» abre el teclado de números.", render: () => <Field label="Celular"><Input inputMode="tel" defaultValue="300 123 4567" /></Field> },
      search: { note: "La lupa va en leading; clearable suma el botón de borrar.", render: () => <Input inputMode="search" clearable leading={<ThemaIcon name="search" size="sm" tone="muted" />} placeholder="Buscar cliente" accessibilityLabel="Buscar cliente" /> },
      money: { note: "El signo va en prefix y el teclado trae decimales.", render: () => <Field label="Precio"><Input inputMode="decimal" prefix="$" defaultValue="45.000" /></Field> },
    },
    casos: {
      validated: { note: "Field pone la etiqueta, la ayuda y el error; el campo se marca solo.", render: () => <ValidatedEmail /> },
      "with-button": {
        note: "El botón va dentro del campo, al final.",
        render: () => <Input inputMode="search" placeholder="Buscar servicio" accessibilityLabel="Buscar servicio" trailing={<Button size="sm" onPress={() => toast("Buscando servicios…")}>Buscar</Button>} />,
      },
      disabled: {
        render: () => (
          <View className="gap-stack">
            <Field label="Código" disabled><Input placeholder="Se crea al guardar" /></Field>
            <Field label="Sucursal"><Input readOnly value="Centro" /></Field>
          </View>
        ),
      },
    },
    estados: {
      empty: { render: () => <Field label="Nombre"><Input placeholder="Andrés Gómez" /></Field> },
      filled: { render: () => <Field label="Nombre"><Input defaultValue="Andrés Gómez" /></Field> },
      focus: { skip: "El foco sale al tocar el campo, con el teclado del teléfono abierto." },
      error: { note: "El borde y el mensaje, en texto, debajo.", render: () => <Field label="Celular" error="Faltan números: son 10."><Input inputMode="tel" defaultValue="300 123" /></Field> },
      disabled: { render: () => <Field label="Nombre" disabled><Input defaultValue="Andrés Gómez" /></Field> },
    },
  },
  label: {
    tipos: {
      field: { note: "Encima del campo, a la izquierda. La pone Field.", render: () => <Field label="Nombre"><Input placeholder="Andrés Gómez" /></Field> },
      check: { note: "A la derecha de la casilla; toda la fila marca.", render: () => <Checkbox label="Enviar recordatorio por SMS" defaultChecked /> },
      switch: { note: "En filas de ajustes: el nombre a la izquierda y el interruptor al final.", render: () => <Live start={true}>{(value, setValue) => <Switch label="Agenda online" checked={value} onCheckedChange={setValue} />}</Live> },
      required: { note: "Un asterisco a la vista; el lector dice «obligatorio».", render: () => <Field label="Celular" description="Le llega el recordatorio de la cita." required><Input inputMode="tel" /></Field> },
    },
    casos: {
      input: { label: "Con un campo", note: "El patrón base. Tocar la etiqueta lleva al campo.", render: () => <Field label="Correo"><Input inputMode="email" placeholder="nombre@correo.com" /></Field> },
      checkbox: { label: "Con una casilla", note: "Tocar el texto también marca la casilla.", render: () => <Checkbox label="Recordar este teléfono" /> },
      switch: { label: "Con un interruptor", render: () => <NotificationsLabel /> },
      "peer-disabled": { note: "Si el control no se puede usar, su texto se atenúa con él.", render: () => <Checkbox label="Opción bloqueada por el dueño" disabled /> },
    },
    estados: {
      default: { hug: true, render: () => <Label>Celular</Label> },
      hint: { note: "La ayuda va debajo del campo y el lector la dice después del nombre.", render: () => <Field label="Celular" description="Ahí llega el recordatorio."><Input inputMode="tel" placeholder="300 123 4567" /></Field> },
      disabled: { note: "La etiqueta se atenúa con el control.", render: () => <Field label="Celular" disabled><Input inputMode="tel" defaultValue="300 123 4567" /></Field> },
    },
  },
  "moving-border-beam": {
    tipos: {
      "moving-border-beam-line": {
        label: "Trazo",
        note: "La única forma en la app: una luz que recorre el borde.",
        render: () => (
          <View className="flex-row items-center justify-center gap-2 rounded-[22px] bg-surface px-4 py-3">
            <ThemaIcon name="sparkles" size="sm" />
            <Text weight="medium">Resumir con IA</Text>
            <MovingBorderBeam radius={22} active />
          </View>
        ),
      },
      "moving-border-beam-glow": { skip: "En la app solo hay trazo: sirve igual en un botón y en una caja ancha." },
    },
    casos: {
      "icon-button": {
        hug: true,
        label: "Botón de icono",
        note: "El radio es la mitad del botón: el trazo sigue el círculo.",
        render: () => (
          <View>
            <Button size="icon" variant="outline" className="rounded-full" aria-label="Abrir Clipper" onPress={() => toast("Abre Clipper")}><ThemaIcon name="sparkles" size="sm" /></Button>
            <MovingBorderBeam radius={22} active />
          </View>
        ),
      },
      pill: {
        hug: true,
        label: "Píldora ancha",
        note: "Con borderWidth 2 el trazo se nota más.",
        render: () => (
          <View className="h-11 flex-row items-center gap-2 rounded-full bg-surface px-5">
            <ThemaIcon name="sparkles" size="sm" />
            <Text size="sm" weight="medium">Resumir el día</Text>
            <MovingBorderBeam radius={22} borderWidth={2} duration={5000} active />
          </View>
        ),
      },
      card: {
        note: "Una vuelta más lenta para una superficie grande. Los colores son los de Clipper.",
        render: () => (
          <View className="gap-1 rounded-2xl bg-card p-card">
            <Text weight="semibold">Clipper prepara tu resumen</Text>
            <Text variant="muted">Citas, caja y quién no ha vuelto.</Text>
            <MovingBorderBeam radius={16} duration={9000} active />
          </View>
        ),
      },
    },
    estados: {
      idle: {
        label: "En reposo",
        note: "Quieto: un borde con los colores de Clipper.",
        render: () => (
          <View className="rounded-[22px] bg-surface px-4 py-3">
            <Text tone="muted">Pregunta lo que quieras</Text>
            <MovingBorderBeam radius={22} />
          </View>
        ),
      },
      working: {
        render: () => (
          <View className="rounded-[22px] bg-surface px-4 py-3">
            <Text tone="muted">Resumiendo tu día…</Text>
            <MovingBorderBeam radius={22} active duration={1800} />
          </View>
        ),
      },
      done: { render: () => <View className="rounded-[22px] bg-surface px-4 py-3"><Text>Hoy atendiste 14 citas.</Text></View> },
    },
  },
  popover: {
    tipos: {
      header: { hug: true, label: "Con título", note: "En el teléfono no hay globo: sube una hoja con su título y lo que se ajusta.", render: () => <DurationSheet /> },
      info: { hug: true, note: "El dato abre una hoja con su porqué.", render: () => <PriceExplanation /> },
      end: { skip: "La hoja ocupa todo el ancho: no se alinea con el botón." },
    },
    casos: {
      form: { hug: true, label: "Formulario corto", note: "Un par de campos en una hoja a media altura.", render: () => <ServiceFormSheet /> },
      controlled: { hug: true, label: "Con un botón que cierra", note: "El botón del pie hace la acción y vuelve.", render: () => <ArchiveSheet /> },
      detail: { note: "Tocar la fila sube la hoja con las partes del cobro.", render: () => <PriceDetail /> },
    },
  },
  progress: {
    tipos: {
      "progress-primary": { render: () => <View className="gap-2"><View className="flex-row justify-between"><Text size="sm">Marca</Text><Text size="sm" tabular>62 %</Text></View><Progress value={62} label="Marca" /></View> },
      "progress-success": { skip: "En la app la barra es siempre del color de la marca; el resultado se dice en texto." },
      "progress-warning": { skip: "En la app la barra es siempre del color de la marca; el aviso se dice en texto." },
      "progress-destructive": { skip: "En la app la barra es siempre del color de la marca; el aviso se dice en texto." },
    },
    casos: {
      colors: {
        hug: true,
        label: "Con color, el anillo",
        note: "La barra no cambia de color. Si el color dice algo, usa ProgressRing.",
        render: () => (
          <View className="flex-row items-center gap-5">
            <ProgressRing value={100} color="success" size="lg" label="Meta cumplida"><Text size="xs" weight="semibold" tabular>100 %</Text></ProgressRing>
            <ProgressRing value={38} color="warning" size="lg" label="Meta del mes"><Text size="xs" weight="semibold" tabular>38 %</Text></ProgressRing>
            <ProgressRing value={95} color="destructive" size="lg" label="SMS del plan"><Text size="xs" weight="semibold" tabular>95 %</Text></ProgressRing>
          </View>
        ),
      },
      simulated: {
        label: "Una subida",
        note: "La cifra va al lado: la barra sola no dice cuánto falta.",
        render: () => (
          <View className="gap-2">
            <View className="flex-row justify-between">
              <Text size="sm">Subiendo clientes.csv</Text>
              <Text size="sm" tone="muted" tabular>45 %</Text>
            </View>
            <Progress value={45} label="Subiendo clientes.csv" />
          </View>
        ),
      },
      labelled: {
        note: "Un texto encima dice de qué es la barra y cuánto queda.",
        render: () => (
          <View className="gap-2">
            <View className="flex-row justify-between">
              <Text size="sm" weight="medium">SMS del mes</Text>
              <Text size="sm" tone="secondary" tabular>184 de 250</Text>
            </View>
            <Progress value={74} label="SMS del mes" />
          </View>
        ),
      },
    },
    estados: {
      "progress-empty": {
        render: () => (
          <View className="gap-2">
            <Text variant="muted" tabular>0 de 5 pasos</Text>
            <Progress value={0} label="Configuración" />
          </View>
        ),
      },
      "progress-running": {
        render: () => (
          <View className="gap-2">
            <Text variant="muted" tabular>3 de 5 pasos</Text>
            <Progress value={60} label="Configuración" />
          </View>
        ),
      },
      "progress-done": {
        note: "La barra se llena y la frase cambia.",
        render: () => (
          <View className="gap-2">
            <Text variant="muted">Tu sucursal está lista</Text>
            <Progress value={100} label="Configuración" />
          </View>
        ),
      },
    },
  },
  "radio-group": {
    tipos: {
      list: { note: "Una debajo de otra; la fila entera se toca.", render: () => <RadioGroup aria-label="Cómo avisar" defaultValue="sms" options={REMINDERS.slice(0, 2)} /> },
      hint: { render: () => <RadioGroup aria-label="Cómo avisar" defaultValue="none" options={REMINDERS_EXPLAINED} /> },
      inline: { skip: "En la app siempre va en vertical; dos o tres opciones cortas van en SegmentedControl." },
      cards: { note: "Con CardSelection la tarjeta se toca entera.", render: () => <Live start="card">{(value, setValue) => <CardSelection aria-label="Cómo paga" options={PAYMENTS} value={value} onChange={setValue} />}</Live> },
    },
    casos: {
      controlled: { note: "Con value y onValueChange, la elección vive fuera.", render: () => <ReminderChoice /> },
      cards: { note: "CardSelection: cada opción es una tarjeta con su explicación.", render: () => <PaymentCards /> },
      "disabled-item": {
        render: () => <RadioGroup aria-label="Cómo paga" defaultValue="cash" options={[{ value: "cash", label: "Efectivo" }, { value: "online", label: "En línea", description: "Conecta primero tu cuenta de pagos.", disabled: true }]} />,
      },
    },
    estados: {
      empty: { render: () => <RadioGroup aria-label="Cómo avisar" options={REMINDERS} /> },
      picked: { render: () => <RadioGroup aria-label="Cómo avisar" defaultValue="email" options={REMINDERS} /> },
      error: { note: "El mensaje va debajo del grupo, con Field.", render: () => <Live<string | undefined> start={undefined}>{(value, setValue) => <Field label="Cómo avisar" error={value ? undefined : "Elige una opción para seguir."}><RadioGroup aria-label="Cómo avisar" options={REMINDERS} value={value} onValueChange={setValue} /></Field>}</Live> },
      disabled: { render: () => <RadioGroup aria-label="Cómo avisar" defaultValue="sms" options={REMINDERS} disabled /> },
    },
  },
  select: {
    tipos: {
      simple: { note: "Hasta siete opciones de solo texto, abre el menú del teléfono.", render: () => <Live<string | null> start="mateo">{(value, setValue) => <Field label="Barbero"><Select options={BARBERS} value={value} onValueChange={setValue} /></Field>}</Live> },
      groups: { note: "Con section en cada opción, abre una pantalla con títulos por sucursal.", render: () => <Live<string | null> start="daniela">{(value, setValue) => <Field label="Barbero"><Select options={BARBERS_BY_BRANCH} value={value} onValueChange={setValue} /></Field>}</Live> },
      placeholder: { note: "El texto invita a elegir; no hay opción por defecto.", render: () => <Live<string | null> start={null}>{(value, setValue) => <Field label="Servicio"><Select options={SERVICE_OPTIONS} value={value} onValueChange={setValue} placeholder="Elige un servicio" /></Field>}</Live> },
    },
    casos: {
      controlled: { label: "Controlado con etiqueta", note: "La etiqueta de Field es también el título del menú.", render: () => <BarberSelect /> },
      groups: { label: "Con grupos", note: "Toca el campo: la lista abre en su pantalla, con un título por sucursal.", render: () => <BranchSelect /> },
      popper: { label: "Con una opción que no aplica", note: "En la hoja, la opción deshabilitada se ve atenuada. La ayuda dice por qué.", render: () => <TemplateSelect /> },
    },
    estados: {
      empty: { note: "El texto invita a elegir.", render: () => <Live<string | null> start={null}>{(value, setValue) => <Field label="Barbero"><Select options={BARBERS} value={value} onValueChange={setValue} placeholder="Elige un barbero" /></Field>}</Live> },
      picked: { render: () => <Live<string | null> start="daniela">{(value, setValue) => <Field label="Barbero"><Select options={BARBERS} value={value} onValueChange={setValue} /></Field>}</Live> },
      error: { render: () => <Live<string | null> start={null}>{(value, setValue) => <Field label="Barbero" error={value ? undefined : "Elige quién atiende la cita."}><Select options={BARBERS} value={value} onValueChange={setValue} placeholder="Elige un barbero" /></Field>}</Live> },
      disabled: { render: () => <Field label="Barbero" disabled><Select options={BARBERS} value="daniela" /></Field> },
    },
  },
  separator: {
    tipos: {
      horizontal: {
        render: () => (
          <View className="gap-3">
            <Text tone="muted">Corte + barba</Text>
            <Separator />
            <Text weight="semibold" tabular>Total $45.000</Text>
          </View>
        ),
      },
      vertical: {
        hug: true,
        render: () => (
          <View className="h-6 flex-row items-center gap-3">
            <Text size="sm">45 min</Text>
            <Separator vertical />
            <Text size="sm">Mateo</Text>
            <Separator vertical />
            <Text size="sm">Sede Centro</Text>
          </View>
        ),
      },
    },
    casos: {
      section: {
        render: () => (
          <View className="gap-3">
            <View>
              <Text weight="semibold">Andrés Gómez</Text>
              <Text variant="caption">Corte y barba · 10:30</Text>
            </View>
            <Separator />
            <Text variant="muted">Prefiere tijera arriba y degradado bajo.</Text>
          </View>
        ),
      },
      inline: {
        hug: true,
        note: "La vertical toma el alto de la fila: la fila necesita un alto.",
        render: () => (
          <View className="h-6 flex-row items-center gap-3">
            <Text size="sm">14 visitas</Text>
            <Separator vertical />
            <Text size="sm">2 faltas</Text>
            <Separator vertical />
            <Text size="sm">Desde 2024</Text>
          </View>
        ),
      },
    },
  },
  skeleton: {
    tipos: {
      "skeleton-list": { render: () => <LoadingRegion><SkeletonRow /><SkeletonRow /><SkeletonRow /></LoadingRegion> },
      "skeleton-metric": { note: "El título ya se sabe; solo espera el número.", render: () => <MetricCard label="Ingresos de hoy" value={null} icon="cashRegister" loading /> },
      "skeleton-chart": { note: "La gráfica espera con su forma: barras, línea o dona.", render: () => <BarChart title="Citas por día" seriesName="Citas" data={[]} height={140} loading /> },
      "skeleton-table": { skip: "En el teléfono no hay tablas: una tabla es una lista." },
    },
    casos: {
      profile: {
        render: () => (
          <View className="flex-row items-center gap-3">
            <Skeleton circle height={40} />
            <View className="flex-1 gap-2">
              <Skeleton width="66%" height={16} />
              <Skeleton width="40%" height={12} />
            </View>
          </View>
        ),
      },
      metrics: {
        note: "MetricRow con loading conserva los títulos y solo espera los números.",
        render: () => <MetricRow label="Hoy" loading items={[{ label: "Citas", icon: "calendar" }, { label: "Caja", icon: "wallet" }]} />,
      },
      charts: {
        note: "Las gráficas lo ponen solas con loading; loadingShape cambia la silueta.",
        render: () => (
          <View className="gap-stack">
            <ChartCard title="Citas por día" height={96} loading loadingShape="bar" />
            <ChartCard title="Ventas del mes" height={96} loading loadingShape="line" />
            <ChartCard title="Cómo pagan" height={96} loading loadingShape="donut" />
          </View>
        ),
      },
      table: {
        label: "Lista con filtros",
        note: "Lo que en la web es una tabla: la fila de filtros y las filas.",
        render: () => <LoadingRegion className="gap-3"><SkeletonFilterRow /><View><SkeletonRow /><SkeletonRow /><SkeletonRow /></View></LoadingRegion>,
      },
      "list-panel": { label: "Hoja con pestañas", note: "SkeletonTabbedDrawer: las pestañas y las filas de una hoja.", render: () => <SkeletonTabbedDrawer tabs={2} rows={3} /> },
      detail: { note: "Una tarjeta de la ficha: el título ya se sabe y solo espera lo de dentro.", render: () => <InfoCardSkeleton title="Preferencias" description="Cómo le gusta el corte" rows={3} /> },
      page: { label: "Pantalla", note: "Lo que espera atención, los filtros y la lista.", render: () => <View className="gap-stack"><SkeletonAttentionCenter /><SkeletonFilterRow /><View><SkeletonRow /><SkeletonRow /></View></View> },
      swap: { render: () => <SwapSkeleton /> },
    },
    estados: {
      "skeleton-loading": { render: () => <LoadingRegion><SkeletonRow /><SkeletonRow /><SkeletonRow /></LoadingRegion> },
      "skeleton-ready": { render: () => <View><ClientRow /><ClientRow /><ClientRow /></View> },
    },
  },
  switch: {
    tipos: {
      inline: { note: "El nombre a la izquierda y el interruptor al final.", render: () => <Live start={true}>{(value, setValue) => <Switch label="Agenda online" checked={value} onCheckedChange={setValue} />}</Live> },
      row: { note: "En Configuración: el nombre, su ayuda y el interruptor al final.", render: () => <SettingsBlock title="Mensajes"><Live start={true}>{(value, setValue) => <SettingsSwitch label="Recordatorio 24 h antes" hint="Baja las ausencias." checked={value} onCheckedChange={setValue} />}</Live></SettingsBlock> },
      table: { label: "En una lista", note: "Sin label, con accessibilityLabel que dice de qué fila es.", render: () => <ListSection><ListItem title="Corte clásico" actions={<Live start={true}>{(value, setValue) => <Switch accessibilityLabel="Activar Corte clásico" checked={value} onCheckedChange={setValue} />}</Live>} /></ListSection> },
    },
    casos: {
      labelled: { note: "Tocar el texto también cambia el interruptor.", render: () => <OnlineSwitch /> },
      settings: { note: "Nombre, ayuda e interruptor al final. La fila entera se toca.", render: () => <PreferenceList /> },
      compact: { skip: "En la app el interruptor es el del sistema y tiene un solo tamaño." },
    },
    estados: {
      off: { render: () => <Live start={false}>{(value, setValue) => <Switch label="Agenda online" checked={value} onCheckedChange={setValue} />}</Live> },
      on: { note: "Con el color de la marca: está funcionando.", render: () => <Live start={true}>{(value, setValue) => <Switch label="Agenda online" checked={value} onCheckedChange={setValue} />}</Live> },
      disabled: { render: () => <Switch label="Agenda online" checked={false} disabled onCheckedChange={noop} /> },
    },
  },
  tabs: {
    tipos: {
      view: { render: () => <ViewTabs /> },
      page: { note: "Las secciones de una pantalla. Si caben, salen igual; si no, se deslizan con una raya debajo.", render: () => <ViewTabs /> },
    },
    casos: {
      view: { label: "Pocas pestañas", note: "Si caben, son el control segmentado del sistema.", render: () => <ViewTabs /> },
      page: { label: "Muchas pestañas", note: "Con más de cinco, la tira se desliza. La pieza lo decide sola.", render: () => <ClientTabs /> },
      controlled: { note: "Anterior y Siguiente cambian la pestaña igual que un toque.", render: () => <StepTabs /> },
    },
    estados: {
      active: { render: () => <Live start="semana">{(value, setValue) => <ThemaTabs accessibilityLabel="Vista de la agenda" tabs={VIEW_TABS} activeTabId={value} onTabChange={setValue} />}</Live> },
      focus: { skip: "El anillo es del teclado: con el dedo no sale." },
      disabled: { skip: "En la app una pestaña que aún no tiene datos no se muestra." },
    },
  },
  textarea: {
    tipos: {
      note: { render: () => <Field label="Notas"><Textarea placeholder="Alergias, preferencias, lo que el barbero debe saber" /></Field> },
      short: { note: "Una o dos frases: minRows baja la altura.", render: () => <Field label="Motivo de la cancelación"><Textarea minRows={2} defaultValue="El cliente tuvo un viaje." /></Field> },
      counter: { note: "Con maxLength, la cuenta sale debajo solo cuando quedan 20 letras: antes no estorba.", render: () => <Field label="Mensaje del SMS"><Textarea minRows={2} maxLength={160} defaultValue="Hola Santiago, te esperamos mañana a las 10:30 con Mateo." /></Field> },
    },
    casos: {
      "with-label": { render: () => <Field label="Notas internas" description="Solo las ve tu equipo."><Textarea placeholder="Lo que conviene recordar" /></Field> },
      counter: { label: "Con contador", note: "La cuenta aparece cuando quedan 20 letras y se pone roja al llegar al límite.", render: () => <SmsCounter /> },
      validation: { note: "El error sale al dejar el campo, no mientras se escribe.", render: () => <ValidatedReason /> },
      disabled: { render: () => <Field label="Nota de la cita" disabled><Textarea defaultValue="La cita ya se cobró: la nota no se puede cambiar." /></Field> },
    },
    estados: {
      empty: { render: () => <Field label="Nota"><Textarea placeholder="Alergias, preferencias…" /></Field> },
      filled: { render: () => <Field label="Nota"><Textarea defaultValue="Degradado bajo, tijera arriba. Sin máquina en la nuca." /></Field> },
      error: { render: () => <Field label="Motivo" error="Escribe por qué se cancela."><Textarea minRows={2} /></Field> },
      disabled: { render: () => <Field label="Nota" disabled><Textarea defaultValue="Degradado bajo, tijera arriba." /></Field> },
    },
  },
  "barberlytics-logo": {
    tipos: {
      "barberlytics-logo-wordmark": { hug: true, note: "El nombre completo: la entrada a la app y «Acerca de».", render: () => <BarberlyticsLogo /> },
      "barberlytics-logo-mark": { hug: true, note: "La flecha sola: donde el nombre no cabe.", render: () => <BarberlyticsLogo variant="mark" /> },
      "barberlytics-logo-ai": { hug: true, render: () => <BarberlyticsLogo gradient="ai" /> },
      "barberlytics-logo-mono": { hug: true, note: "Recibos y fondos propios: sin gradiente.", render: () => <BarberlyticsLogo gradient="mono" /> },
    },
    casos: {
      gradients: {
        hug: true,
        render: () => (
          <View className="gap-4">
            <BarberlyticsLogo />
            <BarberlyticsLogo gradient="ai" />
            <BarberlyticsLogo gradient="mono" />
          </View>
        ),
      },
      mark: {
        hug: true,
        note: "Cambia solo height; el ancho sale de la proporción.",
        render: () => (
          <View className="flex-row items-end gap-4">
            <BarberlyticsLogo variant="mark" height={16} />
            <BarberlyticsLogo variant="mark" height={24} />
            <BarberlyticsLogo variant="mark" height={32} />
            <BarberlyticsLogo variant="mark" height={48} />
          </View>
        ),
      },
      chrome: { label: "Sobre un fondo oscuro", note: "Con color, «Barber» toma el del texto de ese fondo.", render: () => <LogoOnNav /> },
    },
  },
  collapsible: {
    tipos: {
      block: { note: "Una fila con la cuenta a la derecha: filtros, opciones avanzadas.", render: () => <Card className="py-0"><Collapsible title="Filtros" summary="2"><View className="flex-row flex-wrap gap-2"><Badge variant="outline">Barbero: Mateo</Badge><Badge variant="outline">Solo confirmadas</Badge></View></Collapsible></Card> },
      more: {
        render: () => (
          <Card className="gap-0">
            <Text weight="semibold">Notas de Carlos Rojas</Text>
            <Text variant="caption">Última visita: hace 3 semanas</Text>
            <Text className="pt-3">Prefiere degradado bajo</Text>
            <Collapsible title="Ver 2 notas más"><View className="gap-2"><Text>Alérgico a la cera</Text><Text>Trae foto de referencia</Text></View></Collapsible>
          </Card>
        ),
      },
    },
    casos: {
      "more-details": { note: "Con open y onOpenChange, el título cambia al abrir.", render: () => <MoreDetails /> },
      "collapsed-list": {
        note: "El primero queda fuera para que siempre se vea; el resto se abre al tocar.",
        render: () => (
          <Card className="gap-0">
            <Text>Corte clásico</Text>
            <Collapsible title="Ver 2 servicios más">
              <View className="gap-3">
                <Text>Barba</Text>
                <Text>Afeitado con toalla</Text>
              </View>
            </Collapsible>
          </Card>
        ),
      },
      "advanced-filters": {
        label: "Abierto por defecto",
        note: "La fila entera se toca. Cerrado, el resumen dice cuántos filtros hay.",
        render: () => (
          <Card className="py-0">
            <Collapsible title="Filtros avanzados" summary="2 puestos" defaultOpen>
              <Checkbox label="Solo con correo" defaultChecked />
              <Checkbox label="Vino este mes" defaultChecked />
            </Collapsible>
          </Card>
        ),
      },
    },
    estados: {
      closed: { note: "La fila dice cuánto hay dentro.", render: () => <Card className="py-0"><Collapsible title="Notas del barbero" summary="2"><Text variant="muted">Degradado bajo, tijera arriba.</Text></Collapsible></Card> },
      open: { note: "La flecha gira y el contenido aparece debajo.", render: () => <Card className="py-0"><Collapsible title="Notas del barbero" summary="2" defaultOpen><Text variant="muted">Degradado bajo, tijera arriba.</Text></Collapsible></Card> },
    },
  },
  "context-menu": {
    tipos: {
      actions: {
        note: "Lo que se hace con ese hueco. Sale al mantenerlo pulsado.",
        render: () => (
          <SheetPhone
            title="Hoy, 11:30"
            items={[
              { id: "new", label: "Nueva cita aquí" },
              { id: "block", label: "Bloquear la hora" },
              { id: "paste", label: "Mover una cita aquí" },
            ]}
          />
        ),
      },
      checkbox: {
        render: () => (
          <SheetPhone
            title="Hoy, 11:30"
            items={[
              { id: "new", label: "Nueva cita aquí" },
              { id: "online", label: "Se puede reservar en línea", checked: true },
            ]}
          />
        ),
      },
    },
    casos: {
      "collaborator-row": { label: "Mantener pulsada una cita", note: "Es un atajo: las mismas acciones están también en la ficha.", render: () => <AppointmentPress /> },
      "columns-density": { label: "Con marcas", note: "Una opción que se pone y se quita, y dos de las que vale una sola.", render: () => <AgendaPress /> },
      "inset-and-disabled": { label: "Con una acción que no aplica", note: "En una cita ya cobrada, Reagendar se ve atenuada y no responde.", render: () => <PaidAppointmentPress /> },
    },
  },
  toggle: {
    tipos: {
      default: { hug: true, label: "Icono", note: "Sin borde. Puesto, toma el color de la marca.", render: () => <Live start={true}>{(value, setValue) => <Toggle icon="flag" aria-label="Fijar la cita" pressed={value} onPressedChange={setValue} />}</Live> },
      outline: { hug: true, label: "Con texto", note: "Con texto es un Chip: filtros sueltos encima de una lista.", render: () => <AppointmentChips /> },
    },
    casos: {
      formatting: { hug: true, label: "Varios iconos", note: "Cada uno se pone y se quita solo.", render: () => <IconToggles /> },
      controlled: { label: "Fijar una cita", note: "La pantalla guarda el estado y cambia la línea de ayuda.", render: () => <PinnedAppointment /> },
      "outline-with-text": { hug: true, label: "Con texto", note: "Si va solo y lleva texto, usa Chip.", render: () => <PriceChip /> },
    },
    estados: {
      off: { hug: true, render: () => <Live start={false}>{(value, setValue) => <Toggle icon="flag" aria-label="Fijar la cita" pressed={value} onPressedChange={setValue} />}</Live> },
      on: { hug: true, note: "El fondo y el icono quedan marcados mientras vale.", render: () => <Live start={true}>{(value, setValue) => <Toggle icon="flag" aria-label="Fijar la cita" pressed={value} onPressedChange={setValue} />}</Live> },
      focus: { skip: "El anillo es del teclado: con el dedo no sale." },
      disabled: { hug: true, render: () => <Toggle icon="flag" aria-label="Fijar la cita" pressed={false} disabled onPressedChange={noop} /> },
    },
  },
  "toggle-group": {
    tipos: {
      single: { note: "Es el control segmentado del sistema: elegir una suelta la otra.", render: () => <Live start="dia">{(value, setValue) => <ToggleGroup type="single" aria-label="Vista de la agenda" options={VIEWS} value={value} onValueChange={setValue} />}</Live> },
      multiple: { note: "Una fila de chips: cada uno se pone y se quita solo.", render: () => <Live start={["lun", "mar", "jue"]}>{(value, setValue) => <ToggleGroup type="multiple" aria-label="Días que trabaja" options={DAYS} value={value} onValueChange={setValue} />}</Live> },
      segmented: { skip: "En la app «una opción» ya es el control segmentado." },
      icons: { skip: "En la app las opciones llevan texto; un icono suelto es Toggle." },
    },
    casos: {
      "single-view": { label: "Selector de vista", note: "Siempre queda una elegida: tocar la activa no la suelta.", render: () => <ViewToggle /> },
      "multiple-format": { label: "Varias a la vez", note: "El valor es la lista de las elegidas.", render: () => <ExtrasToggle /> },
      "working-days": { label: "Días que trabaja", note: "Siete chips de una letra caben en una fila.", render: () => <WorkingDays /> },
      "segmented-multiple": { label: "Junto a un segmentado", note: "Una sola va en el segmentado; varias, en chips. Si no caben, se deslizan.", render: () => <MilestoneToggle /> },
      disabled: { note: "disabled en el grupo bloquea todas las opciones.", render: () => <ToggleGroup type="single" aria-label="Vista de la agenda" options={VIEWS} value="semana" onValueChange={noop} disabled /> },
    },
    estados: {
      none: { render: () => <Live<string[]> start={[]}>{(value, setValue) => <ToggleGroup type="multiple" aria-label="Días que trabaja" options={DAYS} value={value} onValueChange={setValue} />}</Live> },
      some: { render: () => <Live start={["lun", "mie", "vie"]}>{(value, setValue) => <ToggleGroup type="multiple" aria-label="Días que trabaja" options={DAYS} value={value} onValueChange={setValue} />}</Live> },
      disabled: { render: () => <ToggleGroup type="single" aria-label="Vista de la agenda" options={VIEWS} value="dia" onValueChange={noop} disabled /> },
    },
  },
});
