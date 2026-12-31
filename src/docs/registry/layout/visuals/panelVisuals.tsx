import * as React from "react";
import { NavRow, NavRowLink, PanelCard, PanelCardHead, PanelField, PanelQuestion, PanelSubpage } from "@/components/panel";
import { CoverHero, CoverTitle } from "@/components/layout";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectableRow } from "@/components/selection";
import { IconTile } from "@/components/utility/IconTile";
import { SERVICE_PHOTOS } from "@/mocks/media";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { MOLD_HISTORY, Miniature, Pinned } from "./shared";

/**
 * Las fichas de la familia panel (PanelCard, PanelQuestion, NavRow, PanelSubpage) y de CoverHero, con
 * escenas de la barbería: crear una cita, cobrar, mirar la ficha de un cliente.
 */

/* ── PanelCard ─────────────────────────────────────────────────────────────────────────── */

function CitaCard({ client = "Santiago Pérez", barber = "Mateo", withAside = true }: { client?: string; barber?: string; withAside?: boolean }) {
  return (
    <PanelCard>
      <PanelCardHead eyebrow="Nueva cita" title="Mié 18 dic · 10:30 a. m." lead={`Con ${barber} · 45 min`} aside={withAside ? <Badge variant="positive">Su hora de siempre</Badge> : undefined} />
      <PanelQuestion title="¿Quién viene?">
        <PanelField eyebrow="Cliente" value={client} detail="Frecuente · 14 visitas" icon="users" round />
      </PanelQuestion>
    </PanelCard>
  );
}

const PANEL_MINI = { width: 380, height: 220, scale: 0.66 } as const;

