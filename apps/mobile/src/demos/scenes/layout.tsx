import { router, Stack } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import { matchesSearchText } from "@/lib/search/personSearch";
import AccountScreen from "~/app/cuenta";
import { ActionFab, ActionsSheetPanel, DataListActionRail, FAB_CLEARANCE, RailButton, ScreenActionsRow, SelectionToolbar, type RailAction } from "~/vaho/actions";
import { ProcessCenter, ProcessList, publishProcess, updateProcess, type ShellProcess } from "~/vaho/app-shell";
import { MetricCard } from "~/vaho/charts";
import { Avatar, Badge, IconTile, SectionHeader } from "~/vaho/data-display";
import { Field, Input, Stepper } from "~/vaho/forms";
import { toast } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { CoverHero, InfoCard, InfoCardSkeleton, Stat } from "~/vaho/layout";
import { DataList, ListItem, ListSection, NavRow, type DataListServer } from "~/vaho/lists";
import { ModuleScreen, ThemaTabs } from "~/vaho/navigation";
import { PanelBox, PanelBoxHead, PanelCard, PanelCardHead, PanelField, PanelQuestion, PanelSubpage } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { GlobalSearch, SearchField, type SearchNavigateItem, type SearchObjectItem } from "~/vaho/search";
import { RadioGroup, Switch } from "~/vaho/selection";
import { Text } from "~/vaho/typography";
import { ActionTile } from "~/vaho/utility";

import { Live } from "../Live";
import { SHOP_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";


const PEOPLE = [
  { id: "1", name: "Santiago Pérez", detail: "Corte clásico · 10:00 a. m." },
  { id: "2", name: "Mateo Rojas", detail: "Fade y barba · 11:30 a. m." },
  { id: "3", name: "Andrés Gómez", detail: "Arreglo de barba · 1:00 p. m." },
  { id: "4", name: "Julián Torres", detail: "Corte niño · 3:30 p. m." },
] as const;

/* Buscar */

const CLIENTS: readonly SearchObjectItem[] = [
  { id: "c1", title: "Santiago Pérez", meta: ["cliente", "14 visitas", "Sede Centro"], keywords: ["300 123 4567"], kind: "Cliente", group: "Clientes", onSelect: say("Abre la ficha de Santiago Pérez") },
  { id: "c2", title: "Mateo Rojas", meta: ["cliente", "12 visitas"], keywords: ["311 222 3344"], kind: "Cliente", group: "Clientes", onSelect: say("Abre la ficha de Mateo Rojas") },
];
const SCREENS: readonly SearchNavigateItem[] = [
  { id: "clientes", path: ["Clientes"], onSelect: say("Abre Clientes") },
  { id: "nomina", path: ["Más", "Nómina"], onSelect: say("Abre Nómina") },
  { id: "servicios", path: ["Más", "Servicios"], onSelect: say("Abre Servicios") },
];
const askClipper = (question: string) => void toast(`Le preguntas a Clipper: ${question}`);
const QUESTIONS = ["¿Quién no vuelve hace 2 meses?"];
const SERVICES = ["Corte clásico", "Corte y barba", "Afeitado con toalla", "Corte de niño"];

function SearchToolbar() {
  const [query, setQuery] = React.useState("");
  const found = SERVICES.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <View className="gap-stack">
      <View className="flex-row items-center gap-2">
        <SearchField className="flex-1" value={query} onChangeText={setQuery} placeholder="Buscar un servicio" />
        <Button variant="outline" onPress={say("Abre los filtros")}>Filtros</Button>
      </View>
      <ListSection>
        {found.length ? found.map((name) => <ListItem key={name} title={name} onPress={say(`Abre ${name}`)} />) : <ListItem title={`Nada con «${query.trim()}»`} />}
      </ListSection>
    </View>
  );
}

function FocusedSearch() {
  const [query, setQuery] = React.useState("");
  return <SearchField autoFocus value={query} onChangeText={setQuery} placeholder="Buscar un servicio" />;
}

function InitialSearch() {
  const [query, setQuery] = React.useState("barba");
  return <SearchField value={query} onChangeText={setQuery} placeholder="Buscar un servicio" />;
}

/* Lista que carga al llegar al final */

interface Client {
  id: string;
  name: string;
  phone: string;
}
const NAMES = ["Santiago Pérez", "Mateo Rojas", "Andrés Gómez", "Julián Torres", "Carlos Rojas", "Felipe Díaz", "Sebastián Ruiz", "Tomás Herrera", "Nicolás Vargas", "David Cárdenas", "Juan Pablo Ríos", "Esteban Mejía"];
const TOTAL = 248;
const PAGE = 20;
const LOAD_MS = 900;
const ALL_CLIENTS: readonly Client[] = Array.from({ length: TOTAL }, (_, index) => ({ id: String(index + 1), name: NAMES[index % NAMES.length] ?? "", phone: `300 100 ${4000 + index}` }));
const FEW = ALL_CLIENTS.slice(0, 3);
const clientId = (client: Client) => client.id;
const clientRow = (client: Client) => ({ title: client.name, description: client.phone, leading: <Avatar name={client.name} /> });
const openClient = (client: Client) => void toast(`Abre la ficha de ${client.name}`);
const findClients = (clients: readonly Client[], search: string) => clients.filter((client) => matchesSearchText(`${client.name} ${client.phone}`, search));

/** Lo que haría el servidor: busca, manda los siguientes 20 y, si el primer tramo falló, lo vuelve a intentar. */
function useClientPages({ clients = ALL_CLIENTS, first = PAGE, failsOnce = false }: { clients?: readonly Client[]; first?: number; failsOnce?: boolean } = {}) {
  const [search, setSearch] = React.useState("");
  const [count, setCount] = React.useState(first);
  const [loadError, setLoadError] = React.useState(failsOnce);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const found = findClients(clients, search);
  const onLoadMore = () => {
    setLoadError(false);
    setLoadingMore(true);
    timer.current = setTimeout(() => {
      setCount((now) => now + PAGE);
      setLoadingMore(false);
    }, LOAD_MS);
  };
  const server: DataListServer = { total: found.length, hasMore: count < found.length, loadingMore, loadError, onLoadMore, search, onSearchChange: setSearch, resetKey: "clientes" };
  return { rows: found.slice(0, count), server };
}

function EndlessList() {
  const { rows, server } = useClientPages();
  return <DataList rows={rows} getRowId={clientId} item={clientRow} noun="cliente" summary={`${TOTAL} clientes`} onRowPress={openClient} server={server} />;
}

function ListWithoutTotal() {
  const { rows, server } = useClientPages();
  return <DataList rows={rows} getRowId={clientId} item={clientRow} noun="cliente" onRowPress={openClient} server={server} />;
}

function ShortList() {
  const { rows, server } = useClientPages({ clients: FEW });
  return <View className="h-72"><DataList rows={rows} getRowId={clientId} item={clientRow} noun="cliente" summary="3 clientes" onRowPress={openClient} server={server} /></View>;
}

/** El pie ofrece intentarlo otra vez, y a la segunda llegan. */
function FailedPage() {
  const { rows, server } = useClientPages({ first: FEW.length, failsOnce: true });
  return <View className="h-80"><DataList rows={rows} getRowId={clientId} item={clientRow} noun="cliente" onRowPress={openClient} server={server} /></View>;
}

/** Se queda cargando: es el estado que se enseña. */
function LoadingPage() {
  const { server } = useClientPages();
  const rows = findClients(FEW, server.search);
  return <View className="h-96"><DataList rows={rows} getRowId={clientId} item={clientRow} noun="cliente" onRowPress={openClient} server={{ ...server, hasMore: true, loadingMore: true }} /></View>;
}

/* Pasos y pestañas */

