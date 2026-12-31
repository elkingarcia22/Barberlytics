import * as React from "react";
import { ModuleShell, type ModuleShellProps } from "@/components/blocks";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { Miniature, Pinned } from "../../layout/visuals/shared";
import { noop, PageFrame } from "./faces";

/** La ficha de ModuleShell: el marco de Clientes, Fidelización y una campaña, con su contenido en pequeño. */

const TABS = [
  { id: "follow", label: "Seguimiento" },
  { id: "list", label: "Lista" },
  { id: "metrics", label: "Métricas" },
];
const MODULE: ModuleShellProps = { breadcrumbs: ["Clientes"], title: "Clientes", description: "Quién viene, quién dejó de venir y a quién llamar.", tabs: TABS, tab: "follow", onTabChange: noop };
const PEOPLE: Readonly<Record<string, readonly string[]>> = { follow: ["Julián Torres", "Felipe Moreno"], list: ["Andrés Gómez", "Camilo Díaz", "Mateo Rojas"], metrics: ["Visitas de este mes"] };

function Rows({ tab = "follow" }: { tab?: string }) {
  return (
    <ListItemGroup>
      {(PEOPLE[tab] ?? []).map((name) => (
        <ListItem key={name} size="sm" title={name} description="Con Mateo" />
      ))}
    </ListItemGroup>
  );
}

const NEW = (
  <Button size="sm">
    <ThemaIcon name="plus" /> Crear cliente
  </Button>
);

function Shot(props: Partial<ModuleShellProps>) {
  return (
    <PageFrame width={620}>
      <ModuleShell {...MODULE} {...props}>
        {props.children ?? <Rows />}
      </ModuleShell>
    </PageFrame>
  );
}

const PERSON: Partial<ModuleShellProps> = {
  breadcrumbs: [{ label: "Clientes", onClick: noop }, "Julián Torres"],
  title: "Julián Torres",
  description: "Viene cada 24 días con Mateo.",
  leading: (
    <Avatar>
      <AvatarFallback>JT</AvatarFallback>
    </Avatar>
  ),
  tabs: [{ id: "follow", label: "Resumen" }, { id: "list", label: "Visitas" }],
};
const CAMPAIGN: Partial<ModuleShellProps> = {
  breadcrumbs: [{ label: "Fidelización", onClick: noop }, { label: "Campañas", onClick: noop }, "Vuelve en diciembre"],
  title: (
    <span className="flex flex-wrap items-center gap-3">
      Vuelve en diciembre
      <StatusBadge vocabulary={{ measuring: "info" }} status="measuring" label="Midiendo" />
    </span>
  ),
  description: "Salió hace 6 días · 120 clientes",
  tabs: [],
};

/** Un módulo de verdad: las pestañas cambian la pantalla y las migas se quedan en su cabecera. */
export function ModuleScene() {
  const [tab, setTab] = React.useState("follow");
  return (
    <PageFrame>
      <ModuleShell {...MODULE} tab={tab} onTabChange={setTab} actions={tab === "list" ? NEW : undefined}>
        <Rows tab={tab} />
      </ModuleShell>
    </PageFrame>
  );
}

