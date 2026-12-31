import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * En la barra flotante cada acción es un icono de 20 px; dentro de un botón o
 * de un menú el icono acompaña a un texto y se lee a 16. Se ajusta aquí y no
 * en la declaración porque la acción es la misma en las dos superficies.
 */
export const withTextIcon = (icon: React.ReactNode): React.ReactNode =>
  React.isValidElement<{ className?: string }>(icon) ? React.cloneElement(icon, { className: cn("size-4") }) : icon;
