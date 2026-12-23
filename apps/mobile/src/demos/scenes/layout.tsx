import { router, Stack } from "expo-router";
import * as React from "react";
import { ScrollView, View } from "react-native";

import AccountScreen from "~/app/cuenta";
import { ActionFab, ActionsSheetPanel, DataListActionRail, FAB_CLEARANCE, HeaderActions, RailButton, SelectionToolbar, type RailAction } from "~/vaho/actions";
import { ProcessCenter, ProcessList, publishProcess, updateProcess } from "~/vaho/app-shell";
import { MetricCard } from "~/vaho/charts";
import { Avatar, Badge, IconTile, SectionHeader } from "~/vaho/data-display";
import { Field, Input, Stepper } from "~/vaho/forms";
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

import { defineScenes } from "./types";

const noop = () => undefined;

const PEOPLE = [
  { id: "1", name: "Carlos Pérez", detail: "Corte y barba · 10:30 a. m." },
  { id: "2", name: "Mateo Vargas", detail: "Corte clásico · 11:15 a. m." },
  { id: "3", name: "Andrés Gómez", detail: "Perfilado de barba · 12:00 p. m." },
  { id: "4", name: "Julián Ríos", detail: "Corte de niño · 2:00 p. m." },
] as const;

/* Buscar */

const CLIENTS: readonly SearchObjectItem[] = [
  { id: "c1", title: "Carlos Pérez", meta: ["300 100 4000", "Hace 12 días"], kind: "Cliente", group: "Clientes", onSelect: noop },
  { id: "c2", title: "Mateo Vargas", meta: ["300 129 5073", "Hace 24 días"], kind: "Cliente", group: "Clientes", onSelect: noop },
  { id: "c3", title: "Andrés Gómez", meta: ["301 555 0199", "Ayer"], kind: "Cliente", group: "Clientes", onSelect: noop },
];
const SCREENS: readonly SearchNavigateItem[] = [
  { id: "clientes", path: ["Clientes"], onSelect: noop },
  { id: "nomina", path: ["Más", "Nómina"], onSelect: noop },
  { id: "servicios", path: ["Más", "Servicios"], onSelect: noop },
];
const QUESTIONS = ["¿Quién no ha vuelto hace más de 6 semanas?", "¿Cuánto llevo vendido hoy?"];
const SERVICES = ["Corte clásico", "Corte y barba", "Afeitado con toalla", "Corte de niño"];

function ServiceSearch() {
  const [query, setQuery] = React.useState("");
  return <SearchField value={query} onChangeText={setQuery} placeholder="Buscar un servicio" />;
}

function SearchToolbar() {
  const [query, setQuery] = React.useState("");
  const found = SERVICES.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <View className="gap-stack">
      <View className="flex-row items-center gap-2">
        <SearchField className="flex-1" value={query} onChangeText={setQuery} placeholder="Buscar un servicio" />
        <Button variant="outline">Filtros</Button>
      </View>
      <ListSection>
        {found.length ? found.map((name) => <ListItem key={name} title={name} />) : <ListItem title={`Nada con «${query.trim()}»`} />}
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
const NAMES = ["Carlos Pérez", "Mateo Vargas", "Andrés Gómez", "Julián Ríos", "Santiago Vélez", "Camilo Rojas", "Tomás Herrera", "Esteban Lara", "Nicolás Duarte", "Felipe Castro"];
const TOTAL = 60;
const PAGE = 20;
const LOAD_MS = 900;
const ALL_CLIENTS: readonly Client[] = Array.from({ length: TOTAL }, (_, index) => ({ id: String(index + 1), name: NAMES[index % NAMES.length] ?? "", phone: `300 100 ${4000 + index}` }));
const FEW = ALL_CLIENTS.slice(0, 3);
const clientId = (client: Client) => client.id;
const clientRow = (client: Client) => ({ title: client.name, description: client.phone, leading: <Avatar name={client.name} /> });
const SERVER: DataListServer = { total: TOTAL, hasMore: true, loadingMore: false, onLoadMore: noop, search: "", onSearchChange: noop, resetKey: "clientes" };

function EndlessList() {
  const [count, setCount] = React.useState(PAGE);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const loadMore = () => {
    setLoadingMore(true);
    timer.current = setTimeout(() => {
      setCount((now) => now + PAGE);
      setLoadingMore(false);
    }, LOAD_MS);
  };
  return (
    <DataList
      rows={ALL_CLIENTS.slice(0, count)}
      getRowId={clientId}
      item={clientRow}
      noun="cliente"
      summary={`${TOTAL} clientes`}
      server={{ ...SERVER, hasMore: count < TOTAL, loadingMore, onLoadMore: loadMore }}
    />
  );
}

/* Pasos y pestañas */

const STEPS = [
  { id: "cliente", label: "Cliente" },
  { id: "servicios", label: "Servicios" },
  { id: "hora", label: "Hora" },
  { id: "pago", label: "Pago" },
];

function BookingSteps() {
  const [current, setCurrent] = React.useState(1);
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
  { id: "hoy", label: "Hoy", count: 24 },
  { id: "tarde", label: "Tarde", count: 3 },
  { id: "listas", label: "Listas", count: 9 },
];
const NEWS_TABS = [
  { id: "llamar", label: "Por llamar", badge: 6 },
  { id: "agendados", label: "Agendados" },
  { id: "perdidos", label: "Perdidos" },
];

function PanelTabs() {
  const [tab, setTab] = React.useState("resumen");
  return (
    <View className="gap-stack">
      <ThemaTabs tabs={CLIENT_TABS} activeTabId={tab} onTabChange={setTab} accessibilityLabel="Ficha del cliente" />
      <Text tone="muted">{CLIENT_TABS.find((item) => item.id === tab)?.label} de Carlos Pérez</Text>
    </View>
  );
}

function ScreenTabs() {
  const [tab, setTab] = React.useState("hoy");
  return (
    <ModuleScreen title="Citas" description="Martes 22 de diciembre" tabs={COUNT_TABS} tab={tab} onTabChange={setTab}>
      <ListSection>
        {PEOPLE.map((person) => (
          <ListItem key={person.id} leading={<Avatar name={person.name} />} title={person.name} description={person.detail} />
        ))}
      </ListSection>
    </ModuleScreen>
  );
}

function CountTabs() {
  const [tab, setTab] = React.useState("hoy");
  return <ThemaTabs tabs={COUNT_TABS} activeTabId={tab} onTabChange={setTab} accessibilityLabel="Citas" />;
}

/* Acciones */

const NEW: RailAction = { id: "new", label: "Nueva cita", icon: "plus", scope: ["screen"], primary: true, create: true, onSelect: noop };
const EXPORT: RailAction = { id: "export", label: "Exportar", icon: "download", scope: ["screen"], onSelect: noop };
const RULES: RailAction = { id: "rules", label: "Reglas de la agenda", icon: "settings", scope: ["screen"], overflow: true, onSelect: noop };
const CONFIRM: RailAction = { id: "confirm", label: "Confirmar", icon: "check", scope: ["single", "bulk"], onSelect: noop };
const MESSAGE: RailAction = { id: "message", label: "Mensaje", icon: "chat", scope: ["single", "bulk"], onSelect: noop };
const MOVE: RailAction = { id: "move", label: "Reagendar", icon: "calendar", scope: ["single"], onSelect: noop };
const CANCEL: RailAction = { id: "cancel", label: "Cancelar", icon: "close", scope: ["single", "bulk"], tone: "danger", countInLabel: true, onSelect: noop };
const COPY: RailAction = { id: "copy", label: "Duplicar", icon: "copy", scope: ["single", "bulk"], onSelect: noop };
const PAID_MOVE: RailAction = { ...MOVE, scope: ["single", "bulk"], blockedReason: "Una de las citas ya se cobró" };

const SHEET_ACTIONS: readonly RailAction[] = [
  NEW,
  { id: "week", label: "Vista", icon: "calendar", scope: ["screen"], group: "view", value: "Semana", onSelect: noop },
  { id: "unconfirmed", label: "Solo sin confirmar", icon: "filter", scope: ["screen"], filter: true, active: true, onSelect: noop },
  EXPORT,
  { ...RULES, group: "settings" },
  { id: "clear", label: "Cancelar las citas del día", icon: "close", scope: ["screen"], tone: "danger", onSelect: noop },
];
const SCREEN_ACTIONS: readonly RailAction[] = [NEW, EXPORT, RULES];
const ACTIONS: readonly RailAction[] = [...SCREEN_ACTIONS, CONFIRM, MESSAGE, MOVE, CANCEL];
const BLOCKED: readonly RailAction[] = [CONFIRM, MESSAGE, PAID_MOVE];
const MANY: readonly RailAction[] = [CONFIRM, MESSAGE, PAID_MOVE, COPY, CANCEL];

function useMarks(initial: readonly string[]) {
  const [marked, setMarked] = React.useState(initial);
  const toggle = (id: string) => setMarked((ids) => (ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]));
  return { marked, toggle, clear: () => setMarked([]) };
}