const STEPS = [
  { id: "servicio", label: "Servicio" },
  { id: "barbero", label: "Barbero" },
  { id: "hora", label: "Hora" },
  { id: "datos", label: "Tus datos" },
];

function BookingSteps() {
  const [current, setCurrent] = React.useState(2);
  const last = STEPS.length - 1;
  return (
    <View className="gap-section">
      <Stepper steps={STEPS} current={current} />
      <View className="flex-row gap-3">
        <Button variant="outline" className="flex-1" disabled={current === 0} onPress={() => setCurrent(current - 1)}>
          Atrás
        </Button>
        <Button className="flex-1" disabled={current === last} onPress={() => setCurrent(current + 1)}>
          Siguiente
        </Button>
      </View>
    </View>
  );
}

const CLIENT_TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "visitas", label: "Visitas" },
  { id: "notas", label: "Notas" },
];
const COUNT_TABS = [
  { id: "satisfaccion", label: "Satisfacción" },
  { id: "momentos", label: "Momentos", count: 4 },
  { id: "campanas", label: "Campañas" },
  { id: "metricas", label: "Métricas" },
];
const NO_MOMENTS = COUNT_TABS.map((tab) => (tab.id === "momentos" ? { ...tab, count: 0 } : tab));
const NEWS_TABS = [
  { id: "llamar", label: "Por llamar", count: 6, badge: 6 },
  { id: "fueron", label: "Se fueron", count: 2, badge: 2 },
  { id: "volvieron", label: "Volvieron", count: 9, badge: 9 },
];

function PanelTabs() {
  const [tab, setTab] = React.useState("resumen");
  return (
    <View className="gap-stack">
      <ThemaTabs tabs={CLIENT_TABS} activeTabId={tab} onTabChange={setTab} aria-label="Ficha del cliente" />
      <Text tone="muted">{CLIENT_TABS.find((item) => item.id === tab)?.label} de Santiago Pérez</Text>
    </View>
  );
}

function ScreenTabs() {
  const [tab, setTab] = React.useState("satisfaccion");
  return (
    <ModuleScreen title="Fidelización" description="Cómo salen tus clientes y qué los hace volver." tabs={COUNT_TABS} tab={tab} onTabChange={setTab}>
      <ListSection>
        {PEOPLE.map((person) => (
          <ListItem key={person.id} leading={<Avatar name={person.name} />} title={person.name} description={person.detail} onPress={say(`Abre la ficha de ${person.name}`)} />
        ))}
      </ListSection>
    </ModuleScreen>
  );
}

function CountTabs() {
  const [tab, setTab] = React.useState("satisfaccion");
  return <ThemaTabs tabs={COUNT_TABS} activeTabId={tab} onTabChange={setTab} aria-label="Fidelización" />;
}

/* Acciones */

const NEW: RailAction = { id: "new", label: "Nuevo", icon: "userAdd", scope: ["screen"], primary: true, create: true, onSelect: say("Abre el cliente nuevo") };
const EXPORT: RailAction = { id: "export", label: "Exportar", icon: "download", scope: ["screen"], onSelect: say("Prepara el archivo de clientes") };
const IMPORT: RailAction = { id: "import", label: "Cargar clientes", icon: "upload", scope: ["screen"], onSelect: say("Abre la carga de clientes") };
const RULES: RailAction = { id: "rules", label: "Reglas de fidelidad", icon: "sliders", scope: ["screen"], overflow: true, onSelect: say("Abre las reglas de fidelidad") };
const NO_FILTERS: RailAction = { id: "filter", label: "Filtrar", icon: "filter", scope: ["screen"], blockedReason: "No hay filtros para esta vista", onSelect: say("Abre los filtros") };
const EDIT: RailAction = { id: "edit", label: "Editar", icon: "edit", scope: ["single"], onSelect: say("Abre la ficha para editarla") };
const BOOK: RailAction = { id: "book", label: "Agendar", icon: "calendarAdd", scope: ["single"], onSelect: say("Abre la cita nueva") };
const MESSAGE: RailAction = { id: "message", label: "Enviar mensaje", icon: "mail", scope: ["bulk"], countInLabel: true, onSelect: say("Abre el mensaje") };
const DELETE: RailAction = { id: "delete", label: "Eliminar", icon: "close", scope: ["single", "bulk"], tone: "danger", countInLabel: true, onSelect: say("Clientes eliminados") };
const COPY: RailAction = { id: "copy", label: "Duplicar", icon: "copy", scope: ["single", "bulk"], onSelect: say("Clientes duplicados") };
const TAG: RailAction = { id: "tag", label: "Etiquetar", icon: "star", scope: ["single", "bulk"], onSelect: say("Elige una etiqueta") };

const SCREEN_ACTIONS: readonly RailAction[] = [NEW, EXPORT, IMPORT, { ...RULES, group: "settings" }];
const ACTIONS: readonly RailAction[] = [...SCREEN_ACTIONS, EDIT, BOOK, MESSAGE, DELETE];
const PAIR: readonly RailAction[] = [{ ...BOOK, scope: ["single", "bulk"] }, DELETE];
const BLOCKED: readonly RailAction[] = [{ ...BOOK, blockedReason: "Ya tiene una cita hoy" }, DELETE];
const MANY: readonly RailAction[] = [{ ...BOOK, scope: ["single", "bulk"] }, MESSAGE, TAG, COPY, DELETE];

/** Marcados que no caben a la vista: el recuento va por todos. */
const OFF_SCREEN = 8;
const toggleId = (ids: readonly string[], id: string) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]);

function useMarks(initial: readonly string[]) {
  const [marked, setMarked] = React.useState(initial);
  const toggle = (id: string) => setMarked((ids) => toggleId(ids, id));
  return { marked, toggle, clear: () => setMarked([]) };
}

/** Los clientes de hoy, con los marcados a la vista. */
function Visits({ marked, onToggle }: { marked: readonly string[]; onToggle?: (id: string) => void }) {
  return (
    <View className="flex-1 p-page">
      <ListSection title="Clientes de hoy">
        {PEOPLE.map((person) => (
          <ListItem
            key={person.id}
            leading={<Avatar name={person.name} />}
            title={person.name}
            description={person.detail}
            selected={marked.includes(person.id)}
            accessory="check"
            onPress={onToggle ? () => onToggle(person.id) : undefined}
          />
        ))}
      </ListSection>
    </View>
  );
}

function MarkedVisits() {
  const { marked, toggle, clear } = useMarks(["1", "2"]);
  return (
    <View className="flex-1 bg-background">
      {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
      <Visits marked={marked} onToggle={toggle} />
      <SelectionToolbar actions={ACTIONS} selectedCount={marked.length} onDone={clear} />
    </View>
  );
}

function LockedRail() {
  const { marked, toggle, clear } = useMarks(["1", "2"]);
  const [editing, setEditing] = React.useState(false);
  return (
    <View className="flex-1 bg-background">
      {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
      <Visits marked={marked} onToggle={toggle} />
      <View className="p-page">
        <Switch label="Editando un cliente" checked={editing} onCheckedChange={setEditing} />
      </View>
      <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={marked.length} onClearSelection={clear} locked={editing} />
    </View>
  );
}

function RailModes() {
  const { marked, toggle, clear } = useMarks([]);
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true }} />
      {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
      <Visits marked={marked} onToggle={toggle} />
      <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={marked.length} onClearSelection={clear} />
    </View>
  );
}

function SelectionTitle() {
  const { marked, toggle, clear } = useMarks(["1"]);
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true }} />
      {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
      <Visits marked={marked} onToggle={toggle} />
      <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={marked.length} onClearSelection={clear} />
    </View>
  );
}

