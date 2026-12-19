import * as React from "react";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import { EmptyState } from "@/components/feedback";
import { SearchField, type SearchFieldProps } from "@/components/search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemaIcon } from "@/icons";
import type { DocVisual } from "../../types";
import { Pinned } from "../../layout/visuals/shared";

/** La ficha de SearchField: buscar a un cliente, un servicio o una cita sin salir de la pantalla. */

const noop = () => undefined;

function Live({ initial = "", className = "w-64", ...props }: Omit<SearchFieldProps, "value" | "onChange" | "placeholder"> & { initial?: string; placeholder?: string }) {
  const [value, setValue] = React.useState(initial);
  return <SearchField placeholder="Buscar cliente" {...props} className={className} value={value} onChange={setValue} />;
}

/** El buscador que se despliega desde un botón y se cierra con su cruz. */
function Expanding() {
  const [open, setOpen] = React.useState(true);
  const [value, setValue] = React.useState("");
  if (!open) {
    return (
      <Button variant="outline" size="icon" aria-label="Buscar cita" onClick={() => setOpen(true)}>
        <ThemaIcon name="search" />
      </Button>
    );
  }
  return <SearchField size="sm" className="w-64" value={value} onChange={setValue} onClear={() => { setValue(""); setOpen(false); }} clearLabel="Cerrar" placeholder="Buscar cita" />;
}

const CLIENTS = [
  { name: "Santiago Pérez", phone: "300 123 4567", last: "Corte clásico · hace 6 días" },
  { name: "Andrés Gómez", phone: "301 555 0199", last: "Corte + barba · hace 3 semanas" },
  { name: "Julián Torres", phone: "310 987 6543", last: "Fade · hace 12 días" },
  { name: "Mateo Rojas", phone: "320 444 8812", last: "Afeitado · hace 2 meses" },
] as const;

function FindClient() {
  const [query, setQuery] = React.useState("");
  const term = query.trim().toLowerCase();
  const digits = term.replace(/\D/g, "");
  const shown = CLIENTS.filter((item) => item.name.toLowerCase().includes(term) || (digits !== "" && item.phone.replace(/\D/g, "").includes(digits)));
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 text-left">
      <SearchField value={query} onChange={setQuery} placeholder="Buscar por nombre o celular" />
      {shown.length > 0 ? (
        <ListItemGroup aria-live="polite">
          {shown.map((item) => (
            <ListItem key={item.name} size="sm" title={item.name} description={item.last} />
          ))}
        </ListItemGroup>
      ) : (
        <EmptyState variant="filtered" title={`Nadie con «${query}»`} description="Revisa el nombre o prueba con el celular." />
      )}
    </div>
  );
}

