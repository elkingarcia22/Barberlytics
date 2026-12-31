import AsyncStorage from "@react-native-async-storage/async-storage";
import { Stack } from "expo-router";
import * as React from "react";
import { View } from "react-native";

import { matchesSearchText } from "@/lib/search/personSearch";
import AccountScreen from "~/app/cuenta";
import { ActionFab, DataListActionRail, RailButton, ScreenActionsRow, type RailAction } from "~/vaho/actions";
import { ProcessCenter, ProcessCenterButton, publishProcess, removeProcess } from "~/vaho/app-shell";
import { Avatar, Badge, IconTile } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { Field, Input, Stepper } from "~/vaho/forms";
import { CoverHero, InfoCard, Stat } from "~/vaho/layout";
import { DataList, ListItem, ListSection, NavRow, type DataListServer } from "~/vaho/lists";
import { ThemaTabs } from "~/vaho/navigation";
import { PanelBox, PanelBoxHead, PanelCard, PanelCardHead, PanelField, PanelQuestion, PanelSubpage } from "~/vaho/panel";
import { Button } from "~/vaho/primitives";
import { GlobalSearch, SearchField, type SearchNavigateItem, type SearchObjectItem } from "~/vaho/search";

import { Live } from "../Live";
import { SHOP_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";

/** Dentro de la ficha la cabecera del sistema va apagada; aquí es parte de la pieza. */
const HEADER = { headerShown: true };

/* Buscar */

const RECENTS_KEY = "vaho.escena.recientes";
const RECENTS = JSON.stringify([{ kind: "object", id: "carlos" }, { kind: "navigate", id: "nomina" }]);
const FOUND: readonly SearchObjectItem[] = [{ id: "carlos", title: "Carlos Pérez", meta: ["300 100 4000", "Hace 12 días"], kind: "Cliente", group: "Clientes", leading: <Avatar name="Carlos Pérez" />, onSelect: say("Abre la ficha de Carlos Pérez") }];
const SCREENS: readonly SearchNavigateItem[] = [{ id: "nomina", path: ["Más", "Nómina"], onSelect: say("Abre Nómina") }];
const QUESTIONS = ["¿Cuánto llevo vendido hoy?"];

/** Con algo ya abierto antes: así se ven los recientes sin tener que escribir. */
function SearchWithRecents() {
  const [isReady, setIsReady] = React.useState(false);
  React.useEffect(() => {
    let alive = true;
    AsyncStorage.setItem(RECENTS_KEY, RECENTS)
      .catch(() => toast.error("No se guardaron los recientes"))
      .finally(() => alive && setIsReady(true));
    return () => {
      alive = false;
    };
  }, []);
  if (!isReady) return <View className="flex-1 bg-background" />;
  return <GlobalSearch objects={FOUND} navigate={SCREENS} onAsk={(question) => toast(`Le preguntas a Clipper: ${question}`)} askSuggestions={QUESTIONS} recentsKey={RECENTS_KEY} />;
}

/* Listas y acciones */

const PEOPLE = [
  { id: "1", name: "Carlos Pérez", detail: "Corte y barba · 10:30 a. m." },
  { id: "2", name: "Mateo Vargas", detail: "Corte clásico · 11:15 a. m." },
  { id: "3", name: "Andrés Gómez", detail: "Perfilado de barba · 12:00 p. m." },
];
type Person = (typeof PEOPLE)[number];
const personId = (person: Person) => person.id;
const personRow = (person: Person) => ({ title: person.name, description: person.detail, leading: <Avatar name={person.name} /> });
const findPeople = (search: string) => PEOPLE.filter((person) => matchesSearchText(`${person.name} ${person.detail}`, search));
/** Se queda cargando: es la parte que señala la anatomía. */
const loadingMore = (search: string, onSearchChange: (text: string) => void): DataListServer => ({ total: 60, hasMore: true, loadingMore: true, onLoadMore: say("Llegan más citas"), search, onSearchChange, resetKey: "citas" });

const ACTIONS: readonly RailAction[] = [
  { id: "new", label: "Nueva cita", icon: "plus", scope: ["screen"], primary: true, onSelect: say("Abre la cita nueva") },
  { id: "export", label: "Exportar", icon: "download", scope: ["screen"], onSelect: say("Prepara el archivo") },
  { id: "rules", label: "Reglas de la agenda", icon: "settings", scope: ["screen"], overflow: true, onSelect: say("Abre las reglas de la agenda") },
  { id: "confirm", label: "Confirmar", icon: "check", scope: ["single", "bulk"], onSelect: say("Citas confirmadas") },
  { id: "message", label: "Mensaje", icon: "chat", scope: ["single", "bulk"], onSelect: say("Abre el mensaje") },
  { id: "copy", label: "Duplicar", icon: "copy", scope: ["single", "bulk"], onSelect: say("Citas duplicadas") },
  { id: "move", label: "Reagendar", icon: "calendar", scope: ["single", "bulk"], onSelect: say("Abre las horas libres") },
  { id: "cancel", label: "Cancelar", icon: "close", scope: ["single", "bulk"], tone: "danger", onSelect: say("Citas canceladas") },
];

function Visits({ start }: { start: readonly string[] }) {
  const [marked, setMarked] = React.useState(start);
  const toggle = (id: string) => setMarked(marked.includes(id) ? marked.filter((other) => other !== id) : [...marked, id]);
  return (
    <View className="flex-1 bg-background">
      <Stack.Screen options={HEADER} />
      {marked.length === 0 ? <ScreenActionsRow actions={ACTIONS} title="Citas" className="px-page pt-2" /> : null}
      <View className="flex-1 p-page">
        <ListSection title="Hoy">
          {PEOPLE.map((person) => (
            <ListItem key={person.id} leading={<Avatar name={person.name} />} title={person.name} description={person.detail} selected={marked.includes(person.id)} accessory="check" onPress={() => toggle(person.id)} />
          ))}
        </ListSection>
      </View>
      <DataListActionRail title="Citas" gender="f" actions={ACTIONS} selectedCount={marked.length} onClearSelection={() => setMarked([])} />
    </View>
  );
}

/* Procesos */

const PROCESS_ID = "escena-anatomia";

function RunningProcess() {
  React.useEffect(() => {
    publishProcess({ id: PROCESS_ID, icon: "upload", title: "Importar clientes", meta: "120 de 480", progress: 25 });
    return () => removeProcess(PROCESS_ID);
  }, []);
  return (
    <View className="gap-stack">
      <View className="flex-row justify-end">
        <ProcessCenterButton />
      </View>
      <ProcessCenter />
    </View>
  );
}

const STEPS = [
  { id: "cliente", label: "Cliente" },
  { id: "servicios", label: "Servicios" },
  { id: "hora", label: "Hora" },
  { id: "pago", label: "Pago" },
];
const TABS = [
  { id: "hoy", label: "Hoy", count: 24 },
  { id: "tarde", label: "Tarde", count: 3 },
  { id: "listas", label: "Listas", count: 9 },
];

/** Anatomía y tamaños de esta familia; sus muestras están en `layout.tsx`. */
export const LAYOUT_PARTS = defineScenes({
  "global-search": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Una pantalla con un campo para tres cosas: abrir un registro, ir a una pantalla o preguntar.",
        parts: [
          { mark: "El campo. En el teléfono es la barra de búsqueda del sistema.", at: "css:input ^2" },
          { mark: "Cada grupo con su nombre. Sin escribir, lo último que abriste; al escribir, Clientes y Pantallas.", at: "Recientes ^1" },
          { mark: "Un registro con su contexto. Toda la fila lo abre.", at: "Cliente, Carlos Pérez" },
          { mark: "Una pantalla, con la ruta para llegar a ella.", at: "Pantalla, Más › Nómina" },
          { mark: "Preguntar a Clipper, siempre al final.", at: "Preguntar a Clipper: ¿Cuánto llevo vendido hoy?" },
        ],
        render: () => <SearchWithRecents />,
      },
    },
  },
  "search-field": {
    anatomia: {
      pieza: {
        lead: "Dos partes en un solo campo. Al tocarlo salen «Cancelar» al lado y, si hay texto, la cruz que lo borra.",
        parts: [
          { mark: "La lupa: dice que es un buscador. Tocarla también abre el teclado.", at: "css:svg" },
          { mark: "Lo escrito, o el texto de ejemplo que dice qué se busca.", at: "css:input" },
        ],
        render: () => <Live start="barba">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar un servicio" />}</Live>,
      },
    },
    tamanos: {
      md: { lead: "Uno solo, el que pide el dedo.", note: "44 pt de alto en iPhone y 48 en Android, en hojas y fichas.", render: () => <Live start="">{(value, setValue) => <SearchField value={value} onChangeText={setValue} placeholder="Buscar cliente" />}</Live> },
      sm: { skip: "En la app no hay uno más bajo: costaría acertarle con el dedo." },
    },
  },
  "pagination-shell": {
    anatomia: {
      pieza: {
        lead: "En la app no hay páginas: la lista dice cuántos son y trae más al bajar.",
        parts: [
          { mark: "El total, arriba: cuántas hay, no cuántas se ven.", at: "60 citas" },
          { mark: "Las filas que ya llegaron. Se quedan aunque el siguiente tramo falle.", at: ["Carlos Pérez, Corte y barba · 10:30 a. m.", "Andrés Gómez, Perfilado de barba · 12:00 p. m."] },
          { mark: "Dos filas en espera al final, mientras llegan las siguientes.", at: "css:[data-testid=lista] div:has([aria-label^='Andrés Gómez,']) + div" },
        ],
        render: () => (
          <View testID="lista" className="h-[424px]">
            <Live start="">{(value, setValue) => <DataList rows={findPeople(value)} getRowId={personId} item={personRow} noun="cita" summary="60 citas" server={loadingMore(value, setValue)} />}</Live>
          </View>
        ),
      },
    },
  },
  stepper: {
    anatomia: {
      pieza: {
        lead: "Una línea y una barra: en un teléfono no caben los círculos ni la descripción de cada paso.",
        parts: [
          { mark: "En qué paso vas, de cuántos, y cómo se llama.", at: "Paso 2 de 4 · Servicios" },
          { mark: "La barra: lo que llevas, contando el paso de ahora.", at: "css:[role=progressbar] > :last-child" },
        ],
        render: () => <Stepper steps={STEPS} current={1} />,
      },
    },
    tamanos: {
      sm: { skip: "En la app hay un solo tamaño, y ya es compacto." },
      default: { lead: "Uno solo, para hojas y pantallas.", note: "Ocupa todo el ancho, con una barra de 4 px.", render: () => <Stepper steps={STEPS} current={1} /> },
    },
  },
  "thema-tabs": {
    anatomia: {
      pieza: {
        lead: "Es el control segmentado del teléfono: una pista con su activa y un contador opcional.",
        parts: [
          { mark: "La pista: reparte todo el ancho entre las pestañas. Si no caben, se deslizan.", at: "css:[role=tablist]" },
          { mark: "La pestaña activa, con el relleno.", at: "css:[role=tab][aria-selected=true]" },
          { mark: "El contador: cuántos hay dentro. Va sin color.", at: "9" },
        ],
        render: () => <Live start="hoy">{(value, setValue) => <ThemaTabs tabs={TABS} activeTabId={value} onTabChange={setValue} aria-label="Citas" />}</Live>,
      },
    },
  },
  "action-rail-shell": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Sale abajo al marcar la primera fila, en el lugar de las pestañas. No se arrastra ni se gira.",
        parts: [
          { mark: "Cuántas van marcadas: es el título de la pantalla.", at: "2 seleccionadas" },
          { mark: "«Listo»: suelta lo marcado y quita la barra.", at: "Listo" },
          { mark: "La barra: solo lo que se hace con lo marcado.", at: "css:[role=toolbar]" },
          { mark: "«Más»: lo que no cabe. Se ven tres en iPhone y cuatro en Android.", at: "css:[aria-label='Más acciones']" },
        ],
        render: () => <Visits start={["1", "2"]} />,
      },
    },
  },
  "data-list-action-rail": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Sin nada marcado, las acciones van juntas encima de la lista. Al marcar, la barra de abajo las sustituye.",
        parts: [
          { mark: "El título de la pantalla. Al marcar filas pasa a decir cuántas.", at: "Citas" },
          { mark: "La principal, con su nombre y a lo ancho. Solo una por pantalla.", at: "css:[aria-label='Nueva cita']" },
          { mark: "«⋮»: abre la hoja con las demás, por grupos.", at: "Más acciones" },
        ],
        render: () => <Visits start={[]} />,
      },
    },
  },
  "compact-actions-row": {
    anatomia: {
      pieza: {
        lead: "Todo lo que se hace en la pantalla, junto y encima del contenido.",
        parts: [
          { mark: "La principal: la única con color, donde llega el pulgar.", at: "Nueva cita" },
          { mark: "«⋮»: abre una hoja con las demás, por grupos.", at: "Más acciones" },
        ],
        render: () => <ScreenActionsRow title="Citas" actions={ACTIONS} />,
      },
    },
  },
  "action-fab": {
    anatomia: {
      pieza: {
        lead: "La acción principal de la agenda. Al tocarlo la hace: no despliega un abanico.",
        parts: [
          { mark: "El botón: redondo, de 56, abajo a la derecha, cerca del pulgar.", at: "css:[role=button]" },
          { mark: "El icono dice qué hace. Su nombre lo lee el lector de pantalla.", at: "css:[role=button] svg" },
        ],
        render: () => <View className="h-24"><ActionFab label="Nueva cita" onPress={say("Abre la cita nueva")} /></View>,
      },
    },
  },
  "rail-button": {
    anatomia: {
      pieza: {
        lead: "Un icono y su nombre debajo: con el dedo no hay ayuda al pasar por encima que lo diga.",
        parts: [
          { mark: "El icono, a 24 px.", at: "css:[aria-label=Confirmar] svg" },
          { mark: "El nombre, siempre escrito y en una línea.", at: "Confirmar" },
          { mark: "Lo que no se deshace, en rojo.", at: "css:[aria-label=Cancelar]" },
          { mark: "Lo que ahora no se puede, apagado. Al tocarlo, un aviso dice por qué.", at: "css:[aria-label=Reagendar]" },
        ],
        render: () => (
          <View className="flex-row rounded-2xl bg-card p-2">
            <RailButton icon="check" label="Confirmar" onPress={say("Cita confirmada")} />
            <RailButton icon="close" label="Cancelar" tone="danger" onPress={say("Cita cancelada")} />
            <RailButton icon="calendar" label="Reagendar" blockedReason="La cita ya se cobró" onPress={say("Abre las horas libres")} />
          </View>
        ),
      },
    },
  },
  "rail-selection-chip": {
    anatomia: {
      pieza: {
        full: true,
        lead: "En la app no es una píldora: el recuento es el título de la pantalla.",
        parts: [
          { mark: "El recuento: a cuántas va a afectar la siguiente acción.", at: "3 seleccionadas" },
          { mark: "«Listo»: suelta las marcas sin tocar las filas.", at: "Listo" },
        ],
        render: () => <Visits start={["1", "2", "3"]} />,
      },
    },
  },
  "process-center": {
    anatomia: {
      pieza: {
        lead: "Un botón en la cabecera y, al tocarlo, una hoja con una fila por proceso.",
        parts: [
          { mark: "El botón de la cabecera: lleva un punto mientras algo corre.", at: "Procesos, 1 en curso" },
          { mark: "La ficha del estado: de marca si corre, verde si acabó, roja si falló, gris si espera.", at: "css:[role=listitem] svg ^2" },
          { mark: "El título y el detalle, que se leen de un vistazo.", at: ["Importar clientes", "120 de 480"] },
          { mark: "La barra de avance. El porcentaje va escrito encima.", at: "css:[role=listitem] [role=progressbar]" },
        ],
        render: () => <RunningProcess />,
      },
    },
  },
  "account-menu": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Una hoja, no un menú: quién eres, dónde estás y como quién. Al final, aparte y en rojo, «Cerrar sesión».",
        parts: [
          { mark: "Tu foto o tus iniciales, tu nombre y con qué rol y sucursal estás.", at: "Camilo Restrepo ^2" },
          { mark: "La sucursal en la que estás. Al tocarla sale la lista para cambiarla.", at: "Sucursal ^1" },
          { mark: "El rol con el que miras. Al tocarlo salen los demás; cambiarlo vuelve a abrir la app con lo suyo.", at: "Rol ^1" },
        ],
        render: () => <AccountScreen />,
      },
    },
  },
  "cover-hero": {
    anatomia: {
      pieza: {
        full: true,
        lead: "La foto arriba, con el título encima, y el contenido debajo. Al bajar, la foto se pliega bajo la cabecera.",
        parts: [
          { mark: "La foto, sin texto ni logos. Un velo la oscurece para que el título se lea.", at: "css:svg:has(linearGradient)" },
          { mark: "El título y su bajada, en blanco sobre la foto.", at: ["Barbería El Poste", "Calle 10 # 43-12, Medellín"] },
          { mark: "Un dato corto junto al título, con su propio fondo.", at: "3 libres hoy ^1" },
          { mark: "El contenido, a todo el ancho.", at: "Elige tu barbero ^1" },
        ],
        render: () => (
          <CoverHero imageUrl={SHOP_PHOTO} title="Barbería El Poste" lead="Calle 10 # 43-12, Medellín" aside={<Badge variant="positive">3 libres hoy</Badge>}>
            <ListSection title="Elige tu barbero">
              {["Daniela Osorio", "Mateo Ruiz", "Camilo Rojas"].map((name) => (
                <ListItem key={name} leading={<Avatar name={name} />} title={name} description="Disponible hoy" onPress={say(`Elegiste a ${name}`)} />
              ))}
            </ListSection>
          </CoverHero>
        ),
      },
    },
  },
  "panel-card": {
    anatomia: {
      pieza: {
        lead: "Arriba la cabecera y debajo sus preguntas, sobre un tinte plano de marca.",
        parts: [
          { mark: "El rótulo: en qué va, en palabras.", at: "Nueva cita" },
          { mark: "El título: lo importante, en grande.", at: "Hoy · 1:00 p. m." },
          { mark: "La línea de contexto: con quién, cuánto, de qué.", at: "Con Mateo Ruiz · 45 min" },
          { mark: "Una insignia o una acción, a la derecha.", at: "Su hora ^1" },
          { mark: "Las preguntas con sus campos.", at: "css:[data-testid=preguntas]" },
        ],
        render: () => (
          <PanelCard>
            <PanelCardHead eyebrow="Nueva cita" title="Hoy · 1:00 p. m." lead="Con Mateo Ruiz · 45 min" aside={<Badge variant="positive">Su hora</Badge>} />
            <View testID="preguntas" className="gap-stack">
              <PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" round value="Andrés Gómez" detail="301 555 0199" onOpen={say("Abre la lista de clientes")} /></PanelQuestion>
              <PanelQuestion title="¿Qué se va a hacer?"><PanelField eyebrow="Servicios" value="Corte y barba" detail="45 min · $ 45.000" onOpen={say("Abre la lista de servicios")} /></PanelQuestion>
            </View>
          </PanelCard>
        ),
      },
    },
  },
  "panel-box": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "La caja: el mismo borde y radio que los campos del panel.", at: "css:[data-testid=caja]" },
          { mark: "El icono o la foto, si ayuda a distinguirla.", at: "css:[data-testid=icono]" },
          { mark: "El título: de qué es.", at: "$ 20.000 a favor" },
          { mark: "El detalle: cuánto, cuándo, con quién.", at: "De una cita que canceló" },
          { mark: "La acción: un botón, un interruptor o la cifra.", at: "css:[data-testid=accion]" },
        ],
        render: () => (
          <View testID="caja">
            <PanelBox>
              <PanelBoxHead leading={<View testID="icono"><IconTile icon="wallet" /></View>} title="$ 20.000 a favor" description="De una cita que canceló" action={<Button testID="accion" size="sm" variant="outline" onPress={say("Usas los $ 20.000")}>Usar</Button>} />
            </PanelBox>
          </View>
        ),
      },
    },
  },
  "panel-question": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El título: la pregunta. Si no cabe, sigue en otra línea; el lector salta de una a otra.", at: "¿Con quién se corta?" },
          { mark: "A la derecha, una acción discreta o un dato corto. Con letra grande baja bajo el título.", at: "css:[data-testid=todos]" },
          { mark: "El contenido: uno o varios campos. La caja es de ellos.", at: "Barbero: Mateo Ruiz ^1" },
        ],
        render: () => (
          <PanelQuestion title="¿Con quién se corta?" aside={<Button testID="todos" variant="link" size="sm" onPress={say("Abre todos los barberos")}>Ver todos</Button>}>
            <PanelField eyebrow="Barbero" round value="Mateo Ruiz" onOpen={say("Abre la lista de barberos")} />
          </PanelQuestion>
        ),
      },
    },
  },
  "nav-row": {
    anatomia: {
      pieza: {
        lead: "Toda la fila es un solo botón. La caja la pone el grupo.",
        parts: [
          { mark: "El icono o la foto.", at: "css:[data-testid=icono]" },
          { mark: "El título: a dónde lleva.", at: "Sus citas" },
          { mark: "El resumen: lo que hay allá, en una línea.", at: "2 próximas · la siguiente, hoy" },
          { mark: "La flecha: dice que se navega, no que se elige.", at: "css:[data-testid=fila] [role=button] > :last-child > svg:last-child" },
        ],
        render: () => (
          <View testID="fila">
            <ListSection>
              <NavRow leading={<View testID="icono"><IconTile icon="calendar" /></View>} title="Sus citas" description="2 próximas · la siguiente, hoy" onPress={say("Abre sus citas")} />
            </ListSection>
          </View>
        ),
      },
    },
  },
  "panel-subpage": {
    anatomia: {
      pieza: {
        full: true,
        lead: "Es una pantalla con su cabecera. Se vuelve con «Atrás» o con el gesto del teléfono.",
        parts: [
          { mark: "El título de la página, en la cabecera del sistema.", at: "Enviar recibo" },
          { mark: "Una acción secundaria opcional, a la derecha.", at: "css:[data-testid=historial]" },
          { mark: "El contenido: uno o dos campos.", at: "css:[data-testid=contenido]" },
          { mark: "Un único botón principal, en el pie. Sube con el teclado.", at: "css:[data-testid=enviar]" },
        ],
        render: () => (
          <>
            <PanelSubpage title="Enviar recibo" aside={<Button testID="historial" variant="ghost" size="sm" onPress={say("Abre el recibo")}>Ver recibo</Button>} footer={<Button testID="enviar" fullWidth onPress={say("Recibo enviado a Andrés")}>Enviar a Andrés</Button>}>
              <View testID="contenido">
                <Field label="Correo" description="Le llega con el detalle de lo que pagó."><Input inputMode="email" defaultValue="andres@correo.com" /></Field>
              </View>
            </PanelSubpage>
            <Stack.Screen options={HEADER} />
          </>
        ),
      },
    },
  },
  "info-card": {
    anatomia: {
      pieza: {
        parts: [
          { mark: "El título: qué hay en la tarjeta.", at: "Su ritmo" },
          { mark: "La descripción: de cuándo o de dónde sale.", at: "Los últimos doce meses" },
          { mark: "La acción, a la derecha del título. Una. Con letra grande baja debajo.", at: "css:[data-testid=visitas]" },
          { mark: "El contenido: cifras, una lista, una gráfica pequeña.", at: "css:[data-testid=cifras]" },
        ],
        render: () => (
          <InfoCard title="Su ritmo" description="Los últimos doce meses" actions={<Button testID="visitas" size="sm" variant="outline" onPress={say("Abre sus visitas")}>Ver visitas</Button>}>
            <View testID="cifras" className="flex-row flex-wrap gap-4">
              <Stat label="Visitas" value="14" />
              <Stat label="Vuelve cada" value="24 días" hint="Antes, 21" />
            </View>
          </InfoCard>
        ),
      },
    },
  },
});
