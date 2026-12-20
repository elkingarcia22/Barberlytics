import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { DataListBlock } from "@/components/blocks";
import { Kanban, type KanbanColumn, type KanbanItem } from "@/components/data-display/Kanban";
import { RowActionsMenu } from "@/components/data-display";
import { Sortable } from "@/components/data-display/Sortable";
import type { TableColumnCells, TableColumnSpec } from "@/components/data-display/table-config";
import { toastError } from "@/lib/query";
import type { DocRecipe } from "../types";
import { answer, failWhen, RecipeStage } from "./_server";

/* ── Sortable ──────────────────────────────────────────────────────────────────────────── */

interface Service {
  id: string;
  label: string;
}

const SERVICES: Service[] = ["Corte clásico", "Degradado", "Barba", "Cejas"].map((label) => ({ id: label, label }));

function ServiceOrder({ failing }: { failing: boolean }) {
  const [services, setServices] = React.useState(SERVICES);
  const save = useMutation({
    mutationFn: ({ next }: { next: Service[]; previous: Service[] }) => answer(next, failWhen(failing)),
    onMutate: ({ next }) => setServices(next),
    onSuccess: () => toast.success("Orden guardado"),
    onError: (error, { previous }) => {
      setServices(previous);
      toastError(error);
    },
  });

  return (
    <Sortable
      items={services}
      getId={(service) => service.id}
      disabled={save.isPending}
      onReorder={(next) => save.mutate({ next, previous: services })}
      renderItem={(service) => <span className="text-sm">{service.label}</span>}
    />
  );
}

export const sortableRecipe: DocRecipe = {
  id: "guardar-orden",
  title: "Guardar el orden y deshacer si falla",
  description: "Mueve un servicio. Con «Que falle», la lista vuelve sola al orden anterior.",
  points: [
    "Al soltar, `services` todavía es el orden anterior: se guarda junto al nuevo, sin otra prop.",
    "La lista cambia en `onMutate`, para que la fila no salte de vuelta mientras contesta el servidor.",
    "Manda la lista completa de ids: un «sube uno» se descuadra si alguien más la movió.",
  ],
  code: `const [services, setServices] = React.useState(initial);

const save = useMutation({
  mutationFn: ({ next }) => saveOrder(next.map((service) => service.id)),
  onMutate: ({ next }) => setServices(next),
  onSuccess: () => toast.success("Orden guardado"),
  onError: (error, { previous }) => {
    setServices(previous);
    toastError(error);
  },
});

<Sortable
  items={services}
  getId={(service) => service.id}
  disabled={save.isPending}
  onReorder={(next) => save.mutate({ next, previous: services })}
  renderItem={(service) => <span>{service.label}</span>}
/>`,
  render: () => <RecipeStage>{(failing) => <ServiceOrder failing={failing} />}</RecipeStage>,
};

/* ── Kanban ────────────────────────────────────────────────────────────────────────────── */

const STAGES: KanbanColumn[] = [
  { id: "todo", title: "Por llamar" },
  { id: "called", title: "Llamados", tone: "primary" },
  { id: "booked", title: "Con cita", tone: "positive" },
];

const CASES: KanbanItem[] = [
  { id: "julian", columnId: "todo", title: "Julián Torres", description: "45 días sin venir" },
  { id: "andres", columnId: "todo", title: "Andrés Peña", description: "Canceló el martes" },
  { id: "diego", columnId: "called", title: "Diego Salas", description: "Pidió que le escriban" },
];

/** Una copia con la tarjeta en su nueva columna y posición. */
function moveCard(items: readonly KanbanItem[], id: string, columnId: string, index: number): KanbanItem[] {
  const moving = items.find((item) => item.id === id);
  if (!moving) return [...items];
  const rest = items.filter((item) => item.id !== id);
  const target = rest.filter((item) => item.columnId === columnId);
  const others = rest.filter((item) => item.columnId !== columnId);
  return [...others, ...target.slice(0, index), { ...moving, columnId }, ...target.slice(index)];
}

function FollowUpBoard({ failing }: { failing: boolean }) {
  const [cases, setCases] = React.useState(CASES);
  const move = useMutation({
    mutationFn: ({ next }: { next: KanbanItem[]; previous: KanbanItem[] }) => answer(next, failWhen(failing)),
    onMutate: ({ next }) => setCases(next),
    onError: (error, { previous }) => {
      setCases(previous);
      toastError(error);
    },
  });

  return (
    <Kanban
      columns={STAGES}
      items={cases}
      columnWidth={220}
      onItemMove={(id, columnId, index) => {
        if (!move.isPending) move.mutate({ next: moveCard(cases, id, columnId, index), previous: cases });
      }}
    />
  );
}