const ROW_ACTIONS: readonly RailAction[] = [
  { id: "create", label: "Crear cliente", icon: "userAdd", scope: ["screen"], primary: true, onSelect: say("Abre el cliente nuevo") },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], onSelect: say("Prepara el archivo") },
  { id: "import", label: "Cargar clientes", icon: "upload", scope: ["screen"], onSelect: say("Abre la carga") },
  { id: "rules", label: "Reglas de fidelidad", icon: "settings", scope: ["screen"], group: "settings", onSelect: say("Abre las reglas") },
];
const ROW_FILTERS: RailAction = { id: "filters", label: "Filtros", icon: "filter", scope: ["screen"], group: "view", value: "2 puestos", onSelect: say("Abre los filtros") };

/** Como en `DataList`: la lupa abre el campo debajo y «Cancelar» lo guarda. */
function SearchingRow({ initial = "" }: { initial?: string }) {
  const [text, setText] = React.useState(initial);
  const [isOpen, setIsOpen] = React.useState(initial !== "");
  const close = () => {
    setText("");
    setIsOpen(false);
  };
  return (
    <View className="gap-3">
      <ScreenActionsRow title="Clientes" actions={[...ROW_ACTIONS, ROW_FILTERS]} search={{ label: "Buscar por nombre", isOpen, onToggle: isOpen ? close : () => setIsOpen(true) }} />
      {isOpen ? <SearchField value={text} onChangeText={setText} placeholder="Buscar por nombre" onCancel={close} /> : null}
    </View>
  );
}

function FabOverList() {
  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerClassName="p-page" contentContainerStyle={{ paddingBottom: FAB_CLEARANCE }}>
        <ListSection title="Clientes">
          {ALL_CLIENTS.slice(0, PAGE).map((client) => (
            <ListItem key={client.id} leading={<Avatar name={client.name} />} title={client.name} description={client.phone} onPress={() => openClient(client)} />
          ))}
        </ListSection>
      </ScrollView>
      <ActionFab label="Nuevo cliente" icon="userAdd" onPress={say("Abre el cliente nuevo")} />
    </View>
  );
}

function ActionsPanel({ actions = SCREEN_ACTIONS }: { actions?: readonly RailAction[] }) {
  return <ActionsSheetPanel title="Clientes" actions={actions} />;
}

/* Procesos */

const IMPORT_ID = "escena-importar";
const IMPORT_TOTAL = 480;

function LiveProcess() {
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const start = () => {
    timers.current.forEach(clearTimeout);
    publishProcess({ id: IMPORT_ID, icon: "upload", title: "Importar clientes", meta: `0 de ${IMPORT_TOTAL}`, progress: 0 });
    timers.current = [
      ...[25, 50, 75].map((progress, index) => setTimeout(() => updateProcess(IMPORT_ID, { progress, meta: `${(IMPORT_TOTAL * progress) / 100} de ${IMPORT_TOTAL}` }), (index + 1) * LOAD_MS)),
      setTimeout(() => updateProcess(IMPORT_ID, { progress: undefined, done: true, meta: `${IMPORT_TOTAL} clientes` }), 4 * LOAD_MS),
    ];
  };
  return (
    <View className="gap-stack">
      <Button variant="outline" onPress={start}>
        Importar clientes
      </Button>
      <ProcessCenter />
    </View>
  );
}

const RUNNING: ShellProcess = { id: "clientes", icon: "upload", title: "Importar clientes", meta: "120 de 480", progress: 25 };
const WAITING: ShellProcess = { id: "nomina", icon: "download", title: "Exportar nómina de noviembre", meta: "En cola" };
const DONE: ShellProcess = { id: "fotos", title: "Subir fotos de la galería", meta: "24 fotos subidas", done: true, actionLabel: "Ver", onAction: say("Abre la galería") };
const FAILED: ShellProcess = { id: "productos", title: "Importar productos", meta: "Faltan las columnas «precio» y «categoría»", failed: true, actionLabel: "Intentar de nuevo", onAction: say("Vuelve a importar los productos") };

/* Foto y paneles */

function BranchField() {
  return <PanelField eyebrow="Sede" value="Chapinero" detail="Cra. 13 n.º 63-20 · 6 sillas" icon="barbershop" onOpen={say("Abre las sedes")} />;
}

function Barbers() {
  return (
    <ListSection title="Elige tu barbero">
      {["Daniela Osorio", "Mateo Ruiz", "Camilo Rojas", "Julián Mora"].map((name) => (
        <ListItem key={name} leading={<Avatar name={name} />} title={name} description="Disponible hoy" onPress={say(`Elegiste a ${name}`)} />
      ))}
    </ListSection>
  );
}

function ReceiptSwitch() {
  const [isOn, setIsOn] = React.useState(true);
  return (
    <PanelBox onPress={() => setIsOn(!isOn)} checked={isOn} aria-label="Enviar el recibo">
      <PanelBoxHead title="Enviar el recibo" description="Por mensaje, al terminar" action={<Switch checked={isOn} onCheckedChange={setIsOn} />} />
    </PanelBox>
  );
}

const BARBERS = [
  { value: "mateo", label: "Mateo Ruiz" },
  { value: "daniela", label: "Daniela Osorio" },
];
const SLOTS = [
  { value: "10:30", label: "10:30 a. m.", description: "Su hora de siempre · Mateo" },
  { value: "11:15", label: "11:15 a. m.", description: "Libre · Mateo" },
  { value: "14:00", label: "2:00 p. m.", description: "Libre · Daniela" },
];

function BarberQuestion() {
  const [barber, setBarber] = React.useState("mateo");
  return (
    <PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link" size="sm" onPress={say("Abre todos los barberos")}>Ver todos</Button>}>
      <RadioGroup aria-label="Con quién se corta" value={barber} onValueChange={setBarber} options={BARBERS} />
    </PanelQuestion>
  );
}

function ReceiptPage() {
  const [email, setEmail] = React.useState("");
  return (
    <>
      <PanelSubpage title="Enviar recibo" dirty={email !== ""} footer={<Button fullWidth disabled={!email} onPress={say(`Recibo enviado a ${email}`)}>Enviar recibo</Button>}>
        <Field label="Correo" description="Le llega con el detalle de lo que pagó.">
          <Input inputMode="email" value={email} onChangeText={setEmail} placeholder="santiago.perez@correo.com" />
        </Field>
      </PanelSubpage>
      <Stack.Screen options={{ headerShown: true }} />
    </>
  );
}