/** Las citas de hoy, con las marcadas a la vista. */
function Visits({ marked, onToggle }: { marked: readonly string[]; onToggle?: (id: string) => void }) {
  return (
    <View className="flex-1 p-page">
      <ListSection title="Hoy">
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
      <Visits marked={marked} onToggle={toggle} />
      <SelectionToolbar actions={ACTIONS} selectedCount={marked.length} gender="f" onDone={clear} />
    </View>
  );
}

function LockedRail() {
  const { marked, toggle, clear } = useMarks(["1", "2"]);
  const [editing, setEditing] = React.useState(false);
  return (
    <View className="flex-1 bg-background">
      <Visits marked={marked} onToggle={toggle} />
      <View className="p-page">
        <Switch label="Editando una cita" checked={editing} onCheckedChange={setEditing} />
      </View>
      <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={marked.length} onClearSelection={clear} locked={editing} />
    </View>
  );
}

function RailModes() {
  const { marked, toggle, clear } = useMarks([]);
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true }} />
      <Visits marked={marked} onToggle={toggle} />
      <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={marked.length} onClearSelection={clear} />
    </View>
  );
}

function SelectionTitle() {
  const { marked, toggle, clear } = useMarks(["1"]);
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={{ headerShown: true }} />
      <Visits marked={marked} onToggle={toggle} />
      <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={marked.length} onClearSelection={clear} />
    </View>
  );
}

function FabOverList() {
  return (
    <View className="flex-1 bg-background">
      <ScrollView contentContainerClassName="p-page" contentContainerStyle={{ paddingBottom: FAB_CLEARANCE }}>
        <ListSection title="Clientes">
          {ALL_CLIENTS.slice(0, PAGE).map((client) => (
            <ListItem key={client.id} leading={<Avatar name={client.name} />} title={client.name} description={client.phone} />
          ))}
        </ListSection>
      </ScrollView>
      <ActionFab label="Nueva cita" onPress={noop} />
    </View>
  );
}

