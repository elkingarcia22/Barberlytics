import * as React from "react";
import { TextInput, View } from "react-native";

import { KeyboardFooter, Menu, useActionSheet, confirm } from "~/vaho/overlays";
import { Button, Spinner } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Accordion, Avatar, Badge, Card, Chip, Collapsible, IconTile, ProgressRing, SectionHeader, Separator, StatusBadge, Tag, type BadgeVariant } from "~/vaho/data-display";
import { ModuleScreen, ThemaTabs } from "~/vaho/navigation";
import { SegmentedControl } from "~/vaho/selection";
import { FORM_DEMOS, type DemoEntry, type DemoProps } from "./forms";
import { LIST_DEMOS } from "./lists";
import { Alert, EmptyState, Progress, Skeleton, SkeletonRow, toast } from "~/vaho/feedback";

/** Las demos de la app de piezas, por id de ficha. La doc las incrusta en la pestaña Móvil. */
function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-3">
      <Text variant="eyebrow">{title}</Text>
      <View className="flex-row flex-wrap items-center gap-3">{children}</View>
    </View>
  );
}

const BUTTON_VARIANTS = [
  { variant: "default", label: "Cobrar", note: "Lo principal de la pantalla: uno solo." },
  { variant: "outline", label: "Reagendar", note: "Lo segundo, al lado del principal." },
  { variant: "secondary", label: "Agregar nota", note: "Acciones de apoyo, sin competir." },
  { variant: "ghost", label: "Omitir", note: "Salidas y acciones de poco peso." },
  { variant: "destructive", label: "Cancelar la cita", note: "Lo que borra o deshace: en rojo." },
  { variant: "link", label: "Ver historial", note: "Ir a otra parte, dentro del texto." },
] as const;

const BUTTON_SIZES = [
  { size: "xs", label: "Mini", height: 28 },
  { size: "sm", label: "Pequeño", height: 36 },
  { size: "default", label: "Normal", height: 44 },
  { size: "lg", label: "Grande", height: 52 },
] as const;

/** Lo que dura cada estado al recorrerse solo. */
const STATE_STEP_MS = 1600;
const BUTTON_STATES = ["Normal", "Pulsado", "Cargando", "Desactivado"] as const;

function ButtonVariantsDemo() {
  return (
    <View className="gap-4">
      {BUTTON_VARIANTS.map((item) => (
        <View key={item.variant} className="gap-1.5">
          <Button variant={item.variant} fullWidth>
            {item.label}
          </Button>
          <Text size="sm" tone="muted">
            {item.note}
          </Text>
        </View>
      ))}
    </View>
  );
}

function ButtonSizesDemo() {
  return (
    <View className="gap-5">
      {BUTTON_SIZES.map((item) => (
        <View key={item.size} className="flex-row items-center gap-4">
          <View className="w-24 gap-0.5">
            <Text weight="medium">{item.label}</Text>
            <Text size="sm" tone="muted" tabular>{`${item.height} pt`}</Text>
          </View>
          <Button size={item.size}>Cobrar</Button>
        </View>
      ))}
      <Text size="sm" tone="muted">
        El normal mide 44 pt, el mínimo que pide Apple para tocar con el dedo. Los pequeños amplían su zona de toque sin crecer.
      </Text>
    </View>
  );
}

function ButtonStatesDemo() {
  const [step, setStep] = React.useState(0);
  const [fixed, setFixed] = React.useState(false);
  React.useEffect(() => {
    if (fixed) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % BUTTON_STATES.length), STATE_STEP_MS);
    return () => clearInterval(timer);
  }, [fixed]);
  const state = BUTTON_STATES[step];
  return (
    <View className="gap-5">
      <View className="items-center justify-center rounded-2xl border border-border/60 bg-surface py-10">
        <Button
          size="lg"
          loading={state === "Cargando"}
          loadingLabel="Cobrando…"
          disabled={state === "Desactivado"}
          className={state === "Pulsado" ? "bg-primary/80" : undefined}
        >
          Cobrar US$ 44
        </Button>
      </View>
      <View className="flex-row flex-wrap gap-2">
        {BUTTON_STATES.map((name, index) => (
          <Chip
            key={name}
            selected={index === step}
            role="radio"
            onPress={() => {
              setFixed(true);
              setStep(index);
            }}
          >
            {name}
          </Chip>
        ))}
      </View>
      <Text size="sm" tone="muted">
        {fixed ? "Fijado. Toca otro estado para verlo." : "Se recorren solos; toca uno para fijarlo."}
      </Text>
    </View>
  );
}

