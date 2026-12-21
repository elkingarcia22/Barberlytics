import * as React from "react";

import { ThemaIcon } from "@/icons";
import { cn } from "@/lib/utils";

import { CopyAction, DosChip } from "../pages/dos/DosDocLayout";
import { findEntry } from "../registry";
import { routeToHash } from "../router";
import { CLASE_LABEL, OLA_LABEL, type MobileInfo } from "./mobilePlatform";

/**
 * La pestaña «Móvil» de una ficha: cómo es la pieza en la app nativa y en la web en pantalla chica,
 * de qué depende y dónde está su investigación. Sale de la matriz (`scripts/lib/movilClasificacion.mjs`)
 * y de lo ya construido (`nativeImplementations.ts`): la ficha no se escribe a mano.
 */

/** Dónde corre la app de piezas en web (Expo para web): `VITE_NATIVE_DEMO_URL`, p. ej. http://localhost:8090. */
const NATIVE_DEMO_URL = (import.meta.env.VITE_NATIVE_DEMO_URL as string | undefined)?.replace(/\/$/, "");

const ESFUERZO: Readonly<Record<string, string>> = { S: "Esfuerzo corto", M: "Esfuerzo medio", L: "Esfuerzo largo" };

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-border/60 bg-surface p-5 shadow-card", className)}>{children}</div>;
}

function Line({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">{label}</p>
      <div className="text-sm text-text-primary">{children}</div>
    </div>
  );
}

export function AppSection({ info }: { info: MobileInfo }) {
  const native = info.native;
  return (
    <div className="space-y-4">
      <Panel className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <DosChip icon={<ThemaIcon name="phone" className="size-3.5" />}>{CLASE_LABEL[info.clase]}</DosChip>
          {info.ola !== "—" && <DosChip>{`Ola ${info.ola} · ${OLA_LABEL[info.ola] ?? info.ola}`}</DosChip>}
          {info.esfuerzo && <DosChip>{ESFUERZO[info.esfuerzo]}</DosChip>}
          {info.alcance.map((alcance) => (
            <DosChip key={alcance}>{alcance}</DosChip>
          ))}
        </div>
        <Line label="En la app">{info.enLaApp}</Line>
        <Line label="Estado">
          {native ? (
            <span className="inline-flex items-center gap-2">
              <span className={cn("size-1.5 rounded-full", native.status === "stable" ? "bg-success" : "bg-warning")} />
              {native.status === "stable" ? "Lista en la app" : "En la app, en beta"}
            </span>
          ) : info.clase === "web" ? (
            "No va a la app nativa"
          ) : (
            `Aún no está en la app: llega con la ola ${info.ola}`
          )}
        </Line>
        {native?.notes && <Line label="Diferencias">{native.notes}</Line>}
      </Panel>
      {native && (
        <Panel className="space-y-3">
          <p className="text-sm font-semibold text-text-primary">Importar en la app</p>
          <pre className="overflow-x-auto rounded-xl bg-muted px-4 py-3 text-xs text-text-primary">
            <code>{native.importPath}</code>
          </pre>
          <div className="flex flex-wrap items-center gap-3">
            <CopyAction text={native.importPath} label="Copiar import" />
            <span className="text-xs text-text-muted">{native.sourcePath}</span>
          </div>
        </Panel>
      )}
      {native?.demo && NATIVE_DEMO_URL && (
        <Panel className="flex flex-col items-center gap-3">
          <iframe
            title={`${info.id} en la app`}
            src={`${NATIVE_DEMO_URL}/piezas/${info.id}`}
            className="h-[640px] w-[360px] max-w-full rounded-[32px] border-[6px] border-text-primary/80 bg-background"
          />
          <p className="max-w-sm text-center text-xs text-text-muted">
            La pieza nativa, pintada en el navegador con React Native para web: se parece, pero los menús, las hojas y los
            hápticos del sistema solo se ven en el teléfono.
          </p>
        </Panel>
      )}
    </div>
  );
}

export function WebCompactSection({ info }: { info: MobileInfo }) {
  return (
    <Panel className="space-y-3">
      <Line label="Por debajo de 1024 px">{info.webCompacta}</Line>
      <p className="text-xs text-text-muted">
        Para verla: estrecha la ventana o ábrela en el teléfono. La misma decisión vale para la app y para la web; ver Fundamentos ›
        Móvil.
      </p>
    </Panel>
  );
}

export function DepsSection({ info }: { info: MobileInfo }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {info.deps.map((dep) => {
        const entry = findEntry(dep);
        return (
          <li key={dep}>
            {entry ? (
              <a
                href={routeToHash({ kind: "component", id: dep })}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card px-3 py-1 text-xs font-medium text-text-secondary transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {entry.name}
                <ThemaIcon name="arrowRight" className="size-3" />
              </a>
            ) : (
              <DosChip>{`${dep} · nueva de móvil`}</DosChip>
            )}
          </li>
        );
      })}
    </ul>
  );
}
