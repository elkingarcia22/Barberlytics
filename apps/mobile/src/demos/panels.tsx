import * as React from "react";
import { View } from "react-native";

import { DataListActionRail, RailButton, ScreenActionsRow, SelectionToolbar, type RailAction } from "~/vaho/actions";
import { ActionFooter, SettingsIndex, useSettingsDrawer, useTaskPanel } from "~/vaho/blocks";
import { Avatar, Badge, IconTile, TicketCard, Timeline, TimelineItem } from "~/vaho/data-display";
import { AttentionAction, AttentionCenter, AttentionStrip, SaveIndicator, toast, type SaveStatus } from "~/vaho/feedback";
import { Field, Input, SettingsBlock, SettingsRow, SettingsSwitch } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { CoverHero, InfoCard, InfoCardSkeleton, Stat } from "~/vaho/layout";
import { ListItem, ListSection } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { DrawerSection, RecordScreen } from "~/vaho/overlays";
import { openInlineList, PanelBox, PanelBoxHead, PanelCard, PanelCardHead, PanelField, PanelQuestion, PanelSubpage } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { RadioGroup, Switch } from "~/vaho/selection";
import { TemplateTile, useTemplateCatalog } from "~/vaho/templates";
import { Text } from "~/vaho/typography";
import { ActionTile } from "~/vaho/utility";

import type { DemoEntry } from "./forms";
import { MEDIA_DEMOS } from "./media";
import { PHOTOS, TEMPLATE_GROUPS } from "./panelData";

/** Las demos de la ola G (paneles, acciones y tarjetas). Se suman a DEMOS en `index.tsx`. */
const PEOPLE = [
  { id: "1", name: "Carlos Pérez", detail: "Corte y barba · 10:30 a. m." },
  { id: "2", name: "Mateo Vargas", detail: "Corte clásico · 11:15 a. m." },
  { id: "3", name: "Andrés Gómez", detail: "Perfilado de barba · 12:00 p. m." },
  { id: "4", name: "Julián Ríos", detail: "Corte de niño · 2:00 p. m." },
] as const;
const say = (text: string) => () => void toast.success(text);

const RAIL: readonly RailAction[] = [
  { id: "new", label: "Nueva cita", icon: "plus", scope: ["screen"], primary: true, create: true, onSelect: say("Abre la cita nueva") },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], overflow: true, onSelect: say("Citas exportadas") },
  { id: "confirm", label: "Confirmar", icon: "check", scope: ["single", "bulk"], onSelect: say("Citas confirmadas") },
  { id: "message", label: "Mensaje", icon: "chat", scope: ["single", "bulk"], onSelect: say("Mensaje enviado") },
  { id: "move", label: "Reagendar", icon: "calendar", scope: ["single", "bulk"], blockedReason: "Una de las citas ya se cobró", onSelect: () => undefined },
  {
    id: "cancel",
    label: "Cancelar",
    icon: "close",
    scope: ["single", "bulk"],
    tone: "danger",
    countInLabel: true,
    confirm: { title: "¿Cancelar las citas?", description: "Les avisamos a los clientes por mensaje.", confirmLabel: "Cancelar citas", cancelLabel: "Volver" },
    onSelect: say("Citas canceladas"),
  },
];

