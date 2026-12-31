import * as React from "react";
import { MetricCard } from "@/components/charts";
import { InfoCard, InfoCardSkeleton, Stat } from "@/components/layout";
import { PanelBox, PanelBoxHead, PanelCard, PanelCardHead, PanelQuestion, type PanelBoxProps } from "@/components/panel";
import { Text } from "@/components/typography";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "./shared";

/** Las fichas de PanelBox (la caja de un panel) e InfoCard (el bloque de una pantalla), con la ficha de un cliente y un cobro. */

/* ── PanelBox ──────────────────────────────────────────────────────────────────────────── */

const money = (value: number) => `$ ${value}.000`;

function Wallet({ tone, className = "w-80", used = false }: { tone?: PanelBoxProps["tone"]; className?: string; used?: boolean }) {
  return (
    <PanelBox tone={tone} className={className}>
      <PanelBoxHead leading={<IconTile shape="circle" icon={<ThemaIcon name="wallet" />} />} title="Saldo a favor" description={used ? "Se descuentan $ 20.000" : "$ 20.000 disponibles"} action={<Button size="sm" variant="outline">{used ? "Quitar" : "Usar"}</Button>} />
    </PanelBox>
  );
}

const VISITS = [
  { service: "Corte clásico", detail: "29 nov · Mateo", total: 45 },
  { service: "Corte y barba", detail: "6 nov · Mateo", total: 68 },
  { service: "Corte clásico", detail: "14 oct · Camilo", total: 45 },
] as const;

function VisitList({ count = VISITS.length }: { count?: number }) {
  return (
    <PanelBox as="ul" divided className="w-80">
      {VISITS.slice(0, count).map((visit) => (
        <li key={visit.detail}>
          <PanelBoxHead title={visit.service} description={visit.detail} action={<Text size="sm" weight="semibold" tabular>{money(visit.total)}</Text>} />
        </li>
      ))}
    </PanelBox>
  );
}

function BillLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <Text size="sm" weight={strong ? "semibold" : undefined} tone={strong ? undefined : "muted"}>{label}</Text>
      <Text size="sm" weight={strong ? "semibold" : undefined} tabular>{value}</Text>
    </div>
  );
}

const CUT = 45;
const CREDIT = 20;

/** Cobrar un corte: usar el saldo cambia la caja y la cuenta. */
function CheckoutScene() {
  const [used, setUsed] = React.useState(false);
  const [receipt, setReceipt] = React.useState(true);
  return (
    <PanelCard className="mx-0 w-full max-w-sm text-left">
      <PanelCardHead eyebrow="Cobrar a Santiago" title={money(CUT - (used ? CREDIT : 0))} lead="Corte clásico · Mateo" />
      <PanelQuestion title="Lo que tiene a favor">
        <PanelBox tone={used ? "primary" : "default"}>
          <PanelBoxHead leading={<IconTile shape="circle" icon={<ThemaIcon name="wallet" />} />} title="Saldo a favor" description={used ? `Se descuentan ${money(CREDIT)}` : `${money(CREDIT)} disponibles`} action={<Button size="sm" variant="outline" onClick={() => setUsed(!used)}>{used ? "Quitar" : "Usar"}</Button>} />
        </PanelBox>
      </PanelQuestion>
      <PanelQuestion title="La cuenta">
        <PanelBox tone="subtle" className="gap-1.5">
          <BillLine label="Corte clásico" value={money(CUT)} />
          {used && <BillLine label="Saldo a favor" value={`– ${money(CREDIT)}`} />}
          <BillLine label="Total" value={money(CUT - (used ? CREDIT : 0))} strong />
        </PanelBox>
      </PanelQuestion>
      <PanelBox as="label">
        <PanelBoxHead title="Enviar el recibo" description="Por mensaje, al terminar" action={<Switch checked={receipt} onCheckedChange={setReceipt} />} />
      </PanelBox>
    </PanelCard>
  );
}

