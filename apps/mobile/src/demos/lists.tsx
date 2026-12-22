import * as React from "react";
import { View } from "react-native";

import { Avatar, StatusBadge } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { IconTile } from "~/vaho/data-display";
import { DataList, ListItem, ListSection, NavRow, SwipeRow, type DataListServer } from "~/vaho/lists";
import { Chip } from "~/vaho/data-display";
import { ScrollView } from "react-native";
import { ContextMenu, Menu, type MenuItem } from "~/vaho/overlays";
import { SearchField, useAnnounceCount } from "~/vaho/search";
import { Text } from "~/vaho/typography";
import type { DemoEntry } from "./forms";

/** Las demos de la ola D (listas). Se suman a DEMOS en `index.tsx`. */
const APPOINTMENTS = [
  { id: "1", client: "Carlos Pérez", time: "10:30 a. m.", service: "Corte y barba", price: "$45.000", status: "confirmed" },
  { id: "2", client: "Mateo Vargas", time: "11:15 a. m.", service: "Corte", price: "$30.000", status: "pending" },
  { id: "3", client: "Andrés Gómez", time: "12:00 p. m.", service: "Barba", price: "$20.000", status: "confirmed" },
] as const;

function ListItemDemo() {
  return (
    <View className="gap-section">
      <ListSection title="Hoy" footer="Toca una cita para ver su detalle.">
        {APPOINTMENTS.map((a) => (
          <ListItem
            key={a.id}
            leading={<Avatar name={a.client} size="md" />}
            title={a.client}
            description={`${a.time} · ${a.service}`}
            meta={a.price}
            accessory="chevron"
            onPress={() => toast(`Abrir la cita de ${a.client}`)}
          />
        ))}
      </ListSection>
      <ListSection title="Ajustes">
        <NavRow leading={<IconTile icon="calendar" size="sm" />} title="Horario de trabajo" description="Lun a sáb · 9:00 a. m. a 7:00 p. m." onPress={() => undefined} />
        <NavRow leading={<IconTile icon="users" size="sm" />} title="Equipo" description="6 barberos" onPress={() => undefined} />
      </ListSection>
    </View>
  );
}

function SwipeRowDemo() {
  const [rows, setRows] = React.useState<readonly (typeof APPOINTMENTS)[number][]>(APPOINTMENTS);
  const [confirmed, setConfirmed] = React.useState<readonly string[]>(["1", "3"]);
  return (
    <View className="gap-3">
      <Text variant="muted">Desliza una cita: a la derecha confirma; a la izquierda, cobrar o cancelar.</Text>
      <View className="overflow-hidden rounded-2xl border border-border/60 bg-card">
        {rows.map((a, index) => {
          const isConfirmed = confirmed.includes(a.id);
          return (
            <SwipeRow
              key={a.id}
              rowLabel={`${a.client}, ${a.time}, ${a.service}`}
              fullSwipe
              leading={isConfirmed ? [] : [{ id: "confirm", label: "Confirmar", icon: "check", tone: "positive", onPress: () => { setConfirmed((c) => [...c, a.id]); toast.success(`Cita de ${a.client} confirmada`); } }]}
              trailing={[
                { id: "charge", label: "Cobrar", icon: "wallet", onPress: () => toast(`Cobrar a ${a.client}`) },
                {
                  id: "cancel",
                  label: "Cancelar",
                  icon: "close",
                  tone: "danger",
                  onPress: () => {
                    setRows((r) => r.filter((x) => x.id !== a.id));
                    toast(`Cita de ${a.client} cancelada`, { action: { label: "Deshacer", onClick: () => setRows((r) => [...r.slice(0, index), a, ...r.slice(index)]) } });
                  },
                },
              ]}
            >
              <ListItem
                leading={<Avatar name={a.client} size="md" />}
                title={a.client}
                description={`${a.time} · ${a.service}`}
                badge={isConfirmed ? <StatusBadge status="active" label="Confirmada" /> : <StatusBadge status="pending" />}
                separator={index < rows.length - 1}
              />
            </SwipeRow>
          );
        })}
      </View>
    </View>
  );
}

