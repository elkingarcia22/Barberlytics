import type * as React from "react";
import { ThemaIcon } from "@/icons";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { EmptyState, SkeletonTableRows, Spinner } from "@/components/feedback";
import { ErrorState } from "@/lib/query/ErrorState";
import { ApiError } from "@/lib/api";
import { DosCompare, type DosCase } from "../../dos/DosCompare";

function Card({ children }: { children: React.ReactNode }) {
  return <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border/60 bg-surface shadow-premium">{children}</div>;
}

function CardHead({ title }: { title: string }) {
  return <p className="border-b border-border/60 px-4 py-3 text-sm font-semibold text-text-primary">{title}</p>;
}

const CASES: readonly DosCase[] = [
  {
    title: "Mientras carga, la silueta",
    bad: {
      note: "Un spinner a pantalla completa: no dice qué viene y todo salta al llegar.",
      node: (
        <Card>
          <div className="flex h-48 flex-col items-center justify-center gap-2 text-sm text-text-muted">
            <Spinner />
            Cargando…
          </div>
        </Card>
      ),
    },
    good: {
      note: "El skeleton con la forma de la lista; cada bloque carga por su cuenta.",
      node: (
        <Card>
          <CardHead title="Agenda de hoy" />
          <SkeletonTableRows rows={3} columns={3} head={false} />
        </Card>
      ),
    },
  },
  {
    title: "Un vacío con salida",
    bad: {
      note: "«No hay datos» dibujado a mano: no dice por qué ni qué hacer.",
      node: (
        <Card>
          <p className="px-4 py-16 text-center text-sm text-text-muted">No hay datos</p>
        </Card>
      ),
    },
    good: {
      note: "EmptyState cuenta qué pasó y ofrece la salida que corresponde.",
      node: <EmptyState className="w-full max-w-md p-8" icon="search" title="Sin clientes para «Rojs»" description="Revisa la ortografía o quita alguno de los 2 filtros activos." action={<Button size="sm" variant="outline">Limpiar filtros</Button>} />,
    },
  },
  {
    title: "El error no culpa",
    bad: {
      note: "Un código técnico que suena a culpa de la persona, y sin salida.",
      node: (
        <Alert variant="destructive" className="max-w-md">
          <AlertTitle>Error 400</AlertTitle>
          {/* voz-ignora: ejemplo de lo que no va */}
          <AlertDescription>Solicitud inválida del usuario.</AlertDescription>
        </Alert>
      ),
    },
    good: {
      note: "ErrorState: título humano, qué pasó y reintentar.",
      node: (
        <div className="w-full max-w-md">
          <ErrorState error={new ApiError({ code: "network", message: "Se perdió la conexión", status: 0 })} onRetry={() => undefined} compact />
        </div>
      ),
    },
  },
  {
    title: "Un éxito es un toast",
    bad: {
      note: "Una ventana que hay que cerrar para algo que ya salió bien.",
      node: (
        <div className="w-full max-w-xs rounded-2xl border border-border/60 bg-surface p-6 text-center shadow-premium">
          <ThemaIcon name="success" className="mx-auto size-8 text-success" />
          <p className="mt-3 font-semibold text-text-primary">¡Éxito!</p>
          {/* voz-ignora: ejemplo de lo que no va */}
          <p className="mt-1 text-sm text-text-secondary">La cita se guardó correctamente.</p>
          <Button className="mt-4 w-full">Aceptar</Button>
        </div>
      ),
    },
    good: {
      note: "Un toast que se va solo; la persona sigue con lo suyo.",
      node: (
        <div className="flex w-full max-w-xs items-start gap-3 rounded-xl border border-border/60 bg-surface p-3.5 shadow-premium">
          <ThemaIcon name="success" className="mt-0.5 size-4 text-success" />
          <span>
            <span className="block text-sm font-medium text-text-primary">Cita guardada</span>
            <span className="block text-xs text-text-secondary">Andrés Gómez · mañana 9:00</span>
          </span>
        </div>
      ),
    },
  },
  {
    title: "Un aviso por causa",
    bad: {
      note: "Tres avisos por lo mismo: ninguno se lee.",
      node: (
        <div className="w-full max-w-md space-y-2">
          <Alert variant="destructive">
            <AlertTitle>No salieron los recordatorios</AlertTitle>
          </Alert>
          <Alert variant="warning">
            <AlertTitle>Saldo de SMS agotado</AlertTitle>
          </Alert>
          <Alert variant="destructive">
            <AlertTitle>Error al enviar SMS</AlertTitle>
          </Alert>
        </div>
      ),
    },
    good: {
      note: "Un solo Alert que junta la causa y la salida.",
      node: (
        <Alert variant="destructive" className="max-w-md">
          <AlertTitle>3 recordatorios por SMS no salieron</AlertTitle>
          <AlertDescription>Se acabó el saldo de mensajes. Recárgalo en Configuración › Notificaciones.</AlertDescription>
        </Alert>
      ),
    },
  },
  {
    title: "Alert solo si requiere atención",
    bad: {
      note: "Un Alert fijo para algo que ya pasó y no pide nada.",
      node: (
        <Alert variant="success" className="max-w-md">
          <AlertTitle>Guardaste el servicio Corte clásico</AlertTitle>
          <AlertDescription>Se quedará aquí hasta que recargues.</AlertDescription>
        </Alert>
      ),
    },
    good: {
      note: "El Alert se reserva para lo que se queda y hay que leer.",
      node: (
        <Alert variant="warning" className="max-w-md">
          <AlertTitle>Corte clásico no tiene barbero asignado</AlertTitle>
          <AlertDescription>Nadie podrá reservarlo en línea hasta que asignes uno.</AlertDescription>
        </Alert>
      ),
    },
  },
];

export function EstadosRules() {
  return <DosCompare cases={CASES} />;
}
