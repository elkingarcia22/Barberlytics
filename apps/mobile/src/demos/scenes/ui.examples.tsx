import * as React from "react";
import { ScrollView, View } from "react-native";

import { BarList, ChartCard, type BarListItem } from "~/vaho/charts";
import { Avatar, Badge, Chip } from "~/vaho/data-display";
import { AttentionCenter, SkeletonAttentionCenter, SkeletonFilterRow, toast, type AttentionTopic } from "~/vaho/feedback";
import { FeedbackCampaign, FeedbackProvider, useFeedbackEntry, type FeedbackCampaignConfig, type FeedbackValues } from "~/vaho/feedback-loop";
import { FilterChips, FilterSheet } from "~/vaho/filters";
import { Field, NumberField, SettingsBlock, SettingsRow, SettingsSwitch } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem, ListSection } from "~/vaho/lists";
import { Button, Spinner } from "~/vaho/primitives";
import { SearchField } from "~/vaho/search";
import { Select, SelectableRow, Switch } from "~/vaho/selection";
import { TemplateTile, useTemplateCatalog, type TemplateDefinition, type TemplateGroup } from "~/vaho/templates";
import { Text } from "~/vaho/typography";

import { defineScenes } from "./types";

/* ── Datos ─────────────────────────────────────────────────────────────────────────────── */

const FREQUENT: TemplateDefinition = {
  id: "frecuente",
  label: "Cliente frecuente",
  name: "Cliente frecuente",
  description: "Cada cinco visitas, la sexta va por la casa.",
  meta: "3 reglas · 1 mes",
  icon: "star",
  tone: "primary",
  featured: true,
  pitch: "Es la que más usan las barberías como la tuya.",
  items: [
    { label: "Cuenta las visitas", weight: 5, hint: "Suma una con cada cita cobrada" },
    { label: "Avisa en la cuarta", weight: 3, hint: "Un mensaje al salir" },
    { label: "Regala la sexta", weight: 2 },
  ],
};
const PACKAGE: TemplateDefinition = {
  id: "paquete",
  label: "Paquete de cortes",
  name: "Paquete de cuatro cortes",
  description: "Paga tres y lleva cuatro.",
  meta: "4 cortes",
  icon: "scissors",
  tone: "positive",
  items: [
    { label: "Corte clásico", weight: 4 },
    { label: "Lavado", weight: 1 },
  ],
};
const COME_BACK: TemplateDefinition = {
  id: "volver",
  label: "Te extrañamos",
  name: "Te extrañamos",
  description: "A los 45 días sin venir.",
  meta: "1 mensaje",
  icon: "chat",
  tone: "info",
  items: [
    { label: "Saludo", weight: 2 },
    { label: "Enlace para reservar", weight: 3 },
  ],
};
const BIRTHDAY: TemplateDefinition = {
  id: "cumple",
  label: "Cumpleaños",
  name: "Saludo de cumpleaños",
  description: "Un mensaje ese día.",
  meta: "1 mensaje",
  icon: "award",
  tone: "warning",
  items: [
    { label: "Saludo", weight: 3 },
    { label: "Regalo", weight: 2 },
  ],
};
const TEMPLATES = [FREQUENT, PACKAGE, COME_BACK, BIRTHDAY];
const SHELVES: readonly TemplateGroup[] = [
  { id: "loyalty", label: "Para que vuelvan", description: "Paquetes y membresías", templates: [FREQUENT, PACKAGE] },
  { id: "messages", label: "Mensajes", templates: [COME_BACK, BIRTHDAY] },
];
const SURVEYS: readonly TemplateGroup[] = [
  {
    id: "visit",
    label: "Después de la cita",
    templates: [
      {
        id: "corte",
        label: "Cómo quedó el corte",
        name: "Cómo quedó el corte",
        description: "Tres preguntas al salir de la silla.",
        meta: "3 preguntas · 1 min",
        icon: "survey",
        tone: "primary",
        featured: true,
        pitch: "Es corta: casi todos la terminan.",
        items: [
          { label: "¿Quedó como lo pediste?", weight: 5 },
          { label: "¿Te atendieron a tiempo?", weight: 3 },
          { label: "¿Volverías con tu barbero?", weight: 2 },
        ],
      },
      {
        id: "sucursal",
        label: "La sucursal",
        name: "Cómo viste la sucursal",
        description: "Limpieza, música y espera.",
        meta: "3 preguntas · 1 min",
        icon: "building",
        tone: "info",
        items: [
          { label: "Limpieza", weight: 4 },
          { label: "Espera", weight: 4 },
          { label: "Música", weight: 2 },
        ],
      },
    ],
  },
];