function ActionsPanel({ actions = SHEET_ACTIONS }: { actions?: readonly RailAction[] }) {
  return <ActionsSheetPanel title="Citas" actions={actions} />;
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

/* Foto y paneles */

/** La misma foto de la entrada de la web: la sirve la propia doc. */
const SHOP_PHOTO = "/login-barberia.webp";

function Barbers() {
  return (
    <ListSection title="Elige tu barbero">
      {["Daniela Osorio", "Mateo Ruiz", "Camilo Rojas", "Julián Mora"].map((name) => (
        <ListItem key={name} leading={<Avatar name={name} />} title={name} description="Disponible hoy" />
      ))}
    </ListSection>
  );
}

function ReceiptSwitch() {
  const [isOn, setIsOn] = React.useState(true);
  return (
    <PanelBox onPress={() => setIsOn(!isOn)} checked={isOn} accessibilityLabel="Enviar el recibo">
      <PanelBoxHead title="Enviar el recibo" description="Por mensaje, al cobrar" action={<Switch checked={isOn} onCheckedChange={setIsOn} />} />
    </PanelBox>
  );
}

const BARBERS = [
  { value: "mateo", label: "Mateo Ruiz" },
  { value: "daniela", label: "Daniela Osorio" },
];
const SLOTS = ["10:30 a. m.", "11:15 a. m.", "2:00 p. m.", "4:30 p. m."].map((label) => ({ value: label, label }));

function BarberQuestion() {
  const [barber, setBarber] = React.useState("mateo");
  return (
    <PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link" size="sm">Ver todos</Button>}>
      <RadioGroup aria-label="Con quién se corta" value={barber} onValueChange={setBarber} options={BARBERS} />
    </PanelQuestion>
  );
}

function ReceiptPage() {
  const [email, setEmail] = React.useState("");
  return (
    <>
      <PanelSubpage title="Enviar recibo" dirty={email !== ""} footer={<Button fullWidth disabled={!email}>Enviar recibo</Button>}>
        <Field label="Correo" description="Le llega con el detalle de lo que pagó.">
          <Input inputMode="email" value={email} onChangeText={setEmail} placeholder="carlos@correo.com" />
        </Field>
      </PanelSubpage>
      <Stack.Screen options={{ headerShown: true }} />
    </>
  );
}

export const LAYOUT_SCENES = defineScenes({
  "global-search": {
    tipos: {
      trigger: { hug: true, label: "Lupa", note: "En la app abre su propia pantalla. Sin teclado, el atajo sobra.", render: () => <Button variant="ghost" size="icon" aria-label="Buscar" onPress={() => router.push("/buscar")}><ThemaIcon name="search" /></Button> },
      home: { full: true, note: "Sin escribir dice qué se puede buscar. Lo último que abriste sale aquí.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} recentsKey={null} /> },
      results: { skip: "Los resultados salen al escribir: pruébalo en «El índice»." },
      ask: { full: true, note: "Con onAsk ofrece preguntas antes de escribir y, después, preguntar lo escrito.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} onAsk={noop} askSuggestions={QUESTIONS} recentsKey={null} /> },
    },
    casos: {
      index: { full: true, note: "Escribe «carlos» o «nómina». Los registros van por grupo y las pantallas, por cualquier tramo de su ruta.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} onAsk={noop} recentsKey={null} /> },
      "sin-agente": { full: true, note: "Sin onAsk no aparece «Preguntar a Clipper»: solo registros y pantallas.", render: () => <GlobalSearch objects={CLIENTS} navigate={SCREENS} placeholder="Buscar clientes" recentsKey={null} /> },
      "en-el-shell": { skip: "En la app no hay shell: la búsqueda es una pantalla con su propia ruta." },
    },
  },
  "search-field": {
    tipos: {
      md: { label: "En una hoja o una ficha", note: "44 pt de alto, como los demás campos. En una pantalla va la barra del sistema.", render: () => <SearchField value="" onChangeText={noop} placeholder="Buscar cliente" /> },
      sm: { skip: "En la app tiene un solo tamaño: el que pide el dedo." },
      expanding: { skip: "En la app el campo está siempre a la vista: no sale de un botón." },
    },
    casos: {
      toolbar: { render: () => <SearchToolbar /> },
      focus: { note: "Con el foco aparece «Cancelar» al lado: borra y cierra el teclado.", render: () => <FocusedSearch /> },
      initial: { note: "Si viene de un enlace, llega con su texto.", render: () => <InitialSearch /> },
    },
    estados: {
      empty: { note: "Dice qué se busca.", render: () => <SearchField value="" onChangeText={noop} placeholder="Buscar un servicio" /> },
      typed: { note: "La cruz para borrar sale mientras escribes.", render: () => <SearchField value="barba" onChangeText={noop} placeholder="Buscar un servicio" /> },
      disabled: { skip: "En la app no se apaga: mientras la lista llega, se ven filas en espera." },
      none: {
        render: () => (
          <View className="gap-stack">
            <SearchField value="tatuaje" onChangeText={noop} placeholder="Buscar un servicio" />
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
        render: () => <DataList rows={ALL_CLIENTS.slice(0, 20)} getRowId={clientId} item={clientRow} noun="cliente" summary="60 clientes" server={SERVER} />,
      },
      pages: { skip: "En la app no se salta de página: la lista sigue al bajar." },
      bare: {
        full: true,
        label: "Sin total",
        note: "Sin summary cuando la pantalla ya dice cuántos hay.",
        render: () => <DataList rows={ALL_CLIENTS.slice(0, 20)} getRowId={clientId} item={clientRow} noun="cliente" server={SERVER} />,
      },
    },
    casos: {
      table: { full: true, label: "Al final de una lista", note: "Baja: antes de llegar al final pide las 20 siguientes, hasta las 60.", render: () => <EndlessList /> },
      compact: { skip: "Sin páginas no hay controles que poner sueltos." },
    },
    estados: {
      first: {
        full: true,
        label: "Al empezar",
        note: "Llegan las primeras 20; el resto espera a que bajes.",
        render: () => <DataList rows={ALL_CLIENTS.slice(0, 20)} getRowId={clientId} item={clientRow} noun="cliente" summary="60 clientes" server={SERVER} />,
      },
      middle: {
        label: "Cargando más",
        note: "Dos filas en espera al final, donde van a salir las nuevas.",
        render: () => <View className="h-96"><DataList rows={FEW} getRowId={clientId} item={clientRow} noun="cliente" server={{ ...SERVER, loadingMore: true }} /></View>,
      },
      last: {
        label: "Al final",
        note: "Ya están todos: la lista acaba en la última fila.",
        render: () => <View className="h-72"><DataList rows={FEW} getRowId={clientId} item={clientRow} noun="cliente" summary="3 clientes" server={{ ...SERVER, total: 3, hasMore: false }} /></View>,
      },
      failed: {
        label: "No cargó",
        note: "Lo que ya estaba se queda y el pie ofrece intentarlo otra vez.",
        render: () => <View className="h-80"><DataList rows={FEW} getRowId={clientId} item={clientRow} noun="cliente" server={{ ...SERVER, loadError: true }} /></View>,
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
            <Stepper steps={STEPS} current={0} />
            <Field label="Celular" error="Faltan números: son 10."><Input inputMode="tel" defaultValue="300 100" /></Field>
          </View>
        ),
      },
      compact: { skip: "En la app tiene un solo tamaño, y ya es compacto." },
    },
    estados: {
      start: { render: () => <Stepper steps={STEPS} current={0} /> },
      middle: { render: () => <Stepper steps={STEPS} current={1} /> },
      error: { skip: "El paso no lleva error: se ve en el campo que falla." },
      done: { label: "Último paso", render: () => <Stepper steps={STEPS} current={3} /> },
    },
  },
  "thema-mobile-tab-bar": {
    tipos: {
      five: { skip: "Las pestañas las pinta el teléfono: solo se ven con la app abierta." },
      four: { skip: "Las pestañas las pinta el teléfono: cada rol tiene las suyas, cinco como máximo." },
      dot: { skip: "En la app las pestañas todavía no llevan avisos." },
    },
    casos: {
      basic: { hug: true, label: "Las pestañas de la app", note: "Son las del sistema y cambian con el rol. Aquí se abren en la app.", render: () => <Button variant="outline" onPress={() => router.push("/inicio")}>Ver las pestañas</Button> },
      three: { skip: "El reparto del ancho lo hace el sistema." },
    },
    estados: {
      active: { skip: "La pestaña activa la pinta el sistema, con el color primario del tema." },
      badge: { skip: "En la app las pestañas todavía no llevan avisos." },
      disabled: { skip: "Una pestaña que el rol no puede abrir no sale: no se apaga." },
    },
  },
  "thema-tabs": {
    tipos: {
      view: { label: "Control segmentado", note: "Hasta cinco nombres cortos: el control del sistema, a todo el ancho.", render: () => <ThemaTabs tabs={CLIENT_TABS} activeTabId="resumen" onTabChange={noop} /> },
      page: { skip: "En la app hay una sola forma: la misma en un panel y en una pantalla." },
      fit: { skip: "En la app ocupa siempre todo el ancho: se toca mejor." },
      toned: { label: "Con novedades", note: "badge es un punto, no un número. Con puntos, o si no caben, las pestañas se deslizan.", render: () => <ThemaTabs tabs={NEWS_TABS} activeTabId="agendados" onTabChange={noop} /> },
    },
    casos: {
      view: { label: "En un panel", note: "Cambia lo que hay debajo sin salir de la ficha.", render: () => <PanelTabs /> },
      page: { full: true, label: "En una pantalla", note: "ModuleScreen las pone bajo la descripción.", render: () => <ScreenTabs /> },
      badges: { label: "Con contadores", note: "count va junto al nombre, sin color.", render: () => <CountTabs /> },
    },
    estados: {
      first: { render: () => <ThemaTabs tabs={CLIENT_TABS} activeTabId="resumen" onTabChange={noop} /> },
      badge: { render: () => <ThemaTabs tabs={COUNT_TABS} activeTabId="tarde" onTabChange={noop} /> },
      zero: {
        note: "Con hideEmpty, la pestaña en cero no sale. Aquí falta «Tarde».",
        render: () => <ThemaTabs hideEmpty tabs={[{ id: "hoy", label: "Hoy", count: 24 }, { id: "tarde", label: "Tarde", count: 0 }, { id: "listas", label: "Listas", count: 9 }]} activeTabId="hoy" onTabChange={noop} />,
      },
    },
  },
  "action-rail-shell": {
    tipos: {
      screen: { hug: true, note: "Sin nada marcado no hay barra: las acciones esperan en el «⋯» de la cabecera.", render: () => <HeaderActions actions={SCREEN_ACTIONS} /> },
      selection: { note: "Sale abajo al marcar la primera fila, en el lugar de las pestañas.", render: () => <SelectionToolbar actions={ACTIONS} selectedCount={3} gender="f" /> },
      vertical: { skip: "En la app la barra va siempre abajo: no se gira ni se arrastra." },
      collapsed: { skip: "En la app no se recoge: sale al marcar y se va con «Listo»." },
    },
    casos: {
      "full-rail": { full: true, label: "Con filas marcadas", note: "Toca las citas: la barra se va al soltar la última.", render: () => <MarkedVisits /> },
      blocked: { full: true, label: "Mientras editas", note: "Con locked la barra se quita y lo marcado se conserva. Al terminar, vuelve.", render: () => <LockedRail /> },
      "context-key": { skip: "En la app la barra no repite su entrada al cambiar de contexto." },
      divider: { skip: "En la app los botones van a partes iguales, sin divisoria." },
    },
    estados: {
      open: { hug: true, label: "Sin selección", note: "Las acciones de la pantalla, en la hoja del «⋯».", render: () => <ActionsPanel /> },
      selection: { note: "Las de la selección ocupan el lugar de las pestañas.", render: () => <SelectionToolbar actions={ACTIONS} selectedCount={2} gender="f" /> },
      "blocked-action": { note: "Se ve apagada; al tocarla, un aviso dice por qué.", render: () => <SelectionToolbar actions={BLOCKED} selectedCount={2} gender="f" /> },
      collapsed: { skip: "En la app no se recoge: si estorba, se quita del todo." },
    },
  },
  "data-list-action-rail": {
    tipos: {
      screen: { note: "La hoja del «⋯»: lo que cambia la vista, lo que se hace, los ajustes y, al final, lo que no se deshace.", render: () => <ActionsPanel /> },
      single: { note: "Las de la pantalla se van y entran las que valen para uno.", render: () => <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={1} onClearSelection={noop} /> },
      bulk: { note: "Se caen las individuales. El recuento va en el título de la cabecera.", render: () => <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={3} onClearSelection={noop} /> },
      fab: { label: "La principal", note: "La acción con primary es el botón redondo de abajo, igual en iPhone y Android.", render: () => <View className="h-24"><ActionFab label="Nueva cita" onPress={noop} /></View> },
    },
    casos: {
      modes: { full: true, note: "Marca una cita y luego otra: «Reagendar» solo vale para una.", render: () => <RailModes /> },
      tiers: { full: true, label: "Los pesos de una pantalla", note: "La principal, abajo a la derecha. Lo demás espera en el «⋯» de la cabecera.", render: () => <RailModes /> },
      overflow: { note: "Caben tres en iPhone y cuatro en Android. Lo demás se pliega en «Más»; si sobra una sola, se queda.", render: () => <SelectionToolbar actions={MANY} selectedCount={2} gender="f" /> },
    },
    estados: {
      screen: { hug: true, render: () => <HeaderActions actions={SCREEN_ACTIONS} /> },
      blocked: { note: "blockedReason la deja a la vista, apagada. Al tocarla, dice por qué.", render: () => <DataListActionRail title="Citas" gender="f" actions={BLOCKED} selectedCount={2} onClearSelection={noop} /> },
      filter: { skip: "En la app el filtro puesto se ve como un chip encima de la lista." },
      collapsed: { skip: "Con locked la barra se quita del todo: no queda nada que ver." },
    },
  },
  "action-fab": {
    tipos: {
      primary: { note: "La acción principal de la pantalla: un botón redondo, igual en iPhone y Android.", render: () => <View className="h-24"><ActionFab label="Nueva cita" onPress={noop} /></View> },
      count: { skip: "Con filas marcadas lo sustituye la barra de abajo, que en la app es otra pieza: SelectionToolbar." },
      only: { label: "Con otro icono", note: "El icono dice qué crea y el lector de pantalla lee su nombre. Al tocarlo lo hace: no hay abanico.", render: () => <View className="h-24"><ActionFab label="Nuevo cliente" icon="userAdd" onPress={noop} /></View> },
    },
    casos: {
      modes: { full: true, label: "Sobre una lista", note: "No se mueve. La lista deja su alto libre abajo y la última fila siempre se puede leer.", render: () => <FabOverList /> },
    },
    estados: {
      idle: { note: "Con sombra: es lo único que flota en la pantalla.", render: () => <View className="h-24"><ActionFab label="Nueva cita" onPress={noop} /></View> },
      count: { skip: "En la app no cuenta lo marcado: el número va en el título de la pantalla." },
      blocked: { label: "No se puede ahora", note: "Sigue a la vista. Al tocarlo, un aviso dice por qué.", render: () => <View className="h-24"><ActionFab label="Nueva cita" blockedReason="Sin conexión. Crear una cita necesita internet." onPress={noop} /></View> },
    },
  },
  "rail-button": {
    tipos: {
      icon: { hug: true, label: "Icono y nombre", note: "El nombre va debajo: con el dedo no hay tooltip que lo diga.", render: () => <View className="w-20 flex-row"><RailButton icon="check" label="Confirmar" onPress={noop} /></View> },
      danger: { hug: true, render: () => <View className="w-20 flex-row"><RailButton icon="close" label="Cancelar" tone="danger" onPress={noop} /></View> },
      pressed: { skip: "En la app la barra solo lleva acciones: los filtros van encima de la lista." },
      primary: { note: "No va en la barra: es el botón redondo de abajo.", render: () => <View className="h-24"><ActionFab label="Nueva cita" onPress={noop} /></View> },
      create: { note: "En la app es un ActionTile, dentro de una hoja.", render: () => <ActionTile leading={<IconTile icon="calendarAdd" />} title="Arma la cita" description="Elige cliente, servicio y hora" onPress={noop} /> },
    },
    casos: {
      tones: {
        note: "danger es para lo que no se deshace. Con blockedReason se ve apagado y al tocarlo dice por qué.",
        render: () => (
          <View className="flex-row rounded-2xl bg-card p-2">
            <RailButton icon="check" label="Confirmar" onPress={noop} />
            <RailButton icon="calendar" label="Reagendar" blockedReason="La cita ya se cobró" onPress={noop} />
            <RailButton icon="close" label="Cancelar" tone="danger" onPress={noop} />
          </View>
        ),
      },
      primary: {
        label: "La principal",
        note: "Un botón redondo abajo a la derecha, igual en los dos teléfonos. No comparte sitio con la barra.",
        render: () => (
          <View className="h-24">
            <ActionFab label="Nueva cita" onPress={noop} />
          </View>
        ),
      },
      "create-option": {
        label: "Opciones de crear",
        note: "Cada opción es un ActionTile con su icono, su título y una línea.",
        render: () => (
          <View className="gap-stack">
            <ActionTile leading={<IconTile icon="calendarAdd" />} title="Arma la cita" description="Elige cliente, servicio y hora" onPress={noop} />
            <ActionTile leading={<IconTile icon="clock" tone="info" />} title="Bloquear un rato" description="Nadie puede reservar esa hora" onPress={noop} />
          </View>
        ),
      },
      animated: { skip: "En la app los botones no entran uno a uno: la barra sale completa." },
    },
    estados: {
      rest: { hug: true, render: () => <View className="w-20 flex-row"><RailButton icon="chat" label="Mensaje" onPress={noop} /></View> },
      focus: { skip: "Con el dedo no hay foco de teclado." },
      pressed: { skip: "En la app un botón de la barra no se queda pulsado: hace su acción." },
      blocked: { hug: true, note: "Se ve apagado; al tocarlo, un aviso dice por qué.", render: () => <View className="w-20 flex-row"><RailButton icon="calendar" label="Reagendar" blockedReason="La cita ya se cobró" onPress={noop} /></View> },
      pending: { hug: true, label: "En curso", note: "Gira y no responde hasta terminar.", render: () => <View className="w-20 flex-row"><RailButton icon="chat" label="Mensaje" pending onPress={noop} /></View> },
    },
  },
  "rail-selection-chip": {
    tipos: {
      flat: {
        full: true,
        label: "En la cabecera",
        note: "El recuento es el título de la pantalla. «Listo» suelta lo marcado.",
        render: () => (
          <View className="flex-1 bg-background">
            <Stack.Screen options={{ headerShown: true }} />
            <Visits marked={["1", "2", "3"]} />
            <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={3} onClearSelection={noop} />
          </View>
        ),
      },
      one: {
        full: true,
        render: () => (
          <View className="flex-1 bg-background">
            <Stack.Screen options={{ headerShown: true }} />
            <Visits marked={["1"]} />
            <DataListActionRail title="Clientes" actions={ACTIONS} selectedCount={1} onClearSelection={noop} />
          </View>
        ),
      },
      feminine: {
        full: true,
        render: () => (
          <View className="flex-1 bg-background">
            <Stack.Screen options={{ headerShown: true }} />
            <Visits marked={["1", "2"]} />
            <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={2} onClearSelection={noop} />
          </View>
        ),
      },
      upright: { skip: "En la app no hay barra vertical: el recuento va siempre en el título." },
    },
    casos: {
      table: { full: true, label: "Ligado a la lista", note: "Marca otra cita y el título cambia. Al soltar la última vuelve a decir «Citas».", render: () => <SelectionTitle /> },
      gender: { skip: "Concuerda igual que en la web, con gender: se ve en «Femenino»." },
      vertical: { skip: "En la app no hay barra vertical." },
    },
    estados: {
      one: {
        full: true,
        render: () => (
          <View className="flex-1 bg-background">
            <Stack.Screen options={{ headerShown: true }} />
            <Visits marked={["2"]} />
            <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={1} onClearSelection={noop} />
          </View>
        ),
      },
      many: {
        full: true,
        render: () => (
          <View className="flex-1 bg-background">
            <Stack.Screen options={{ headerShown: true }} />
            <Visits marked={["1", "2", "3", "4"]} />
            <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={4} onClearSelection={noop} />
          </View>
        ),
      },
      upright: { skip: "En la app no hay barra vertical." },
    },
  },
  "process-center": {
    tipos: {
      running: { render: () => <ProcessList processes={[{ id: "clientes", icon: "upload", title: "Importar clientes", meta: "120 de 480", progress: 25 }]} /> },
      waiting: { render: () => <ProcessList processes={[{ id: "fotos", icon: "image", title: "Fotos del catálogo", meta: "En cola" }]} /> },
      done: { render: () => <ProcessList processes={[{ id: "fotos", title: "Fotos del catálogo", meta: "24 fotos subidas", done: true, actionLabel: "Ver", onAction: noop }]} /> },
      failed: { render: () => <ProcessList processes={[{ id: "clientes", title: "Importar clientes", meta: "Faltan dos columnas", failed: true, actionLabel: "Intentar de nuevo", onAction: noop }]} /> },
    },
    casos: {
      live: { note: "Lanza la importación: la fila avanza y al terminar se queda como hecha. En la app la lista se abre en una hoja.", render: () => <LiveProcess /> },
    },
    estados: {
      empty: { note: "Sin procesos, la hoja explica qué aparecerá ahí.", render: () => <ProcessList processes={[]} /> },
      running: { render: () => <ProcessList processes={[{ id: "fotos", icon: "upload", title: "Fotos del catálogo", meta: "6 de 10", progress: 60 }]} /> },
      mixed: {
        render: () => (
          <ProcessList
            processes={[
              { id: "fotos", icon: "upload", title: "Fotos del catálogo", meta: "6 de 10", progress: 60 },
              { id: "equipo", icon: "users", title: "Importar el equipo", meta: "En cola" },
              { id: "clientes", title: "Importar clientes", meta: "480 clientes", done: true, actionLabel: "Ver", onAction: noop },
              { id: "video", title: "Video de la sucursal", meta: "Pesa más de 50 MB", failed: true, actionLabel: "Intentar de nuevo", onAction: noop },
            ]}
          />
        ),
      },
      done: { render: () => <ProcessList processes={[{ id: "clientes", title: "Importar clientes", meta: "480 clientes", done: true, actionLabel: "Ver", onAction: noop }]} /> },
      paused: { label: "Sin conexión", note: "Lo que corría queda en pausa: no ha fallado.", render: () => <ProcessList paused processes={[{ id: "fotos", icon: "upload", title: "Fotos del catálogo", meta: "6 de 10", progress: 60 }]} /> },
    },
  },
  "account-menu": {
    tipos: {
      full: { full: true, note: "Una hoja, no un menú: quién eres, tu sucursal y tu rol, cada cosa en su grupo.", render: () => <AccountScreen /> },
      "no-role": { skip: "En la app los roles son un grupo de la misma hoja, no una píldora." },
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
      photo: { full: true, note: "Pasa por debajo de la barra de estado y se pliega al bajar.", render: () => <CoverHero imageUrl={SHOP_PHOTO} title="Barbería El Poste" lead="Calle 10 # 43-12, Medellín"><Barbers /></CoverHero> },
      wide: { skip: "En la app la foto tiene un solo alto, el del teléfono." },
      aside: { full: true, note: "aside deja algo a la derecha del título, con su propio fondo sobre la foto.", render: () => <CoverHero imageUrl={SHOP_PHOTO} title="Elige tu barbero" aside={<Badge variant="positive">3 libres hoy</Badge>}><Barbers /></CoverHero> },
      none: { full: true, render: () => <CoverHero title="Barbería El Poste" lead="Calle 10 # 43-12, Medellín"><Barbers /></CoverHero> },
    },
    casos: {
      "no-image": { full: true, note: "Sin imageUrl queda el hueco en gris y el título con el color del tema.", render: () => <CoverHero title="Elige tus servicios"><Barbers /></CoverHero> },
    },
    estados: {
      loading: { full: true, render: () => <CoverHero title="Barbería El Poste" lead="Calle 10 # 43-12, Medellín"><Barbers /></CoverHero> },
      loaded: { full: true, note: "La foto entra con un fundido, salvo que hayas pedido menos movimiento.", render: () => <CoverHero imageUrl={SHOP_PHOTO} title="Barbería El Poste" lead="Calle 10 # 43-12, Medellín"><Barbers /></CoverHero> },
    },
  },
  "panel-card": {
    tipos: {
      cita: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title={"Mié 23 dic · 10:30\u00a0a.\u00a0m."} lead="Con Mateo · 45 min" />
            <PanelField eyebrow="Servicios" value="Corte y barba" detail="45 min · $ 45.000" onOpen={noop} />
          </PanelCard>
        ),
      },
      venta: { render: () => <PanelCard tone="success"><PanelCardHead eyebrow="Venta" title="$ 68.000" lead="Corte clásico y barba · Daniela" aside={<Badge variant="positive">Pagada</Badge>} /></PanelCard> },
      cliente: { render: () => <PanelCard><PanelCardHead eyebrow="Cliente" title="Andrés Gómez" lead="Viene cada 3 semanas · 14 visitas" /></PanelCard> },
      fila: { render: () => <PanelCard tone="warning"><PanelCardHead eyebrow="Fila sin cita" title="3 en espera" lead="La próxima silla en 12 min" aside={<Badge variant="caution">Espera larga</Badge>} /></PanelCard> },
    },
    casos: {
      basic: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title="Mié 23 dic · 1:00 p. m." lead="Con Mateo Ruiz · 45 min" />
            <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="Andrés Gómez" detail="301 555 0199" onOpen={noop} /></PanelQuestion>
            <PanelQuestion title="¿Qué se va a hacer?"><PanelField eyebrow="Servicios" value="Corte y barba" detail="45 min · $ 45.000" onOpen={noop} /></PanelQuestion>
          </PanelCard>
        ),
      },
    },
    estados: {
      empty: {
        note: "Sin nada elegido, el título pide lo primero y los campos dicen qué va en cada uno.",
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title="Elige la hora" />
            <PanelField eyebrow="Cliente" round value="" placeholder="Elige quién viene" onOpen={noop} />
            <PanelField eyebrow="Servicios" value="" placeholder="Elige qué se hace" onOpen={noop} />
          </PanelCard>
        ),
      },
      partial: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title={"Mié 23 dic · 10:30\u00a0a.\u00a0m."} lead="Con Mateo · 45 min" />
            <PanelField eyebrow="Cliente" round value="" placeholder="Elige quién viene" onOpen={noop} />
            <PanelField eyebrow="Servicios" value="Corte y barba" onOpen={noop} />
          </PanelCard>
        ),
      },
      ready: {
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title={"Mié 23 dic · 10:30\u00a0a.\u00a0m."} lead="Con Mateo · 45 min" aside={<Badge variant="positive">Su hora</Badge>} />
            <PanelField eyebrow="Cliente" round value="Andrés Gómez" onOpen={noop} />
            <PanelField eyebrow="Servicios" value="Corte y barba" onOpen={noop} />
          </PanelCard>
        ),
      },
      locked: {
        render: () => (
          <PanelCard tone="info">
            <PanelCardHead eyebrow="En la silla" title={"Mié 23 dic · 10:30\u00a0a.\u00a0m."} lead="Con Mateo · 45 min" />
            <PanelField eyebrow="Cliente" round value="Andrés Gómez" locked lockedHint="Ya ingresó: no se puede cambiar" />
          </PanelCard>
        ),
      },
    },
  },
  "panel-box": {
    tipos: {
      default: { render: () => <PanelBox><PanelBoxHead leading={<IconTile icon="phone" />} title="301 555 0199" description="Celular de Andrés" /></PanelBox> },
      subtle: { render: () => <PanelBox tone="subtle"><PanelBoxHead title="Total" description="Corte y barba, 45 min" action={<Text weight="semibold" tabular>$ 45.000</Text>} /></PanelBox> },
      primary: { render: () => <PanelBox tone="primary"><PanelBoxHead leading={<IconTile icon="wallet" />} title="Tiene $ 20.000 a favor" description="De una cita que canceló" /></PanelBox> },
      warning: { render: () => <PanelBox tone="warning"><PanelBoxHead leading={<IconTile icon="warning" tone="warning" />} title="Falta el celular" description="Sin él no le llega el recordatorio" /></PanelBox> },
    },
    casos: {
      list: {
        render: () => (
          <PanelBox divided>
            <PanelBoxHead title="Corte clásico" description="29 nov · Mateo" action={<Text tabular>$ 30.000</Text>} />
            <PanelBoxHead title="Corte y barba" description="8 nov · Mateo" action={<Text tabular>$ 45.000</Text>} />
            <PanelBoxHead title="Barba" description="18 oct · Daniela" action={<Text tabular>$ 20.000</Text>} />
          </PanelBox>
        ),
      },
      switch: { note: "Con onPress y checked, se enciende tocando cualquier parte.", render: () => <ReceiptSwitch /> },
      plain: {
        render: () => (
          <PanelBox tone="subtle" className="gap-1.5">
            <View className="flex-row justify-between"><Text tone="secondary">Corte y barba</Text><Text tabular>$ 45.000</Text></View>
            <View className="flex-row justify-between"><Text tone="secondary">Propina</Text><Text tabular>$ 5.000</Text></View>
            <View className="flex-row justify-between"><Text weight="semibold">Total</Text><Text weight="semibold" tabular>$ 50.000</Text></View>
          </PanelBox>
        ),
      },
    },
    estados: {
      available: { render: () => <PanelBox><PanelBoxHead title="$ 20.000 a favor" description="Puede usarlos hoy" action={<Button size="sm" variant="outline">Usar</Button>} /></PanelBox> },
      applied: { render: () => <PanelBox tone="primary"><PanelBoxHead title="$ 20.000 a favor" description="Ya se restaron del total" action={<Button size="sm" variant="ghost">Quitar</Button>} /></PanelBox> },
      missing: { render: () => <PanelBox tone="warning"><PanelBoxHead title="Falta el celular" description="Para enviarle el recibo" action={<Button size="sm" variant="outline">Agregar</Button>} /></PanelBox> },
    },
  },
  "panel-question": {
    tipos: {
      question: { render: () => <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="Andrés Gómez" onOpen={noop} /></PanelQuestion> },
      action: { render: () => <PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link" size="sm">Ver todos</Button>}><PanelField eyebrow="Barbero" round value="Mateo Ruiz" onOpen={noop} /></PanelQuestion> },
      data: { render: () => <PanelQuestion title="¿Qué se va a hacer?" aside={<Text size="sm" tone="muted">2 servicios</Text>}><PanelField eyebrow="Servicios" value="Corte clásico, barba" onOpen={noop} /></PanelQuestion> },
      section: { render: () => <PanelQuestion title="Lo que se hizo"><PanelBox tone="subtle"><PanelBoxHead title="Corte y barba" description="45 min · Mateo" /></PanelBox></PanelQuestion> },
    },
    casos: {
      basic: { render: () => <BarberQuestion /> },
    },
  },
  "nav-row": {
    tipos: {
      icon: { note: "Va dentro de una ListSection, que pone la caja del grupo.", render: () => <ListSection><NavRow leading={<ThemaIcon name="calendar" tone="muted" />} title="Sus citas" description="2 próximas · la siguiente el mié 23" onPress={noop} /></ListSection> },
      leading: { note: "leading admite lo que haga falta: un IconTile de marca, una foto.", render: () => <ListSection><NavRow leading={<IconTile icon="loyalty" shape="circle" />} title="Membresía" description="Le quedan 3 cortes" onPress={noop} /></ListSection> },
      plain: { render: () => <ListSection><NavRow title="Enviar recibo" onPress={noop} /></ListSection> },
      link: { label: "Enlace discreto", note: "En la app es la acción de SectionHeader, junto al título de la sección.", render: () => <SectionHeader title="Sus visitas" action={<Button variant="link" size="sm">Ver todas</Button>} /> },
    },
    casos: {
      basic: {
        label: "Un grupo de filas",
        note: "Cada fila lleva a otra pantalla; la última va sin línea.",
        render: () => (
          <ListSection title="Andrés Gómez">
            <NavRow leading={<ThemaIcon name="calendar" tone="muted" />} title="Sus citas" description="2 próximas" onPress={noop} />
            <NavRow leading={<ThemaIcon name="cashRegister" tone="muted" />} title="Sus compras" meta="$ 672.000" onPress={noop} />
            <NavRow leading={<ThemaIcon name="edit" tone="muted" />} title="Notas" description="Le gusta el degradado bajo" onPress={noop} />
          </ListSection>
        ),
      },
    },
  },
  "panel-subpage": {
    tipos: {
      flow: { note: "La fila abre la página en su propia pantalla. Se vuelve con «Atrás» o con el gesto.", render: () => <ListSection><NavRow leading={<ThemaIcon name="mail" tone="muted" />} title="Enviar recibo" description="Por correo o por mensaje" onPress={noop} /></ListSection> },
      form: {
        full: true,
        note: "Un campo o dos y un solo botón principal, en el pie.",
        render: () => (
          <>
            <PanelSubpage title="Enviar recibo" footer={<Button fullWidth>Enviar recibo</Button>}>
              <Field label="Correo"><Input inputMode="email" defaultValue="andres@correo.com" /></Field>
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
            <PanelSubpage title="Reagendar" footer={<Button fullWidth>Reagendar la cita</Button>}>
              <PanelQuestion title="¿A qué hora?"><RadioGroup aria-label="Hora" value="11:15 a. m." onValueChange={noop} options={SLOTS} /></PanelQuestion>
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
            <PanelSubpage title="Notas" aside={<Button variant="ghost" size="sm">Editar</Button>}>
              <Text>Le gusta el degradado bajo y la barba con navaja. Prefiere las tardes.</Text>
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
            <View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="14" /><Stat label="Vuelve cada" value="24 días" /></View>
          </InfoCard>
        ),
      },
      accent: { render: () => <InfoCard accent title="Su ritmo"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="14" /><Stat label="Vuelve cada" value="24 días" /></View></InfoCard> },
      skeleton: { render: () => <InfoCardSkeleton title="Su ritmo" rows={2} /> },
      stat: { render: () => <Stat label="Por cobrar" value="$ 184.000" tone="warning" hint="3 citas" /> },
    },
    casos: {
      badge: { render: () => <InfoCard title="Membresía" actions={<Badge variant="positive">Activa</Badge>}><Text tone="secondary">Le quedan 3 cortes hasta el 31 de diciembre.</Text></InfoCard> },
      hints: {
        render: () => (
          <InfoCard title="Su ritmo">
            <View className="flex-row flex-wrap gap-4">
              <Stat label="Vuelve cada" value="24 días" hint="Antes, 21" />
              <Stat label="Gasta por visita" value="$ 48.000" hint="Antes, $ 45.000" />
            </View>
          </InfoCard>
        ),
      },
      dashboard: {
        render: () => (
          <View className="gap-stack">
            <MetricCard label="Vuelven" value="68 %" caption="De los clientes de noviembre" />
            <InfoCard accent title="Su ritmo"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="14" /><Stat label="Vuelve cada" value="24 días" /></View></InfoCard>
          </View>
        ),
      },
    },
    estados: {
      loading: { render: () => <InfoCardSkeleton title="Su ritmo" description="Los últimos doce meses" rows={2} /> },
      ready: { render: () => <InfoCard title="Su ritmo" description="Los últimos doce meses"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="14" /><Stat label="No vino" value="1" /></View></InfoCard> },
      news: { render: () => <InfoCard title="Su ritmo" description="Los últimos doce meses"><View className="flex-row flex-wrap gap-4"><Stat label="Visitas" value="14" /><Stat label="No vino" value="4" tone="negative" /></View></InfoCard> },
    },
  },
});
