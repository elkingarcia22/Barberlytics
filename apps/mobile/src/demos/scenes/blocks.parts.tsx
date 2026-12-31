import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import type { ChartSpec } from "@/lib/charts/spec";
import { TEMPLATE_GROUPS } from "~/demos/panelData";
import type { RailAction } from "~/vaho/actions";
import { ActionFooter, DashboardSection, MetricRow, SettingsIndex, useDetailDrawer, useSettingsDrawer, useTaskPanel, type SettingsIndexItem } from "~/vaho/blocks";
import { BarList, ChartCard, DeltaPill } from "~/vaho/charts";
import { Avatar, StatusBadge } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { FilterTiles } from "~/vaho/filters";
import { Field, FormSheet, Input, PhoneInput } from "~/vaho/forms";
import { InfoCard, Stat } from "~/vaho/layout";
import { DataList, ListItem, ListSection, type DataListAction, type ListItemSpec } from "~/vaho/lists";
import { ModuleScreen } from "~/vaho/navigation";
import { DrawerSection, RecordScreen } from "~/vaho/overlays";
import { PanelQuestion, PickerField } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { RadioGroup, SelectionScreen } from "~/vaho/selection";
import { useTemplateCatalog } from "~/vaho/templates";
import { Text } from "~/vaho/typography";

import { Live } from "../Live";
import { say } from "../samples";
import { defineScenes } from "./types";

/** Dentro de la ficha la cabecera del sistema va apagada; aquí es parte de la pieza. */
const HEADER = { headerShown: true };

const CLIENTS = [
  { id: "1", name: "Carlos Pérez", phone: "300 123 4567", lastVisit: "hace 6 días", risk: false },
  { id: "2", name: "Mateo Vargas", phone: "301 456 7812", lastVisit: "hace 12 días", risk: false },
  { id: "3", name: "Andrés Gómez", phone: "310 987 6543", lastVisit: "hace 52 días", risk: true },
  { id: "4", name: "Julián Ríos", phone: "315 222 1840", lastVisit: "hace 20 días", risk: false },
];
type Client = (typeof CLIENTS)[number];
const CLIENT_IDS = CLIENTS.map((client) => client.id);
const clientId = (client: Client) => client.id;
const clientText = (client: Client) => `${client.name} ${client.phone}`;
const clientItem = (client: Client): ListItemSpec => ({
  leading: <Avatar name={client.name} size="md" />,
  title: client.name,
  description: `${client.phone} · ${client.lastVisit}`,
  badge: client.risk ? <StatusBadge status="warning" label="En riesgo" /> : undefined,
});
const CLIENT_ACTIONS: readonly DataListAction<Client>[] = [{ id: "message", label: "Mensaje", icon: "chat", swipe: "trailing", bulk: true, onPress: say("Mensaje enviado") }];
const VIEWS = [
  { value: "all", label: "Todos", count: 4 },
  { value: "risk", label: "En riesgo", count: 1 },
];
const MODULE_ACTIONS: readonly RailAction[] = [
  { id: "new", label: "Crear cliente", icon: "plus", scope: ["screen"], primary: true, onSelect: say("Abre el cliente nuevo") },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], overflow: true, onSelect: say("Prepara el archivo de clientes") },
];
const MODULE_TABS = [
  { id: "list", label: "Lista" },
  { id: "followup", label: "Seguimiento" },
  { id: "retention", label: "Retención" },
];
const CATEGORIES = [
  { value: "all", label: "Todas", count: 24 },
  { value: "corte", label: "Corte", count: 9 },
  { value: "barba", label: "Barba", count: 6 },
  { value: "color", label: "Color", count: 4 },
];
const WEEK: ChartSpec = {
  categories: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],
  series: [{ id: "booked", label: "Citas", kind: "bar", values: [14, 12, 18, 19, 27, 31] }],
  summary: "El sábado fue el día más lleno: 31 citas",
};
const SERVICES = [
  { id: "corte", label: "Corte clásico", value: 148 },
  { id: "barba", label: "Corte y barba", value: 96 },
];
const RULES: readonly SettingsIndexItem[] = [
  { id: "away", icon: "clock", tone: "warning", title: "Van tarde", summary: "Escribir a los 7 días de pasar su ritmo" },
  { id: "birthday", icon: "star", title: "Cumpleaños", summary: "Un mensaje 3 días antes" },
  { id: "first", icon: "users", title: "Primera visita", summary: "Apagado", off: true },
];
const SETTINGS_TABS = [
  { id: "when", label: "Cuándo avisar" },
  { id: "general", label: "General" },
];
const PAY_OPTIONS = [
  { value: "cash", label: "En efectivo" },
  { value: "card", label: "Con tarjeta" },
];
const BARBERS = ["Mateo Ruiz", "Andrés Gómez", "Julián Ríos"].map((name, index) => ({ value: name, label: name, detail: `Libre a las ${index + 2}:30 p. m.`, leading: <Avatar name={name} size="sm" /> }));

