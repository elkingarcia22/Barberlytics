import { toast } from "sonner";
import { AlertTriangle, CalendarClock, CheckCircle2, UserX } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { SkeletonTable } from "@/components/feedback";
import { EmptyState } from "@/components/feedback/EmptyState";
import { AttentionCenter } from "@/components/feedback/AttentionCenter";
import { ErrorState } from "@/lib/query/ErrorState";
import { ApiError } from "@/lib/api";
import { CodeBlock } from "../../components/CodeBlock";
import { DocSection, PageIntro } from "../../components/PageIntro";
import { Decision, Demo, DoDont } from "./GuideBits";

const EMPTY_CODE = `// Primera vez: invita a crear el primero
<EmptyState icon="file" title="Todavía no hay planes de formación" description="Cuando crees el primero aparecerá aquí junto a su avance y sus participantes." action={<Button>Crear plan</Button>} />

// Sin resultados: la salida es aflojar el filtro
<EmptyState icon="search" title="Sin resultados para «onboarding»" description="Revisa la ortografía o quita alguno de los 3 filtros activos." action={<Button variant="outline">Limpiar filtros</Button>} />`;

const BOUNDARY_CODE = `// La pantalla no decide: QueryBoundary pinta carga → error → vacío → datos
<QueryBoundary query={query} skeleton="table" empty={<EmptyState … />}>
  {(rows) => <TableShell rows={rows} />}
</QueryBoundary>`;

const TOAST_CODE = `import { toast } from "sonner";
toast.success("Candidatos movidos a Entrevistas");
toast.error("No pudimos guardar", { description: "Vuelve a intentarlo en unos segundos." });`;

const DECISION = [
  { when: "nadie creó nada todavía", use: "EmptyState + botón primario para crear el primero", href: "#/components/empty-state" },
  { when: "sí hay datos, pero el filtro o la búsqueda los dejó fuera", use: "EmptyState + «Limpiar filtros»", href: "#/components/empty-state" },
  { when: "algo falló del lado del sistema", use: "ErrorState con reintento (lo pone QueryBoundary)", href: "#/components/page-shell" },
  { when: "el contenido existe pero no es para esta persona", use: "EmptyState sin acción: explica a quién pedirlo", href: "#/components/empty-state" },
  { when: "algo está cargando y ya sabemos su forma", use: "Skeleton con la silueta del contenido", href: "#/components/skeleton" },
  { when: "algo pasó y no hay nada que decidir", use: "toast", href: "#/components/thema-toaster" },
  { when: "hay que avisar dentro de una sección y que se quede", use: "Alert (info, success, warning, destructive)", href: "#/components/alert" },
  { when: "hay temas por atender arriba de la pantalla, cada uno con sus casos", use: "AttentionCenter", href: "#/components/attention-center" },
  { when: "un aviso con su decisión (aplicar o descartar una propuesta)", use: "AttentionStrip", href: "#/components/attention-strip" },
];

/**
 * Qué mostrar cuando no hay nada, cuando algo carga, cuando hay que avisar,
 * cuando conviene confirmar y cuando la plataforma falla.
 */