const BARBERS = [
  { value: "daniela", label: "Daniela Osorio" },
  { value: "mateo", label: "Mateo Vargas" },
];
const CLIENTS = [
  { name: "Andrés Gómez", barber: "daniela", isVip: true },
  { name: "Camilo Restrepo", barber: "mateo", isVip: true },
  { name: "Felipe Cano", barber: "daniela", isVip: false },
  { name: "Hernán Moreno", barber: "mateo", isVip: false },
];
const SERVICES = [
  { name: "Corte clásico", detail: "30 min · $ 30.000" },
  { name: "Arreglo de barba", detail: "20 min · $ 20.000" },
  { name: "Corte y barba", detail: "45 min · $ 45.000" },
  { name: "Corte para niño", detail: "30 min · $ 25.000" },
];

const LATE_CLIENTS: AttentionTopic = {
  id: "ritmo",
  icon: "clock",
  label: "Se pasaron de su ritmo",
  hint: "Venían cada mes y ya van más de 45 días.",
  count: 2,
  tone: "negative",
  cases: [
    { id: "hernan", title: "Hernán Moreno", leading: <Avatar name="Hernán Moreno" />, description: "Corte · vino hace 52 días" },
    { id: "camilo", title: "Camilo Restrepo", leading: <Avatar name="Camilo Restrepo" />, description: "Corte y barba · vino hace 47 días" },
  ],
};
const LOST_REASONS: readonly BarListItem[] = [
  { id: "far", label: "Se mudó", value: 14 },
  { id: "price", label: "El precio", value: 9 },
  { id: "wait", label: "La espera", value: 6 },
];

/** Hace de servidor: responde un poco después. */
const waitForServer = () => new Promise<void>((resolve) => setTimeout(resolve, 1500));

/* ── Badge ─────────────────────────────────────────────────────────────────────────────── */

function RowWithBadge() {
  return (
    <ListSection>
      <ListItem
        title="Andrés Gómez"
        description="Hoy, 10:30"
        badge={<Badge variant="warning">Llega tarde</Badge>}
        accessory="chevron"
        onPress={() => toast("Abre la cita de Andrés Gómez")}
      />
    </ListSection>
  );
}

function RemovableFilters() {
  const [active, setActive] = React.useState(["Corte", "Barba", "Con anticipo"]);
  const remove = (filter: string) => setActive((filters) => filters.filter((item) => item !== filter));
  return (
    <View className="gap-3">
      <View className="-mx-4">
        <FilterChips filters={active.map((filter) => ({ id: filter, label: filter, onRemove: () => remove(filter) }))} />
      </View>
      <Text variant="muted">{active.length ? `Citas con: ${active.join(", ")}` : "Sin filtros: ves todas las citas."}</Text>
    </View>
  );
}

/* ── Avisos ────────────────────────────────────────────────────────────────────────────── */

function ToastKinds() {
  // El aire de arriba es para el aviso: sale en lo alto de la pantalla.
  return (
    <View className="gap-2 pt-24">
      <Button variant="outline" onPress={() => toast("Nota guardada")}>Guardar la nota</Button>
      <Button variant="outline" onPress={() => toast.success("Cita cobrada")}>Cobrar</Button>
      <Button variant="outline" onPress={() => toast.info("Mañana es festivo: abres a las 10:00")}>Ver mañana</Button>
      <Button variant="outline" onPress={() => toast.warning("Quedan 2 pomadas")}>Vender una pomada</Button>
      <Button variant="outline" onPress={() => toast.error("No se pudo conectar", { description: "Revisa el internet e intenta de nuevo." })}>Sincronizar</Button>
    </View>
  );
}

