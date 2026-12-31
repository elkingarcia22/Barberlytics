import * as React from "react"
import type { UseEmblaCarouselType } from "embla-carousel-react"

type CarouselApi = UseEmblaCarouselType[1]

/** Un dato del carrusel, al día cuando se desliza o cuando se vuelve a medir. `read` devuelve un valor simple. */
export function useCarouselState<T extends string | number | boolean>(api: CarouselApi, read: (api: NonNullable<CarouselApi>) => T, before: T): T {
  const subscribe = React.useCallback(
    (onChange: () => void) => {
      api?.on("reInit", onChange).on("select", onChange)
      return () => {
        api?.off("reInit", onChange).off("select", onChange)
      }
    },
    [api]
  )
  return React.useSyncExternalStore(subscribe, () => (api ? read(api) : before), () => before)
}