export const moduleShellVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El mismo marco para un módulo, para lo que se abre desde él y para una sola pantalla.",
    items: [
      { id: "module", label: "Un módulo", note: "Título, línea y una pestaña por pantalla.", code: '<ModuleShell breadcrumbs={["Clientes"]} title="Clientes" description={linea} tabs={tabs} tab={tab} onTabChange={irA}>…</ModuleShell>', render: () => <Miniature width={620} height={374} scale={0.5}><Shot /></Miniature> },
      { id: "record", label: "Una ficha", note: "`leading` lleva su foto y las migas, el camino de vuelta.", code: '<ModuleShell breadcrumbs={[{ label: "Clientes", onClick: volver }, nombre]} title={nombre} leading={<Avatar />} tabs={tabs}>…</ModuleShell>', render: () => <Miniature width={620} height={381} scale={0.5}><Shot {...PERSON} /></Miniature> },
      { id: "single", label: "Una sola pantalla", note: "Sin pestañas no hay tira. El estado va al lado del nombre.", code: "<ModuleShell breadcrumbs={migas} title={<>Vuelve en diciembre <StatusBadge … /></>}>…</ModuleShell>", render: () => <Miniature width={620} height={310} scale={0.5}><Shot {...CAMPAIGN} /></Miniature> },
    ],
  },
  anatomy: {
    lead: "De arriba abajo: por dónde se llegó, dónde se está y qué más hay.",
    render: () => (
      <Pinned pins={[{ left: "0%", top: "7%" }, { left: "0%", top: "24%" }, { left: "100%", top: "24%" }, { left: "0%", top: "44%" }, { left: "0%", top: "76%" }]}>
        <Miniature width={620} height={374} scale={0.66}>
          <Shot actions={NEW} />
        </Miniature>
      </Pinned>
    ),
    marks: [
      "Las migas, en la cabecera de la aplicación y no en la página.",
      "El título y una línea que dice para qué sirve el módulo.",
      "Las acciones de la pantalla, si no van en la barra flotante.",
      "Las pestañas: una ruta cada una.",
      "La pantalla de esa pestaña.",
    ],
  },
  cases: {
    items: [
      { id: "actions", label: "Con su acción", note: "Una, dos como mucho. El resto va en la barra de acciones.", code: "actions={<Button>Crear cliente</Button>}", render: () => <Miniature width={620} height={374} scale={0.5}><Shot actions={NEW} /></Miniature> },
      { id: "count", label: "Pestaña con pendientes", note: "El número dice cuánto espera, sin entrar.", code: 'tabs={[{ id, label: "Seguimiento", badge: 4 }]}', render: () => <Miniature width={620} height={374} scale={0.5}><Shot tabs={[{ ...TABS[0], badge: 4 }, ...TABS.slice(1)]} /></Miniature> },
    ],
  },
  states: {
    lead: "El marco no desaparece mientras algo falta: se sabe dónde se está.",
    items: [
      { id: "ready", label: "Con su pantalla", render: () => <Miniature width={620} height={374} scale={0.55}><Shot /></Miniature> },
      { id: "crumbs", label: "Aún sin nombre", note: "Sin `title` solo salen las migas: la campaña todavía se está trayendo.", code: '<ModuleShell breadcrumbs={["Fidelización", "Campañas", "…"]}><SkeletonDetail /></ModuleShell>', render: () => <Miniature width={620} height={216} scale={0.55}><Shot breadcrumbs={["Fidelización", "Campañas", "…"]} title={undefined} tabs={[]} /></Miniature> },
      { id: "forbidden", label: "Sin permiso", note: "`forbidden` dice por qué, en lugar de las pestañas y la pantalla.", code: 'forbidden="Esto lo ve quien administra la barbería"', render: () => <Miniature width={620} height={388} scale={0.5}><Shot forbidden="Esto lo ve quien administra la barbería" /></Miniature> },
    ],
  },
  inAction: { lead: "Un módulo con tres pantallas. Crear cliente solo está donde sirve.", hint: "Cambia de pestaña", render: () => <ModuleScene /> },
  rules: [
    {
      title: "Una tira de pestañas, no dos",
      bad: { note: "Pestañas dentro de pestañas: no se sabe cuál manda.", render: () => <Miniature width={620} height={446} scale={0.5}><Shot><ModuleShell breadcrumbs={[]} tabs={[{ id: "a", label: "Por hacer" }, { id: "b", label: "Resultados" }]} tab="a" onTabChange={noop}><Rows /></ModuleShell></Shot></Miniature> },
      good: { note: "Las pantallas arriba; las vistas de una lista, en la cabecera de la lista.", render: () => <Miniature width={620} height={374} scale={0.5}><Shot /></Miniature> },
    },
    {
      title: "Sin permiso, el título se queda",
      bad: { note: "Una página en blanco con un candado: parece que algo se rompió.", render: () => <Miniature width={620} height={302} scale={0.5}><Shot title={undefined} forbidden="Sin acceso" /></Miniature> },
      good: { note: "Se sabe qué es esto y por qué no se ve.", render: () => <Miniature width={620} height={388} scale={0.5}><Shot forbidden="Esto lo ve quien administra la barbería" /></Miniature> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "pasa por las migas, las acciones y la pestaña abierta" },
    { key: "Flechas", does: "en las pestañas, pasan de una a otra" },
    { key: "Enter", does: "en una miga, vuelve a ese nivel" },
  ],
  checks: [
    { id: "route", title: "Cada pestaña es una ruta", detail: "Se comparte con un enlace y «atrás» funciona.", code: "onTabChange={(id) => navigate(RUTAS[id])}" },
    { id: "crumbs", title: "La última miga no es enlace", detail: "Es donde se está.", code: '[{ label: "Clientes", onClick }, nombre]' },
    { id: "forbidden", title: "El permiso se explica", detail: "Dice quién sí lo ve.", code: 'forbidden="Esto lo ve quien administra la barbería"' },
    { id: "loading", title: "Cargar no mueve el marco", detail: "Las migas salen desde el principio.", code: 'breadcrumbs={[…, data?.name ?? "…"]}' },
  ],
  history: [{ date: "30 dic 2026", title: "En el teléfono, las acciones en una fila", body: "Debajo de las pestañas o, en una ficha, encima. Se fueron el «⋯» de la cabecera y el botón redondo." }, { date: "24 dic 2026", title: "Cabeceras con menos botones", body: "La principal, una secundaria y Clipper; lo demás, en «⋮». Vale para `PageActions` y `ScreenActions`." }, { date: "23 dic 2026", title: "La pantalla, distinta en el teléfono", body: "Llegan `PageActions`, `phoneDescription` y `back`. Por debajo de 1024 px hay un botón redondo, un «⋯» y «Atrás». La línea bajo el título solo sale si dice algo. El escritorio no cambia." }, { date: "18 dic 2026", title: "Llega `meta`", body: "Los datos sueltos del título, para Horarios y Niveles. Todos los módulos del producto quedan sobre este marco." }, { date: "18 dic 2026", title: "Nace ModuleShell", body: "Clientes, Fidelización, la ficha del cliente y la página de cada campaña dejan de armar su cabecera por separado." }],
};