function DeleteWithUndo() {
  const [services, setServices] = React.useState(["Corte clásico", "Arreglo de barba", "Corte y barba"]);
  const remove = (name: string) => {
    const previous = services;
    setServices(services.filter((service) => service !== name));
    toast("Servicio eliminado", {
      description: `${name} ya no sale en la reserva.`,
      action: { label: "Deshacer", onClick: () => setServices(previous) },
    });
  };
  return (
    <View className="pt-24">
      <ListSection title="Servicios">
        {services.map((name) => (
          <ListItem key={name} title={name} actions={<Button variant="ghost" size="sm" aria-label={`Eliminar ${name}`} onPress={() => remove(name)}>Eliminar</Button>} />
        ))}
      </ListSection>
    </View>
  );
}

function ToastAfterWaiting() {
  const [isImporting, setIsImporting] = React.useState(false);
  const importClients = async () => {
    setIsImporting(true);
    try {
      await waitForServer();
      toast.success("Clientes importados", { description: "Entraron 48 y ninguno repetido." });
    } catch {
      toast.error("No se pudo importar el archivo");
    } finally {
      setIsImporting(false);
    }
  };
  return (
    <View className="pt-24">
      <Button loading={isImporting} loadingLabel="Importando…" onPress={importClients}>Importar clientes</Button>
    </View>
  );
}

function PersistentToast() {
  const [notice, setNotice] = React.useState<string | number | null>(null);
  const warn = () => setNotice(toast.warning("La caja sigue abierta", { description: "Ciérrala antes de irte.", duration: Infinity }));
  const closeRegister = () => {
    if (notice !== null) toast.dismiss(notice);
    setNotice(null);
  };
  return (
    <View className="gap-2 pt-24">
      <Button variant="outline" disabled={notice !== null} onPress={warn}>Terminar el día</Button>
      <Button disabled={notice === null} onPress={closeRegister}>Cerrar la caja</Button>
    </View>
  );
}

/* ── Texto ─────────────────────────────────────────────────────────────────────────────── */

function KpiRow() {
  const kpis = [
    { label: "Citas", value: "24", delta: "+3", tone: "positive" },
    { label: "Ocupación", value: "82 %", delta: "+6 %", tone: "positive" },
    { label: "No vinieron", value: "2", delta: "+1", tone: "negative" },
  ] as const;
  return (
    <View className="flex-row">
      {kpis.map((kpi, index) => (
        <View key={kpi.label} className={index > 0 ? "flex-1 border-l border-border pl-3" : "flex-1"}>
          <Text variant="caption">{kpi.label}</Text>
          <Text size="xl" weight="semibold" tabular>{kpi.value}</Text>
          <Text variant="small" tone={kpi.tone} tabular>{kpi.delta}</Text>
        </View>
      ))}
    </View>
  );
}

/* ── Filtros y búsqueda ────────────────────────────────────────────────────────────────── */

function ClientFilters() {
  const [barber, setBarber] = React.useState<string | null>("daniela");
  const [onlyVip, setOnlyVip] = React.useState(false);
  const found = CLIENTS.filter((client) => (!barber || client.barber === barber) && (!onlyVip || client.isVip));
  const clear = () => {
    setBarber(null);
    setOnlyVip(false);
  };
  // El contador y los chips salen de esta misma lista.
  const applied = [
    ...(barber ? [{ id: "barber", label: BARBERS.find((item) => item.value === barber)?.label ?? barber, onRemove: () => setBarber(null) }] : []),
    ...(onlyVip ? [{ id: "vip", label: "Solo VIP", onRemove: () => setOnlyVip(false) }] : []),
  ];
  return (
    <View className="gap-3">
      <FilterSheet count={applied.length} resultCount={found.length} noun="cliente" onClear={clear}>
        <Field label="Barbero">
          <Select options={BARBERS} value={barber} onValueChange={setBarber} placeholder="Cualquiera" inSheet />
        </Field>
        <Switch label="Solo VIP" description="Los que más vuelven" checked={onlyVip} onCheckedChange={setOnlyVip} />
      </FilterSheet>
      <View className="-mx-4">
        <FilterChips filters={applied} onClear={clear} />
      </View>
      <ListSection>
        {found.map((client) => (
          <ListItem key={client.name} title={client.name} leading={<Avatar name={client.name} />} />
        ))}
      </ListSection>
    </View>
  );
}

