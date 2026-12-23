import { act, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DrawerShell } from "@/components/overlays/DrawerShell"
import { closeOnBack } from "./back-button"

/** El navegador, en chico: guarda los avisos vivos y «atrás» se lo dice al último. */
class FakeCloseWatcher extends EventTarget {
  static live: FakeCloseWatcher[] = []
  constructor() {
    super()
    FakeCloseWatcher.live.push(this)
  }
  destroy() {
    FakeCloseWatcher.live = FakeCloseWatcher.live.filter((item) => item !== this)
  }
}
function pressBack({ preventable = true } = {}) {
  const top = FakeCloseWatcher.live.at(-1)
  if (!top) return
  if (!top.dispatchEvent(new Event("cancel", { cancelable: preventable }))) return
  top.destroy()
  top.dispatchEvent(new Event("close"))
}

function mockViewport(compact: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) => ({ matches: query.includes("max-width") ? compact : !compact, media: query, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList,
  )
}

describe("the phone's back button", () => {
  beforeEach(() => {
    FakeCloseWatcher.live = []
    vi.stubGlobal("CloseWatcher", FakeCloseWatcher)
  })
  afterEach(async () => {
    // Un «atrás» vale hasta el turno siguiente: que no se cuele en la otra prueba.
    await new Promise((resolve) => window.setTimeout(resolve))
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("closes the window through its own close, and lets go when it leaves", () => {
    mockViewport(true)
    const onOpenChange = vi.fn()
    const { unmount } = render(<DrawerShell open onOpenChange={onOpenChange} title="Ana">x</DrawerShell>)
    act(() => pressBack())
    expect(onOpenChange).toHaveBeenCalledWith(false)
    unmount()
    expect(FakeCloseWatcher.live).toHaveLength(0)
  })

  it("asks before discarding and keeps listening while the form stays open", async () => {
    mockViewport(true)
    const onOpenChange = vi.fn()
    render(<DrawerShell open onOpenChange={onOpenChange} title="Nuevo gasto" confirmDiscard>x</DrawerShell>)
    act(() => pressBack({ preventable: false }))
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument()
    expect(onOpenChange).not.toHaveBeenCalled()
    await waitFor(() => expect(FakeCloseWatcher.live).toHaveLength(2))
  })

  it("closes only the top window when the browser groups several in one press", async () => {
    mockViewport(true)
    const onEscape = vi.fn()
    document.addEventListener("keydown", onEscape)
    const below = document.body.appendChild(document.createElement("div"))
    const above = document.body.appendChild(document.createElement("div"))
    const release = [closeOnBack(below), closeOnBack(above)]
    pressBack({ preventable: false })
    pressBack({ preventable: false })
    expect(onEscape).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(FakeCloseWatcher.live).toHaveLength(2))
    release.forEach((stop) => stop())
    document.removeEventListener("keydown", onEscape)
  })

  it("does nothing on a wide screen or where the browser has no CloseWatcher", () => {
    mockViewport(false)
    render(<DrawerShell open onOpenChange={() => {}} title="Ana">x</DrawerShell>)
    expect(FakeCloseWatcher.live).toHaveLength(0)
    vi.stubGlobal("CloseWatcher", undefined)
    expect(() => closeOnBack(document.createElement("div"))()).not.toThrow()
  })
})