export const panelCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La misma tarjeta teñida para todo lo que se arma en un panel. Toca una.",
    items: [
      { id: "cita", label: "Crear cita", note: "La hora en grande, con quién y cuánto dura, y lo que se va eligiendo debajo.", code: '<PanelCardHead eyebrow="Nueva cita" title="Mié 18 dic · 10:30 a. m." lead="Con Mateo · 45 min" />', render: () => <Miniature {...PANEL_MINI}><CitaCard /></Miniature> },
      { id: "venta", label: "Venta", note: "El total es lo importante; el detalle de qué se cobró va en la línea de contexto.", code: '<PanelCardHead eyebrow="Venta" title="$ 68.000" lead="Corte clásico + barba · Daniela" aside={<Badge variant="positive">Pagada</Badge>} />', render: () => <Miniature {...PANEL_MINI}><PanelCard><PanelCardHead eyebrow="Venta" title="$ 68.000" lead="Corte clásico + barba · Daniela" aside={<Badge variant="positive">Pagada</Badge>} /><PanelQuestion title="¿Cómo pagó?"><PanelField eyebrow="Medio de pago" value="Tarjeta débito" detail="Datáfono 2" icon="wallet" /></PanelQuestion></PanelCard></Miniature> },
      { id: "cliente", label: "Ficha del cliente", note: "El nombre arriba y su ritmo en una línea; sin insignia cuando no hay nada que destacar.", code: '<PanelCardHead eyebrow="Cliente" title="Andrés Gómez" lead="Viene cada 3 semanas · 14 visitas" />', render: () => <Miniature {...PANEL_MINI}><PanelCard><PanelCardHead eyebrow="Cliente" title="Andrés Gómez" lead="Viene cada 3 semanas · 14 visitas" /><PanelQuestion title="¿Con quién se corta?"><PanelField eyebrow="Su barbero" value="Camilo" detail="Lo pidió 10 veces" icon="users" round /></PanelQuestion></PanelCard></Miniature> },
      { id: "fila", label: "Fila sin cita", note: "Cuántos esperan y cuándo se libera una silla; la insignia avisa si la espera crece.", code: '<PanelCardHead eyebrow="Fila sin cita" title="3 en espera" lead="La próxima silla en 12 min" aside={<Badge variant="caution">Espera larga</Badge>} />', render: () => <Miniature {...PANEL_MINI}><PanelCard><PanelCardHead eyebrow="Fila sin cita" title="3 en espera" lead="La próxima silla en 12 min" aside={<Badge variant="caution">Espera larga</Badge>} /><PanelQuestion title="¿Quién sigue?"><PanelField eyebrow="Turno 1" value="Julián Torres" detail="Corte · llegó 10:05" icon="users" round /></PanelQuestion></PanelCard></Miniature> },
    ],
  },
  anatomy: {
    lead: "Arriba la cabecera (PanelCardHead) y debajo sus preguntas; el tinte de marca es el marco, no un borde.",
    render: () => (
      <Pinned className="w-full max-w-sm" pins={[{ left: "4%", top: "9%" }, { left: "4%", top: "21%" }, { left: "4%", top: "33%" }, { left: "96%", top: "10%" }, { left: "4%", top: "62%" }]}>
        <CitaCard />
      </Pinned>
    ),
    marks: [
      "El rótulo (eyebrow): qué es, en mayúsculas pequeñas.",
      "El título: lo importante, en grande y con cifras tabulares.",
      "La línea de contexto (lead): con quién, cuánto, de qué.",
      "El aside: una insignia o una acción, a la derecha.",
      "Las preguntas con sus campos (PanelQuestion + PanelField).",
    ],
  },
  states: {
    lead: "La tarjeta va contando la cita mientras se arma. Se recorren solos.",
    items: [
      { id: "empty", label: "Por empezar", note: "Sin nada elegido, el título pide lo primero y los campos muestran su placeholder.", render: () => <PanelCard className="w-full"><PanelCardHead eyebrow="Nueva cita" title="Elige la hora" /><PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" value="" placeholder="Busca por nombre o celular" icon="users" round /></PanelQuestion></PanelCard> },
      { id: "partial", label: "A medias", note: "Con la hora elegida, el título ya la dice; falta el cliente.", render: () => <PanelCard className="w-full"><PanelCardHead eyebrow="Nueva cita" title="Mié 18 dic · 10:30 a. m." lead="Con Mateo · 45 min" /><PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" value="" placeholder="Busca por nombre o celular" icon="users" round /></PanelQuestion></PanelCard> },
      { id: "ready", label: "Lista", note: "Todo elegido: la insignia confirma que es su hora de siempre.", render: () => <div className="w-full"><CitaCard /></div> },
      { id: "locked", label: "Ya ingresó", note: "El cliente ya está en la silla: el campo se bloquea con su porqué.", render: () => <PanelCard className="w-full"><PanelCardHead eyebrow="Cita en curso" title="10:30 a. m. · Mateo" lead="Empezó hace 12 min" aside={<Badge variant="secondary">En silla</Badge>} /><PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" value="Santiago Pérez" icon="users" round locked lockedHint="Ya ingresó: no se puede cambiar" /></PanelQuestion></PanelCard> },
    ],
  },
  rules: [
    {
      title: "Nada de caja dentro de caja",
      bad: { note: "Una Card con borde alrededor del tinte: dos marcos para lo mismo.", render: () => <Miniature {...PANEL_MINI}><div className="rounded-2xl border border-border bg-surface p-4 shadow-card"><CitaCard /></div></Miniature> },
      good: { note: "La tarjeta teñida sola: el tinte ya es el marco.", render: () => <Miniature {...PANEL_MINI}><CitaCard /></Miniature> },
    },
    {
      title: "Una tarjeta por panel",
      bad: { note: "Dos tarjetas teñidas compiten: no se sabe cuál es la cita.", render: () => <Miniature width={380} height={300} scale={0.6}><div className="flex flex-col gap-3"><PanelCard><PanelCardHead eyebrow="Nueva cita" title="10:30 a. m." lead="Con Mateo" /></PanelCard><PanelCard><PanelCardHead eyebrow="Cliente" title="Santiago Pérez" lead="14 visitas" /></PanelCard></div></Miniature> },
      good: { note: "Una cabecera y, debajo, sus preguntas.", render: () => <Miniature width={380} height={300} scale={0.6}><CitaCard /></Miniature> },
    },
    {
      title: "Aside de dos o tres palabras",
      bad: { note: "Una insignia larga empuja el título y lo parte.", render: () => <Miniature {...PANEL_MINI}><PanelCard><PanelCardHead eyebrow="Nueva cita" title="Mié 18 dic · 10:30 a. m." lead="Con Mateo · 45 min" aside={<Badge variant="positive">Es la hora a la que siempre viene con Mateo</Badge>} /></PanelCard></Miniature> },
      good: { note: "Lo corto deja al título respirar.", render: () => <Miniature {...PANEL_MINI}><PanelCard><PanelCardHead eyebrow="Nueva cita" title="Mié 18 dic · 10:30 a. m." lead="Con Mateo · 45 min" aside={<Badge variant="positive">Su hora</Badge>} /></PanelCard></Miniature> },
    },
  ],
  inAction: { lead: "Armar una cita: tocar el barbero cambia quién atiende y la cabecera lo dice enseguida.", hint: "Toca el campo del barbero", render: () => <BarberPicker /> },
  keyboard: [
    { key: "Tab", does: "pasa por cada campo de la tarjeta, de arriba abajo" },
    { key: "Enter / Espacio", does: "abre el campo que tiene el foco" },
  ],
  checks: [
    { id: "one", title: "Una por panel", detail: "Es lo principal de la vista; dos tarjetas teñidas compiten.", code: "<PanelCard>…</PanelCard>" },
    { id: "nobox", title: "Sin caja alrededor", detail: "No la metas en otra Card: el tinte ya es el marco.", code: '<SidePanel><PanelCard … /></SidePanel>' },
    { id: "title", title: "El título es el dato", detail: "La hora, el total o el nombre: lo que se busca con la vista.", code: 'title="$ 68.000"' },
    { id: "aside", title: "Aside corto", detail: "Una insignia de dos o tres palabras; nada que empuje el título.", code: '<Badge variant="positive">Pagada</Badge>' },
    { id: "contrast", title: "Contraste sobre el tinte", detail: "El texto muted sigue pasando 4,5:1 sobre el degradado de marca.", code: "AA · texto normal" },
  ],
  history: [{ date: "31 dic 2026", title: "Una cabecera más baja", body: "El título de PanelCardHead baja de 30 a 24 px. El rótulo es opcional: va solo si no repite el título del panel." }, { date: "24 dic 2026", title: "Un solo degradado, en el contenedor", body: "Dentro de un panel lateral o de un cajón ya no pinta caja ni tinte: el color lo lleva el contenedor entero, según `tone`." }, { date: "22 dic 2026", title: "Sin salirse del margen", body: "Lleva 16 de relleno en todos los anchos y ya no sobresale 4 px en el teléfono." }, MOLD_HISTORY, { date: "25 nov 2026", title: "Pasa al sistema", body: "La tarjeta del panel de la cita se vuelve la familia panel, con PanelCardHead." }],
};

const BARBERS = ["Mateo", "Daniela", "Camilo"] as const;

function BarberPicker() {
  const [index, setIndex] = React.useState(0);
  const barber = BARBERS[index];
  return (
    <div className="w-full max-w-sm">
      <PanelCard>
        <PanelCardHead eyebrow="Nueva cita" title="Mié 18 dic · 10:30 a. m." lead={`Con ${barber} · 45 min`} aside={index === 0 ? <Badge variant="positive">Su barbero</Badge> : undefined} />
        <PanelQuestion title="¿Con quién se corta?">
          <PanelField eyebrow="Barbero" value={barber} detail={index === 0 ? "Lo pidió 10 veces" : "Libre a esa hora"} icon="barberChair" round onOpen={() => setIndex((value) => (value + 1) % BARBERS.length)} />
        </PanelQuestion>
        <PanelQuestion title="¿Qué se va a hacer?">
          <PanelField eyebrow="Servicio" value="Corte clásico" detail="45 min · $ 45.000" icon="scissors" />
        </PanelQuestion>
      </PanelCard>
    </div>
  );
}

/* ── PanelQuestion ─────────────────────────────────────────────────────────────────────── */

const SEE_ALL = <Button variant="link" size="sm" className="h-auto p-0">Ver todos</Button>;

export const panelQuestionVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El mismo título para todas las secciones del panel. Toca uno.",
    items: [
      { id: "question", label: "Pregunta", note: "Cuando lo de abajo se elige, el título es la pregunta que responde.", code: '<PanelQuestion title="¿Quién viene?">…</PanelQuestion>', render: () => <div className="w-[280px]"><PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" value="Mateo Rojas" detail="Frecuente" icon="users" round /></PanelQuestion></div> },
      { id: "action", label: "Con acción", note: "Un enlace discreto a la derecha: ver más, cambiar.", code: '<PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link" size="sm">Ver todos</Button>}>', render: () => <div className="w-[280px]"><PanelQuestion title="¿Con quién se corta?" aside={SEE_ALL}><PanelField eyebrow="Su barbero" value="Camilo" detail="15 visitas" icon="users" round /></PanelQuestion></div> },
      { id: "data", label: "Con dato", note: "Un número corto a la derecha en vez de una acción.", code: '<PanelQuestion title="¿Qué se va a hacer?" aside={<Text size="sm" tone="muted">2 servicios</Text>}>', render: () => <div className="w-[280px]"><PanelQuestion title="¿Qué se va a hacer?" aside={<Text size="sm" tone="muted" tabular>2 servicios</Text>}><PanelField eyebrow="Servicio" value="Corte + barba" detail="60 min" icon="scissors" /></PanelQuestion></div> },
      { id: "section", label: "Nombre de sección", note: "Cuando lo de abajo solo se lee, basta el nombre: «Lo que se hizo».", code: '<PanelQuestion title="Lo que se hizo">…</PanelQuestion>', render: () => <div className="w-[280px]"><PanelQuestion title="Lo que se hizo"><PanelField eyebrow="Última visita" value="Corte degradado" detail="2 dic · con Daniela" icon="calendar" /></PanelQuestion></div> },
    ],
  },
  anatomy: {
    lead: "Un título de una línea, un hueco a la derecha y lo suyo debajo. No dibuja caja: la caja es del campo.",
    render: () => (
      <Pinned className="w-full max-w-sm" pins={[{ left: "2%", top: "14%" }, { left: "98%", top: "14%" }, { left: "2%", top: "66%" }]}>
        <PanelQuestion title="¿Con quién se corta?" aside={SEE_ALL}>
          <PanelField eyebrow="Su barbero" value="Camilo" detail="15 visitas · lo pidió 10 veces" icon="users" round />
        </PanelQuestion>
      </Pinned>
    ),
    marks: ["El título: la pregunta, en una línea que se corta si no cabe. Nombra la sección (aria-labelledby).", "El aside: una acción discreta o un dato corto.", "El contenido: uno o varios campos, una lista abierta en su sitio."],
  },
  rules: [
    {
      title: "Pregunta cuando se elige",
      bad: { note: "«Cliente» encima de un campo que ya dice «Cliente».", render: () => <div className="w-[260px]"><PanelQuestion title="Cliente"><PanelField eyebrow="Cliente" value="Mateo Rojas" detail="Frecuente" icon="users" round /></PanelQuestion></div> },
      good: { note: "La pregunta dice qué hay que decidir.", render: () => <div className="w-[260px]"><PanelQuestion title="¿Quién viene?"><PanelField eyebrow="Cliente" value="Mateo Rojas" detail="Frecuente" icon="users" round /></PanelQuestion></div> },
    },
    {
      title: "Aside discreto",
      bad: { note: "Un botón relleno al lado gana a todo el panel.", render: () => <div className="w-[260px]"><PanelQuestion title="¿Con quién se corta?" aside={<Button size="sm">Ver todos</Button>}><PanelField eyebrow="Su barbero" value="Camilo" detail="15 visitas" icon="users" round /></PanelQuestion></div> },
      good: { note: "Un enlace pequeño: está, pero no grita.", render: () => <div className="w-[260px]"><PanelQuestion title="¿Con quién se corta?" aside={SEE_ALL}><PanelField eyebrow="Su barbero" value="Camilo" detail="15 visitas" icon="users" round /></PanelQuestion></div> },
    },
    {
      title: "Sin tarjeta propia",
      bad: { note: "La pregunta en su caja y el campo en la suya: caja dentro de caja.", render: () => <div className="w-[260px] rounded-2xl border border-border bg-surface p-3 shadow-card"><PanelQuestion title="¿Qué se va a hacer?"><PanelField eyebrow="Servicio" value="Fade bajo" detail="45 min · $ 38.000" icon="scissors" /></PanelQuestion></div> },
      good: { note: "El borde lo pone el campo; la pregunta no dibuja nada.", render: () => <div className="w-[260px]"><PanelQuestion title="¿Qué se va a hacer?"><PanelField eyebrow="Servicio" value="Fade bajo" detail="45 min · $ 38.000" icon="scissors" /></PanelQuestion></div> },
    },
  ],
  inAction: { lead: "En la ficha de un cliente: «Cambiar» al lado de la pregunta propone otro barbero.", hint: "Toca «Cambiar»", render: () => <QuestionSwap /> },
  checks: [
    { id: "question", title: "Pregunta cuando se elige", detail: "«¿Quién viene?» y no «Cliente», si lo de abajo se elige.", code: 'title="¿Quién viene?"' },
    { id: "nobox", title: "Sin tarjeta propia", detail: "La pregunta no lleva borde ni fondo: lo llevan sus campos.", code: "<PanelQuestion>…</PanelQuestion>" },
    { id: "aside", title: "Aside discreto", detail: "Un Button link sm o un texto muted; nunca un botón principal.", code: '<Button variant="link" size="sm">' },
    { id: "short", title: "Una línea", detail: "El título trunca: escríbelo corto para que no se pierda.", code: 'title="¿Qué se va a hacer?"' },
  ],
  history: [MOLD_HISTORY, { date: "25 nov 2026", title: "Pasa al sistema", body: "El título de sección del panel de la cita, como pieza propia." }],
};

function QuestionSwap() {
  const [index, setIndex] = React.useState(2);
  return (
    <div className="w-full max-w-sm">
      <PanelQuestion title="¿Con quién se corta?" aside={<Button variant="link" size="sm" className="h-auto p-0" onClick={() => setIndex((value) => (value + 1) % BARBERS.length)}>Cambiar</Button>}>
        <PanelField key={index} eyebrow="Su barbero" value={BARBERS[index]} detail={index === 2 ? "15 visitas · lo pidió 10 veces" : "Libre el miércoles"} icon="users" round />
      </PanelQuestion>
    </div>
  );
}

/* ── NavRow ────────────────────────────────────────────────────────────────────────────── */

const noop = () => undefined;

export const navRowVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Filas que llevan a otra parte del panel. Toca una.",
    items: [
      { id: "icon", label: "Con icono", note: "Icono, a dónde lleva y un resumen de lo que hay allá.", code: '<NavRow icon="calendar" title="Sus citas" description="2 próximas · la siguiente el mié 18" onClick={open} />', render: () => <div className="w-[300px]"><NavRow icon="calendar" title="Sus citas" description="2 próximas · la siguiente el mié 18" onClick={noop} /></div> },
      { id: "leading", label: "Con otra cosa a la izquierda", note: "`leading` cambia el icono por lo que haga falta: un IconTile de marca, una foto.", code: '<NavRow leading={<IconTile tone="primary" shape="circle" icon={…} />} title="Membresía" … />', render: () => <div className="w-[300px]"><NavRow leading={<IconTile size="md" shape="circle" tone="primary" icon={<ThemaIcon name="loyalty" />} />} title="Membresía" description="Plan Mensual · 3 de 4 cortes" onClick={noop} /></div> },
      { id: "plain", label: "Sin resumen", note: "Cuando el título ya lo dice todo.", code: '<NavRow icon="mail" title="Enviar recibo" onClick={open} />', render: () => <div className="w-[300px]"><NavRow icon="mail" title="Enviar recibo" onClick={noop} /></div> },
      { id: "link", label: "NavRowLink", note: "El enlace discreto, al pie de una sección.", code: '<NavRowLink label="Ver su historial" onClick={open} />', render: () => <NavRowLink label="Ver su historial" onClick={noop} /> },
    ],
  },
  anatomy: {
    lead: "Es un ActionTile en fila: toda la fila es un solo botón.",
    render: () => (
      <Pinned className="w-full max-w-sm" pins={[{ left: "8%", top: "50%" }, { left: "30%", top: "30%" }, { left: "45%", top: "72%" }, { left: "94%", top: "50%" }]}>
        <NavRow icon="calendar" title="Sus citas" description="2 próximas · la siguiente el mié 18" onClick={noop} />
      </Pinned>
    ),
    marks: ["El icono (o `leading`).", "El título: a dónde lleva.", "El resumen: lo que hay allá, en una línea.", "La flecha: dice que se navega, no que se elige."],
  },
  rules: [
    {
      title: "El título dice a dónde",
      bad: { note: "«Ver más» no dice qué hay detrás.", render: () => <div className="w-[260px]"><NavRow icon="calendar" title="Ver más" onClick={noop} /></div> },
      good: { note: "A dónde lleva y lo que hay allá.", render: () => <div className="w-[260px]"><NavRow icon="calendar" title="Sus citas" description="2 próximas · mié 18" onClick={noop} /></div> },
    },
    {
      title: "Resumen de un vistazo",
      bad: { note: "Un párrafo en el resumen: se corta y no se lee.", render: () => <div className="w-[260px]"><NavRow icon="wallet" title="Lo que compró" description="En su última visita se llevó una cera mate y antes un aceite de barba" onClick={noop} /></div> },
      good: { note: "Pocas palabras, con cifras.", render: () => <div className="w-[260px]"><NavRow icon="wallet" title="Lo que compró" description="2 productos · $ 60.000" onClick={noop} /></div> },
    },
    {
      title: "Navega, no elige",
      bad: { note: "Elegir barbero con flechas: parece que cada uno abre otra página.", render: () => <div className="flex w-[260px] flex-col gap-2"><NavRow icon="users" title="Mateo" onClick={noop} /><NavRow icon="users" title="Camilo" onClick={noop} /></div> },
      good: { note: "Para elegir, un campo; la fila con flecha solo lleva a otra parte.", render: () => <div className="w-[260px]"><PanelQuestion title="¿Con quién se corta?"><PanelField eyebrow="Barbero" value="Mateo" detail="Libre a esa hora" icon="barberChair" round onOpen={noop} /></PanelQuestion></div> },
    },
  ],
  inAction: { lead: "En la ficha de un cliente: cada fila abre su página dentro del mismo panel.", hint: "Toca una fila", render: () => <ClientNav /> },
  keyboard: [
    { key: "Tab", does: "pasa de una fila a la siguiente" },
    { key: "Enter / Espacio", does: "abre a dónde lleva la fila" },
  ],
  checks: [
    { id: "where", title: "El título dice a dónde", detail: "«Sus citas», no «Ver más».", code: 'title="Sus citas"' },
    { id: "summary", title: "Resumen de un vistazo", detail: "Lo que hay allá en pocas palabras, con cifras.", code: 'description="2 próximas"' },
    { id: "navigate", title: "Navega, no elige", detail: "Para elegir una opción usa SelectableRow.", code: "<SelectableRow …/>" },
    { id: "one", title: "Un solo botón", detail: "No metas otro botón dentro de la fila.", code: "onClick={open}" },
  ],
  history: [MOLD_HISTORY, { date: "25 nov 2026", title: "Pasa al sistema", body: "La fila que abre otra página del panel, con NavRowLink como enlace." }],
};

