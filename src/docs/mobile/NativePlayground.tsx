import * as React from "react";

import { Button } from "@/components/ui/button";
import { ThemaIcon } from "@/icons";
import { useTheme } from "@/themes";

import { CodeDrawerRow, VisualStage } from "../components/EntryVisuals";
import { Knobs } from "../components/Knobs";
import type { ControlValue, DocControl } from "../registry/types";
import { NATIVE_IMPLEMENTATIONS } from "./nativeImplementations";
import { NativePiece } from "./NativePiece";
import type { NativeTheme } from "./nativePreview";

const MODES = { "El de la doc": undefined, Claro: "light", Oscuro: "dark" } as const;
const CORNERS = { "Las de la doc": undefined, Pequeñas: "sm", Medianas: "md", Grandes: "lg" } as const;

const CONTROLS = {
  mode: { type: "select", label: "Modo", options: Object.keys(MODES), default: "El de la doc" },
  radius: { type: "select", label: "Esquinas", options: Object.keys(CORNERS), default: "Las de la doc" },
} satisfies Record<string, DocControl>;

/**
 * «Pruébalo» en la vista «Móvil»: la misma tarjeta de la web con la pieza de la app dentro. Los controles
 * cambian cómo se ve; las variantes y los estados ya vienen en la demo.
 */
export function NativePlayground({ id, name }: { id: string; name: string }) {
  const { resolvedMode, radius } = useTheme();
  const [values, setValues] = React.useState<Record<string, ControlValue>>({ mode: "El de la doc", radius: "Las de la doc" });
  const [round, setRound] = React.useState(0);
  const look = React.useMemo<Partial<NativeTheme>>(
    () => ({
      mode: MODES[values.mode as keyof typeof MODES] ?? resolvedMode,
      radius: CORNERS[values.radius as keyof typeof CORNERS] ?? radius,
    }),
    [values, resolvedMode, radius]
  );
  const native = NATIVE_IMPLEMENTATIONS[id];
  return (
    <div className="overflow-hidden rounded-3xl border border-border/60 bg-surface shadow-card">
      <div className="grid md:grid-cols-[minmax(0,1fr)_260px]">
        <VisualStage className="min-h-[280px] rounded-none border-0 border-b border-border/60 md:border-b-0 md:border-r">
          <NativePiece key={`${id}-${round}`} id={id} name={name} look={look} />
        </VisualStage>
        <div className="space-y-4 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-muted">Controles</p>
          <Knobs controls={CONTROLS} values={values} onChange={(key, value) => setValues((prev) => ({ ...prev, [key]: value }))} />
          <Button type="button" variant="outline" size="sm" onClick={() => setRound((prev) => prev + 1)}>
            <ThemaIcon name="refresh" />
            Volver a empezar
          </Button>
        </div>
      </div>
      {native && <CodeDrawerRow code={native.importPath} />}
    </div>
  );
}