export const LAYOUT_SCENES = defineScenes({
  "global-search": {
    tipos: {
      trigger: { hug: true, label: "Lupa", note: "En la app abre su propia pantalla. Sin teclado, el atajo sobra.", render: () => <Button variant="ghost" size="icon" aria-label="Buscar o preguntar" onPress={() => router.push("/buscar")}><ThemaIcon name="search" /></Button> },
      home: { full: true, note: "Sin escribir dice qué se puede buscar. Lo último que abriste sale aquí.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} placeholder="Busca un cliente, una pantalla…" recentsKey={null} /> },
      results: { skip: "Los resultados salen al escribir: pruébalo en «El índice»." },
      ask: { full: true, note: "Con onAsk ofrece preguntas antes de escribir y, después, preguntar lo escrito.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} onAsk={askClipper} askSuggestions={QUESTIONS} placeholder="Busca un cliente, una pantalla…" recentsKey={null} /> },
    },
    casos: {
      index: { full: true, note: "Escribe «santiago» o «nómina». Los registros van por grupo y las pantallas, por cualquier tramo de su ruta.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} onAsk={askClipper} recentsKey={null} /> },
      "en-la-pagina": { skip: "En la app la búsqueda es siempre una pantalla: el teclado ocupa la mitad de abajo." },
      "sin-agente": { full: true, note: "Sin onAsk no aparece «Preguntar a Clipper»: solo registros y pantallas.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} placeholder="Buscar clientes" recentsKey={null} /> },
      "en-el-shell": { skip: "En la app no hay shell: la búsqueda es una pantalla con su propia ruta." },
    },
  },
  "search-field": {
    tipos: {
      md: { label: "En una hoja o una ficha", note: "44 pt de alto, como los demás campos. En una pantalla va la barra del sistema.", render: () => <Live start="">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar cliente" />}</Live> },
      sm: { skip: "En la app tiene un solo tamaño: el que pide el dedo." },
      expanding: { skip: "En la app el campo está siempre a la vista: no sale de un botón." },
    },
    casos: {
      toolbar: { render: () => <SearchToolbar /> },
      focus: { note: "Con el foco aparece «Cancelar» al lado: borra y cierra el teclado.", render: () => <FocusedSearch /> },
      initial: { note: "Si viene de un enlace, llega con su texto.", render: () => <InitialSearch /> },
    },
    estados: {
      empty: { note: "Dice qué se busca.", render: () => <Live start="">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar un servicio" />}</Live> },
      typed: { note: "La cruz para borrar sale mientras escribes.", render: () => <Live start="barba">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar un servicio" />}</Live> },
      disabled: { skip: "En la app no se apaga: mientras la lista llega, se ven filas en espera." },
      none: {
        render: () => (
          <View className="gap-stack">
            <Live start="tatuaje">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar un servicio" />}</Live>
            <ListSection><ListItem title="Nada con «tatuaje»" /></ListSection>
          </View>
        ),
      },
    },
  },
  "pagination-shell": {
    tipos: {
      summary: {
        full: true,
        label: "Con el total",
        note: "No hay páginas: el total va arriba y la lista carga al llegar al final.",
        render: () => <EndlessList />,
      },
      pages: { skip: "En la app no se salta de página: la lista sigue al bajar." },
      bare: {
        full: true,
        label: "Sin total",
        note: "Sin summary cuando la pantalla ya dice cuántos hay.",
        render: () => <ListWithoutTotal />,
      },
    },
    casos: {
      table: { full: true, label: "Al final de una lista", note: "Baja: antes de llegar al final pide las 20 siguientes, hasta los 248.", render: () => <EndlessList /> },
      compact: { skip: "Sin páginas no hay controles que poner sueltos." },
    },
    estados: {
      first: {
        full: true,
        label: "Al empezar",
        note: "Llegan las primeras 20; el resto espera a que bajes.",
        render: () => <EndlessList />,
      },
      middle: {
        label: "Cargando más",
        note: "Dos filas en espera al final, donde van a salir las nuevas.",
        render: () => <LoadingPage />,
      },
      last: {
        label: "Al final",
        note: "Ya están todos: la lista acaba en la última fila.",
        render: () => <ShortList />,
      },
      failed: {
        label: "No cargó",
        note: "Lo que ya estaba se queda y el pie ofrece intentarlo otra vez.",
        render: () => <FailedPage />,
      },
    },
  },
  stepper: {
    tipos: {
      horizontal: { label: "Compacto", note: "En qué paso vas, su nombre y una barra. Los círculos no caben en un teléfono.", render: () => <Stepper steps={STEPS} current={2} /> },
      vertical: { skip: "En la app solo hay una forma: compacta y arriba del formulario." },
      clickable: { skip: "En la app se vuelve con «Atrás»: los pasos no se tocan." },
    },
    casos: {
      wizard: { label: "Una cita en 4 pasos", note: "El paso vive fuera: current avanza y vuelve con los botones.", render: () => <BookingSteps /> },
      vertical: { skip: "En la app no hay forma vertical ni descripción por paso." },
      error: {
        label: "Un paso con error",
        note: "El paso no cambia de color: el error va en el campo que falla.",
        render: () => (
          <View className="gap-section">
            <Stepper steps={STEPS} current={3} />
            <Field label="Celular" error="Faltan números: son 10."><Input inputMode="tel" defaultValue="300 100" /></Field>
          </View>
        ),
      },
      compact: { skip: "En la app tiene un solo tamaño, y ya es compacto." },
    },
    estados: {
      start: { render: () => <Stepper steps={STEPS} current={0} /> },
      middle: { render: () => <Stepper steps={STEPS} current={2} /> },
      error: { skip: "El paso no lleva error: se ve en el campo que falla." },
      done: { label: "Último paso", render: () => <Stepper steps={STEPS} current={3} /> },
    },
  },
  "thema-tabs": {
    tipos: {
      view: { label: "En un panel", note: "Con nombres cortos ocupa todo el ancho. Si no caben, como aquí, las pestañas se deslizan.", render: () => <Live start="satisfaccion">{(value, setValue) => <ThemaTabs tabs={COUNT_TABS} activeTabId={value} onTabChange={setValue} />}</Live> },
      page: { skip: "En la app hay una sola forma: la misma en un panel y en una pantalla." },
      fit: { skip: "En la app ocupa siempre todo el ancho: se toca mejor." },
      toned: { label: "Con novedades", note: "count da el número y badge pone un punto a lo que espera por ti.", render: () => <Live start="llamar">{(value, setValue) => <ThemaTabs tabs={NEWS_TABS} activeTabId={value} onTabChange={setValue} />}</Live> },
    },
    casos: {
      view: { label: "En un panel", note: "Cambia lo que hay debajo sin salir de la ficha.", render: () => <PanelTabs /> },
      page: { full: true, label: "En una pantalla", note: "ModuleScreen las pone bajo la descripción.", render: () => <ScreenTabs /> },
      badges: { label: "Con contadores", note: "count va junto al nombre, sin color.", render: () => <CountTabs /> },
    },
    estados: {
      first: { render: () => <Live start="satisfaccion">{(value, setValue) => <ThemaTabs tabs={COUNT_TABS} activeTabId={value} onTabChange={setValue} />}</Live> },
      badge: { render: () => <Live start="momentos">{(value, setValue) => <ThemaTabs tabs={COUNT_TABS} activeTabId={value} onTabChange={setValue} />}</Live> },
      zero: {
        note: "Con hideEmpty, la pestaña en cero no sale. Aquí falta «Momentos».",
        render: () => <Live start="satisfaccion">{(value, setValue) => <ThemaTabs hideEmpty tabs={NO_MOMENTS} activeTabId={value} onTabChange={setValue} />}</Live>,
      },
    },
  },
  "action-rail-shell": {
    tipos: {
      screen: { note: "Sin nada marcado no hay barra: las acciones van en la fila de arriba.", render: () => <ScreenActionsRow actions={[EXPORT, NEW]} /> },
      selection: { note: "Sale abajo al marcar la primera fila, en el lugar de las pestañas.", render: () => <SelectionToolbar actions={PAIR} selectedCount={2} /> },
      vertical: { skip: "En la app la barra va siempre abajo: no se gira ni se arrastra." },
      collapsed: { skip: "En la app no se recoge: sale al marcar y se va con «Listo»." },
    },
    casos: {
      "full-rail": { full: true, label: "Con filas marcadas", note: "Toca los clientes: la barra se va al soltar el último.", render: () => <MarkedVisits /> },
      blocked: { full: true, label: "Mientras editas", note: "Con locked la barra se quita y lo marcado se conserva. Al terminar, vuelve.", render: () => <LockedRail /> },
      "context-key": { skip: "En la app la barra no repite su entrada al cambiar de contexto." },
      divider: { skip: "En la app los botones van a partes iguales, sin divisoria." },
    },
    estados: {
      open: { hug: true, label: "Sin selección", note: "Las acciones de la pantalla, en la hoja de «⋮».", render: () => <ActionsPanel actions={[EXPORT, NEW]} /> },
      selection: { note: "Las de la selección ocupan el lugar de las pestañas.", render: () => <SelectionToolbar actions={PAIR} selectedCount={2} /> },
      "blocked-action": { note: "Sigue en la hoja, apagada y con su motivo debajo.", render: () => <ActionsPanel actions={[EXPORT, NO_FILTERS, NEW]} /> },
      collapsed: { skip: "En la app no se recoge: si estorba, se quita del todo." },
    },
  },
  "data-list-action-rail": {
    tipos: {
      screen: { note: "La hoja de «⋮»: lo que se hace y, aparte, los ajustes. «Nuevo» queda fuera, a la vista.", render: () => <ActionsPanel /> },
      single: { note: "Las de la pantalla se van y entran las que valen para uno.", render: () => <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={1} onClearSelection={say("Se suelta lo marcado")} /> },
      bulk: { note: "Se caen las individuales. El recuento va en el título de la cabecera.", render: () => <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={3} onClearSelection={say("Se suelta lo marcado")} /> },
      fab: { label: "La fila de la pantalla", note: "La acción con primary va con su nombre, a lo ancho; las demás, en «⋮». Es ScreenActionsRow.", render: () => <ScreenActionsRow actions={SCREEN_ACTIONS} title="Clientes" /> },
    },
    casos: {
      modes: { full: true, note: "Marca un cliente y luego otro: «Editar» y «Agendar» solo valen para uno.", render: () => <RailModes /> },
      tiers: { full: true, label: "Los pesos de una pantalla", note: "La principal, a lo ancho. Lo demás espera en «⋮», a su lado.", render: () => <RailModes /> },
      overflow: { note: "Caben tres en iPhone y cuatro en Android. Lo demás se pliega en «Más»; si sobra una sola, se queda.", render: () => <SelectionToolbar actions={MANY} selectedCount={2} /> },
    },
    estados: {
      screen: { render: () => <ScreenActionsRow actions={SCREEN_ACTIONS} title="Clientes" /> },
      blocked: { note: "blockedReason la deja a la vista, apagada. Al tocarla, dice por qué.", render: () => <DataListActionRail title="Clientes" actions={BLOCKED} selectedCount={1} onClearSelection={say("Se suelta lo marcado")} /> },
      filter: { skip: "En la app el filtro puesto se ve como un chip encima de la lista." },
      collapsed: { skip: "Con locked la barra se quita del todo: no queda nada que ver." },
    },
  },
  "compact-actions-row": {
    tipos: {
      list: { label: "Con filtros", note: "La acción con id «filters» sale entre buscar y «⋮».", render: () => <SearchingRow /> },
      screen: { note: "«⋮» y la principal, a la derecha.", render: () => <ScreenActionsRow title="Clientes" actions={ROW_ACTIONS} /> },
      search: { render: () => <SearchingRow initial="Mateo" /> },
    },
    casos: {
      direct: { note: "Va directa: un menú de una opción sobra.", render: () => <ScreenActionsRow actions={ROW_ACTIONS.slice(0, 2)} /> },
      alone: { note: "Un solo icono, en el mismo sitio.", render: () => <ScreenActionsRow actions={ROW_ACTIONS.slice(1, 2)} /> },
    },
    ejemplos: {
      list: { full: true, note: "`ModuleScreen` la pone sola con `actions`; `DataList` suma los filtros con `filters`.", render: () => <ScreenActionsRow title="Clientes" actions={[...ROW_ACTIONS, ROW_FILTERS]} /> },
    },
    estados: {
      ready: { render: () => <ScreenActionsRow title="Clientes" actions={ROW_ACTIONS} /> },
      blocked: { note: "Al tocarla, un aviso dice por qué.", render: () => <ScreenActionsRow title="Clientes" actions={[{ ...ROW_ACTIONS[0], blockedReason: "Sin conexión no se puede crear" }, ...ROW_ACTIONS.slice(1)]} /> },
    },
  },
  "action-fab": {
    tipos: {
      primary: { note: "La acción principal de la agenda: un botón redondo, igual en iPhone y Android.", render: () => <View className="h-24"><ActionFab label="Nuevo cliente" icon="userAdd" onPress={say("Abre el cliente nuevo")} /></View> },
      count: { skip: "Con filas marcadas lo sustituye la barra de abajo, que en la app es otra pieza: SelectionToolbar." },
      only: { label: "Con otro icono", note: "El icono dice qué crea y el lector de pantalla lee su nombre. Al tocarlo lo hace: no hay abanico.", render: () => <View className="h-24"><ActionFab label="Nueva cita" icon="calendarAdd" onPress={say("Abre la cita nueva")} /></View> },
    },
    casos: {
      modes: { full: true, label: "Sobre una lista", note: "No se mueve. La lista deja su alto libre abajo y la última fila siempre se puede leer.", render: () => <FabOverList /> },
    },
    estados: {
      idle: { note: "Con sombra: es lo único que flota en la pantalla.", render: () => <View className="h-24"><ActionFab label="Nuevo cliente" icon="userAdd" onPress={say("Abre el cliente nuevo")} /></View> },
      count: { skip: "En la app no cuenta lo marcado: el número va en el título de la pantalla." },
      blocked: { label: "No se puede ahora", note: "Sigue a la vista. Al tocarlo, un aviso dice por qué.", render: () => <View className="h-24"><ActionFab label="Nueva cita" icon="calendarAdd" blockedReason="La caja está cerrada" onPress={say("Abre la cita nueva")} /></View> },
    },
  },
  "rail-button": {
    tipos: {
      icon: { hug: true, label: "Icono y nombre", note: "El nombre va debajo: con el dedo no hay tooltip que lo diga.", render: () => <View className="w-60 flex-row"><RailButton icon="download" label="Exportar" onPress={say("Prepara el archivo")} /><RailButton icon="mail" label="Enviar recordatorio" onPress={say("Recordatorio enviado")} /></View> },
      danger: { hug: true, render: () => <View className="w-28 flex-row"><RailButton icon="close" label="Cancelar cita" tone="danger" onPress={say("Cita cancelada")} /></View> },
      pressed: { skip: "En la app la barra solo lleva acciones: los filtros van encima de la lista." },
      primary: { note: "No va en la barra: en la agenda es el botón redondo; en las demás pantallas, la primera de la fila de acciones.", render: () => <View className="h-24"><ActionFab label="Nueva cita" icon="calendarAdd" onPress={say("Abre la cita nueva")} /></View> },
      create: { note: "En la app es un ActionTile, dentro de una hoja.", render: () => <ActionTile leading={<IconTile icon="calendarAdd" />} title="Arma la cita" description="Cliente, servicio, barbero y hora." onPress={say("Abre la cita nueva")} /> },
    },
    casos: {
      tones: {
        note: "danger es para lo que no se deshace. Con blockedReason se ve apagado y al tocarlo dice por qué.",
        render: () => (
          <View className="flex-row rounded-2xl bg-card p-2">
            <RailButton icon="check" label="Confirmar" onPress={say("Cita confirmada")} />
            <RailButton icon="calendar" label="Reagendar" blockedReason="La cita ya se cobró" onPress={say("Abre las horas libres")} />
            <RailButton icon="close" label="Cancelar" tone="danger" onPress={say("Cita cancelada")} />
          </View>
        ),
      },
      primary: {
        label: "La principal",
        note: "En la agenda, un botón redondo abajo a la derecha. No comparte sitio con la barra.",
        render: () => (
          <View className="h-24">
            <ActionFab label="Nueva cita" icon="calendarAdd" onPress={say("Abre la cita nueva")} />
          </View>
        ),
      },
      "create-option": {
        label: "Opciones de crear",
        note: "Cada opción es un ActionTile con su icono, su título y una línea.",
        render: () => (
          <View className="gap-stack">
            <ActionTile leading={<IconTile icon="calendarAdd" />} title="Arma la cita" description="Cliente, servicio, barbero y hora." onPress={say("Abre la cita nueva")} />
            <ActionTile leading={<IconTile icon="clock" tone="info" />} title="Bloquear un rato" description="Nadie puede reservar esa hora" onPress={say("Abre el bloqueo de la agenda")} />
          </View>
        ),
      },
      animated: { skip: "En la app los botones no entran uno a uno: la barra sale completa." },
    },
    estados: {
      rest: { hug: true, render: () => <View className="w-44 flex-row"><RailButton icon="download" label="Exportar" onPress={say("Prepara el archivo")} /><RailButton icon="mail" label="Recordar" onPress={say("Recordatorio enviado")} /></View> },
      focus: { skip: "Con el dedo no hay foco de teclado." },
      pressed: { skip: "En la app un botón de la barra no se queda pulsado: hace su acción." },
      blocked: { hug: true, note: "Se ve apagado; al tocarlo, un aviso dice por qué.", render: () => <View className="w-20 flex-row"><RailButton icon="calendarAdd" label="Agendar" blockedReason="Marca un cliente primero" onPress={say("Abre la cita nueva")} /></View> },
      pending: { hug: true, label: "En curso", note: "Gira y no responde hasta terminar.", render: () => <View className="w-20 flex-row"><RailButton icon="mail" label="Recordar" pending onPress={say("Recordatorio enviado")} /></View> },
    },
  },
  "rail-selection-chip": {
    tipos: {
      flat: {
        full: true,
        label: "En la cabecera",
        note: "El recuento es el título de la pantalla. «Listo» suelta lo marcado.",
        render: () => (
          <Live start={["1", "2", "3"]}>
            {(marked, setMarked) => (
              <View className="flex-1 bg-background">
                <Stack.Screen options={{ headerShown: true }} />
                {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
                <Visits marked={marked} onToggle={(id) => setMarked(toggleId(marked, id))} />
                <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={marked.length} onClearSelection={() => setMarked([])} />
              </View>
            )}
          </Live>
        ),
      },
      one: {
        full: true,
        render: () => (
          <Live start={["1"]}>
            {(marked, setMarked) => (
              <View className="flex-1 bg-background">
                <Stack.Screen options={{ headerShown: true }} />
                {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
                <Visits marked={marked} onToggle={(id) => setMarked(toggleId(marked, id))} />
                <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={marked.length} onClearSelection={() => setMarked([])} />
              </View>
            )}
          </Live>
        ),
      },
      feminine: {
        full: true,
        render: () => (
          <Live start={["1", "2"]}>
            {(marked, setMarked) => (
              <View className="flex-1 bg-background">
                <Stack.Screen options={{ headerShown: true }} />
                <Visits marked={marked} onToggle={(id) => setMarked(toggleId(marked, id))} />
                <DataListActionRail title="Citas" gender="f" actions={PAIR} selectedCount={marked.length} onClearSelection={() => setMarked([])} />
              </View>
            )}
          </Live>
        ),
      },
      upright: { skip: "En la app no hay barra vertical: el recuento va siempre en el título." },
    },
    casos: {
      table: { full: true, label: "Ligado a la lista", note: "Marca otro cliente y el título cambia. Al soltar el último vuelve a decir «Clientes».", render: () => <SelectionTitle /> },
      gender: { skip: "Concuerda igual que en la web, con gender: se ve en «Femenino»." },
      vertical: { skip: "En la app no hay barra vertical." },
    },
    estados: {
      one: {
        full: true,
        render: () => (
          <Live start={["2"]}>
            {(marked, setMarked) => (
              <View className="flex-1 bg-background">
                <Stack.Screen options={{ headerShown: true }} />
                {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
                <Visits marked={marked} onToggle={(id) => setMarked(toggleId(marked, id))} />
                <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={marked.length} onClearSelection={() => setMarked([])} />
              </View>
            )}
          </Live>
        ),
      },
      many: {
        full: true,
        render: () => (
          <Live start={["1", "2", "3", "4"]}>
            {(marked, setMarked) => (
              <View className="flex-1 bg-background">
                <Stack.Screen options={{ headerShown: true }} />
                {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Clientes" className="px-page pt-2" /> : null}
                <Visits marked={marked} onToggle={(id) => setMarked(toggleId(marked, id))} />
                <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={marked.length ? marked.length + OFF_SCREEN : 0} onClearSelection={() => setMarked([])} />
              </View>
            )}
          </Live>
        ),
      },
      upright: { skip: "En la app no hay barra vertical." },
    },
  },
  "process-center": {
    tipos: {
      running: { render: () => <ProcessList processes={[RUNNING]} /> },
      waiting: { render: () => <ProcessList processes={[WAITING]} /> },
      done: { render: () => <ProcessList processes={[DONE]} /> },
      failed: { render: () => <ProcessList processes={[FAILED]} /> },
    },
    casos: {
      live: { note: "Lanza la importación: la fila avanza y al terminar se queda como hecha. En la app la lista se abre en una hoja.", render: () => <LiveProcess /> },
    },
    estados: {
      empty: { note: "Sin procesos, la hoja explica qué aparecerá ahí.", render: () => <ProcessList processes={[]} /> },
      running: { render: () => <ProcessList processes={[RUNNING]} /> },
      mixed: { render: () => <ProcessList processes={[RUNNING, WAITING, FAILED]} /> },
      done: { render: () => <ProcessList processes={[DONE]} /> },
      paused: { label: "Sin conexión", note: "Lo que corría queda en pausa: no ha fallado.", render: () => <ProcessList paused processes={[RUNNING]} /> },
    },
  },
  "account-menu": {
    tipos: {
      full: { full: true, note: "Una hoja, no un menú: quién eres, tu sucursal y tu rol, cada uno en su fila y con su lista.", render: () => <AccountScreen /> },
      "no-role": { skip: "En la app el rol es una fila de la misma hoja, no una píldora." },
      "no-user": { skip: "En la app siempre hay una persona: sin sesión solo se ve la entrada." },
      barber: { skip: "El rol elegido lleva su marca en la misma hoja: no cambia de forma." },
    },
    casos: {
      default: { hug: true, note: "Ábrela: cambiar de sucursal o de rol vuelve a montar la app con lo suyo.", render: () => <Button variant="outline" onPress={() => router.push("/cuenta")}>Abrir tu cuenta</Button> },
      "sin-rol": { skip: "La hoja de la app enseña siempre los roles mientras es una demo." },
      "sin-persona": { skip: "En la app siempre hay una persona con la sesión abierta." },
      empresas: { skip: "El consumo y los enlaces de administración solo están en la web." },
    },
  },
  "cover-hero": {
    tipos: {
      photo: { full: true, note: "Pasa por debajo de la barra de estado y se pliega al bajar.", render: () => <CoverHero imageUrl={SHOP_PHOTO} title="Arma tu cita" lead="Elige sede, servicio y barbero; luego, tu hora."><BranchField /></CoverHero> },
      wide: { skip: "En la app la foto tiene un solo alto, el del teléfono." },
      aside: { full: true, note: "aside deja algo a la derecha del título, con su propio fondo sobre la foto.", render: () => <CoverHero imageUrl={SHOP_PHOTO} title="Elige tu barbero" lead="Todos cortan; cambia el estilo." aside={<Badge variant="secondary">3 libres hoy</Badge>}><BranchField /></CoverHero> },
      none: { full: true, render: () => <CoverHero title="Arma tu cita" lead="Elige sede, servicio y barbero; luego, tu hora."><BranchField /></CoverHero> },
    },
    casos: {
      "no-image": { full: true, note: "Sin imageUrl queda el hueco en gris y el título con el color del tema.", render: () => <CoverHero title="Elige tus servicios"><Barbers /></CoverHero> },
    },
    estados: {
      loading: { full: true, render: () => <CoverHero title="Arma tu cita" lead="Elige sede, servicio y barbero; luego, tu hora."><BranchField /></CoverHero> },
      loaded: { full: true, note: "La foto entra con un fundido, salvo que hayas pedido menos movimiento.", render: () => <CoverHero imageUrl={SHOP_PHOTO} title="Arma tu cita" lead="Elige sede, servicio y barbero; luego, tu hora."><BranchField /></CoverHero> },
    },
  },
  "panel-card": {
    tipos: {
      cita: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title={"Mié 18 dic · 10:30\u00a0a.\u00a0m."} lead="Con Mateo · 45 min" aside={<Badge variant="positive">Su hora de siempre</Badge>} />
            <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="Santiago Pérez" detail="Frecuente · 14 visitas" onOpen={say("Abre la lista de clientes")} /></PanelQuestion>
          </PanelCard>
        ),
      },
      venta: {
        render: () => (
          <PanelCard tone="success">
            <PanelCardHead eyebrow="Venta" title="$ 68.000" lead="Corte clásico + barba · Daniela" aside={<Badge variant="positive">Pagada</Badge>} />
            <PanelQuestion title="¿Cómo pagó?"><PanelField eyebrow="Medio de pago" icon="wallet" value="Tarjeta débito" detail="Datáfono 2" onOpen={say("Abre los medios de pago")} /></PanelQuestion>
          </PanelCard>
        ),
      },
      cliente: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Cliente" title="Andrés Gómez" lead="Viene cada 3 semanas · 14 visitas" />
            <PanelQuestion title="¿Con quién se corta?"><PanelField eyebrow="Su barbero" round value="Camilo" detail="Lo pidió 10 veces" onOpen={say("Abre la lista de barberos")} /></PanelQuestion>
          </PanelCard>
        ),
      },
      fila: {
        render: () => (
          <PanelCard tone="warning">
            <PanelCardHead eyebrow="Fila sin cita" title="3 en espera" lead="La próxima silla en 12 min" aside={<Badge variant="caution">Espera larga</Badge>} />
            <PanelQuestion title="¿Quién sigue?"><PanelField eyebrow="Turno 1" round value="Julián Torres" detail="Corte · llegó 10:05" onOpen={say("Abre el turno de Julián")} /></PanelQuestion>
          </PanelCard>
        ),
      },
    },
    casos: {
      basic: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title="Mié 25 nov · 1:00 p. m." lead="Con Mateo Ruiz · 45 min" aside={<Badge variant="positive">Su hora de siempre</Badge>} />
            <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="Javier Ramírez" detail="Frecuente · +57 300 •••" onOpen={say("Abre la lista de clientes")} /></PanelQuestion>
            <PanelQuestion title="¿Qué se va a hacer?"><PanelField eyebrow="Servicios" value="Corte clásico" detail="45 min · $ 45.000" onOpen={say("Abre la lista de servicios")} /></PanelQuestion>
          </PanelCard>
        ),
      },
    },
    estados: {
      empty: {
        note: "Sin nada elegido, el título pide lo primero y el campo dice qué va en él.",
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title="Elige la hora" />
            <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="" placeholder="Busca por nombre o celular" onOpen={say("Abre la lista de clientes")} /></PanelQuestion>
          </PanelCard>
        ),
      },
      partial: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title={"Mié 18 dic · 10:30\u00a0a.\u00a0m."} lead="Con Mateo · 45 min" />
            <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="" placeholder="Busca por nombre o celular" onOpen={say("Abre la lista de clientes")} /></PanelQuestion>
          </PanelCard>
        ),
      },
      ready: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title={"Mié 18 dic · 10:30\u00a0a.\u00a0m."} lead="Con Mateo · 45 min" aside={<Badge variant="positive">Su hora de siempre</Badge>} />
            <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="Santiago Pérez" detail="Frecuente · 14 visitas" onOpen={say("Abre la lista de clientes")} /></PanelQuestion>
          </PanelCard>
        ),
      },
      locked: {
        render: () => (
          <PanelCard tone="info">
            <PanelCardHead eyebrow="Cita en curso" title={"10:30\u00a0a.\u00a0m. · Mateo"} lead="Empezó hace 12 min" aside={<Badge variant="info">En silla</Badge>} />
            <PanelField eyebrow="Cliente" round value="Santiago Pérez" locked lockedHint="Ya ingresó: no se puede cambiar" />
          </PanelCard>
        ),
      },
    },
  },
  "panel-box": {
    tipos: {
      default: { render: () => <PanelBox><PanelBoxHead leading={<IconTile icon="wallet" shape="circle" />} title="Saldo a favor" description="$ 20.000 disponibles" action={<Button size="sm" variant="outline" onPress={say("Usas los $ 20.000")}>Usar</Button>} /></PanelBox> },
      subtle: {
        render: () => (
          <PanelBox tone="subtle" className="gap-1.5">
            <View className="flex-row justify-between"><Text tone="secondary">Corte clásico</Text><Text tabular>$ 45.000</Text></View>
            <View className="flex-row justify-between"><Text tone="secondary">Propina</Text><Text tabular>$ 5.000</Text></View>
            <View className="flex-row justify-between"><Text weight="semibold">Total</Text><Text weight="semibold" tabular>$ 50.000</Text></View>
          </PanelBox>
        ),
      },
      primary: { render: () => <PanelBox tone="primary"><PanelBoxHead leading={<IconTile icon="wallet" shape="circle" />} title="Saldo a favor" description="Se descuentan $ 20.000" action={<Button size="sm" variant="outline" onPress={say("Saldo sin usar")}>Quitar</Button>} /></PanelBox> },
      warning: { render: () => <PanelBox tone="warning"><PanelBoxHead title="Falta el depósito" description="$ 15.000 antes del viernes" action={<Button size="sm" variant="outline" onPress={say("Abre el cobro del depósito")}>Cobrar</Button>} /></PanelBox> },
    },
    casos: {
      list: {
        render: () => (
          <PanelBox divided>
            <PanelBoxHead title="Corte clásico" description="29 nov · Mateo" action={<Text tabular>$ 45.000</Text>} />
            <PanelBoxHead title="Corte y barba" description="6 nov · Mateo" action={<Text tabular>$ 68.000</Text>} />
          </PanelBox>
        ),
      },
      switch: { note: "Con onPress y checked, se enciende tocando cualquier parte.", render: () => <ReceiptSwitch /> },
      plain: {
        render: () => (
          <PanelBox tone="subtle" className="gap-1.5">
            <View className="flex-row justify-between"><Text tone="secondary">Subtotal</Text><Text tabular>$ 45.000</Text></View>
            <View className="flex-row justify-between"><Text weight="semibold">Total</Text><Text weight="semibold" tabular>$ 45.000</Text></View>
          </PanelBox>
        ),
      },
    },
    estados: {
      available: { render: () => <PanelBox><PanelBoxHead leading={<IconTile icon="wallet" shape="circle" />} title="Saldo a favor" description="$ 20.000 disponibles" action={<Button size="sm" variant="outline" onPress={say("Usas los $ 20.000")}>Usar</Button>} /></PanelBox> },
      applied: { render: () => <PanelBox tone="primary"><PanelBoxHead leading={<IconTile icon="wallet" shape="circle" />} title="Saldo a favor" description="Se descuentan $ 20.000" action={<Button size="sm" variant="outline" onPress={say("Saldo sin usar")}>Quitar</Button>} /></PanelBox> },
      missing: { render: () => <PanelBox tone="warning"><PanelBoxHead title="El saldo no alcanza" description="Faltan $ 25.000 por cobrar" /></PanelBox> },
    },
  },
  "panel-question": {
    tipos: {
      question: { render: () => <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="Mateo Rojas" detail="Frecuente" onOpen={say("Abre la lista de clientes")} /></PanelQuestion> },
      action: { render: () => <PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link" size="sm" onPress={say("Abre todos los barberos")}>Ver todos</Button>}><PanelField eyebrow="Su barbero" round value="Camilo" detail="15 visitas" onOpen={say("Abre la lista de barberos")} /></PanelQuestion> },
      data: { render: () => <PanelQuestion title="¿Qué se va a hacer?" aside={<Text size="sm" tone="muted">2 servicios</Text>}><PanelField eyebrow="Servicio" value="Corte + barba" detail="60 min" onOpen={say("Abre la lista de servicios")} /></PanelQuestion> },
      section: { render: () => <PanelQuestion title="Lo que se hizo"><PanelField eyebrow="Última visita" value="Corte degradado" detail="2 dic · con Daniela" /></PanelQuestion> },
    },
    casos: {
      basic: { render: () => <BarberQuestion /> },
    },
  },
  "nav-row": {
    tipos: {
      icon: { note: "Va dentro de una ListSection, que pone la caja del grupo.", render: () => <ListSection><NavRow leading={<ThemaIcon name="calendar" tone="muted" />} title="Sus citas" description="2 próximas · la siguiente el mié 18" onPress={say("Abre sus citas")} /></ListSection> },
      leading: { note: "leading admite lo que haga falta: un IconTile de marca, una foto.", render: () => <ListSection><NavRow leading={<IconTile icon="loyalty" shape="circle" />} title="Membresía" description="Plan Mensual · 3 de 4 cortes" onPress={say("Abre su membresía")} /></ListSection> },
      plain: { render: () => <ListSection><NavRow leading={<ThemaIcon name="mail" tone="muted" />} title="Enviar recibo" onPress={say("Abre el envío del recibo")} /></ListSection> },
      link: { label: "Enlace discreto", note: "En la app es la acción de SectionHeader, junto al título de la sección.", render: () => <SectionHeader title="Sus visitas" action={<Button variant="link" size="sm" onPress={say("Abre su historial")}>Ver su historial</Button>} /> },
    },
    casos: {
      basic: {
        label: "Un grupo de filas",
        note: "Cada fila lleva a otra pantalla; la última va sin línea.",
        render: () => (
          <ListSection title="Andrés Gómez">
            <NavRow leading={<ThemaIcon name="calendar" tone="muted" />} title="Sus citas" description="2 próximas" onPress={say("Abre sus citas")} />
            <NavRow leading={<ThemaIcon name="cashRegister" tone="muted" />} title="Sus compras" meta="$ 672.000" onPress={say("Abre sus compras")} />
            <NavRow leading={<ThemaIcon name="edit" tone="muted" />} title="Notas" description="Le gusta el degradado bajo" onPress={say("Abre sus notas")} />
          </ListSection>
        ),
      },
    },
  },
  "panel-subpage": {
    tipos: {
      flow: { note: "La fila abre la página en su propia pantalla. Se vuelve con «Atrás» o con el gesto.", render: () => <ListSection><NavRow leading={<ThemaIcon name="mail" tone="muted" />} title="Enviar recibo" description="Por correo o SMS" onPress={say("Abre el envío del recibo")} /></ListSection> },
      form: {
        full: true,
        note: "Un campo o dos y un solo botón principal, en el pie.",
        render: () => (
          <>
            <PanelSubpage title="Enviar recibo" footer={<Button fullWidth onPress={say("Recibo enviado")}>Enviar recibo</Button>}>
              <Field label="Correo"><Input inputMode="email" defaultValue="santiago.perez@correo.com" /></Field>
            </PanelSubpage>
            <Stack.Screen options={{ headerShown: true }} />
          </>
        ),
      },
      list: {
        full: true,
        note: "Reagendar: las horas libres, una por fila.",
        render: () => (
          <>
            <PanelSubpage title="Reagendar" footer={<Button fullWidth onPress={say("Cita reagendada")}>Reagendar la cita</Button>}>
              <PanelQuestion title="¿A qué hora?"><Live start="10:30">{(value, setValue) => <RadioGroup aria-label="Hora" value={value} onValueChange={setValue} options={SLOTS} />}</Live></PanelQuestion>
            </PanelSubpage>
            <Stack.Screen options={{ headerShown: true }} />
          </>
        ),
      },
      aside: {
        full: true,
        note: "aside deja una acción secundaria en la cabecera.",
        render: () => (
          <>
            <PanelSubpage title="Notas" aside={<Button variant="ghost" size="sm" onPress={say("Abre las notas para editarlas")}>Editar</Button>}>
              <Text>Degradado bajo con tijera arriba. No le gusta la raya marcada.</Text>
            </PanelSubpage>
            <Stack.Screen options={{ headerShown: true }} />
          </>
        ),
      },
    },
    casos: {
      basic: { full: true, label: "Con algo a medias", note: "Escribe un correo: el botón se enciende y salir sin enviarlo pregunta antes.", render: () => <ReceiptPage /> },
    },
  },
  "info-card": {
    tipos: {
      section: {
        render: () => (
          <InfoCard title="Su ritmo" description="Los últimos doce meses">
            <View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="18" /><Stat label="Vuelve cada" value="24 días" /><Stat label="Gasta" value="$ 42.000" /></View>
          </InfoCard>
        ),
      },
      accent: { render: () => <InfoCard accent title="Su ritmo" description="Los últimos doce meses"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="18" /><Stat label="Vuelve cada" value="24 días" /><Stat label="Gasta" value="$ 42.000" /></View></InfoCard> },
      skeleton: { render: () => <InfoCardSkeleton title="Su ritmo" rows={2} /> },
      stat: { render: () => <View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="18" /><Stat label="Por cobrar" value="$ 184.000" tone="warning" hint="3 citas" /></View> },
    },
    casos: {
      badge: { render: () => <InfoCard title="Membresía" description="Corte ilimitado" actions={<Badge variant="positive">Activa</Badge>}><Text tone="secondary">Se renueva el 3 de enero.</Text></InfoCard> },
      hints: {
        render: () => (
          <InfoCard title="Su ritmo">
            <View className="flex-row flex-wrap gap-4">
              <Stat label="Visitas" value="18" hint="Este año" />
              <Stat label="Vuelve cada" value="24 días" hint="Antes, 21" />
              <Stat label="Gasta" value="$ 42.000" hint="Por visita" />
            </View>
          </InfoCard>
        ),
      },
      dashboard: {
        render: () => (
          <View className="gap-stack">
            <MetricCard label="Vuelven" value="68 %" caption="De los clientes de noviembre" />
            <InfoCard accent title="Su ritmo"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="18" /><Stat label="Vuelve cada" value="24 días" /><Stat label="Gasta" value="$ 42.000" /></View></InfoCard>
          </View>
        ),
      },
    },
    estados: {
      loading: { render: () => <InfoCardSkeleton title="Su ritmo" description="Los últimos doce meses" rows={2} /> },
      ready: { render: () => <InfoCard title="Su ritmo" description="Los últimos doce meses"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="18" /><Stat label="Vuelve cada" value="24 días" /><Stat label="Gasta" value="$ 42.000" /></View></InfoCard> },
      news: { render: () => <InfoCard title="Su ritmo" description="Los últimos doce meses"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="18" /><Stat label="No llegó" value="3" tone="negative" hint="De 21 citas" /><Stat label="Gasta" value="$ 42.000" /></View></InfoCard> },
    },
  },
});
