import * as React from "react"
import type { ToasterProps } from "sonner"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { useCompactViewport } from "@/lib/viewport"

/**
 * Clears the app header (h-14, plus the shell's own p-2 outer padding) with
 * room to spare, so the stack never starts flush against it.
 */
const DEFAULT_TOP_OFFSET_PX = 76

/** El modo lo pone una clase en `<html>`: se lee de ahí y se sigue cuando otro la cambia. */
const currentTheme = (): "light" | "dark" => (document.documentElement.classList.contains("dark") ? "dark" : "light")
const subscribeToTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  return () => observer.disconnect()
}

/**
 * ThemaToaster
 *
 * Wrapper for Sonner notifications following Thema B2B standards. Stacked in
 * the top-right corner, clear of the header, so feedback about what just
 * happened doesn't sit on top of — or get mistaken for — the screen's own
 * bottom action bar. Detects the system theme (light/dark) from
 * documentElement classes.
 *
 * Mounted once, at the app level — a second instance elsewhere would render
 * every toast twice, since both would read the same toast queue. A surface
 * that needs its toasts inside itself (the online booking, shown inside a
 * phone, tablet or monitor frame) mounts its own with an `id` and sends its
 * toasts there with `toasterId`; mounted inside an element with a transform,
 * the stack is positioned against that element instead of the viewport.
 */
export function ThemaToaster({
  id,
  className,
  style,
  position,
  topOffset = DEFAULT_TOP_OFFSET_PX,
}: {
  /** Only toasts sent with this `toasterId` land here; without it, only toasts without one. */
  id?: string
  className?: string
  style?: React.CSSProperties
  /** Where the stack sits. Without it: top-right, and top-center below 1024 px, as in the app. */
  position?: ToasterProps["position"]
  /** Distance in px from the viewport top to the toast stack — enough to
   * clear the app header. */
  topOffset?: number
}) {
  const theme = React.useSyncExternalStore(subscribeToTheme, currentTheme, () => "light" as const)
  // Below 1024 px the web follows the app: centered on top and dismissed upwards, clear of the
  // bottom tab bar and the thumb.
  const compact = useCompactViewport()
  const resolvedPosition = position ?? (compact ? "top-center" : "top-right")

  return (
    <SonnerToaster
      id={id}
      theme={theme}
      position={resolvedPosition}
      offset={{ top: topOffset }}
      mobileOffset={{ top: topOffset, left: 12, right: 12 }}
      swipeDirections={compact ? ["top"] : undefined}
      closeButton
      richColors={false} // Keeping it sober as per Thema rules
      expand={false}
      className={className}
      style={style}
    />
  )
}