/** Cobrar de verdad: vibra al tocar, espera al servidor y avisa. */
function ButtonInActionDemo() {
  const [busy, setBusy] = React.useState(false);
  return (
    <View className="gap-4">
      <View className="gap-1 rounded-2xl border border-border/60 bg-surface p-4">
        <Text variant="eyebrow">Cuenta de Carlos Pérez</Text>
        <Text size="xl" weight="bold" tabular>
          US$ 44
        </Text>
        <Text size="sm" tone="muted">
          Corte y barba · 10:30 a. m.
        </Text>
      </View>
      <Button
        fullWidth
        size="lg"
        loading={busy}
        loadingLabel="Cobrando…"
        haptic="success"
        onPress={() => {
          setBusy(true);
          setTimeout(() => {
            setBusy(false);
            toast.success("Cobrado: US$ 44");
          }, 1500);
        }}
      >
        Cobrar US$ 44
      </Button>
      <Button variant="ghost" fullWidth>
        Ahora no
      </Button>
    </View>
  );
}

function ButtonDemo({ section }: DemoProps) {
  if (section === "tipos") return <ButtonVariantsDemo />;
  if (section === "tamanos") return <ButtonSizesDemo />;
  if (section === "estados") return <ButtonStatesDemo />;
  if (section === "en-accion") return <ButtonInActionDemo />;
  return (
    <View className="gap-section">
      <Group title="Variantes">
        <Button>Cobrar</Button>
        <Button variant="outline">Reagendar</Button>
        <Button variant="secondary">Nota</Button>
        <Button variant="ghost">Omitir</Button>
        <Button variant="destructive">Cancelar cita</Button>
        <Button variant="link">Ver historial</Button>
      </Group>
      <Group title="Tamaños">
        <Button size="xs">xs</Button>
        <Button size="sm">sm</Button>
        <Button>default</Button>
        <Button size="lg">lg</Button>
        <Button size="icon" variant="outline" aria-label="Más opciones">
          <ThemaIcon name="more" />
        </Button>
      </Group>
      <Group title="Cobrar">
        <ButtonInActionDemo />
      </Group>
    </View>
  );
}

function TextDemo() {
  return (
    <View className="gap-3">
      <Text variant="eyebrow">Falta cobrar</Text>
      <Text size="xl" weight="bold" tabular>
        US$ 1.537,64
      </Text>
      <Text>Corte y barba con Daniela, a las 10:30.</Text>
      <Text variant="lead">El cuerpo es de 17, como en iOS; crece con la letra del sistema.</Text>
      <Text variant="caption">Agendada hace 6 días</Text>
      <Text tone="positive">Cobrada</Text>
      <Text tone="negative">No vino</Text>
    </View>
  );
}

function HeadingDemo() {
  return (
    <View className="gap-3">
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading key={level} level={level}>{`Nivel ${level} · Agenda de hoy`}</Heading>
      ))}
    </View>
  );
}

function ActionSheetDemo() {
  const { show } = useActionSheet();
  return (
    <Button
      variant="outline"
      onPress={() =>
        show({
          title: "Cita de Andrés Gómez",
          options: [
            { label: "Reagendar", onPress: () => undefined },
            { label: "Enviar recordatorio", onPress: () => undefined },
            { label: "Cancelar la cita", destructive: true, onPress: () => undefined },
          ],
        })
      }
    >
      Abrir acciones
    </Button>
  );
}

