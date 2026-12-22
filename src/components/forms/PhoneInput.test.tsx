import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, test, vi } from "vitest"

import { PhoneInput } from "./PhoneInput"

describe("PhoneInput", () => {
  test.each([
    ["300 123 4567", "+573001234567"],
    ["+57 300 123 4567", "+573001234567"],
    ["57 3001234567", "+573001234567"],
    ["+52 55 1234 5678", "+525512345678"],
  ])("al pegar «%s» entrega %s", (pasted, expected) => {
    const onValueChange = vi.fn()
    render(<PhoneInput value="" onValueChange={onValueChange} aria-label="Celular" />)
    fireEvent.change(screen.getByLabelText("Celular"), { target: { value: pasted } })
    expect(onValueChange).toHaveBeenLastCalledWith(expected)
  })
})