export const panelBoxVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El tono dice qué clase de dato es. Toca uno.",
    items: [
      { id: "default", label: "default", note: "Datos que van juntos: el contacto, un descuento, un pedido.", code: "<PanelBox>…</PanelBox>", render: () => <Wallet className="w-72" /> },
      { id: "subtle", label: "subtle", note: "Un resumen que no se edita, como la cuenta.", code: '<PanelBox tone="subtle">…</PanelBox>', render: () => <PanelBox tone="subtle" className="w-72 gap-1.5"><BillLine label="Corte clásico" value="$ 45.000" /><BillLine label="Propina" value="$ 5.000" /><BillLine label="Total" value="$ 50.000" strong /></PanelBox> },
      { id: "primary", label: "primary", note: "Lo que el cliente tiene a favor o ya se aplicó.", code: '<PanelBox tone="primary">…</PanelBox>', render: () => <Wallet tone="primary" className="w-72" used /> },
      { id: "warning", label: "warning", note: "Lo que falta o hay que mirar antes de seguir.", code: '<PanelBox tone="warning">…</PanelBox>', render: () => <PanelBox tone="warning" className="w-72"><PanelBoxHead title="Falta el depósito" description="$ 15.000 antes del viernes" action={<Button size="sm" variant="outline">Cobrar</Button>} /></PanelBox> },
    ],
  },
  anatomy: {
    lead: "La caja pone borde y aire; PanelBoxHead ordena su primera línea.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "0%" }, { left: "9%", top: "-14%" }, { left: "32%", top: "-14%" }, { left: "32%", top: "114%" }, { left: "88%", top: "-14%" }]}>
        <Wallet />
      </Pinned>
    ),
    marks: [
      "La caja: el mismo borde y radio que los campos del panel.",
      "El icono o la foto (leading), si ayuda a distinguirla.",
      "El título: de qué es.",
      "El detalle: cuánto, cuándo, con quién.",
      "La acción: un botón, un interruptor o la cifra.",
    ],
  },
  cases: {
    lead: "La misma caja con otra etiqueta.",
    items: [
      { id: "list", label: "Una lista", note: "`divided` separa las filas y les pone su aire.", code: '<PanelBox as="ul" divided>\n  <li><PanelBoxHead title="Corte clásico" description="29 nov · Mateo" action="$ 45.000" /></li>\n</PanelBox>', render: () => <VisitList count={2} /> },
      { id: "switch", label: "Un interruptor", note: '`as="label"`: se enciende tocando cualquier parte.', code: '<PanelBox as="label">\n  <PanelBoxHead title="Enviar el recibo" action={<Switch />} />\n</PanelBox>', render: () => <PanelBox as="label" className="w-80"><PanelBoxHead title="Enviar el recibo" description="Por mensaje, al terminar" action={<Switch defaultChecked />} /></PanelBox> },
      { id: "plain", label: "Sin cabecera", note: "Solo líneas de una cuenta.", code: '<PanelBox tone="subtle" className="gap-1.5">…</PanelBox>', render: () => <PanelBox tone="subtle" className="w-72 gap-1.5"><BillLine label="Subtotal" value="$ 45.000" /><BillLine label="Total" value="$ 45.000" strong /></PanelBox> },
    ],
  },
  states: {
    lead: "Un saldo a favor mientras se cobra.",
    items: [
      { id: "available", label: "Disponible", render: () => <Wallet /> },
      { id: "applied", label: "Aplicado", note: "Pasa a `primary` y la acción cambia a quitarlo.", render: () => <Wallet tone="primary" used /> },
      { id: "missing", label: "Falta algo", note: "`warning`, con lo que hay que hacer al lado.", render: () => <PanelBox tone="warning" className="w-80"><PanelBoxHead title="El saldo no alcanza" description="Faltan $ 25.000 por cobrar" /></PanelBox> },
    ],
  },
  inAction: { lead: "Cobrar un corte con el saldo del cliente: la caja cambia de tono y la cuenta se recalcula.", hint: "Toca «Usar»", render: () => <CheckoutScene /> },
  rules: [
    {
      title: "Nada de caja dentro de caja",
      bad: { note: "Una caja con otra adentro: dos bordes para un solo dato.", render: () => <PanelBox className="w-80"><Text size="sm" weight="medium">Lo que tiene a favor</Text><Wallet className="w-full" /></PanelBox> },
      good: { note: "El título va fuera, en PanelQuestion; la caja es solo del dato.", render: () => <div className="w-80"><PanelQuestion title="Lo que tiene a favor"><Wallet className="w-full" /></PanelQuestion></div> },
    },
    {
      title: "Una lista, una caja",
      bad: { note: "Una caja por visita: tres marcos que no dicen nada.", render: () => <div className="flex w-80 flex-col gap-2">{VISITS.map((visit) => <PanelBox key={visit.detail}><PanelBoxHead title={visit.service} description={visit.detail} /></PanelBox>)}</div> },
      good: { note: "`divided`: un marco y una línea entre filas.", render: () => <VisitList /> },
    },
    {
      title: "El tono se gana",
      bad: { note: "Todo en `warning`: nada llama la atención.", render: () => <div className="flex w-80 flex-col gap-2"><Wallet tone="warning" className="w-full" /><PanelBox tone="warning"><PanelBoxHead title="Contacto" description="300 123 4567" /></PanelBox></div> },
      good: { note: "Solo lo que de verdad falta.", render: () => <div className="flex w-80 flex-col gap-2"><PanelBox tone="warning"><PanelBoxHead title="Falta el depósito" description="$ 15.000 antes del viernes" /></PanelBox><PanelBox><PanelBoxHead title="Contacto" description="300 123 4567" /></PanelBox></div> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por la acción de cada caja; la caja sola no toma el foco" },
    { key: "Espacio", does: 'con `as="label"`, cambia el interruptor de dentro' },
  ],
  checks: [
    { id: "tag", title: "La etiqueta es la correcta", detail: "`ul` si es una lista, `form` si se envía, `label` si toda la caja acciona su control.", code: '<PanelBox as="ul" divided>' },
    { id: "nested", title: "No hay otra caja adentro", detail: "Ni PanelBox ni InlineList: el borde ya está puesto.", code: "<PanelBox>…</PanelBox>" },
    { id: "tone", title: "El tono no va solo", detail: "Lo que falta se dice con palabras, no solo con color.", code: 'title="Falta el depósito"' },
    { id: "label", title: "Un control por `label`", detail: "Con dos dentro, tocar la caja no sabría cuál cambiar.", code: 'as="label"' },
    { id: "place", title: "Solo en paneles", detail: "En una pantalla, el bloque es InfoCard.", code: "<InfoCard title=…>" },
  ],
  history: [{ date: "22 dic 2026", title: "La misma forma que una lista", body: "Por debajo de 1024 px lleva 16 de relleno y la esquina de los bloques de lista." },
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita, teclado y lista propia." },
    { date: "18 dic 2026", title: "Nace PanelBox", body: "Reúne las cajas hechas a mano en los paneles del calendario." },
  ],
};

/* ── InfoCard ──────────────────────────────────────────────────────────────────────────── */

function Rhythm({ hints = false }: { hints?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <Stat label="Visitas" hint={hints ? "Este año" : undefined}>18</Stat>
      <Stat label="Vuelve cada" hint={hints ? "Antes, 21" : undefined}>24 días</Stat>
      <Stat label="Gasta" hint={hints ? "Por visita" : undefined}>$ 42.000</Stat>
    </div>
  );
}

const CARD = { width: 440, height: 216, scale: 0.66 } as const;
const CARD_WAITING = { width: 440, height: 262, scale: 0.66 } as const;
const PERIODS = {
  year: { label: "12 meses", visits: 18, every: "24 días", spend: "$ 42.000" },
  quarter: { label: "3 meses", visits: 4, every: "21 días", spend: "$ 47.000" },
} as const;

function ProfileScene() {
  const [period, setPeriod] = React.useState<keyof typeof PERIODS>("year");
  const data = PERIODS[period];
  const other = period === "year" ? "quarter" : "year";
  return (
    <InfoCard className="w-full max-w-lg text-left" title="Su ritmo" description={`Santiago Pérez · ${data.label}`} actions={<Button size="sm" variant="outline" onClick={() => setPeriod(other)}>Ver {PERIODS[other].label}</Button>}>
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Visitas">{data.visits}</Stat>
        <Stat label="Vuelve cada" tone={period === "quarter" ? "positive" : undefined}>{data.every}</Stat>
        <Stat label="Gasta">{data.spend}</Stat>
      </div>
    </InfoCard>
  );
}

export const infoCardVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "La tarjeta, su versión de tablero, su espera y la cifra de dentro. Toca una.",
    items: [
      { id: "section", label: "InfoCard", note: "Una sección de una ficha: título, una línea y los datos.", code: '<InfoCard title="Su ritmo" description="Los últimos doce meses">…</InfoCard>', render: () => <Miniature {...CARD}><InfoCard title="Su ritmo" description="Los últimos doce meses"><Rhythm /></InfoCard></Miniature> },
      { id: "accent", label: "accent", note: "Junto a cifras y gráficas: título pequeño con la barra de acento.", code: '<InfoCard accent title="Su ritmo">…</InfoCard>', render: () => <Miniature {...CARD}><InfoCard accent title="Su ritmo" description="Los últimos doce meses"><Rhythm /></InfoCard></Miniature> },
      { id: "skeleton", label: "InfoCardSkeleton", note: "Mientras llega: el título de verdad y filas en espera.", code: '<InfoCardSkeleton title="Su ritmo" rows={2} />', render: () => <Miniature {...CARD_WAITING}><InfoCardSkeleton title="Su ritmo" rows={2} /></Miniature> },
      { id: "stat", label: "Stat", note: "La cifra pequeña, con color solo cuando es una noticia.", code: '<Stat label="Por cobrar" tone="warning" hint="3 citas">$ 184.000</Stat>', render: () => <div className="grid w-72 grid-cols-2 gap-2 text-left"><Stat label="Visitas">18</Stat><Stat label="Por cobrar" tone="warning" hint="3 citas">$ 184.000</Stat></div> },
    ],
  },
  anatomy: {
    lead: "Una cabecera que dice qué es y, debajo, lo que se vino a mirar.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "14%" }, { left: "48%", top: "27%" }, { left: "100%", top: "18%" }, { left: "0%", top: "70%" }]}>
        <Miniature width={440} height={216} scale={0.7}>
          <InfoCard title="Su ritmo" description="Los últimos doce meses" actions={<Button size="sm" variant="outline">Ver detalle</Button>}>
            <Rhythm />
          </InfoCard>
        </Miniature>
      </Pinned>
    ),
    marks: ["El título: qué hay en la tarjeta.", "La descripción: de cuándo o de dónde sale.", "La acción, a la derecha del título. Una.", "El contenido: cifras (Stat), una lista, una gráfica pequeña."],
  },
  cases: {
    items: [
      { id: "badge", label: "Con una insignia", note: "Cuando el bloque entero tiene un estado.", code: '<InfoCard title="Membresía" actions={<Badge variant="positive">Activa</Badge>}>', render: () => <Miniature {...CARD}><InfoCard title="Membresía" description="Corte ilimitado" actions={<Badge variant="positive">Activa</Badge>}><Text size="sm" tone="muted">Se renueva el 3 de enero.</Text></InfoCard></Miniature> },
      { id: "hints", label: "Con qué se compara", note: "`hint` en cada Stat: la cifra y su referencia.", code: '<Stat label="Vuelve cada" hint="Antes, 21">24 días</Stat>', render: () => <Miniature width={420} height={84} scale={0.7}><Rhythm hints /></Miniature> },
      { id: "dashboard", label: "Junto a MetricCard", note: "`accent` hace que se lean como una misma familia.", code: '<MetricCard label="Vuelven" value="68 %" />\n<InfoCard accent title="Su ritmo">…</InfoCard>', render: () => <Miniature width={760} height={180} scale={0.5}><div className="grid grid-cols-2 gap-4"><MetricCard label="Vuelven" value="68 %" delta={4} /><InfoCard accent title="Su ritmo"><Rhythm /></InfoCard></div></Miniature> },
    ],
  },
  states: {
    items: [
      { id: "loading", label: "Cargando", note: "El mismo título: solo espera lo de dentro.", render: () => <Miniature {...CARD_WAITING}><InfoCardSkeleton title="Su ritmo" description="Los últimos doce meses" rows={2} /></Miniature> },
      { id: "ready", label: "Con datos", render: () => <Miniature {...CARD}><InfoCard title="Su ritmo" description="Los últimos doce meses"><Rhythm /></InfoCard></Miniature> },
      { id: "news", label: "Con una noticia", note: "Una cifra en color; las demás, en su sitio.", render: () => <Miniature {...CARD}><InfoCard title="Su ritmo" description="Los últimos doce meses"><div className="grid grid-cols-3 gap-2"><Stat label="Visitas">18</Stat><Stat label="No llegó" tone="negative" hint="De 21 citas">3</Stat><Stat label="Gasta">$ 42.000</Stat></div></InfoCard></Miniature> },
    ],
  },
  inAction: { lead: "La ficha de un cliente: su ritmo del año frente al de los últimos tres meses.", hint: "Toca «Ver 3 meses»", render: () => <ProfileScene /> },
  rules: [
    {
      title: "Una tarjeta no lleva otra",
      bad: { note: "InfoCard dentro de InfoCard: doble sombra y doble aire.", render: () => <Miniature width={440} height={280} scale={0.6}><InfoCard title="El cliente"><InfoCard title="Su ritmo"><Rhythm /></InfoCard></InfoCard></Miniature> },
      good: { note: "Una tarjeta por tema; adentro, cifras sueltas.", render: () => <Miniature {...CARD}><InfoCard title="Su ritmo"><Rhythm /></InfoCard></Miniature> },
    },
    {
      title: "El color es para la noticia",
      bad: { note: "Todas en color: no se sabe cuál mirar.", render: () => <div className="grid w-80 grid-cols-3 gap-2 text-left"><Stat label="Visitas" tone="positive">18</Stat><Stat label="No llegó" tone="negative">3</Stat><Stat label="Gasta" tone="warning">$ 42.000</Stat></div> },
      good: { note: "Solo la que pide hacer algo.", render: () => <div className="grid w-80 grid-cols-3 gap-2 text-left"><Stat label="Visitas">18</Stat><Stat label="No llegó" tone="negative">3</Stat><Stat label="Gasta">$ 42.000</Stat></div> },
    },
    {
      title: "`accent` junto a las cifras",
      bad: { note: "Dos estilos de título en la misma fila.", render: () => <Miniature width={760} height={190} scale={0.5}><div className="grid grid-cols-2 gap-4"><MetricCard label="Vuelven" value="68 %" /><InfoCard title="Su ritmo"><Rhythm /></InfoCard></div></Miniature> },
      good: { note: "La misma barra de acento: una sola familia.", render: () => <Miniature width={760} height={190} scale={0.5}><div className="grid grid-cols-2 gap-4"><MetricCard label="Vuelven" value="68 %" /><InfoCard accent title="Su ritmo"><Rhythm /></InfoCard></div></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por la acción y lo que se toque dentro; la tarjeta no toma el foco" },
    { key: "Lector de pantalla", does: "con `accent`, oye la sección con el nombre de su título" },
  ],
  checks: [
    { id: "title", title: "El título dice el dato", detail: "«Su ritmo», no «Información».", code: 'title="Su ritmo"' },
    { id: "skeleton", title: "La espera tiene el mismo título", detail: "Así la tarjeta no cambia de alto al llegar.", code: '<InfoCardSkeleton title="Su ritmo" />' },
    { id: "one", title: "Una acción", detail: "Si hacen falta más, van en un menú.", code: "actions={<Button size=\"sm\" variant=\"outline\">…}" },
    { id: "tone", title: "El tono no va solo", detail: "La cifra en color lleva su `hint` para decir por qué.", code: 'tone="negative" hint="De 21 citas"' },
    { id: "place", title: "En pantallas, no en cajones", detail: "Dentro de un cajón, PanelCard y PanelBox.", code: "<PanelBox>…</PanelBox>" },
  ],
  history: [{ date: "30 dic 2026", title: "La descripción se lee mejor", body: "La línea bajo el título y la referencia de `Stat` pasan de 12 a 13 px." }, 
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, casos, estados, escena, haz y evita y lista propia." },
    { date: "18 dic 2026", title: "Stat crece", body: "Icono, referencia y color cuando la cifra es una noticia." },
    { date: "18 dic 2026", title: "Pasa de Clientes al sistema", body: "La tarjeta de la ficha del cliente y la de Retención pasan a ser una." },
  ],
};