export const searchFieldVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "El mismo buscador en los tres sitios donde aparece. Toca uno.",
    items: [
      { id: "md", label: "Junto a campos", note: "40 px, la altura de los demás campos de un formulario.", code: '<SearchField value={query} onChange={setQuery} placeholder="Buscar cliente" />', render: () => <Live /> },
      { id: "sm", label: "En una cabecera", note: "32 px, a la altura de los botones de una tabla o un cajón.", code: '<SearchField size="sm" value={query} onChange={setQuery} placeholder="Buscar servicio" />', render: () => <Live size="sm" placeholder="Buscar servicio" /> },
      { id: "expanding", label: "Que se despliega", note: "Sale de un botón y su cruz lo cierra, aunque no haya nada escrito.", code: '<SearchField size="sm" onClear={cerrar} clearLabel="Cerrar" … />', render: () => <Expanding /> },
    ],
  },
  anatomy: {
    lead: "Tres partes en un solo campo; la cruz sale cuando hay algo que borrar.",
    render: () => (
      <Pinned pins={[{ left: "5%", top: "-30%" }, { left: "30%", top: "-30%" }, { left: "94%", top: "-30%" }]}>
        <SearchField className="w-72" value="Santiago" onChange={noop} placeholder="Buscar cliente" />
      </Pinned>
    ),
    marks: ["La lupa: dice que es un buscador. No es un botón.", "Lo escrito, o el placeholder que dice qué se busca.", "La cruz, que borra y deja el campo listo para escribir."],
  },
  sizes: {
    lead: "Dos alturas: la de los campos y la de las cabeceras.",
    items: [
      { id: "md", label: "md", note: "Formularios y selección de personas.", render: () => <Live /> },
      { id: "sm", label: "sm", note: "Tablas, cajones y barras.", render: () => <Live size="sm" /> },
    ],
  },
  cases: {
    items: [
      { id: "toolbar", label: "En la barra de una lista", note: "Con los botones de al lado a la misma altura.", code: '<SearchField size="sm" … />\n<Button variant="outline">Filtros</Button>', render: () => <div className="flex w-72 items-center gap-2"><Live size="sm" className="flex-1" /><Button variant="outline"><ThemaIcon name="filter" />Filtros</Button></div> },
      { id: "focus", label: "Con el foco puesto", note: "Cuando el cajón se abrió para buscar, se escribe sin tocar nada.", code: "<SearchField autoFocus … />", render: () => <Live placeholder="Buscar por nombre" /> },
      { id: "initial", label: "Con algo ya escrito", note: "Si viene de un enlace, llega con su texto y su cruz.", code: 'value={params.get("q") ?? ""}', render: () => <Live initial="Corte" placeholder="Buscar servicio" /> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Vacío", note: "Sin cruz: no hay nada que borrar.", render: () => <Live /> },
      { id: "typed", label: "Con texto", note: "La cruz aparece con la primera letra.", render: () => <Live initial="Santiago" /> },
      { id: "disabled", label: "Apagado", note: "Mientras la lista aún no llega.", render: () => <Live disabled /> },
      { id: "none", label: "Sin resultados", note: "La lista repite lo que se buscó.", render: () => <div className="flex w-72 flex-col gap-2"><Live initial="Xavier" className="w-full" /><EmptyState variant="filtered" title="Nadie con «Xavier»" /></div> },
    ],
  },
  inAction: { lead: "Encontrar al cliente que llama: por su nombre o por el celular que sale en pantalla.", hint: "Escribe «jul» o «300»", render: () => <FindClient /> },
  rules: [
    {
      title: "El texto dice qué se busca",
      bad: { note: "«Buscar…» no dice si busca clientes, servicios o citas.", render: () => <Live placeholder="Buscar…" /> },
      good: { note: "Dice qué y por cuáles datos.", render: () => <Live placeholder="Nombre o celular" /> },
    },
    {
      title: "La altura de sus vecinos",
      bad: { note: "De 40 px junto a botones de 32: la barra queda desalineada.", render: () => <div className="flex w-72 items-center gap-2"><Live className="flex-1" /><Button variant="outline" size="sm">Filtros</Button></div> },
      good: { note: "`sm` en barras y cabeceras: todo en la misma línea.", render: () => <div className="flex w-72 items-center gap-2"><Live size="sm" className="flex-1" /><Button variant="outline">Filtros</Button></div> },
    },
    {
      title: "Siempre se puede borrar",
      bad: { note: "Un Input suelto: sin lupa ni forma rápida de volver a la lista.", render: () => <Input className="w-64" defaultValue="Santiago" aria-label="Buscar cliente" /> },
      good: { note: "La cruz y Escape borran; la lista vuelve completa.", render: () => <Live initial="Santiago" /> },
    },
  ],
  keyboard: [
    { key: "Tab", does: "entra al campo y, si hay texto, pasa a la cruz" },
    { key: "Escape", does: "borra lo escrito; si ya está vacío, cierra el cajón que lo contiene" },
    { key: "Enter / Espacio", does: "en la cruz, borra la búsqueda" },
  ],
  checks: [
    { id: "what", title: "Dice qué se busca", detail: "El placeholder es también su nombre para el lector de pantalla.", code: 'placeholder="Buscar servicio"' },
    { id: "live", title: "Filtra mientras se escribe", detail: "Sin botón «Buscar». Si consulta al servidor, espera un momento entre letras.", code: "useDebouncedValue(query)" },
    { id: "none", title: "Sin resultados, lo dice", detail: "Con lo que se buscó y qué intentar.", code: '<EmptyState variant="filtered" … />' },
    { id: "size", title: "`sm` en barras", detail: "A la altura de los botones de al lado.", code: 'size="sm"' },
    { id: "close", title: "Si la cruz cierra, se llama así", detail: "Con `onClear` cambia el nombre del botón.", code: 'clearLabel="Cerrar"' },
  ],
  history: [
    { date: "18 dic 2026", title: "Ficha completa", body: "Tipos, anatomía, tamaños, casos, estados, escena, haz y evita, teclado y lista propia." },
    { date: "18 dic 2026", title: "`onClear`", body: "Para el buscador de la agenda, que se despliega y se cierra con la misma cruz." },
  ],
};
