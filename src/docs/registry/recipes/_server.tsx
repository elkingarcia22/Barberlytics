import * as React from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

/** Lo que tarda en contestar: lo justo para ver el estado de «guardando». */
const ANSWER_MS = 900;

const SERVER_ERROR = new ApiError({ status: 500, code: "server", message: "No se guardó. Inténtalo de nuevo." });

/** Un servidor de mentira: contesta con lo que se le manda, o falla como falla la API. */
export async function answer<T>(value: T, failure: ApiError | null = null): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, ANSWER_MS));
  if (failure) throw failure;
  return value;
}

/** El fallo de una receta según su interruptor; `error` cambia el de siempre por uno de un campo. */
export const failWhen = (failing: boolean, error: ApiError = SERVER_ERROR) => (failing ? error : null);

/** El marco de una receta: el interruptor «Que falle» y la pieza, que lee si tiene que fallar. */
export function RecipeStage({ children, className }: { children: (failing: boolean) => React.ReactNode; className?: string }) {
  const [failing, setFailing] = React.useState(false);
  const id = React.useId();
  return (
    <div className={cn("flex w-full min-w-0 max-w-md flex-col gap-5", className)}>
      <div className="flex items-center justify-end gap-2">
        <Label htmlFor={id} className="text-xs text-text-secondary">
          Que falle
        </Label>
        <Switch id={id} size="sm" checked={failing} onCheckedChange={setFailing} />
      </div>
      {children(failing)}
    </div>
  );
}