function ServiceSearch() {
  const [query, setQuery] = React.useState("");
  const [chosen, setChosen] = React.useState<readonly string[]>(["Corte clásico"]);
  const found = SERVICES.filter((service) => service.name.toLowerCase().includes(query.trim().toLowerCase()));
  const toggle = (name: string) => setChosen(chosen.includes(name) ? chosen.filter((item) => item !== name) : [...chosen, name]);
  return (
    <View className="gap-3">
      <SearchField value={query} onChangeText={setQuery} placeholder="Buscar servicio" />
      {found.map((service) => (
        <SelectableRow key={service.name} role="checkbox" label={service.name} description={service.detail} checked={chosen.includes(service.name)} onPress={() => toggle(service.name)} />
      ))}
      {found.length === 0 ? <Text variant="muted">{`Nada con «${query.trim()}».`}</Text> : null}
    </View>
  );
}

/* ── Ajustes ───────────────────────────────────────────────────────────────────────────── */

function FollowUpSettings() {
  const [isActive, setIsActive] = React.useState(true);
  const [days, setDays] = React.useState<number | null>(7);
  return (
    <SettingsBlock title="Seguimiento" hint="Cuándo se llama a quien no ha vuelto.">
      <SettingsSwitch label="Crear tareas" hint="Aparecen en «Por hacer»." checked={isActive} onCheckedChange={setIsActive} />
      <SettingsRow label="Días de espera" disabled={!isActive}>
        <NumberField className="w-44" aria-label="Días de espera" value={days} onValueChange={setDays} min={1} max={60} disabled={!isActive} />
      </SettingsRow>
    </SettingsBlock>
  );
}

function SettingsPage() {
  const [createsTasks, setCreatesTasks] = React.useState(true);
  const [remindsClient, setRemindsClient] = React.useState(false);
  return (
    <View className="gap-section">
      <SettingsBlock title="Seguimiento" footer="Las tareas aparecen en «Por hacer».">
        <SettingsSwitch label="Crear tareas" checked={createsTasks} onCheckedChange={setCreatesTasks} />
        <SettingsRow label="Días de espera" value="7 días" onPress={() => toast("Abre los días de espera")} />
      </SettingsBlock>
      <SettingsBlock title="Recordatorios">
        <SettingsSwitch label="Avisar un día antes" checked={remindsClient} onCheckedChange={setRemindsClient} />
      </SettingsBlock>
    </View>
  );
}

/* ── Plantillas ────────────────────────────────────────────────────────────────────────── */

function TemplateShelf() {
  const { open, openTemplate } = useTemplateCatalog({ groups: SHELVES, onUseTemplate: (template) => toast.success(`Usas «${template.name}»`) });
  const seeMore: TemplateDefinition = { ...FREQUENT, id: "ver-mas", label: "Ver más plantillas", meta: "Todo el catálogo", icon: "templates", tone: "neutral", items: [] };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3">
      {TEMPLATES.map((template) => (
        <TemplateTile key={template.id} template={template} onPress={() => openTemplate(template.id)} />
      ))}
      <TemplateTile template={seeMore} dashed onPress={open} />
    </ScrollView>
  );
}

function TemplateGallery() {
  const { openTemplate } = useTemplateCatalog({ groups: SHELVES, onUseTemplate: (template) => toast.success(`Usas «${template.name}»`) });
  return (
    <View className="flex-row flex-wrap justify-between gap-y-3">
      {TEMPLATES.map((template) => (
        <View key={template.id} className="w-[48%]">
          <TemplateTile template={template} variant="card" onPress={() => openTemplate(template.id)} />
        </View>
      ))}
    </View>
  );
}

function TemplateRows() {
  const { openTemplate } = useTemplateCatalog({ groups: SHELVES, onUseTemplate: (template) => toast.success(`Usas «${template.name}»`) });
  return (
    <View className="gap-2">
      {TEMPLATES.map((template) => (
        <TemplateTile key={template.id} template={template} variant="row" onPress={() => openTemplate(template.id)} />
      ))}
    </View>
  );
}

function TemplateWeights() {
  const even: TemplateDefinition = {
    ...PACKAGE,
    name: "Reparto parejo",
    description: "Las tres líneas pesan lo mismo.",
    meta: "3 líneas",
    items: [
      { label: "Corte", weight: 30 },
      { label: "Barba", weight: 30 },
      { label: "Cejas", weight: 30 },
    ],
  };
  const uneven: TemplateDefinition = {
    ...even,
    name: "Reparto desigual",
    description: "Casi todo se lo lleva la primera.",
    items: [
      { label: "Corte", weight: 80 },
      { label: "Barba", weight: 40 },
      { label: "Cejas", weight: 20 },
    ],
  };
  return (
    <View className="flex-row gap-3">
      <View className="flex-1">
        <TemplateTile template={even} variant="card" onPress={() => toast("Abre el reparto parejo")} />
      </View>
      <View className="flex-1">
        <TemplateTile template={uneven} variant="card" onPress={() => toast("Abre el reparto desigual")} />
      </View>
    </View>
  );
}

