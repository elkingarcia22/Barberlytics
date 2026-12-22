import { afterEach, describe, expect, it, vi } from "vitest"

import { formatPeriodLabel, periodRange, shiftPeriod, toIsoDate } from "./periodRange"

describe("periodRange", () => {
  const zone = process.env.TZ
  afterEach(() => {
    process.env.TZ = zone
    vi.unstubAllGlobals()
  })

  it("no se salta ni repite un día cuando cambia la hora", () => {
    process.env.TZ = "America/New_York"
    // El 1 nov 2026 dura 25 horas; el 8 mar 2026, 23.
    expect(toIsoDate(shiftPeriod(new Date(2026, 10, 1), "day", 1))).toBe("2026-11-02")
    expect(toIsoDate(shiftPeriod(new Date(2026, 2, 9), "day", -1))).toBe("2026-03-08")
    const { from, to } = periodRange(new Date(2026, 10, 3), "week")
    expect([toIsoDate(from), toIsoDate(to)]).toEqual(["2026-11-02", "2026-11-08"])
    expect(toIsoDate(periodRange(new Date(2026, 9, 28), "week").to)).toBe("2026-11-01")
  })

  it("escribe la semana aunque el motor no traiga formatRange, como el del teléfono", () => {
    const Real = Intl.DateTimeFormat
    vi.stubGlobal("Intl", {
      ...Intl,
      DateTimeFormat: function (locale: string, options: Intl.DateTimeFormatOptions) {
        return { format: (date: Date) => new Real(locale, options).format(date) }
      },
    })
    expect(formatPeriodLabel(new Date(2026, 11, 23), "week", "es-CO")).toMatch(/^21.*dic.* – 27.*dic.*2026$/)
  })
})
