import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"
import { scopeClasses, unscopeClasses } from "@/lib/classScope"

/**
 * The design system adds named elevations (`shadow-card`, `shadow-drawer`, …)
 * on top of Tailwind's numeric scale. Unregistered, tailwind-merge reads those
 * as shadow *colours* and lets a base `shadow-md` survive next to them — so an
 * override silently loses to whichever rule the stylesheet emits last.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      shadow: [{ shadow: ["card", "drawer", "premium", "ai-premium"] }],
      // Sin registrarlo, `cursor-inherit` no reemplazaría a un `cursor-pointer` anterior.
      cursor: [{ cursor: ["inherit"] }],
      // Sin registrarlos, `text-caption` se toma por un color y borra al `text-primary` que va al lado.
      "font-size": [{ text: ["micro", "caption", "label", "ui", "field", "figure", "hero"] }],
      z: [{ z: ["base", "raised", "sticky", "rail", "sidebar", "header", "drawer", "overlay", "dialog", "popover", "toast"] }],
      duration: [{ duration: ["instant", "fast", "moderate", "normal", "slow"] }],
      ease: [{ ease: ["out-expo", "standard", "in-standard"] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return scopeClasses(twMerge(unscopeClasses(clsx(inputs))))
}

/** «lunes 3» → «Lunes 3»: las fechas en español salen en minúscula. */
export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}