function ConfirmDemo() {
  const [answer, setAnswer] = React.useState<string>("");
  return (
    <View className="gap-3">
      <Button
        variant="destructive"
        onPress={async () => setAnswer((await confirm({ title: "¿Cancelar la cita?", message: "Andrés recibe un SMS con el aviso.", confirmLabel: "Cancelar la cita", cancelLabel: "Mantener", destructive: true })) ? "Cancelada" : "Se mantiene")}
      >
        Cancelar la cita
      </Button>
      {answer ? <Text variant="caption">{answer}</Text> : null}
    </View>
  );
}

function BadgeDemo() {
  const variants: BadgeVariant[] = ["default", "secondary", "outline", "neutral", "positive", "caution", "warning", "negative", "info", "destructive"];
  return (
    <View className="flex-row flex-wrap gap-2">
      {variants.map((variant) => (
        <Badge key={variant} variant={variant}>
          {variant}
        </Badge>
      ))}
    </View>
  );
}

function CardDemo() {
  return (
    <View className="gap-stack">
      <Card>
        <Text variant="eyebrow">Falta cobrar</Text>
        <Text size="xl" weight="bold" tabular>
          US$ 310
        </Text>
        <Separator />
        <Text variant="muted">7 cuentas abiertas de hoy</Text>
      </Card>
      <Card onPress={() => toast("Abriste la tarjeta")} accessibilityLabel="Andrés Gómez, 10:30">
        <View className="flex-row items-center gap-3">
          <Avatar name="Andrés Gómez" />
          <View className="flex-1 gap-0.5">
            <Text weight="semibold">Andrés Gómez</Text>
            <Text variant="caption">Corte y barba · 10:30</Text>
          </View>
          <Badge variant="positive">Confirmada</Badge>
        </View>
      </Card>
    </View>
  );
}

function AvatarDemo() {
  return (
    <View className="flex-row items-end gap-3">
      <Avatar size="sm" name="Daniela Osorio" />
      <Avatar name="Lorena Lemos" />
      <Avatar size="lg" name="Hernán Moreno" />
      <Avatar size="xl" name="Juan" />
    </View>
  );
}

function ToastDemo() {
  return (
    <View className="gap-3">
      <Button variant="outline" onPress={() => toast.success("Cita guardada", { description: "Andrés, mañana a las 10:30" })}>
        Éxito
      </Button>
      <Button variant="outline" onPress={() => toast.error("No se pudo cobrar", { description: "Revisa la conexión y vuelve a intentar" })}>
        Error
      </Button>
      <Button variant="outline" onPress={() => toast("Cita cancelada", { action: { label: "Deshacer", onClick: () => toast.success("Cita recuperada") } })}>
        Con deshacer
      </Button>
    </View>
  );
}