const CLIENT_PAGES = [
  { id: "citas", icon: "calendar", title: "Sus citas", description: "2 próximas · la siguiente el mié 18", body: "Mié 18 dic · 10:30 a. m. con Mateo. Mar 7 ene · 4:00 p. m. con Mateo." },
  { id: "compras", icon: "wallet", title: "Lo que compró", description: "Cera mate y aceite de barba", body: "Cera mate · $ 32.000 (2 dic). Aceite de barba · $ 28.000 (14 nov)." },
  { id: "notas", icon: "edit", title: "Notas", description: "Degradado bajo, sin raya", body: "Degradado bajo con tijera arriba. No le gusta la raya marcada." },
] as const;

function ClientNav() {
  const [open, setOpen] = React.useState<string | null>(null);
  const page = CLIENT_PAGES.find((item) => item.id === open);
  return (
    <div className="w-full max-w-sm">
      {page ? (
        <PanelSubpage title={page.title} onBack={() => setOpen(null)}>
          <Text tone="secondary">{page.body}</Text>
        </PanelSubpage>
      ) : (
        <div className="flex flex-col gap-2">
          {CLIENT_PAGES.map((item) => <NavRow key={item.id} icon={item.icon} title={item.title} description={item.description} onClick={() => setOpen(item.id)} />)}
          <NavRowLink label="Ver su historial" onClick={() => setOpen("citas")} />
        </div>
      )}
    </div>
  );
}