function CatalogFromShortcuts() {
  const { openTemplate } = useTemplateCatalog({ groups: SHELVES, onUseTemplate: (template) => toast.success(`Usas «${template.name}»`) });
  return (
    <ListSection title="Atajos">
      <ListItem title="Premiar al cliente frecuente" accessory="chevron" onPress={() => openTemplate("frecuente")} />
      <ListItem title="Escribir a quien dejó de venir" accessory="chevron" onPress={() => openTemplate("volver")} />
      <ListItem title="Saludar en el cumpleaños" accessory="chevron" onPress={() => openTemplate("cumple")} />
    </ListSection>
  );
}

function CatalogWithOneShelf() {
  const { open } = useTemplateCatalog({
    groups: [{ id: "all", label: "Todas las plantillas", templates: TEMPLATES }],
    onUseTemplate: (template) => toast.success(`Usas «${template.name}»`),
  });
  return <Button onPress={open}>Ver las plantillas</Button>;
}

function SurveyCatalog() {
  const { open } = useTemplateCatalog({
    groups: SURVEYS,
    title: "Encuestas listas",
    description: "Cada una trae sus preguntas escritas y lo que pesa cada una en el resultado.",
    onUseTemplate: (survey) => toast.success(`Lanzas «${survey.name}»`),
  });
  return <Button onPress={open}>Elegir una encuesta</Button>;
}

/* ── Esperas ───────────────────────────────────────────────────────────────────────────── */

function ImportButton() {
  const [isImporting, setIsImporting] = React.useState(false);
  const start = async () => {
    setIsImporting(true);
    await waitForServer();
    setIsImporting(false);
    toast.success("48 clientes importados");
  };
  return (
    <Button loading={isImporting} loadingLabel="Importando…" onPress={start}>
      <ThemaIcon name="upload" size="sm" tone="inverse" />
      <Text>Importar clientes</Text>
    </Button>
  );
}

function AttentionWhileLoading() {
  const [topics, setTopics] = React.useState<readonly AttentionTopic[] | null>(null);
  return (
    <View className="gap-3">
      {topics ? <AttentionCenter label="Por atender" topics={topics} calmTitle="Todo al día" calmDetail="No hay clientes por atender." /> : <SkeletonAttentionCenter />}
      <Button variant="outline" onPress={() => setTopics(topics ? null : [LATE_CLIENTS])}>{topics ? "Volver a la espera" : "Llegan los avisos"}</Button>
    </View>
  );
}

function FiltersWhileLoading() {
  const [days, setDays] = React.useState<readonly string[] | null>(null);
  const [day, setDay] = React.useState("Hoy");
  return (
    <View className="gap-3">
      {days ? (
        <View className="flex-row gap-2">
          {days.map((name) => (
            <Chip key={name} role="radio" selected={name === day} onPress={() => setDay(name)}>{name}</Chip>
          ))}
        </View>
      ) : (
        <SkeletonFilterRow count={3} />
      )}
      <Button variant="outline" onPress={() => setDays(days ? null : ["Hoy", "Mañana", "Esta semana"])}>{days ? "Volver a la espera" : "Llegan los filtros"}</Button>
    </View>
  );
}

function ReasonsWhileLoading() {
  const [reasons, setReasons] = React.useState<readonly BarListItem[] | null>(null);
  return (
    <View className="gap-3">
      <ChartCard title="Por qué no volvieron" loading={reasons === null}>
        <BarList items={reasons ?? []} unit="clientes" />
      </ChartCard>
      <Button variant="outline" onPress={() => setReasons(reasons ? null : LOST_REASONS)}>{reasons ? "Volver a la espera" : "Llegan los datos"}</Button>
    </View>
  );
}

/* ── Comentarios ───────────────────────────────────────────────────────────────────────── */