function ChipDemo() {
  const [on, setOn] = React.useState<string[]>(["Hoy"]);
  const toggle = (id: string) => setOn((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  return (
    <View className="flex-row flex-wrap gap-2">
      {[["Hoy", 4], ["Sin confirmar", 2], ["Por cobrar", 7], ["Nuevos", undefined]].map(([label, count]) => (
        <Chip key={String(label)} selected={on.includes(String(label))} count={count as number | undefined} onPress={() => toggle(String(label))}>
          {String(label)}
        </Chip>
      ))}
    </View>
  );
}

function AlertDemo() {
  return (
    <View className="gap-3">
      <Alert tone="info" title="La agenda de mañana está abierta">Los clientes ya pueden reservar en línea.</Alert>
      <Alert tone="warning" title="Caja sin cerrar" action={<Button size="sm" variant="outline">Cerrar caja</Button>}>
        Quedan US$ 120 por cuadrar de ayer.
      </Alert>
      <Alert tone="negative" title="No se pudo enviar el recordatorio">El número de Andrés no tiene WhatsApp.</Alert>
    </View>
  );
}

function EmptyDemo() {
  return <EmptyState icon="calendar" title="Sin citas hoy" description="Cuando alguien reserve, aparece aquí." action={<Button variant="outline">Crear cita</Button>} />;
}

function SkeletonDemo() {
  return (
    <View>
      <Skeleton width="40%" height={22} />
      <View className="h-3" />
      <SkeletonRow />
      <SkeletonRow />
      <SkeletonRow />
    </View>
  );
}

function ProgressDemo() {
  return (
    <View className="gap-2">
      <Text variant="muted">Meta del mes · 68 %</Text>
      <Progress value={68} label="Meta del mes" />
    </View>
  );
}

function StatusBadgeDemo() {
  const vocabulary = {
    confirmed: { variant: "positive", label: "Confirmada", icon: "check" },
    pending: { variant: "warning", label: "Sin confirmar", hint: "El cliente no respondió el recordatorio de 24 h." },
    noShow: { variant: "negative", label: "No vino" },
    done: "neutral",
  } as const;
  return (
    <View className="flex-row flex-wrap gap-2">
      <StatusBadge status="confirmed" vocabulary={vocabulary} />
      <StatusBadge status="pending" vocabulary={vocabulary} />
      <StatusBadge status="noShow" vocabulary={vocabulary} />
      <StatusBadge status="done" vocabulary={vocabulary} label="Atendida" />
      <StatusBadge status="active" />
    </View>
  );
}

function TagDemo() {
  const [tags, setTags] = React.useState(["Barba", "Frecuente", "Prefiere a Hernán"]);
  return (
    <Card>
      <View className="flex-row flex-wrap gap-2">
        {tags.map((t) => (
          <Tag key={t} label={t} onRemove={() => setTags((prev) => prev.filter((x) => x !== t))} />
        ))}
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Tag label="Nuevo" tone="info" />
        <Tag label="Pagado" tone="success" />
        <Tag label="Deuda" tone="warning" />
        <Tag label="Bloqueado" tone="danger" />
      </View>
    </Card>
  );
}

function IconTileDemo() {
  return (
    <Card className="flex-row flex-wrap items-end gap-3">
      <IconTile icon="calendar" size="sm" />
      <IconTile icon="users" tone="neutral" />
      <IconTile icon="success" tone="positive" size="lg" />
      <IconTile icon="warning" tone="warning" size="lg" shape="circle" />
      <IconTile icon="sparkles" tone="ai" size="xl" />
    </Card>
  );
}

function SectionHeaderDemo() {
  return (
    <View className="gap-6">
      <SectionHeader eyebrow="Hoy" title="Próximas citas" action={<Button variant="link" size="sm">Ver todo</Button>} />
      <SectionHeader title="Servicios" description="Lo que más se vende este mes" />
    </View>
  );
}

function ProgressRingDemo() {
  return (
    <View className="flex-row items-center gap-5">
      <ProgressRing value={3} max={10} size="sm" label="Visitas" />
      <ProgressRing value={6} max={10} pending={2} label="Membresía">
        <Text size="xs" weight="semibold" tabular>6/10</Text>
      </ProgressRing>
      <ProgressRing value={82} color="success" size="lg" label="Meta">
        <Text weight="semibold" tabular>82 %</Text>
      </ProgressRing>
    </View>
  );
}

function AccordionDemo() {
  return (
    <View className="gap-6">
      <Accordion
        defaultOpen={["horario"]}
        items={[
          { id: "horario", title: "Horario", summary: "Lun–Sáb", content: <Text variant="muted">Lunes a sábado de 9:00 a 19:00. Domingo cerrado.</Text> },
          { id: "pago", title: "Pago", summary: "Efectivo y tarjeta", content: <Text variant="muted">Se cobra al terminar el servicio.</Text> },
          { id: "politica", title: "Cancelaciones", content: <Text variant="muted">Hasta 2 horas antes sin costo.</Text> },
        ]}
      />
      <Collapsible title="Notas del barbero" summary="2">
        <Text variant="muted">Degradado bajo, tijera arriba. No usar máquina en la nuca.</Text>
      </Collapsible>
    </View>
  );
}

function SegmentedDemo() {
  const [view, setView] = React.useState("dia");
  const [who, setWho] = React.useState("todos");
  return (
    <View className="gap-5">
      <SegmentedControl
        accessibilityLabel="Vista de la agenda"
        options={[{ value: "dia", label: "Día" }, { value: "semana", label: "Semana" }, { value: "mes", label: "Mes" }]}
        value={view}
        onChange={setView}
      />
      <SegmentedControl
        accessibilityLabel="Clientes"
        options={[{ value: "todos", label: "Todos", count: 248 }, { value: "nuevos", label: "Nuevos", count: 12 }, { value: "riesgo", label: "En riesgo", count: 9 }]}
        value={who}
        onChange={setWho}
      />
      <Text variant="muted">Elegido: {view} · {who}</Text>
    </View>
  );
}

function ThemaTabsDemo() {
  const [few, setFew] = React.useState("resumen");
  const [many, setMany] = React.useState("hoy");
  return (
    <View className="gap-6">
      <ThemaTabs
        accessibilityLabel="Ficha del cliente"
        tabs={[{ id: "resumen", label: "Resumen" }, { id: "visitas", label: "Visitas", count: 14 }, { id: "notas", label: "Notas" }]}
        activeTabId={few}
        onTabChange={setFew}
      />
      <ThemaTabs
        accessibilityLabel="Seguimiento"
        tabs={[
          { id: "hoy", label: "Hoy", count: 6 },
          { id: "agendar", label: "Por agendar", count: 11 },
          { id: "llamar", label: "Volver a llamar", count: 4, badge: 2 },
          { id: "mensajes", label: "Mensajes", count: 3 },
          { id: "resultados", label: "Resultados" },
          { id: "archivo", label: "Archivo" },
        ]}
        activeTabId={many}
        onTabChange={setMany}
      />
      <Text variant="muted">Con seis pestañas o un punto de novedad, la tira se desliza.</Text>
    </View>
  );
}

function MenuDemo() {
  const [last, setLast] = React.useState("—");
  const [reminders, setReminders] = React.useState(true);
  return (
    <Card>
      <View className="flex-row items-center gap-3">
        <Avatar name="Andrés Gómez" />
        <View className="flex-1 gap-0.5">
          <Text weight="semibold">Andrés Gómez</Text>
          <Text variant="caption">Corte y barba · 10:30</Text>
        </View>
        <Menu
          accessibilityLabel="Acciones de la cita"
          title="Cita de Andrés"
          onSelect={(id) => {
            if (id === "recordatorios") setReminders((on) => !on);
            setLast(id);
          }}
          items={[
            { id: "reagendar", label: "Reagendar" },
            { id: "cobrar", label: "Cobrar" },
            { id: "enviar", label: "Enviar", children: [{ id: "sms", label: "Recordatorio por SMS" }, { id: "correo", label: "Recibo por correo" }] },
            { id: "recordatorios", label: "Recordatorios", checked: reminders },
            { id: "cancelar", label: "Cancelar la cita", destructive: true },
          ]}
        />
      </View>
      <Text variant="muted">Elegido: {last}</Text>
    </Card>
  );
}

/** `fullScreen`: la demo es una pantalla entera (con su propio scroll y su cabecera). */
const CLIENTS = [
  { name: "Andrés Gómez", detail: "Vino hace 18 días · Corte y barba", status: "positive" as const, label: "Al día" },
  { name: "Hernán Moreno", detail: "Vino hace 41 días · Corte", status: "warning" as const, label: "Toca volver" },
  { name: "Juan Pablo Ríos", detail: "Vino hace 63 días · Barba", status: "negative" as const, label: "En riesgo" },
];

function ModuleScreenDemo() {
  const [tab, setTab] = React.useState("lista");
  return (
    <ModuleScreen
      title="Clientes"
      description="Quién viene, quién falta y a quién llamar."
      primaryAction={{ label: "Nuevo", onPress: () => toast("Nuevo cliente") }}
      menu={{ items: [{ id: "exportar", label: "Exportar" }, { id: "importar", label: "Importar" }], onSelect: (id) => toast(id) }}
      tabs={[{ id: "lista", label: "Lista", count: 248 }, { id: "seguimiento", label: "Seguimiento", count: 11 }, { id: "retencion", label: "Retención" }]}
      tab={tab}
      onTabChange={setTab}
    >
      <View className="gap-3">
        {CLIENTS.map((client) => (
          <Card key={client.name} onPress={() => toast(client.name)} accessibilityLabel={`${client.name}, ${client.label}`}>
            <View className="flex-row items-center gap-3">
              <Avatar name={client.name} />
              <View className="flex-1 gap-0.5">
                <Text weight="semibold">{client.name}</Text>
                <Text variant="caption">{client.detail}</Text>
              </View>
              <Badge variant={client.status}>{client.label}</Badge>
            </View>
          </Card>
        ))}
      </View>
    </ModuleScreen>
  );
}

function ForbiddenDemo() {
  return <ModuleScreen title="Nómina" forbidden="La nómina la ven el dueño y quien administra. Pídele acceso a tu dueño." />;
}

function KeyboardFooterDemo() {
  const [phone, setPhone] = React.useState("");
  return (
    <View className="flex-1 bg-background">
      <View className="flex-1 gap-2 p-4">
        <Text weight="semibold">Celular del cliente</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoComplete="tel-national"
          placeholder="300 123 4567"
          accessibilityLabel="Celular del cliente"
          className="h-12 rounded-lg border border-border bg-card px-3 text-[17px] text-text-primary"
        />
        <Text variant="muted">Toca el campo: el pie sube con el teclado y «Guardar» queda a mano.</Text>
      </View>
      <KeyboardFooter>
        <Button fullWidth onPress={() => toast.success("Celular guardado")} disabled={phone.trim().length < 7}>
          Guardar
        </Button>
      </KeyboardFooter>
    </View>
  );
}

export const DEMOS: Readonly<Record<string, DemoEntry>> = {
  button: { title: "Botón", Demo: ButtonDemo },
  text: { title: "Text", Demo: TextDemo },
  heading: { title: "Heading", Demo: HeadingDemo },
  spinner: { title: "Spinner", Demo: () => <Spinner size="large" /> },
  "action-sheet": { title: "Hoja de acciones", Demo: ActionSheetDemo },
  "confirm-dialog": { title: "Confirmar", Demo: ConfirmDemo },
  badge: { title: "Badge", Demo: BadgeDemo },
  card: { title: "Card", Demo: CardDemo },
  avatar: { title: "Avatar", Demo: AvatarDemo },
  "thema-toaster": { title: "Avisos", Demo: ToastDemo },
  chip: { title: "Chip", Demo: ChipDemo },
  alert: { title: "Alert", Demo: AlertDemo },
  "empty-state": { title: "Estado vacío", Demo: EmptyDemo },
  skeleton: { title: "Skeleton", Demo: SkeletonDemo },
  progress: { title: "Progreso", Demo: ProgressDemo },
  "status-badge": { title: "StatusBadge", Demo: StatusBadgeDemo },
  tag: { title: "Tag", Demo: TagDemo },
  "icon-tile": { title: "IconTile", Demo: IconTileDemo },
  "section-header": { title: "SectionHeader", Demo: SectionHeaderDemo },
  "progress-ring": { title: "ProgressRing", Demo: ProgressRingDemo },
  accordion: { title: "Accordion", Demo: AccordionDemo },
  collapsible: { title: "Collapsible", Demo: AccordionDemo },
  "segmented-control": { title: "Control segmentado", Demo: SegmentedDemo },
  "thema-tabs": { title: "ThemaTabs", Demo: ThemaTabsDemo },
  tabs: { title: "Tabs", Demo: ThemaTabsDemo },
  "dropdown-menu": { title: "Menú", Demo: MenuDemo },
  "module-shell": { title: "Clientes", Demo: ModuleScreenDemo, fullScreen: true },
  "page-header": { title: "Nómina", Demo: ForbiddenDemo, fullScreen: true },
  "keyboard-footer": { title: "Pie con teclado", Demo: KeyboardFooterDemo, fullScreen: true },
  ...FORM_DEMOS,
  ...LIST_DEMOS,
};