function ClientRows({ clients = CLIENTS }: { clients?: readonly Client[] }) {
  return (
    <ListSection>
      {clients.map((client) => (
        <ListItem key={client.id} leading={<Avatar name={client.name} size="md" />} title={client.name} description={`Vino ${client.lastVisit}`} onPress={say(`Abre la ficha de ${client.name}`)} />
      ))}
    </ListSection>
  );
}

/* Lo que se abre encima de la pantalla. Aquí se abre solo; si se cierra, queda el botón para volver a abrirlo. */

function useOpenAtStart(open: () => void) {
  const first = React.useRef(open);
  React.useEffect(() => {
    first.current();
  }, []);
}

function Reopen({ onPress }: { onPress: () => void }) {
  return (
    <View className="flex-1 items-center justify-center bg-background p-page">
      <Button variant="outline" onPress={onPress}>Abrir otra vez</Button>
    </View>
  );
}

function OpenCatalog() {
  const { open } = useTemplateCatalog({ groups: TEMPLATE_GROUPS, onUseTemplate: (template) => void toast(`Usas «${template.name}»`) });
  useOpenAtStart(open);
  return <Reopen onPress={open} />;
}

function AwayRows({ names }: { names: readonly string[] }) {
  return (
    <ListSection>
      {names.map((name) => (
        <ListItem key={name} leading={<Avatar name={name} size="md" />} title={name} description="Con Mateo · hace 2 meses" onPress={say(`Abre la ficha de ${name}`)} />
      ))}
    </ListSection>
  );
}

function OpenDetail() {
  const open = useDetailDrawer({
    title: "Se están alejando",
    description: "Toda la barbería · diciembre",
    hero: {
      eyebrow: "Pasaron su ritmo de siempre",
      value: "5 clientes",
      trend: <DeltaPill value={12} tone="negative" />,
      stats: [
        { label: "Dejan al año", value: "$ 2.700.000" },
        { label: "Promedio sin venir", value: "69 días" },
      ],
    },
    tabs: [
      { id: "late", label: "Van tarde", count: 3, body: <View testID="personas"><AwayRows names={["Julián Torres", "Felipe Moreno", "Andrés Gómez"]} /></View> },
      { id: "lost", label: "Se perdieron", count: 2, body: <AwayRows names={["Camilo Díaz", "Mateo Rojas"]} /> },
    ],
    destination: { id: "followup", label: "Ver en Seguimiento", onSelect: say("Abre Seguimiento") },
  });
  useOpenAtStart(open);
  return <Reopen onPress={open} />;
}

function OpenSettings() {
  const [tab, setTab] = React.useState("when");
  const [isDirty, setIsDirty] = React.useState(true);
  const open = useSettingsDrawer({
    title: "Configurar seguimiento",
    description: "A quién avisar y cuándo",
    tabs: SETTINGS_TABS,
    tab,
    onTabChange: setTab,
    dirty: isDirty,
    onSave: () => {
      setIsDirty(false);
      toast.success("Reglas guardadas");
    },
    onDiscard: () => setIsDirty(false),
    children: <SettingsIndex title="Momentos" hint="2 de 3 activos" items={RULES} onOpen={(id) => toast(`Abre «${RULES.find((rule) => rule.id === id)?.title ?? id}»`)} />,
  });
  useOpenAtStart(open);
  return <Reopen onPress={open} />;
}

function OpenTask() {
  const [method, setMethod] = React.useState("cash");
  const open = useTaskPanel({
    title: "Cobrar",
    head: { eyebrow: "Por cobrar", title: "Carlos Pérez", lead: "Corte y barba con Andrés" },
    summary: { label: "Total", value: "$ 45.000" },
    action: { label: "Cobrar $ 45.000", onPress: say("Pago registrado") },
    children: (
      <View testID="preguntas">
        <PanelQuestion title="¿Cómo paga?">
          <RadioGroup aria-label="Cómo paga" options={PAY_OPTIONS} value={method} onValueChange={setMethod} />
        </PanelQuestion>
      </View>
    ),
  });
  useOpenAtStart(open);
  return <Reopen onPress={open} />;
}