function CampaignAfterCharging() {
  const [isCharged, setIsCharged] = React.useState(false);
  const campaign: FeedbackCampaignConfig = {
    id: "cobro-2026-12",
    name: "el cobro en una pantalla",
    sections: [
      { value: "cobro", label: "El cobro" },
      { value: "recibo", label: "El recibo" },
    ],
  };
  return (
    <View className="gap-3">
      <FeedbackCampaign campaign={campaign} context="Cobro" done={isCharged} />
      <ListSection>
        <ListItem title="Andrés Gómez" description="Corte y barba" meta="$ 45.000" badge={isCharged ? <Badge variant="positive">Pagada</Badge> : undefined} />
      </ListSection>
      <Button disabled={isCharged} onPress={() => setIsCharged(true)}>{isCharged ? "Cobrada" : "Cobrar"}</Button>
    </View>
  );
}

function TellUsButton() {
  const openFeedback = useFeedbackEntry();
  return <Button variant="outline" onPress={() => void openFeedback({ context: "Agenda", capture: false })}>Contar algo</Button>;
}

function FeedbackThatCanFail() {
  const send = async (values: FeedbackValues) => {
    await waitForServer();
    // Lo que diga este error sale debajo del comentario.
    if (values.comment.toLowerCase().includes("error")) throw new Error("No se pudo enviar. Tu comentario sigue aquí; inténtalo de nuevo.");
  };
  // El proveedor va una vez, en la raíz. `TellUsButton` abre la hoja con `useFeedbackEntry()`.
  return (
    <FeedbackProvider sections={[]} onSubmit={send}>
      <TellUsButton />
    </FeedbackProvider>
  );
}

