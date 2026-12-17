import type * as React from "react";

/**
 * Las flechas de un grupo de opciones (`role="radiogroup"` hecho a mano): ← → ↑ ↓ pasan a la opción
 * vecina habilitada, Inicio y Fin a la primera y la última, y la elección sigue al foco, como en un
 * grupo de radios nativo. Va en el `onKeyDown` del contenedor del grupo.
 *
 * Junto con esto, solo una opción del grupo lleva `tabIndex={0}` (la elegida, o la primera si no
 * hay ninguna): así Tab entra y sale del grupo en un paso.
 */
export function moveInRadioGroup(event: React.KeyboardEvent<HTMLElement>): void {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  const edge = event.key === "Home" ? "first" : event.key === "End" ? "last" : null;
  if (step === undefined && !edge) return;
  const radios = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]:not(:disabled):not([aria-disabled="true"])')];
  if (!radios.length) return;
  const current = radios.indexOf(document.activeElement as HTMLElement);
  const next = edge === "first" ? 0 : edge === "last" ? radios.length - 1 : (Math.max(current, 0) + (step ?? 0) + radios.length) % radios.length;
  const target = radios[next];
  if (!target) return;
  event.preventDefault();
  target.focus();
  target.click();
}
