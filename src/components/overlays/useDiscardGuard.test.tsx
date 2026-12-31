import { act, renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type * as React from "react"

import { useDiscardGuard } from "./useDiscardGuard"

/** ¿Está a la vista la pregunta? La lleva `ConfirmDialog` en `open`. */
const isAsking = (dialog: React.ReactNode) => (dialog as React.ReactElement<{ open: boolean }>).props.open

describe("useDiscardGuard", () => {
  it("answers its own question when a second close reaches the form, without losing what was typed", () => {
    const onOpenChange = vi.fn()
    const { result } = renderHook(() => useDiscardGuard(true, onOpenChange))
    act(() => result.current.guard(false))
    expect(isAsking(result.current.dialog)).toBe(true)
    act(() => result.current.guard(false))
    expect(isAsking(result.current.dialog)).toBe(false)
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("does not ask while it is saving", () => {
    const { result } = renderHook(() => useDiscardGuard(true, vi.fn(), true))
    act(() => result.current.guard(false))
    expect(isAsking(result.current.dialog)).toBe(false)
  })
})