const FIRST = ["Carlos", "Mateo", "Andrés", "Julián", "Santiago", "Felipe", "Nicolás", "Sebastián", "Tomás", "Esteban", "Camilo", "Juan Pablo", "Daniel", "Samuel"];
const LAST = ["Pérez", "Vargas", "Gómez", "Mejía", "Ríos", "Cárdenas", "Duarte", "Lara", "Quintero", "Rojas", "Henao", "Restrepo"];
type Client = { id: string; name: string; phone: string; lastVisit: number; segment: "regular" | "risk" | "new" };
const CLIENTS: readonly Client[] = Array.from({ length: 40 }, (_, i) => ({
  id: String(i),
  name: `${FIRST[i % FIRST.length]} ${LAST[(i * 5) % LAST.length]}`,
  phone: `300 ${String(100 + i).padStart(3, "0")} ${String(4000 + i * 37).slice(0, 4)}`,
  lastVisit: 1 + ((i * 7) % 60),
  segment: i % 5 === 0 ? "risk" : i % 7 === 0 ? "new" : "regular",
}));
const SEGMENT_LABEL = { regular: "Frecuente", risk: "En riesgo", new: "Nuevo" } as const;
const PAGE = 15;

/** Simula `useServerList`: llega por tramos de 15 y busca «en el servidor». */
function useDemoServer(): { rows: readonly Client[]; server: DataListServer; refresh: () => Promise<void> } {
  const [search, setSearch] = React.useState("");
  const [count, setCount] = React.useState(PAGE);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const matching = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? CLIENTS.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(q)) : CLIENTS;
  }, [search]);
  return {
    rows: matching.slice(0, count),
    refresh: () => new Promise((resolve) => setTimeout(resolve, 700)),
    server: {
      total: matching.length,
      hasMore: count < matching.length,
      loadingMore,
      onLoadMore: () => {
        setLoadingMore(true);
        setTimeout(() => {
          setCount((c) => c + PAGE);
          setLoadingMore(false);
        }, 600);
      },
      search,
      onSearchChange: (text) => {
        setSearch(text);
        setCount(PAGE);
      },
      resetKey: search,
    },
  };
}

function DataListDemo() {
  const { rows, server, refresh } = useDemoServer();
  const [segment, setSegment] = React.useState<Client["segment"] | null>(null);
  const shown = segment ? rows.filter((c) => c.segment === segment) : rows;
  return (
    <DataList
      rows={shown}
      getRowId={(c) => c.id}
      noun="cliente"
      title="Clientes"
      server={server}
      searchPlaceholder="Buscar por nombre o celular"
      onRefresh={refresh}
      selectable
      summary={`${server.total} clientes`}
      noMatch={segment ? { onClear: () => setSegment(null) } : undefined}
      onRowPress={(c) => toast(`Abrir la ficha de ${c.name}`)}
      header={
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
          {(Object.keys(SEGMENT_LABEL) as Client["segment"][]).map((key) => (
            <Chip key={key} selected={segment === key} onPress={() => setSegment(segment === key ? null : key)}>
              {SEGMENT_LABEL[key]}
            </Chip>
          ))}
        </ScrollView>
      }
      actions={[
        { id: "call", label: "Llamar", icon: "phone", tone: "positive", swipe: "leading", onPress: ([c]) => toast(`Llamar a ${c?.name}`) },
        { id: "message", label: "Mensaje", icon: "chat", swipe: "trailing", bulk: true, onPress: (list) => toast(`Mensaje a ${list.length} ${list.length === 1 ? "cliente" : "clientes"}`) },
        { id: "tag", label: "Etiquetar", icon: "flag", bulk: true, onPress: (list) => toast(`${list.length} etiquetados`) },
      ]}
      item={(c) => ({
        leading: <Avatar name={c.name} size="md" />,
        title: c.name,
        description: `${c.phone} · hace ${c.lastVisit} días`,
        badge: c.segment === "regular" ? undefined : <StatusBadge status={c.segment === "risk" ? "warning" : "info"} label={SEGMENT_LABEL[c.segment]} />,
      })}
    />
  );
}