/** Anatomía y tamaños de esta familia; sus muestras están en `blocks.tsx`. */
export const BLOCKS_PARTS = defineScenes({
  "confirm-dialog": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Lo normal es la alerta del sistema, con dos botones. Lo más delicado abre esta hoja y pide escribir el nombre.",
        parts: [
          { mark: "El título: la acción, con su objeto.", at: "Borrar la sucursal" },
          { mark: "Qué pasa después, y si tiene vuelta atrás.", at: "Se borran su agenda y sus horarios. No se puede deshacer." },
          { mark: "Cancelar, arriba a la izquierda: la salida segura. En Android es una ✕.", at: "Cancelar" },
          { mark: "El nombre exacto. Hasta que coincide, el botón sigue apagado.", at: "css:[data-testid=nombre]" },
          { mark: "La acción, en rojo. Repite el verbo del título.", at: "Borrar Sucursal Norte" },
        ],
        render: () => (
          <Live start="Sucursal Norte">
            {(value, setValue) => (
              <FormSheet title="Borrar la sucursal" tone="danger" description="Se borran su agenda y sus horarios. No se puede deshacer." submitLabel="Borrar Sucursal Norte" disabled={value !== "Sucursal Norte"} onSubmit={say("Sucursal borrada")}>
                <View testID="nombre">
                  <Field label="Escribe «Sucursal Norte» para confirmar">
                    <Input value={value} onChangeText={setValue} />
                  </Field>
                </View>
              </FormSheet>
            )}
          </Live>
        ),
      },
    },
  },
  "drawer-section": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El icono en su ficha de tono: dice de qué va la tarjeta.", at: "css:svg ^2" },
          { mark: "El título.", at: "Barberos" },
          { mark: "La pista: una línea sobre lo que hay dentro, con el recuento al final.", at: "Quién lo hace · 2" },
          { mark: "La acción del contenido, a la derecha. Con letra grande baja bajo el título.", at: "css:[data-testid=anadir]" },
          { mark: "El contenido, debajo de una línea.", at: "Mateo Ruiz ^1" },
        ],
        render: () => (
          <DrawerSection icon="users" title="Barberos" hint="Quién lo hace" badge="2" action={<Button testID="anadir" size="sm" variant="outline" onPress={say("Abre el equipo")}>Añadir</Button>}>
            <Text>Mateo Ruiz</Text>
            <Text>Andrés Gómez</Text>
          </DrawerSection>
        ),
      },
    },
  },
  "record-modal": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Una pantalla con su propia ruta. «Atrás» deja la lista donde estaba.",
        parts: [
          { mark: "La posición en la lista. Se anuncia al pasar a otro.", at: "2 de 4" },
          { mark: "Las flechas: al anterior y al siguiente sin volver a la lista.", at: ["Cliente anterior", "Cliente siguiente"] },
          { mark: "La foto y el nombre: de quién es la ficha.", at: ["css:[data-testid=foto]", "Mateo Vargas"] },
          { mark: "Una línea de contexto: el contacto o la última visita.", at: "Vino hace 12 días" },
          { mark: "El cuerpo: la ficha completa del registro.", at: "css:[data-testid=cuerpo]" },
        ],
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <Live start={CLIENTS[1]}>{(client, setClient) => <RecordScreen ids={CLIENT_IDS} openId={client.id} onOpenChange={(id) => setClient(CLIENTS.find((other) => other.id === id) ?? client)} title={client.name} titleLeading={<View testID="foto"><Avatar name={client.name} size="lg" /></View>} description={`Vino ${client.lastVisit}`} prevLabel="Cliente anterior" nextLabel="Cliente siguiente">
              <View testID="cuerpo" className="gap-section">
                <InfoCard title="Su ritmo"><Stat label="Visitas" value="9" hint="Suele venir cada 21 días" /></InfoCard>
                <InfoCard title="Lo que gasta"><Stat label="Por visita" value="$ 48.000" /></InfoCard>
              </View>
            </RecordScreen>}</Live>
          </>
        ),
      },
    },
  },
  "template-catalog-drawer": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Un modal con la recomendada arriba y un estante por tema, que se desliza de lado.",
        parts: [
          { mark: "El buscador. Al escribir, los estantes pasan a una sola lista.", at: "css:input ^1" },
          { mark: "Por qué empezar por la recomendada.", at: "Es la que más usan las barberías como la tuya." },
          { mark: "La recomendada, con portada y para qué sirve. Tocarla abre su detalle, con el botón para usarla.", at: "Plantilla: Cliente frecuente, 3 reglas · 1 mes" },
          { mark: "Una ficha del estante: su nombre y su medida.", at: "css:[aria-label^='Plantilla: Cliente']:has(+ [aria-label^='Plantilla: Paquete'])" },
          { mark: "La miniatura: dibuja el peso de cada línea de la plantilla.", at: "css:[aria-label^='Plantilla: Cliente']:has(+ [aria-label^='Plantilla: Paquete']) > :first-child" },
        ],
        render: () => <OpenCatalog />,
      },
    },
  },
  "module-shell": {
    anatomia: {
      pieza: {
        full: true,
        lead: "De arriba abajo: dónde estás, qué se hace aquí y qué más hay. Sin migas: se vuelve con «Atrás».",
        parts: [
          { mark: "El título, en la cabecera del sistema. En iPhone sale grande.", at: "Clientes" },
          { mark: "Lo que se hace aquí, a la derecha: la acción principal al final. Si hay más de una de las otras, van en «⋮».", at: ["Exportar", "Crear cliente"] },
          { mark: "Una línea que dice para qué sirve.", at: "Quién viene, quién falta y a quién llamar." },
          { mark: "Las pestañas: una por pantalla.", at: "css:[role=tablist]" },
          { mark: "La pantalla de esa pestaña.", at: "css:[data-testid=pantalla]" },
        ],
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <Live start="list">{(value, setValue) => <ModuleScreen title="Clientes" description="Quién viene, quién falta y a quién llamar." actions={MODULE_ACTIONS} tabs={MODULE_TABS} tab={value} onTabChange={setValue}>
              <View testID="pantalla"><ClientRows /></View>
            </ModuleScreen>}</Live>
          </>
        ),
      },
    },
  },
  "metric-row": {
    anatomia: {
      pieza: {
        lead: "Cada tarjeta es una MetricCard. La fila las pone de dos en dos y les da un nombre común para el lector.",
        parts: [
          { mark: "Qué cuenta, en dos o tres palabras.", at: "Visitas" },
          { mark: "La cifra y cuánto cambió.", at: ["357", "+8 %"] },
          { mark: "De dónde sale o contra qué se compara.", at: "frente a noviembre" },
          { mark: "El icono, con el color de cómo va.", at: "css:[data-testid=fila] svg" },
          { mark: "Si son impares, la primera ocupa la fila entera; las demás van en parejas.", at: ["css:[aria-label^=Nuevos]", "css:[aria-label^='En riesgo']"] },
        ],
        render: () => (
          <View testID="fila">
            <MetricRow
              label="Cómo va la clientela"
              items={[
                { label: "Visitas", icon: "calendar", value: 357, delta: 8, deltaLabel: "+8 %", caption: "frente a noviembre" },
                { label: "Nuevos", icon: "userAdd", value: 24, delta: 3, deltaLabel: "+3" },
                { label: "En riesgo", icon: "warning", tone: "negative", value: 9, delta: 2, deltaLabel: "+2", deltaTone: "negative" },
              ]}
            />
          </View>
        ),
      },
    },
  },
  "dashboard-section": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La pregunta que responde el grupo.", at: "Qué piden" },
          { mark: "Una línea, si el título no basta.", at: "Del lunes al sábado" },
          { mark: "El control que cambia todas las gráficas del grupo.", at: "css:[data-testid=control]" },
          { mark: "Las tarjetas, una por fila y con el mismo espacio. En una tableta van dos.", at: "css:[data-testid=grafica]" },
        ],
        render: () => (
          <Live start="Esta semana">{(period, setPeriod) => <DashboardSection title="Qué piden" description="Del lunes al sábado" action={<Button testID="control" size="sm" variant="outline" onPress={() => setPeriod(period === "Esta semana" ? "Este mes" : "Esta semana")}>{period}</Button>}>
            <View testID="grafica"><ChartCard title="Citas de la semana" spec={WEEK} /></View>
            <BarList title="Lo más pedido" items={SERVICES} unit="citas" />
          </DashboardSection>}</Live>
        ),
      },
    },
  },
  "filter-tiles": {
    anatomia: {
      pieza: {
        lead: "Una fila de filtros que se desliza. Se elige uno solo.",
        parts: [
          { mark: "La fila entera. El lector dice de qué es; las que no caben salen al deslizar.", at: "css:[role=radiogroup]" },
          { mark: "La primera quita el filtro.", at: "Todas, 24" },
          { mark: "La elegida, rellena.", at: "css:[role=radio][aria-checked=true]" },
          { mark: "Cuántos hay en cada una.", at: "6" },
        ],
        render: () => <Live start="corte">{(value, setValue) => <FilterTiles label="Categorías" items={CATEGORIES} value={value} onValueChange={setValue} />}</Live>,
      },
    },
  },
  "data-list-block": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Una sola lista, sin columnas: la cabecera del sistema arriba y las filas debajo.",
        parts: [
          { mark: "El título de la pantalla.", at: "Clientes" },
          { mark: "«Seleccionar»: salen las casillas y, abajo, la barra con lo que se puede hacer.", at: "Seleccionar" },
          { mark: "Buscar: abre su campo debajo, con el teclado listo.", at: "Buscar" },
          { mark: "Las vistas, encima de las filas.", at: "css:[role=radiogroup]" },
          { mark: "El total. La lista sigue al bajar: no hay páginas.", at: "4 clientes" },
          { mark: "Una fila. Tocarla abre su ficha y deslizarla enseña sus acciones.", at: "Carlos Pérez, 300 123 4567 · hace 6 días" },
        ],
        render: () => (
          <>
            <Stack.Screen options={HEADER} />
            <Live start="all">{(value, setValue) => <DataList title="Clientes" noun="cliente" rows={CLIENTS.filter((client) => value === "all" || client.risk)} getRowId={clientId} item={clientItem} searchBy={clientText} selectable actions={CLIENT_ACTIONS} summary="4 clientes" header={<FilterTiles label="Vistas" items={VIEWS} value={value} onValueChange={setValue} />} onRowPress={(client) => toast(`Abre la ficha de ${client.name}`)} />}</Live>
          </>
        ),
      },
    },
  },
  "detail-drawer": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Una hoja que abre a media altura con la cifra. Al subirla salen las personas y a dónde ir.",
        parts: [
          { mark: "El título: lo mismo que decía la tarjeta.", at: "Se están alejando" },
          { mark: "La cifra en grande, idéntica a la que se tocó, y hacia dónde va.", at: "5 clientes ^1" },
          { mark: "Los números que la explican, de dos en dos.", at: ["Dejan al año ^1", "Promedio sin venir ^1"] },
          { mark: "Las pestañas con su conteo. La que trae cero no sale.", at: "css:[role=tablist]" },
          { mark: "Las personas o los casos. Tocar uno abre su página en la misma hoja.", at: "css:[data-testid=personas]" },
          { mark: "Un solo botón: la pantalla donde eso se trabaja.", at: "Ver en Seguimiento" },
        ],
        render: () => <OpenDetail />,
      },
    },
  },
  "form-drawer": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Una hoja: qué se hace, los campos y un botón en el pie, siempre sobre el teclado.",
        parts: [
          { mark: "Cancelar, arriba a la izquierda y sin color. En Android es una ✕.", at: "Cancelar" },
          { mark: "El título: la acción, con su verbo.", at: "Editar cliente" },
          { mark: "Sobre quién o sobre qué.", at: "Carlos Pérez, cliente desde marzo." },
          { mark: "Los campos, en una columna.", at: "css:[data-testid=campos]" },
          { mark: "El botón que envía, a lo ancho. Dice lo que va a pasar.", at: "Guardar cliente" },
        ],
        render: () => (
          <FormSheet title="Editar cliente" description="Carlos Pérez, cliente desde marzo." submitLabel="Guardar cliente" onSubmit={say("Cliente guardado")}>
            <View testID="campos" className="gap-section">
              <Field label="Nombre" required><Input defaultValue="Carlos Pérez" /></Field>
              <Field label="Celular" description="Para enviarle sus recordatorios."><Live start="+573001234567">{(value, setValue) => <PhoneInput value={value} onValueChange={setValue} />}</Live></Field>
            </View>
          </FormSheet>
        ),
      },
    },
  },
  "settings-drawer": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Un modal: se entra a una regla, se cambia y se vuelve. Nada se guarda hasta el final.",
        parts: [
          { mark: "Cancelar. Con cambios, pregunta antes de descartarlos.", at: "Cancelar" },
          { mark: "Qué se configura.", at: "Configurar seguimiento" },
          { mark: "Las pestañas, si hay más de un tema.", at: "css:[role=tablist]" },
          { mark: "Una regla: su nombre y lo que dice hoy. Se abre como página.", at: "Van tarde, activa, Escribir a los 7 días de pasar su ritmo" },
          { mark: "Si hay algo sin guardar.", at: "Tienes cambios sin guardar" },
          { mark: "Guardar, para todo el modal.", at: "Guardar" },
        ],
        render: () => <OpenSettings />,
      },
    },
  },
  "task-panel": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Un modal: arriba cómo va quedando, en medio las preguntas y abajo lo que va a pasar.",
        parts: [
          { mark: "Qué se está haciendo.", at: "Cobrar" },
          { mark: "Lo que va quedando, en grande: con quién, la hora o cuántos faltan.", at: "Carlos Pérez" },
          { mark: "Una línea de contexto. Con el teclado abierto, todo el resumen se pliega a una.", at: "Corte y barba con Andrés" },
          { mark: "Las preguntas, cada una con sus campos.", at: "css:[data-testid=preguntas]" },
          { mark: "El total de lo que se va a hacer.", at: "css:[aria-label='Total: $ 45.000']" },
          { mark: "El único botón del pie. Dice lo que va a pasar.", at: "Cobrar $ 45.000" },
        ],
        render: () => <OpenTask />,
      },
    },
  },
  "picker-field": {
    anatomia: {
      pieza: {
        lead: "El campo dice qué hay elegido. Al tocarlo, la lista se abre en su propia pantalla: aquí van juntos.",
        parts: [
          { mark: "Qué es y qué hay elegido, con su foto.", at: ["css:[data-testid=campo] [role=button] > :first-child", "css:[data-testid=campo] [role=button] > :nth-child(2)"] },
          { mark: "La flecha: entra en la lista, no la despliega.", at: "css:[data-testid=campo] [role=button] > svg" },
          { mark: "La pregunta, como se la harías a alguien.", at: "¿Con quién?" },
          { mark: "Cada opción con su foto y lo que ayuda a decidir. Tocarla la elige y vuelve.", at: "css:[data-testid=lista] [aria-label^='Andrés Gómez']" },
          { mark: "La marca de la que está puesta.", at: "css:[data-testid=lista] [aria-label^='Mateo Ruiz'] svg" },
        ],
        render: () => (
          <Live start="Mateo Ruiz">
            {(value, setValue) => (
              <View className="gap-section">
                <View testID="campo">
                  <PickerField field={{ eyebrow: "Barbero", value, round: true }} list={{ title: "¿Con quién?", options: BARBERS, value, onValueChange: (next) => setValue(String(next)) }} />
                </View>
                <View testID="lista" className="h-64 overflow-hidden rounded-2xl border border-border/60">
                  <SelectionScreen key={value} request={{ title: "Barbero", mode: "single", description: "¿Con quién?", options: BARBERS, value, onValueChange: (next) => setValue(String(next)) }} />
                </View>
              </View>
            )}
          </Live>
        ),
      },
    },
  },
  "action-footer": {
    anatomia: {
      pieza: {
        lead: "Una manda, otra acompaña y el resto espera en el menú. Con letra grande se apilan.",
        parts: [
          { mark: "La recomendada: la primera, a lo ancho y la única con color.", at: "css:[data-testid=agendar]" },
          { mark: "La segunda, en contorno. Si hay que elegir cómo, abre sus opciones en una hoja.", at: "css:[data-testid=escribir]" },
          { mark: "«⋯»: lo que se usa poco y, al final y en rojo, lo que no se puede deshacer.", at: "Más acciones" },
        ],
        render: () => (
          <ActionFooter
            actions={[
              { id: "book", label: "Agendar", testID: "agendar", onSelect: say("Abre la cita nueva") },
              { id: "write", label: "Escribirle", testID: "escribir", options: [{ id: "sms", label: "Por mensaje", onSelect: say("Abre el mensaje") }, { id: "mail", label: "Por correo", onSelect: say("Abre el correo") }] },
              { id: "snooze", label: "Recordar en una semana", onSelect: say("Vuelve en una semana") },
              { id: "drop", label: "No insistir más", tone: "danger", onSelect: say("Caso cerrado") },
            ]}
          />
        ),
      },
    },
  },
});