/* ── PanelSubpage ──────────────────────────────────────────────────────────────────────── */

/** PanelSubpage enfoca «Volver» al montarse: fuera de la escena viva va inerte para no robar el foco. */
function Still({ children }: { children: React.ReactNode }) {
  return <div inert className="w-full">{children}</div>;
}

function ReceiptForm() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="doc-receipt-mail">Correo</Label>
        <Input id="doc-receipt-mail" type="email" defaultValue="santiago.perez@correo.com" />
      </div>
      <Button className="self-start">Enviar recibo</Button>
    </div>
  );
}

function RescheduleList() {
  return (
    <div className="flex flex-col gap-2">
      {["10:30 a. m. · Mateo", "11:15 a. m. · Mateo", "2:00 p. m. · Daniela"].map((slot, index) => (
        <PanelField key={slot} eyebrow={index === 0 ? "Su hora de siempre" : "Libre"} value={slot} icon="clock" onOpen={noop} />
      ))}
    </div>
  );
}

const SUB_MINI = { width: 360, height: 220, scale: 0.66 } as const;

export const panelSubpageVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Lo que se abre sin salir del panel. Toca una.",
    items: [
      { id: "flow", label: "Desde una fila", note: "Una NavRow entra a la página; «Volver» regresa al mismo sitio.", code: '{inside ? <PanelSubpage title="Enviar recibo" onBack={back}>…</PanelSubpage> : <NavRow … onClick={enter} />}', render: () => <SubpageFlow /> },
      { id: "form", label: "Formulario corto", note: "Un campo o dos y un solo botón principal.", code: '<PanelSubpage title="Enviar recibo" onBack={back}><ReceiptForm /></PanelSubpage>', render: () => <Miniature {...SUB_MINI}><Still><PanelSubpage title="Enviar recibo" onBack={noop}><ReceiptForm /></PanelSubpage></Still></Miniature> },
      { id: "list", label: "Lista para elegir", note: "Reagendar: las horas libres como campos.", code: '<PanelSubpage title="Reagendar" onBack={back}>{slots}</PanelSubpage>', render: () => <Miniature {...SUB_MINI}><Still><PanelSubpage title="Reagendar" onBack={noop}><RescheduleList /></PanelSubpage></Still></Miniature> },
      { id: "aside", label: "Con acción al lado", note: "`aside` deja una acción secundaria junto al título.", code: '<PanelSubpage title="Notas" aside={<Button variant="ghost" size="sm">Editar</Button>} onBack={back}>', render: () => <Miniature {...SUB_MINI}><Still><PanelSubpage title="Notas" onBack={noop} aside={<Button variant="ghost" size="sm">Editar</Button>}><Text tone="secondary">Degradado bajo con tijera arriba. No le gusta la raya marcada.</Text></PanelSubpage></Still></Miniature> },
    ],
  },
  anatomy: {
    lead: "Entra desde la derecha y se queda en el mismo panel: volver, título, lo suyo.",
    render: () => (
      <Pinned className="w-full max-w-sm" pins={[{ left: "3%", top: "10%" }, { left: "40%", top: "10%" }, { left: "97%", top: "10%" }, { left: "3%", top: "55%" }]}>
        <Still>
          <PanelSubpage title="Notas" onBack={noop} aside={<Button variant="ghost" size="sm">Editar</Button>}>
            <ReceiptForm />
          </PanelSubpage>
        </Still>
      </Pinned>
    ),
    marks: ["«Volver»: recibe el foco al entrar, así el teclado sigue donde está la persona.", "El título de la página, que se corta si no cabe.", "El aside: una acción secundaria opcional.", "El contenido, con un único botón principal."],
  },
  rules: [
    {
      title: "Un solo botón principal",
      bad: { note: "Dos rellenos: ninguno es «lo que se hace aquí».", render: () => <Miniature {...SUB_MINI}><Still><PanelSubpage title="Enviar recibo" onBack={noop}><div className="flex gap-2"><Button>Por correo</Button><Button>Por SMS</Button></div></PanelSubpage></Still></Miniature> },
      good: { note: "Un campo y una acción rellena.", render: () => <Miniature {...SUB_MINI}><Still><PanelSubpage title="Enviar recibo" onBack={noop}><ReceiptForm /></PanelSubpage></Still></Miniature> },
    },
    {
      title: "Un nivel, no más",
      bad: { note: "Una subpágina dentro de otra: dos «Volver» y nadie sabe dónde está.", render: () => <Miniature {...SUB_MINI}><Still><PanelSubpage title="Reagendar" onBack={noop}><PanelSubpage title="Elegir barbero" onBack={noop}><Text size="sm" tone="secondary">Mateo · Camilo · Daniela</Text></PanelSubpage></PanelSubpage></Still></Miniature> },
      good: { note: "Lo suyo directo en la misma página.", render: () => <Miniature {...SUB_MINI}><Still><PanelSubpage title="Reagendar" onBack={noop}><RescheduleList /></PanelSubpage></Still></Miniature> },
    },
  ],
  inAction: { lead: "Enviar el recibo de la venta sin cerrar el panel de la cita.", hint: "Toca «Enviar recibo»", render: () => <ReceiptFlow /> },
  keyboard: [
    { key: "Tab", does: "empieza en «Volver» (tiene el foco al entrar) y sigue por el formulario" },
    { key: "Enter / Espacio", does: "en «Volver», regresa a la vista de antes" },
  ],
  checks: [
    { id: "focus", title: "El foco entra con la página", detail: "«Volver» lo recibe solo; no lo muevas a otro sitio al montar.", code: "onBack={back}" },
    { id: "return", title: "Volver devuelve el foco", detail: "Al regresar, enfoca la fila que abrió la página.", code: "rowRef.current?.focus()" },
    { id: "one", title: "Un botón principal", detail: "Una sola acción rellena en toda la página.", code: "<Button>Enviar recibo</Button>" },
    { id: "depth", title: "Un nivel", detail: "No abras una subpágina desde otra.", code: "<PanelSubpage>…</PanelSubpage>" },
    { id: "motion", title: "Entrada suave", detail: "Desliza con motion-safe; con movimiento reducido solo aparece.", code: "motion-safe:slide-in-from-right-4" },
  ],
  history: [{ date: "30 dic 2026", title: "En el teléfono, entra de lado", body: "En una ventana de pantalla chica recorre todo el ancho desde la derecha. Al volver, regresa por la izquierda y a la misma altura." }, MOLD_HISTORY, { date: "25 nov 2026", title: "Pasa al sistema", body: "Los formularios del panel de la cita (reagendar, enviar recibo) dejan de ser popovers y son páginas del panel." }],
};