function RailScreen() {
  const [selected, setSelected] = React.useState<readonly string[]>([]);
  const toggle = (id: string) => setSelected((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  return (
    <View className="flex-1 bg-background">
      {selected.length === 0 ? <ScreenActionsRow actions={RAIL} title="Citas" className="px-page pt-2" /> : null}
      <View className="flex-1 p-page">
        <ListSection title="Hoy" footer="Toca una cita para marcarla.">
          {PEOPLE.map((person) => (
            <ListItem key={person.id} leading={<Avatar name={person.name} size="md" />} title={person.name} description={person.detail} meta={selected.includes(person.id) ? "Marcada" : undefined} onPress={() => toggle(person.id)} />
          ))}
        </ListSection>
      </View>
      <DataListActionRail title="Citas" gender="f" actions={RAIL} selectedCount={selected.length} onClearSelection={() => setSelected([])} />
    </View>
  );
}

function FabDemo() {
  return (
    <ModuleScreen title="Citas" roundPrimary actions={RAIL}>
      <ListSection title="Hoy">
        {[...PEOPLE, ...PEOPLE, ...PEOPLE].map((person, index) => (
          <ListItem key={index} leading={<Avatar name={person.name} size="md" />} title={person.name} description={person.detail} onPress={say(`Abre la cita de ${person.name}`)} />
        ))}
      </ListSection>
    </ModuleScreen>
  );
}

function ShellDemo() {
  const [count, setCount] = React.useState(3);
  return (
    <View className="flex-1 justify-between bg-background">
      <Text tone="muted" className="p-page">
        {count ? "Tres citas marcadas. La barra ocupa el lugar de las pestañas." : "Nada marcado. Vuelven las pestañas."}
      </Text>
      {count ? <SelectionToolbar actions={RAIL} selectedCount={count} gender="f" onDone={() => setCount(0)} /> : <Button className="m-page" variant="outline" onPress={() => setCount(3)}>Marcar tres citas</Button>}
    </View>
  );
}

function RailButtonDemo() {
  return (
    <View className="flex-row rounded-2xl bg-card p-2">
      <RailButton icon="check" label="Confirmar" onPress={say("Cita confirmada")} />
      <RailButton icon="calendar" label="Reagendar" blockedReason="La cita ya se cobró" onPress={() => undefined} />
      <RailButton icon="chat" label="Mensaje" pending onPress={() => undefined} />
      <RailButton icon="close" label="Cancelar" tone="danger" onPress={say("Cita cancelada")} />
    </View>
  );
}

function SaveDemo() {
  const [status, setStatus] = React.useState<SaveStatus>("saved");
  const save = () => {
    setStatus("saving");
    setTimeout(() => setStatus("saved"), 900);
  };
  return (
    <View className="gap-section">
      <InfoCard title="Notas del cliente">
        <SaveIndicator status={status} timestamp="10:32" onRetry={save} />
        <Button variant="outline" onPress={save}>
          Cambiar algo
        </Button>
      </InfoCard>
      <View className="gap-3">
        <SaveIndicator status="saving" />
        <SaveIndicator status="saved" timestamp="10:32" />
        <SaveIndicator status="error" onRetry={say("Notas guardadas")} />
        <SaveIndicator status="offline" />
      </View>
    </View>
  );
}

function FooterDemo() {
  return (
    <View className="flex-1 justify-between bg-background">
      <Text tone="muted" className="p-page">
        La primera acción es la que sigue. Las demás esperan en el menú.
      </Text>
      <ActionFooter
        actions={[
          { id: "pay", label: "Cobrar", options: [{ id: "cash", label: "En efectivo", onSelect: say("Pago en efectivo") }, { id: "card", label: "Con tarjeta", onSelect: say("Pago con tarjeta") }] },
          { id: "move", label: "Reagendar", onSelect: say("Abre el calendario") },
          { id: "receipt", label: "Enviar recibo", onSelect: say("Recibo enviado") },
          { id: "cancel", label: "Cancelar cita", tone: "danger", onSelect: say("Cita cancelada") },
        ]}
      />
    </View>
  );
}

function SettingsDrawerDemo() {
  const [saved, setSaved] = React.useState({ days: "45", reminders: true });
  const [draft, setDraft] = React.useState(saved);
  const [rule, setRule] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const dirty = draft.days !== saved.days || draft.reminders !== saved.reminders;
  const open = useSettingsDrawer({
    title: "Configurar clientes",
    description: "Cuándo un cliente pide atención y qué hacemos.",
    dirty,
    pending,
    onSave: () => {
      setPending(true);
      setTimeout(() => {
        setPending(false);
        setSaved(draft);
        toast.success("Ajustes guardados");
      }, 700);
    },
    onDiscard: () => setDraft(saved),
    page: rule
      ? {
          title: "Se está alejando",
          onBack: () => setRule(false),
          content: (
            <PanelQuestion title="¿A los cuántos días sin venir?">
              <RadioGroup aria-label="Días sin venir" value={draft.days} onValueChange={(days) => setDraft({ ...draft, days })} options={["30", "45", "60"].map((value) => ({ value, label: `${value} días` }))} />
            </PanelQuestion>
          ),
        }
      : null,
    children: (
      <>
        <SettingsIndex
          title="Reglas"
          items={[
            { id: "away", icon: "clock", tone: "warning", title: "Se está alejando", summary: `A los ${draft.days} días sin venir` },
            { id: "vip", icon: "star", title: "Cliente frecuente", summary: "Apagada", off: true },
          ]}
          onOpen={() => setRule(true)}
        />
        <SettingsBlock title="Avisos">
          <SettingsSwitch label="Recordarle su cita" hint="Un mensaje el día antes" checked={draft.reminders} onCheckedChange={(reminders) => setDraft({ ...draft, reminders })} />
        </SettingsBlock>
      </>
    ),
  });
  return <Button onPress={open}>Configurar clientes</Button>;
}

function TaskPanelDemo() {
  const [received, setReceived] = React.useState("");
  const [method, setMethod] = React.useState("cash");
  const enough = Number(received) >= 45_000;
  const open = useTaskPanel({
    title: "Cobrar",
    tone: "warning",
    head: { eyebrow: "Por cobrar", title: "Carlos Pérez", lead: "Corte y barba con Andrés" },
    dirty: received !== "",
    onDiscard: () => setReceived(""),
    summary: { label: "Total", value: "$ 45.000" },
    action: { label: method === "card" || enough ? "Cobrar $ 45.000" : "Escribe cuánto recibiste", disabled: method === "cash" && !enough, onPress: say("Pago registrado") },
    children: (
      <>
        <PanelQuestion title="¿Cómo paga?">
          <RadioGroup aria-label="Cómo paga" value={method} onValueChange={setMethod} options={[{ value: "cash", label: "En efectivo" }, { value: "card", label: "Con tarjeta" }]} />
        </PanelQuestion>
        {method === "cash" ? (
          <Field label="Cuánto recibiste">
            <Input value={received} onChangeText={setReceived} keyboardType="number-pad" placeholder="50000" />
          </Field>
        ) : null}
      </>
    ),
  });
  return <Button onPress={open}>Cobrar la cita</Button>;
}

function TicketDemo() {
  const stub = (day: string) => (
    <>
      <Text size="xs">Dic</Text>
      <Text size="xl" weight="bold" tabular>
        {day}
      </Text>
      <Text size="xs">Mar</Text>
    </>
  );
  return (
    <View className="gap-stack">
      <TicketCard stub={stub("22")} aria-label="Tu próxima cita">
        <Text weight="semibold">Corte y barba</Text>
        <Text size="sm" tone="muted">
          Martes 22 de diciembre, 10:30 a. m. con Andrés
        </Text>
        <Button size="sm" variant="outline" onPress={say("Abre la cita")}>
          Ver la cita
        </Button>
      </TicketCard>
      <TicketCard tone="neutral" stub={stub("8")} aria-label="Cita pasada">
        <Text weight="semibold">Corte clásico</Text>
        <Text size="sm" tone="muted">
          Martes 8 de diciembre, 4:00 p. m. con Mateo
        </Text>
      </TicketCard>
    </View>
  );
}

function TimelineDemo() {
  return (
    <InfoCard title="Lo que ha pasado">
      <Timeline aria-label="Historial de la cita">
        <TimelineItem icon="check" tone="positive" title="Cita cobrada" time="11:20" description="$ 45.000 en efectivo" />
        <TimelineItem icon="clock" tone="warning" title="Llegó 10 minutos tarde" time="10:40" />
        <TimelineItem icon="chat" tone="primary" title="Confirmó por mensaje" time="Ayer" />
        <TimelineItem title="Reservó en línea" time="18 dic" description="Eligió a Andrés" />
      </Timeline>
    </InfoCard>
  );
}

function AttentionCenterDemo() {
  const [done, setDone] = React.useState<readonly string[]>([]);
  const cases = PEOPLE.slice(0, 3)
    .filter((person) => !done.includes(person.id))
    .map((person) => ({
      id: person.id,
      title: person.name,
      description: "No viene hace 52 días",
      leading: <Avatar name={person.name} size="md" />,
      action: {
        label: "Escribirle",
        icon: "chat" as const,
        onSelect: () => {
          setDone((ids) => [...ids, person.id]);
          toast.success(`Mensaje enviado a ${person.name}`);
        },
      },
      detail: <Text>Venía cada tres semanas y siempre con Andrés.</Text>,
    }));
  return (
    <View className="gap-stack">
      <AttentionCenter
        testID="attention"
        label="Clientes por atender"
        calmTitle="Nadie espera nada"
        calmDetail="Te avisamos cuando alguien se aleje."
        topics={[
          { id: "away", icon: "clock", label: "Se están alejando", hint: "Pasó más tiempo del que acostumbran entre visitas.", count: cases.length, tone: "negative", cases, action: { label: "Ir a Seguimiento", onSelect: say("Abre Seguimiento") } },
          { id: "debt", icon: "warning", label: "Con saldo pendiente", hint: "Quedaron debiendo en su última visita.", count: 2, tone: "warning", onOpen: say("Abre Transacciones") },
        ]}
      />
      <AttentionCenter label="Citas por atender" calmTitle="Todo confirmado" calmDetail="No queda ninguna cita por confirmar hoy." topics={[]} />
    </View>
  );
}

function AttentionStripDemo() {
  const [reason, setReason] = React.useState<string | null>("late");
  const pick = (id: string) => () => setReason((current) => (current === id ? null : id));
  return (
    <AttentionStrip label="Citas por atender" icon="warning" title="7 citas piden atención" detail="De las 24 de hoy">
      <AttentionAction icon="clock" label="Tarde" hint="Ya pasó su hora y no han llegado" value={3} tone="negative" active={reason === "late"} onPress={pick("late")} />
      <AttentionAction icon="phone" label="Sin confirmar" hint="No respondieron el recordatorio" value={2} tone="warning" active={reason === "unconfirmed"} onPress={pick("unconfirmed")} />
      <AttentionAction icon="chat" label="Escribieron" hint="Tienen un mensaje sin responder" value={2} active={reason === "wrote"} onPress={pick("wrote")} />
    </AttentionStrip>
  );
}

function SettingsDemo() {
  const [online, setOnline] = React.useState(true);
  return (
    <View className="gap-section">
      <SettingsBlock title="Reserva en línea" footer="Los cambios se ven enseguida en tu página.">
        <SettingsSwitch icon="globe" label="Recibir reservas" hint="Tus clientes reservan sin llamarte" checked={online} onCheckedChange={setOnline} />
        <SettingsRow icon="clock" label="Con cuánta anticipación" value="2 horas" onPress={say("Abre la anticipación")} />
        <SettingsRow label="Sucursal" value="Centro" onPress={say("Abre las sucursales")} />
      </SettingsBlock>
      <SettingsBlock title="Pagos">
        <SettingsSwitch label="Cobrar al reservar" disabled disabledReason="Conecta primero tu cuenta de pagos" checked={false} onCheckedChange={() => undefined} />
        <SettingsSwitch label="Guardar la tarjeta" pending checked onCheckedChange={() => undefined} />
      </SettingsBlock>
    </View>
  );
}

function CoverDemo() {
  return (
    <CoverHero imageUrl={PHOTOS[0].src} title="Barbería El Poste" lead="Calle 10 # 43-12, Medellín" aside={<Badge variant="positive">Abierta</Badge>}>
      <InfoCard title="Horario" description="Hoy hasta las 8:00 p. m.">
        <Text tone="secondary">Lunes a sábado de 9:00 a. m. a 8:00 p. m.</Text>
      </InfoCard>
      <ListSection title="Barberos">
        {[...PEOPLE, ...PEOPLE].map((person, index) => (
          <ListItem key={index} leading={<Avatar name={person.name} size="md" />} title={person.name} description="Disponible hoy" onPress={say(`Abre la ficha de ${person.name}`)} />
        ))}
      </ListSection>
    </CoverHero>
  );
}

function InfoCardDemo() {
  return (
    <View className="gap-stack">
      <InfoCard title="Su ritmo" description="Los últimos seis meses" actions={<Button size="sm" variant="ghost" onPress={say("Abre el historial")}>Ver todo</Button>}>
        <View className="flex-row flex-wrap gap-4">
          <Stat icon="calendar" label="Visitas" value="14" hint="Suele venir cada 21 días" />
          <Stat label="Gasta por visita" value="$ 48.000" />
          <Stat label="Por cobrar" value="$ 20.000" tone="warning" />
          <Stat label="No vino" value="1" />
        </View>
      </InfoCard>
      <InfoCard accent title="Próxima cita" description="Mañana, 10:30 a. m. con Andrés" onPress={say("Abre la cita")} />
      <InfoCardSkeleton title="Compras" />
    </View>
  );
}

function PanelBoxDemo() {
  const [on, setOn] = React.useState(true);
  return (
    <View className="gap-stack">
      <PanelBox>
        <PanelBoxHead leading={<IconTile icon="scissors" tone="primary" />} title="Corte y barba" description="45 min · $ 45.000" action={<Button size="sm" variant="ghost" onPress={say("Servicio quitado")}>Quitar</Button>} />
      </PanelBox>
      <PanelBox divided>
        {PEOPLE.slice(0, 2).map((person) => (
          <PanelBoxHead key={person.id} leading={<Avatar name={person.name} size="sm" />} title={person.name} description={person.detail} />
        ))}
      </PanelBox>
      <PanelBox onPress={() => setOn(!on)} checked={on} aria-label="Avisarle por mensaje">
        <PanelBoxHead title="Avisarle por mensaje" description="Le llega al confirmar" action={<Switch checked={on} onCheckedChange={setOn} />} />
      </PanelBox>
    </View>
  );
}

function PanelCardDemo() {
  return (
    <View className="gap-stack">
      <PanelCard tone="warning">
        <PanelCardHead eyebrow="Sin confirmar" title="Carlos Pérez" lead="Mañana, 10:30 a. m. · Corte y barba" aside={<Avatar name="Carlos Pérez" size="lg" />} />
        <Button onPress={say("Cita confirmada")}>Confirmar la cita</Button>
      </PanelCard>
      <PanelCard tone="success">
        <PanelCardHead eyebrow="Cobrada" title="Mateo Vargas" lead="Hoy, 11:15 a. m. · Corte clásico" />
      </PanelCard>
    </View>
  );
}

function PanelQuestionDemo() {
  const [value, setValue] = React.useState("client");
  return (
    <PanelQuestion title="¿Quién canceló?" aside={<Button size="sm" variant="ghost" onPress={say("Abre las reglas")}>Ver reglas</Button>}>
      <RadioGroup aria-label="Quién canceló" value={value} onValueChange={setValue} options={[{ value: "client", label: "El cliente" }, { value: "shop", label: "La barbería" }]} />
    </PanelQuestion>
  );
}

const BARBERS = PEOPLE.map((person) => ({ value: person.id, label: person.name }));
const EXTRAS = ["Barba", "Cejas", "Lavado", "Mascarilla"].map((label) => ({ value: label, label }));

function PanelFieldDemo() {
  const [barber, setBarber] = React.useState<string | null>(null);
  const [extras, setExtras] = React.useState<readonly string[]>(["Barba"]);
  return (
    <View className="gap-3">
      <PanelField
        eyebrow="Barbero"
        round
        value={BARBERS.find((option) => option.value === barber)?.label ?? ""}
        placeholder="Elige quién atiende"
        onOpen={() => openInlineList({ title: "Barbero", options: BARBERS, value: barber, onValueChange: (next) => setBarber(String(next)), description: "Los que trabajan ese día.", footerAction: { label: "Invitar a un barbero", icon: "plus", onPress: say("Abre la invitación") } })}
      />
      <PanelField eyebrow="Adicionales" icon="scissors" value={extras.join(", ")} placeholder="Ninguno" detail="Se suman al tiempo de la cita" onOpen={() => openInlineList({ title: "Adicionales", multiple: true, options: EXTRAS, value: extras, onValueChange: (next) => setExtras([...next]) })} />
      <PanelField eyebrow="Cliente" round value="Carlos Pérez" detail="300 123 4567" locked lockedHint="La cita ya se cobró" />
    </View>
  );
}

function SubpageDemo() {
  const [note, setNote] = React.useState("");
  return (
    <PanelSubpage title="Reagendar" dirty={note !== ""} footer={<Button fullWidth disabled={!note} onPress={say("Cita reagendada")}>Reagendar la cita</Button>}>
      <Field label="Motivo">
        <Input value={note} onChangeText={setNote} placeholder="Se le cruzó una reunión" />
      </Field>
    </PanelSubpage>
  );
}

function DrawerSectionDemo() {
  return (
    <View className="gap-stack">
      <DrawerSection icon="scissors" title="Servicios" hint="Lo que puede reservar" action={<Button size="sm" variant="outline" onPress={say("Abre los servicios")}>Agregar</Button>}>
        <Text>Corte clásico, corte y barba.</Text>
      </DrawerSection>
      <DrawerSection icon="settings" tone="neutral" title="Más opciones" hint="Casi nunca se cambian" badge="4 opciones" collapsible>
        <Text>Color en la agenda, código, impuesto y comisión.</Text>
      </DrawerSection>
    </View>
  );
}

function RecordDemo() {
  const [id, setId] = React.useState<string>("2");
  const person = PEOPLE.find((candidate) => candidate.id === id) ?? PEOPLE[0];
  return (
    <RecordScreen
      ids={PEOPLE.map((candidate) => candidate.id)}
      openId={id}
      onOpenChange={setId}
      title={person.name}
      titleLeading={<Avatar name={person.name} size="lg" />}
      description={person.detail}
      prevLabel="Cliente anterior"
      nextLabel="Cliente siguiente"
      footer={<ActionFooter actions={[{ id: "book", label: "Agendar", onSelect: say("Abre la cita nueva") }, { id: "write", label: "Escribirle", onSelect: say("Abre el mensaje") }]} />}
    >
      <InfoCard title="Su ritmo">
        <View className="flex-row flex-wrap gap-4">
          <Stat label="Visitas" value="14" />
          <Stat label="Gasta por visita" value="$ 48.000" />
        </View>
      </InfoCard>
    </RecordScreen>
  );
}

function CatalogDemo() {
  const { open, openTemplate } = useTemplateCatalog({ groups: TEMPLATE_GROUPS, onUseTemplate: (template) => void toast.success(`Usas «${template.name}»`), description: "Elige una y cámbiale lo que quieras." });
  return (
    <View className="gap-3">
      <Button onPress={open}>Ver las plantillas</Button>
      <Button variant="outline" onPress={() => openTemplate("frecuente")}>
        Abrir «Cliente frecuente»
      </Button>
    </View>
  );
}

function TemplateTileDemo() {
  const [first, second, third] = TEMPLATE_GROUPS.flatMap((group) => group.templates);
  const press = say("Abre la plantilla");
  return (
    <View className="gap-stack">
      <TemplateTile template={first} variant="card" onPress={press} />
      <TemplateTile template={second} variant="row" onPress={press} />
      <TemplateTile template={third} onPress={press} />
      <TemplateTile template={{ ...third, label: "Ver más", meta: "12 plantillas", icon: "templates" }} dashed onPress={press} />
    </View>
  );
}

function ActionTileDemo() {
  return (
    <View className="gap-stack">
      <ActionTile leading={<IconTile icon="calendar" tone="primary" />} title="Agendar una cita" description="Elige cliente, servicio y hora" onPress={say("Abre la cita nueva")} />
      <ActionTile tone="dashed" leading={<ThemaIcon name="plus" tone="muted" />} title="Agregar una nota" onPress={say("Abre la nota")} />
      <View className="flex-row gap-3">
        <ActionTile layout="stacked" tone="accent" leading={<IconTile icon="userAdd" tone="primary" />} title="Cliente nuevo" description="Con su celular basta" onPress={say("Abre el cliente nuevo")} />
        <ActionTile layout="stacked" leading={<IconTile icon="chart" tone="info" />} title="Ver piezas" description="Todas las de la app" href="/piezas" />
      </View>
    </View>
  );
}

export const PANEL_DEMOS: Readonly<Record<string, DemoEntry>> = {
  "compact-actions-row": { title: "Citas", Demo: RailScreen, fullScreen: true },
  "action-fab": { title: "Citas", Demo: FabDemo, fullScreen: true },
  "action-rail-shell": { title: "Barra de selección", Demo: ShellDemo, fullScreen: true },
  "data-list-action-rail": { title: "Citas", Demo: RailScreen, fullScreen: true },
  "rail-button": { title: "RailButton", Demo: RailButtonDemo },
  "save-indicator": { title: "Guardado", Demo: SaveDemo },
  "action-footer": { title: "Pie de acciones", Demo: FooterDemo, fullScreen: true },
  "settings-drawer": { title: "Ajustes de un módulo", Demo: SettingsDrawerDemo },
  "task-panel": { title: "Panel de tarea", Demo: TaskPanelDemo },
  "ticket-card": { title: "TicketCard", Demo: TicketDemo },
  timeline: { title: "Timeline", Demo: TimelineDemo },
  "attention-center": { title: "Por atender", Demo: AttentionCenterDemo },
  "attention-strip": { title: "AttentionStrip", Demo: AttentionStripDemo },
  settings: { title: "Ajustes", Demo: SettingsDemo },
  "cover-hero": { title: "", Demo: CoverDemo, fullScreen: true },
  "info-card": { title: "InfoCard", Demo: InfoCardDemo },
  "panel-box": { title: "PanelBox", Demo: PanelBoxDemo },
  "panel-card": { title: "PanelCard", Demo: PanelCardDemo },
  "panel-question": { title: "PanelQuestion", Demo: PanelQuestionDemo },
  "panel-field": { title: "PanelField", Demo: PanelFieldDemo },
  "inline-list": { title: "Lista de un campo", Demo: PanelFieldDemo },
  "panel-subpage": { title: "Reagendar", Demo: SubpageDemo, fullScreen: true },
  "drawer-section": { title: "DrawerSection", Demo: DrawerSectionDemo },
  "record-modal": { title: "Ficha", Demo: RecordDemo, fullScreen: true },
  "template-catalog-drawer": { title: "Plantillas", Demo: CatalogDemo },
  "template-tile": { title: "TemplateTile", Demo: TemplateTileDemo },
  "action-tile": { title: "ActionTile", Demo: ActionTileDemo },
  ...MEDIA_DEMOS,
};