export const kanbanRecipe: DocRecipe = {
  id: "mover",
  title: "Mover una tarjeta y deshacer si falla",
  description: "Arrastra una tarjeta a otra columna. Con «Que falle», regresa a la que tenía.",
  layout: "stretch",
  points: [
    "El tablero es controlado: `cases` es el estado anterior hasta que tú lo cambias.",
    "Mientras se guarda un movimiento no se acepta otro: si no, deshacer el primero borraría el segundo.",
    "Que salga bien no necesita aviso: la tarjeta ya está en su sitio.",
  ],
  code: `const [cases, setCases] = React.useState(initial);

const move = useMutation({
  mutationFn: ({ id, columnId, index }) => moveCase(id, { columnId, index }),
  onMutate: ({ next }) => setCases(next),
  onError: (error, { previous }) => {
    setCases(previous);
    toastError(error);
  },
});

<Kanban
  columns={stages}
  items={cases}
  onItemMove={(id, columnId, index) => {
    if (move.isPending) return;
    move.mutate({ id, columnId, index, next: moveCard(cases, id, columnId, index), previous: cases });
  }}
/>

/** Una copia con la tarjeta en su nueva columna y posición. */
function moveCard(items, id, columnId, index) {
  const moving = items.find((item) => item.id === id);
  if (!moving) return [...items];
  const rest = items.filter((item) => item.id !== id);
  const target = rest.filter((item) => item.columnId === columnId);
  const others = rest.filter((item) => item.columnId !== columnId);
  return [...others, ...target.slice(0, index), { ...moving, columnId }, ...target.slice(index)];
}`,
  render: () => <RecipeStage className="max-w-3xl">{(failing) => <FollowUpBoard failing={failing} />}</RecipeStage>,
};

/* ── DataListBlock ─────────────────────────────────────────────────────────────────────── */

interface Coupon {
  id: string;
  code: string;
  uses: number;
}

const COUPONS: Coupon[] = [
  { id: "barba20", code: "BARBA20", uses: 34 },
  { id: "amigo", code: "AMIGO", uses: 12 },
  { id: "vuelve", code: "VUELVE10", uses: 7 },
];

const COUPON_COLUMNS: TableColumnSpec[] = [
  { id: "code", label: "Cupón" },
  { id: "uses", label: "Usos" },
  { id: "actions", label: "Acciones" },
];

function CouponList({ failing }: { failing: boolean }) {
  const [archivedIds, setArchivedIds] = React.useState<readonly string[]>([]);
  const restore = (id: string) => setArchivedIds((ids) => ids.filter((other) => other !== id));
  const archive = useMutation({
    mutationFn: (coupon: Coupon) => answer(coupon, failWhen(failing)),
    onMutate: ({ id }) => setArchivedIds((ids) => [...ids, id]),
    onSuccess: ({ id, code }) => {
      toast.success("Cupón archivado", { description: code, action: { label: "Deshacer", onClick: () => restore(id) } });
    },
    onError: (error, { id }) => {
      restore(id);
      toastError(error);
    },
  });

  const cells: TableColumnCells<Coupon> = {
    code: { head: "Cupón", cell: (row) => row.code },
    uses: { head: "Usos", cell: (row) => row.uses },
    actions: { head: "Acciones", cell: (row) => <RowActionsMenu rowLabel={row.code} actions={[{ id: "archive", label: "Archivar", onSelect: () => archive.mutate(row) }]} /> },
  };

  return (
    <DataListBlock
      tableId="docs-recipe-coupons"
      title="Cupones"
      noun="cupones"
      rows={COUPONS.filter(({ id }) => !archivedIds.includes(id))}
      columns={COUPON_COLUMNS}
      cells={cells}
      getRowId={(row) => row.id}
      getRowLabel={(row) => row.code}
    />
  );
}

export const dataListRecipe: DocRecipe = {
  id: "archivar",
  title: "Archivar una fila, con «Deshacer»",
  description: "Pulsa «Archivar» en un cupón. Con «Que falle», la fila vuelve sola.",
  layout: "stretch",
  points: [
    "Se guarda qué filas están archivadas, no una copia de la lista: dos a la vez no se pisan al deshacer.",
    "Se puede deshacer, así que no pregunta antes: actúa y lo ofrece en el aviso.",
    "En una pantalla real, «Deshacer» llama también al servidor e invalida la consulta.",
  ],
  code: `const [archivedIds, setArchivedIds] = React.useState<readonly string[]>([]);
const restore = (id: string) => setArchivedIds((ids) => ids.filter((other) => other !== id));

const archive = useMutation({
  mutationFn: archiveCoupon,
  onMutate: ({ id }) => setArchivedIds((ids) => [...ids, id]),
  onSuccess: ({ id, code }) => {
    toast.success("Cupón archivado", {
      description: code,
      action: { label: "Deshacer", onClick: () => restore(id) }, // y restoreCoupon.mutate(id)
    });
  },
  onError: (error, { id }) => {
    restore(id);
    toastError(error);
  },
});

<DataListBlock
  tableId="coupons"
  title="Cupones"
  noun="cupones"
  rows={coupons.filter(({ id }) => !archivedIds.includes(id))}
  columns={columns}
  cells={{
    code: { head: "Cupón", cell: (row) => row.code },
    uses: { head: "Usos", cell: (row) => row.uses },
    actions: {
      head: "Acciones",
      cell: (row) => (
        <RowActionsMenu rowLabel={row.code} actions={[{ id: "archive", label: "Archivar", onSelect: () => archive.mutate(row) }]} />
      ),
    },
  }}
  getRowId={(row) => row.id}
  getRowLabel={(row) => row.code}
/>`,
  render: () => <RecipeStage className="max-w-3xl">{(failing) => <CouponList failing={failing} />}</RecipeStage>,
};