function SubpageFlow() {
  const [inside, setInside] = React.useState(false);
  return (
    <div className="w-[260px]">
      {inside ? (
        <PanelSubpage title="Enviar recibo" onBack={() => setInside(false)}>
          <Text size="sm" tone="secondary">Por correo o SMS.</Text>
        </PanelSubpage>
      ) : (
        <NavRow icon="mail" title="Enviar recibo" description="Por correo o SMS" onClick={() => setInside(true)} />
      )}
    </div>
  );
}

function ReceiptFlow() {
  const [step, setStep] = React.useState<"panel" | "form" | "sent">("panel");
  return (
    <div className="w-full max-w-sm">
      {step === "form" ? (
        <PanelSubpage title="Enviar recibo" onBack={() => setStep("panel")}>
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="doc-receipt-live">Correo</Label>
              <Input id="doc-receipt-live" type="email" defaultValue="santiago.perez@correo.com" />
            </div>
            <Button className="self-start" onClick={() => setStep("sent")}>Enviar recibo</Button>
          </div>
        </PanelSubpage>
      ) : (
        <div className="flex flex-col gap-3">
          <PanelCardHead eyebrow="Venta" title="$ 68.000" lead="Corte clásico + barba · Daniela" aside={<Badge variant="positive">Pagada</Badge>} />
          <NavRow icon="mail" title="Enviar recibo" description={step === "sent" ? "Enviado a santiago.perez@correo.com" : "Por correo o SMS"} onClick={() => setStep("form")} />
        </div>
      )}
    </div>
  );
}