/** «Código › Ejemplos»: usos enteros, para copiar y partir de ahí. */
export const UI_EXAMPLES = defineScenes({
  badge: {
    ejemplos: {
      status: {
        hug: true,
        note: "El icono va en talla xs y con el tono de su variante. La palabra dice el estado; el color solo acompaña.",
        render: () => (
          <View className="flex-row flex-wrap gap-2">
            <Badge variant="positive" icon={<ThemaIcon name="success" size="xs" tone="positive" />}>Completada</Badge>
            <Badge variant="warning" icon={<ThemaIcon name="clock" size="xs" tone="warning" />}>Pendiente</Badge>
            <Badge variant="negative" icon={<ThemaIcon name="close" size="xs" tone="negative" />}>Vencida</Badge>
          </View>
        ),
      },
      "as-link": { label: "En una fila que se abre", note: "En la app la etiqueta no se toca: se toca la fila entera, que lleva a la cita.", render: () => <RowWithBadge /> },
      removable: { label: "Filtros que se quitan", note: "Lo que se quita de un toque es `FilterChips`, no una etiqueta: el chip entero responde al dedo.", render: () => <RemovableFilters /> },
    },
  },
  "thema-toaster": {
    ejemplos: {
      kinds: { note: "Cada tipo trae su icono. Los de éxito, advertencia y error también vibran.", render: () => <ToastKinds /> },
      "with-action": { note: "Se elimina de inmediato y el aviso ofrece recuperarlo.", render: () => <DeleteWithUndo /> },
      promise: { label: "Al terminar una espera", note: "En la app la espera va en el botón. El aviso cuenta cómo terminó.", render: () => <ToastAfterWaiting /> },
      persistent: { render: () => <PersistentToast /> },
    },
  },
  text: {
    ejemplos: {
      weights: {
        hug: true,
        render: () => (
          <View className="gap-1">
            <Text weight="normal">Corte y barba con Mateo</Text>
            <Text weight="medium">Corte y barba con Mateo</Text>
            <Text weight="semibold">Corte y barba con Mateo</Text>
            <Text weight="bold">Corte y barba con Mateo</Text>
          </View>
        ),
      },
      tones: {
        hug: true,
        render: () => (
          <View className="gap-1">
            <Text tone="positive">Confirmó su cita</Text>
            <Text tone="warning">Vence en 2 días</Text>
            <Text tone="negative">No respondió</Text>
            <Text tone="primary">Ver detalle</Text>
          </View>
        ),
      },
      kpi: { render: () => <KpiRow /> },
      truncate: {
        note: "`truncate` corta en una línea, o en dos con la letra grande del sistema. Para más líneas, `numberOfLines`. El texto completo se lee al abrir la ficha.",
        render: () => (
          <View className="w-64 gap-3">
            <Text truncate>Andrés Gómez pidió degradado bajo y dejar el largo de arriba.</Text>
            <Text numberOfLines={2}>Andrés Gómez pidió degradado bajo, dejar el largo de arriba y perfilar la barba con navaja.</Text>
          </View>
        ),
      },
    },
  },
  "filter-panel": {
    ejemplos: {
      complete: { label: "Hoja y chips", note: "El contador, los chips y la lista salen del mismo estado, así nunca se contradicen.", render: () => <ClientFilters /> },
    },
  },
  settings: {
    ejemplos: {
      plain: { label: "Un grupo", note: "Un interruptor y un número corto. Al apagar el primero, el segundo se apaga con él.", render: () => <FollowUpSettings /> },
      card: { label: "Una pantalla de ajustes", note: "Cada grupo ya lleva su caja. Lo que se edita aparte enseña su valor y una flecha.", render: () => <SettingsPage /> },
    },
  },
  "template-tile": {
    ejemplos: {
      shelf: { note: "La variante compacta: una fila que se desliza, con una ficha punteada al final que abre el catálogo completo.", render: () => <TemplateShelf /> },
      gallery: { note: "La variante card, de a dos por fila: portada teñida arriba y la ficha en superficie limpia.", render: () => <TemplateGallery /> },
      rows: { note: "La variante row: la miniatura, el nombre completo y su medida, con la flecha al final.", render: () => <TemplateRows /> },
      weights: { render: () => <TemplateWeights /> },
    },
  },
  "search-field": {
    ejemplos: {
      drawer: { label: "En una hoja", note: "Arriba de la lista, a 44 pt. Lo elegido se conserva aunque la búsqueda lo esconda.", render: () => <ServiceSearch /> },
    },
  },
  "template-catalog-drawer": {
    ejemplos: {
      "deep-link": { label: "Desde un atajo a la ficha", note: "`openTemplate` abre el catálogo en la plantilla que señala cada atajo. «Atrás» lleva a la galería.", render: () => <CatalogFromShortcuts /> },
      "single-group": { hug: true, label: "Catálogo de un solo estante", note: "Con un solo grupo sale la recomendada y, debajo, un estante con todas.", render: () => <CatalogWithOneShelf /> },
      "custom-texts": { hug: true, label: "Otro tema, mismo catálogo", note: "El catálogo no sabe de qué son las líneas de una plantilla. Con otro `title` y `description` sirve para encuestas.", render: () => <SurveyCatalog /> },
    },
  },
  spinner: {
    ejemplos: {
      "in-button": { hug: true, note: "`loading` cambia el icono por el indicador y bloquea el botón. `loadingLabel` dice qué está pasando.", render: () => <ImportButton /> },
      inline: {
        hug: true,
        render: () => (
          <View className="flex-row items-center gap-2">
            <Spinner tone="primary" label="Calculando la nómina" />
            <Text size="sm" tone="secondary">Calculando la nómina de la semana…</Text>
          </View>
        ),
      },
      panel: {
        render: () => (
          <View className="h-40 items-center justify-center gap-3 rounded-2xl border border-border/60 bg-card">
            <Spinner size="large" label="Cerrando la caja" />
            <Text size="sm" tone="secondary">Cerrando la caja…</Text>
          </View>
        ),
      },
    },
  },
  "screen-skeletons": {
    ejemplos: {
      attention: { note: "La silueta tiene la forma de la tarjeta: los avisos llegan a su mismo sitio.", render: () => <AttentionWhileLoading /> },
      filters: { note: "`count` es cuántos filtros van a salir.", render: () => <FiltersWhileLoading /> },
      "bar-list": { note: "En la app la pone `ChartCard` con `loading`. El título es el de verdad desde el principio.", render: () => <ReasonsWhileLoading /> },
    },
  },
  "feedback-campaign": {
    ejemplos: {
      live: { label: "Al terminar de cobrar", note: "Cobra la cita y sale arriba de la pantalla. Quien opina o la cierra no la vuelve a ver.", render: () => <CampaignAfterCharging /> },
    },
  },
  "feedback-dialog": {
    ejemplos: {
      error: { hug: true, render: () => <FeedbackThatCanFail /> },
    },
  },
});