const APPOINTMENT_MENU: readonly MenuItem[] = [
  { id: "reschedule", label: "Reagendar" },
  { id: "checkin", label: "Marcar llegada" },
  { id: "notify", label: "Avisar", children: [{ id: "sms", label: "Por SMS" }, { id: "email", label: "Por correo" }] },
  { id: "cancel", label: "Cancelar la cita", destructive: true },
];

function ContextMenuDemo() {
  const choose = (client: string) => (id: string) => {
    const label = APPOINTMENT_MENU.flatMap((i) => [i, ...(i.children ?? [])]).find((i) => i.id === id)?.label;
    toast(`${label} · ${client}`);
  };
  return (
    <View className="gap-section">
      <ListSection title="Mantén pulsada una cita" footer="Es un atajo: las mismas acciones están en el «⋯» de cada fila.">
        {APPOINTMENTS.map((a) => (
          <ContextMenu key={a.id} title={a.client} items={APPOINTMENT_MENU} onSelect={choose(a.client)}>
            <ListItem
              leading={<Avatar name={a.client} size="md" />}
              title={a.client}
              description={`${a.time} · ${a.service}`}
              actions={<Menu items={APPOINTMENT_MENU} title={a.client} accessibilityLabel={`Acciones de ${a.client}`} onSelect={choose(a.client)} />}
              onPress={() => toast(`Abrir la cita de ${a.client}`)}
            />
          </ContextMenu>
        ))}
      </ListSection>
    </View>
  );
}

const SERVICES = ["Corte clásico", "Corte y barba", "Barba", "Afeitado con toalla", "Diseño de cejas", "Corte infantil", "Tinte", "Mascarilla"];

/** Dentro de una hoja o de una ficha no hay cabecera de pila: ahí va el campo de Vaho. */
function SearchFieldDemo() {
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLowerCase();
  const found = q ? SERVICES.filter((name) => name.toLowerCase().includes(q)) : SERVICES;
  useAnnounceCount(query, found.length, "servicio", "servicios");
  return (
    <View className="gap-section">
      <SearchField value={query} onChangeText={setQuery} placeholder="Buscar un servicio" />
      <ListSection title={q ? `${found.length} de ${SERVICES.length}` : "Servicios"}>
        {found.length ? (
          found.map((name) => <ListItem key={name} title={name} onPress={() => toast(`Agregar ${name}`)} />)
        ) : (
          <ListItem title={`Nada con «${query.trim()}»`} />
        )}
      </ListSection>
    </View>
  );
}

export const LIST_DEMOS: Readonly<Record<string, DemoEntry>> = {
  "list-item": { title: "ListItem", Demo: ListItemDemo },
  "nav-row": { title: "NavRow", Demo: ListItemDemo },
  "table-shell": { title: "ListSection", Demo: ListItemDemo },
  "swipe-row": { title: "SwipeRow", Demo: SwipeRowDemo },
  "context-menu": { title: "ContextMenu", Demo: ContextMenuDemo },
  "row-context-menu": { title: "ContextMenu", Demo: ContextMenuDemo },
  "row-actions-menu": { title: "Menu", Demo: ContextMenuDemo },
  "search-field": { title: "SearchField", Demo: SearchFieldDemo },
  "data-list-block": { title: "Clientes", Demo: DataListDemo, fullScreen: true },
  "pull-to-refresh": { title: "Clientes", Demo: DataListDemo, fullScreen: true },
  "pagination-shell": { title: "Clientes", Demo: DataListDemo, fullScreen: true },
  "table-header-controls": { title: "Clientes", Demo: DataListDemo, fullScreen: true },
};
