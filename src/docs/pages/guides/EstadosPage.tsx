import { ThemaIcon } from "@/icons";
import { CodeBlock } from "../../components/CodeBlock";
import { CopyAction, DosChip, DosDocLayout, type DosGroup } from "../dos/DosDocLayout";
import { EmptyGallery, EstadosDecision, QueryLifecycle } from "./estados/EstadosUso";
import { AlertGallery, AttentionScene, ConfirmScene, ToastScene } from "./estados/EstadosAvisos";
import { NamedStates, VOCABULARY_CODE } from "./estados/EstadosConNombre";
import { EstadosRules } from "./estados/EstadosRules";

const EMPTY_CODE = `// Primera vez: invita a crear el primero
<EmptyState
  icon="calendar"
  title="Todavía no hay citas"
  description="Cuando agendes la primera aparecerá aquí con su barbero, su hora y su precio."
  action={<Button>Nueva cita</Button>}
/>

// Sin resultados: la salida es aflojar el filtro
<EmptyState
  icon="search"
  title="Sin resultados para «Rojs»"
  description="Revisa la ortografía o quita alguno de los 2 filtros activos."
  action={<Button variant="outline">Limpiar filtros</Button>}
/>`;

const BOUNDARY_CODE = `// La pantalla no decide: QueryBoundary pinta carga → error → vacío → datos
<QueryBoundary query={query} skeleton="table" empty={<EmptyState … />}>
  {(rows) => <TableShell rows={rows} />}
</QueryBoundary>

// Cada pieza trae su propia carga: MetricCard, gráficas, TableShell,
// DataListBlock y DrawerShell aceptan \`loading\`.
<MetricCard label="Ventas de hoy" value={total} loading={query.isPending} />`;

const TOAST_CODE = `import { toast } from "sonner";

toast.success("Cobro registrado", { description: "Corte clásico · $30.000 · Efectivo" });
toast.error("No pudimos enviar el SMS", {
  description: "Vuelve a intentarlo en unos segundos.",
  action: { label: "Reintentar", onClick: reenviar },
});`;

const CONFIRM_CODE = `<ConfirmDialog
  trigger={<Button variant="destructive">Cancelar cita</Button>}
  variant="destructive"
  title="¿Cancelar la cita de Julián Mora?"
  description="Se libera el turno de las 11:15 y le avisamos por SMS. No se puede deshacer."
  confirmLabel="Cancelar cita"
  cancelLabel="Volver"
  onConfirm={cancelar}
/>`;

const AI_BRIEF = `Estados en Vaho: vacío = EmptyState (primera vez con botón para crear; sin resultados con «Limpiar filtros»; sin acceso sin acción y diciendo a quién pedirlo). Carga = skeleton con la silueta (QueryBoundary skeleton=… o la prop loading de la pieza), nunca spinner a pantalla completa. Error de sistema = ErrorState con reintento, sin culpar. Algo que ya pasó = toast de sonner. Aviso que se queda en la sección = Alert (info, success, warning, destructive). Temas por atender = AttentionCenter; aviso con decisión = AttentionStrip. Lo que no se deshace = ConfirmDialog. Un solo aviso por causa. Estado de un registro = StatusBadge con un StatusVocabulary por módulo (variant, label, icon, hint), declarado una vez.`;

const GROUPS: DosGroup[] = [
  {
    id: "uso",
    label: "Uso",
    sections: [
      { id: "decidir", title: "Cuál usar", lead: "Elige la situación y mira la pieza que la resuelve. Ningún estado se dibuja a mano.", content: <EstadosDecision /> },
      { id: "vacios", title: "Estados vacíos", lead: "Cuatro motivos para no tener nada que mostrar. Cada uno cuenta qué pasó y ofrece su salida.", content: <EmptyGallery /> },
      { id: "carga", title: "Carga, error y datos", lead: "La pantalla no decide qué pintar: QueryBoundary lo hace según la consulta. Se recorren solos; elige uno o reintenta.", content: <QueryLifecycle /> },
    ],
  },
  {
    id: "avisos",
    label: "Avisos",
    sections: [
      { id: "toast", title: "Lo que ya pasó", lead: "Un toast: aparece, informa y se va. Si algo falló, trae su reintento.", content: <ToastScene /> },
      { id: "alert", title: "Lo que se queda", lead: "Un Alert, dentro de la sección, mientras siga siendo cierto. Toca una variante.", content: <AlertGallery /> },
      { id: "atender", title: "Lo que hay que atender", lead: "AttentionCenter, arriba de la pantalla, por temas y en orden de prioridad. Abre un tema para ver sus casos.", content: <AttentionScene /> },
      { id: "confirmar", title: "Antes de lo que no se deshace", lead: "ConfirmDialog dice qué se pierde y a quién afecta. El botón repite el verbo.", content: <ConfirmScene /> },
    ],
  },
  {
    id: "nombres",
    label: "Estados con nombre",
    sections: [
      { id: "vocabulario", title: "Un nombre para cada estado", lead: "Cada módulo declara los suyos una vez: nombre, color, icono y qué significa. Así una cita por cobrar se ve igual en la tabla, en el panel y en la agenda.", content: <NamedStates /> },
      { id: "codigo-vocabulario", title: "Cómo se declara", content: <CodeBlock code={VOCABULARY_CODE} language="tsx" /> },
    ],
  },
  {
    id: "reglas",
    label: "Qué hacer y qué no",
    sections: [{ id: "haz-y-evita", title: "Haz y evita", lead: "Primero el error; enseguida entra cómo se hace.", content: <EstadosRules /> }],
  },
  {
    id: "codigo",
    label: "Código",
    sections: [
      { id: "codigo-vacios", title: "Vacíos", content: <CodeBlock code={EMPTY_CODE} language="tsx" /> },
      { id: "codigo-carga", title: "Carga y error", lead: "QueryBoundary decide; las piezas traen su propio loading.", content: <CodeBlock code={BOUNDARY_CODE} language="tsx" /> },
      { id: "codigo-toast", title: "Toasts", content: <CodeBlock code={TOAST_CODE} language="tsx" /> },
      { id: "codigo-confirmar", title: "Confirmar", content: <CodeBlock code={CONFIRM_CODE} language="tsx" /> },
    ],
  },
];

/**
 * Qué mostrar cuando no hay nada, cuando algo carga, cuando hay que avisar,
 * cuando conviene confirmar y cuando la plataforma falla.
 */
export function EstadosPage() {
  return (
    <DosDocLayout
      title="Estados y feedback"
      lead="Qué mostrar cuando no hay nada, cuando algo carga, cuando hay que avisar y cuando algo falla."
      chips={
        <>
          <DosChip icon={<ThemaIcon name="layers" className="size-3.5" />}>EmptyState · Skeleton · Alert · toast</DosChip>
          <DosChip>Patrón</DosChip>
        </>
      }
      actions={<CopyAction text={AI_BRIEF} label="Copiar para IA" variant="ghost" />}
      groups={GROUPS}
    />
  );
}
