import { act, render } from "@testing-library/react"
import { toast } from "sonner"
import { afterEach, describe, expect, it, vi } from "vitest"

import { ThemaToaster } from "./ThemaToaster"

function mockViewport(compact: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({
        matches: query.includes("max-width") ? compact : !compact,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
      }) as MediaQueryList,
  )
}

async function stackPosition() {
  act(() => {
    toast("Guardado")
  })
  await vi.waitFor(() => expect(document.querySelector("[data-sonner-toaster]")).not.toBeNull())
  const stack = document.querySelector("[data-sonner-toaster]") as HTMLElement
  return `${stack.dataset.yPosition}-${stack.dataset.xPosition}`
}

afterEach(() => {
  vi.restoreAllMocks()
  toast.dismiss()
})

describe("ThemaToaster", () => {
  it("sits top-right on a wide screen", async () => {
    mockViewport(false)
    render(<ThemaToaster />)
    expect(await stackPosition()).toBe("top-right")
  })

  it("moves to the top center below 1024 px, like the app", async () => {
    mockViewport(true)
    render(<ThemaToaster />)
    expect(await stackPosition()).toBe("top-center")
  })

  it("keeps an explicit position", async () => {
    mockViewport(true)
    render(<ThemaToaster position="bottom-left" />)
    expect(await stackPosition()).toBe("bottom-left")
  })
})
