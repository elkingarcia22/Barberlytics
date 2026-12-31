import * as React from "react";
import { FilterCountDot } from "@/components/filters";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface ToolbarCountButtonProps extends Omit<React.ComponentProps<typeof Button>, "variant" | "size" | "aria-label" | "children"> {
  icon: React.ReactNode;
  /** Cuántos hay: sale en la esquina del icono y, en cero, no sale. */
  count: number;
  /** Qué es y cuántos, en palabras: el nombre accesible y el tooltip. */
  label: string;
}

/** Un acceso de la barra de la agenda en solo icono, con cuántos hay en la esquina: su nombre va en el tooltip. */
export function ToolbarCountButton({ icon, count, label, className, ...props }: ToolbarCountButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button {...props} variant="outline" size="icon" className={cn("relative", className)} aria-label={label}>
          {icon}
          <FilterCountDot count={count} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