/* ── CoverHero ─────────────────────────────────────────────────────────────────────────── */

const PHOTO = "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=60";

function Cover({ wide = false, withImage = true, aside, title = "Arma tu cita", lead = "Elige sede, servicio y barbero; luego, tu hora." }: { wide?: boolean; withImage?: boolean; aside?: React.ReactNode; title?: string; lead?: string }) {
  return (
    <div className="h-full w-full overflow-hidden bg-background">
      <CoverHero imageUrl={withImage ? PHOTO : null} wide={wide} columnClassName="max-w-md">
        <CoverTitle title={title} lead={lead} wide={wide} aside={aside} />
        <PanelField eyebrow="Sede" value="Chapinero" detail="Cra. 13 n.º 63-20 · 6 sillas" icon="barbershop" />
      </CoverHero>
    </div>
  );
}

const COVER_MINI = { width: 440, height: 380, scale: 0.38 } as const;

const SHOPS = [
  { id: "chapinero", name: "Chapinero", address: "Cra. 13 n.º 63-20 · 6 sillas", free: "4 huecos hoy" },
  { id: "usaquen", name: "Usaquén", address: "Cl. 119 n.º 6-14 · 4 sillas", free: "2 huecos hoy" },
  { id: "cedritos", name: "Cedritos", address: "Cl. 140 n.º 11-45 · 5 sillas", free: "Lleno hasta las 5 p. m." },
] as const;