export function EstadosPage() {
  return (
    <div className="cascade-enter space-y-section">
      <PageIntro
        eyebrow="Patrones"
        title="Estados y feedback"
        description="Qué mostrar cuando no hay nada, cuando algo está cargando, cuando hay que avisar, cuando conviene pedir confirmación y cuando la plataforma falla. Todo es del sistema; ningún estado se dibuja a mano."
      />

      <DocSection id="decidir" title="Cuál usar">
        <Decision rows={DECISION} />
      </DocSection>

      <DocSection id="vacios" title="Estados vacíos" description="Cuatro motivos distintos por los que una pantalla puede no tener nada que mostrar. Cada uno cuenta qué pasó y ofrece la salida que corresponde.">
        <div className="grid gap-4 lg:grid-cols-2">
          <EmptyState icon="file" title="Todavía no hay planes de formación" description="Cuando crees el primero aparecerá aquí junto a su avance y sus participantes." action={<Button>Crear plan de formación</Button>} />
          <EmptyState icon="search" title="Sin resultados para «onboarding»" description="Revisa la ortografía o quita alguno de los 3 filtros activos." action={<Button variant="outline">Limpiar filtros</Button>} />
          <EmptyState icon="help" title="No pudimos cargar la lista" description="Se perdió la conexión con el servidor. Vuelve a intentarlo en unos segundos." action={<Button variant="outline">Reintentar</Button>} />
          <EmptyState icon="lock" title="No tienes acceso a este reporte" description="Pídele a un administrador de tu empresa que te habilite el módulo de Métricas." />
        </div>
        <CodeBlock code={EMPTY_CODE} language="tsx" />
      </DocSection>

      <DocSection id="carga" title="Carga y error de sistema" description="La pantalla no decide qué mostrar: QueryBoundary pinta carga, error, vacío o datos según la consulta. El esqueleto copia la silueta del contenido para que nada salte al llegar.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Demo title="Cargando" hint="El skeleton del kit con la forma de la tabla que viene: QueryBoundary skeleton=&quot;table&quot;.">
            <SkeletonTable rows={3} columns={3} toolbar={false} />
          </Demo>
          <Demo title="Error de carga" hint="ErrorState: título humano, descripción y reintento.">
            <ErrorState error={new ApiError({ code: "network", message: "Se perdió la conexión", status: 0 })} onRetry={() => toast("Reintentando…")} compact />
          </Demo>
        </div>
        <CodeBlock code={BOUNDARY_CODE} language="tsx" />
      </DocSection>

      <DocSection id="feedback" title="Avisos" description="Toast para lo que ya pasó; Alert para lo que se queda en la sección; AttentionCenter para lo que hay que atender arriba de todo.">
        <div className="grid gap-4 lg:grid-cols-2">
          <Demo title="Toasts">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => toast.success("Candidatos movidos a Entrevistas")}>
                <CheckCircle2 /> Éxito
              </Button>
              <Button variant="outline" onClick={() => toast.error("No pudimos guardar", { description: "Vuelve a intentarlo en unos segundos." })}>
                <AlertTriangle /> Error
              </Button>
            </div>
            <CodeBlock code={TOAST_CODE} language="tsx" />
          </Demo>
          <Demo title="Alertas en línea">
            <div className="space-y-3">
              <Alert variant="info">
                <AlertTitle>Se importaron 234 de 300 filas</AlertTitle>
                <AlertDescription>Las 66 restantes tienen un correo inválido. Descarga el detalle para corregirlas.</AlertDescription>
              </Alert>
              <Alert variant="warning">
                <AlertTitle>La encuesta cierra en 2 días</AlertTitle>
                <AlertDescription>Todavía faltan 112 personas por responder.</AlertDescription>
              </Alert>
            </div>
          </Demo>
        </div>
        <AttentionCenter
          label="Lo que hay por atender en el ciclo"
          calmTitle="Todo al día"
          calmDetail="Ningún plan necesita nada."
          topics={[
            {
              id: "due",
              icon: CalendarClock,
              label: "Vencen esta semana",
              hint: "Planes cuya fecha límite cae en los próximos 7 días.",
              count: 2,
              tone: "warning",
              cases: [
                { id: "p1", title: "Liderazgo 2026", description: "Vence el viernes · 12 de 18 al día", action: { label: "Recordar", onSelect: () => toast("Recordatorio enviado") }, onView: () => toast("Abriría el plan") },
                { id: "p2", title: "Onboarding comercial", description: "Vence el jueves · 4 de 9 al día", onView: () => toast("Abriría el plan") },
              ],
            },
            { id: "empty", icon: UserX, label: "Sin participantes", hint: "Planes publicados a los que nadie está asignado.", count: 2, tone: "negative", onOpen: () => toast("Llevaría a los planes sin participantes") },
          ]}
        />
      </DocSection>

      <DocSection id="reglas" title="Reglas">
        <DoDont
          dos={[
            "Cada vacío dice qué pasó y ofrece la salida que corresponde: crear, limpiar filtros, reintentar o pedir acceso.",
            "Toda espera de datos lleva skeleton con la forma de lo que viene, y cada bloque carga por su cuenta: `QueryBoundary skeleton=…` o el `loading` de la pieza (MetricCard, gráficas, TableShell, DataListBlock, DrawerShell).",
            "El error de carga no culpa a la persona: se le ofrece reintentar.",
            "Un aviso de éxito es un toast, no una ventana.",
          ]}
          donts={[
            "No dibujes estados vacíos con divs: la tabla y QueryBoundary ya los traen.",
            "No uses un spinner a pantalla completa cuando puedes mostrar la silueta.",
            "No pongas un Alert para algo que ya pasó y no requiere atención.",
            "No muestres dos avisos a la vez por la misma causa.",
          ]}
        />
      </DocSection>
    </div>
  );
}