const SHOP_SERVICES = [
  { id: "corte", name: "Corte clásico", detail: "45 min · $ 38.000", photo: SERVICE_PHOTOS.svc_corte },
  { id: "fade", name: "Fade", detail: "45 min · $ 42.000", photo: SERVICE_PHOTOS.svc_fade },
  { id: "barba", name: "Perfilado de barba", detail: "30 min · $ 25.000", photo: SERVICE_PHOTOS.svc_barba },
] as const;

/** La reserva en línea en el celular: la portada arriba y, debajo, el paso de elegir. Al elegir sede pasa a los servicios. */
function BookingCoverScene() {
  const [shop, setShop] = React.useState<string | null>(null);
  const [services, setServices] = React.useState<string[]>([]);
  const chosen = SHOPS.find((item) => item.id === shop);
  const toggle = (id: string) => setServices((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  return (
    <div className="h-[34rem] w-full max-w-sm overflow-y-auto rounded-2xl border border-border bg-background">
      {chosen ? (
        <CoverHero key="services" imageUrl={PHOTO} columnClassName="max-w-sm">
          <CoverTitle title="Elige tus servicios" lead={`En ${chosen.name}; puedes sumar varios.`} />
          <div role="group" aria-label="Servicios" className="flex flex-col gap-1">
            {SHOP_SERVICES.map((item) => (
              <SelectableRow key={item.id} role="checkbox" checked={services.includes(item.id)} label={item.name} onClick={() => toggle(item.id)} leading={<IconTile size="lg" src={item.photo} icon={<ThemaIcon name="scissors" />} />}>
                <Text as="span" weight="medium">{item.name}</Text>
                <Text as="span" size="xs" tone="muted">{item.detail}</Text>
              </SelectableRow>
            ))}
          </div>
          <div className="flex items-center justify-between gap-3">
            <Button variant="ghost" size="sm" onClick={() => { setShop(null); setServices([]); }}>
              <ThemaIcon name="arrowLeft" size="sm" />Cambiar sede
            </Button>
            <Button size="sm" disabled={services.length === 0}>{services.length === 0 ? "Elige uno" : `Seguir con ${services.length}`}</Button>
          </div>
        </CoverHero>
      ) : (
        <CoverHero key="shops" imageUrl={PHOTO} columnClassName="max-w-sm">
          <CoverTitle title="Arma tu cita" lead="Elige sede, servicio y barbero; luego, tu hora." />
          <div role="radiogroup" aria-label="Sede" className="flex flex-col gap-1">
            {SHOPS.map((item) => (
              <SelectableRow key={item.id} role="radio" checked={false} label={item.name} onClick={() => setShop(item.id)} leading={<IconTile shape="circle" icon={<ThemaIcon name="barbershop" />} />}>
                <Text as="span" weight="medium">{item.name}</Text>
                <Text as="span" size="xs" tone="muted">{item.address} · {item.free}</Text>
              </SelectableRow>
            ))}
          </div>
        </CoverHero>
      )}
    </div>
  );
}

export const coverHeroVisual: DocVisual = {
  variants: {
    lead: "La portada de los pasos de elegir de la reserva. Toca una.",
    items: [
      { id: "photo", label: "Con foto", note: "La foto de la barbería arriba, fundida hacia el contenido.", code: '<CoverHero imageUrl={shop.coverUrl} columnClassName="max-w-md">', render: () => <Miniature {...COVER_MINI}><Cover /></Miniature> },
      { id: "wide", label: "Ancha", note: "`wide`: más alta y con el título más grande, para tablet y monitor.", code: "<CoverHero wide …><CoverTitle wide … /></CoverHero>", render: () => <Miniature {...COVER_MINI}><Cover wide /></Miniature> },
      { id: "aside", label: "Con aside", note: "CoverTitle deja algo a la derecha del título: un enlace, un chip.", code: '<CoverTitle title="Elige tu barbero" aside={<Badge>3 libres hoy</Badge>} />', render: () => <Miniature {...COVER_MINI}><Cover title="Elige tu barbero" lead="Todos cortan; cambia el estilo." aside={<Badge variant="secondary">3 libres hoy</Badge>} /></Miniature> },
      { id: "none", label: "Sin foto", note: "Sin `imageUrl` queda el hueco: nada salta si la foto tarda.", code: '<CoverHero columnClassName="max-w-md">', render: () => <Miniature {...COVER_MINI}><Cover withImage={false} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "Dos capas: la foto (decorativa, aria-hidden) y la columna del contenido montada encima.",
    render: () => (
      <Pinned pins={[{ left: "50%", top: "12%" }, { left: "8%", top: "36%" }, { left: "8%", top: "62%" }]}>
        <Miniature width={440} height={380} scale={0.7}><Cover /></Miniature>
      </Pinned>
    ),
    marks: ["La foto: encuadrada donde está la cara, sin texto ni logos; en oscuro la cubre un velo.", "CoverTitle: el título en vidrio ahumado en claro, con su bajada.", "La columna del contenido, que sube sobre la foto con el ancho de `columnClassName`."],
  },
  states: {
    lead: "Lo que se ve mientras llega la foto. Se recorren solos.",
    items: [
      { id: "loading", label: "Cargando la foto", note: "El hueco ya está: el contenido no salta cuando la foto llega.", render: () => <Miniature width={440} height={380} scale={0.6}><Cover withImage={false} /></Miniature> },
      { id: "loaded", label: "Con la foto", note: "La foto entra con un fundido suave (motion-safe).", render: () => <Miniature width={440} height={380} scale={0.6}><Cover /></Miniature> },
    ],
  },
  inAction: { lead: "La reserva en línea en el celular: la portada abre cada paso de elegir y el título cambia con el paso.", hint: "Elige una sucursal y suma servicios", render: () => <BookingCoverScene /> },
  rules: [
    {
      title: "El título va en vidrio",
      bad: { note: "Texto normal sobre la foto: se pierde entre las sombras.", render: () => <Miniature {...COVER_MINI}><PlainTitleCover /></Miniature> },
      good: { note: "CoverTitle lo pone en vidrio ahumado y se lee.", render: () => <Miniature {...COVER_MINI}><Cover /></Miniature> },
    },
    {
      title: "Solo en pasos de elegir",
      bad: { note: "Una portada encima de la nómina: decora lo que hay que leer.", render: () => <Miniature {...COVER_MINI}><DataCover /></Miniature> },
      good: { note: "La foto acompaña a quien reserva; en datos, nada.", render: () => <Miniature {...COVER_MINI}><Cover /></Miniature> },
    },
  ],
  checks: [
    { id: "once", title: "Una vez, arriba", detail: "Solo en pasos de elegir con imagen de marca; nunca en pantallas de datos.", code: "<CoverHero …>" },
    { id: "title", title: "Título con CoverTitle", detail: "Sobre la foto el texto normal no contrasta; el vidrio sí.", code: '<CoverTitle title="Arma tu cita" />' },
    { id: "photo", title: "Foto sin texto", detail: "Nada escrito ni logos en la foto: el título ya va encima.", code: "imageUrl={shop.coverUrl}" },
    { id: "decor", title: "La foto es decoración", detail: "Va con alt vacío y aria-hidden; lo que importa está en el título.", code: 'alt=""' },
    { id: "dark", title: "Revisa claro y oscuro", detail: "En claro la foto va entera; en oscuro con velo. Mira el contraste en los dos.", code: ".dark" },
  ],
  history: [MOLD_HISTORY, { date: "15 oct 2026", title: "Pasa al sistema", body: "La portada de la reserva en línea se vuelve pieza genérica con CoverTitle." }],
};

/* ── Haz y evita: piezas de los casos ──────────────────────────────────────────────────── */

/** La portada con el título como texto suelto, sin el vidrio de CoverTitle. */
function PlainTitleCover() {
  return (
    <div className="h-full w-full overflow-hidden bg-background">
      <CoverHero imageUrl={PHOTO} columnClassName="max-w-md">
        <div className="flex flex-col gap-1">
          <Text size="xl" weight="bold">Arma tu cita</Text>
          <Text tone="secondary">Elige sede, servicio y barbero; luego, tu hora.</Text>
        </div>
        <PanelField eyebrow="Sede" value="Chapinero" detail="Cra. 13 n.º 63-20 · 6 sillas" icon="barbershop" />
      </CoverHero>
    </div>
  );
}

/** La portada usada donde no va: encima de una pantalla de datos. */
function DataCover() {
  return (
    <div className="h-full w-full overflow-hidden bg-background">
      <CoverHero imageUrl={PHOTO} columnClassName="max-w-md">
        <CoverTitle title="Nómina" lead="Semana del 9 al 15 de diciembre" />
        <PanelField eyebrow="Mateo" value="$ 1.240.000" detail="32 servicios" icon="payroll" />
      </CoverHero>
    </div>
  );
}
