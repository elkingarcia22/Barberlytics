import * as React from "react"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { SectionHeader } from "@/components/utility/SectionHeader"
import { cn } from "@/lib/utils"
import { useT } from "@/i18n"
import type { ThemaCarouselProps } from "./mediaTypes"

/**
 * ThemaCarousel - Enterprise wrapper for shadcn Carousel.
 * Provides a consistent layout with titles, controls, and dot indicators.
 */
export function ThemaCarousel({
  children,
  title,
  description,
  actions,
  showControls = true,
  showDots = false,
  loop = false,
  orientation = "horizontal",
  className,
  contentClassName,
  itemClassName,
  ariaLabel,
}: ThemaCarouselProps) {
  const t = useT()
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  const [count, setCount] = React.useState(0)

  React.useEffect(() => {
    if (!api) return

    setCount(api.scrollSnapList().length)
    setCurrent(api.selectedScrollSnap())

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  const scrollTo = React.useCallback(
    (index: number) => api?.scrollTo(index),
    [api]
  )

  const items = React.Children.toArray(children)

  return (
    <div className={cn("space-y-4", className)}>
      {title && (
        <SectionHeader 
          title={title} 
          description={description} 
          actions={actions} 
        />
      )}

      <Carousel
        setApi={setApi}
        orientation={orientation}
        opts={{
          loop,
          align: "start",
        }}
        className="w-full"
        aria-label={ariaLabel || title}
      >
        <CarouselContent className={contentClassName}>
          {items.map((item, index) => (
            <CarouselItem key={index} className={itemClassName}>
              {item}
            </CarouselItem>
          ))}
        </CarouselContent>

        {showControls && (
          <>
            <CarouselPrevious className="hidden md:inline-flex" />
            <CarouselNext className="hidden md:inline-flex" />
          </>
        )}
      </Carousel>

      {showDots && count > 1 && (
        <div className="flex justify-center gap-1.5 py-2 pointer-coarse:gap-0 pointer-coarse:py-0">
          {/* Con dedo cada punto ocupa 44 px de verdad (la bolita sigue igual): están pegados y una
              zona invisible taparía la del vecino. */}
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
              type="button"
              className="group/dot flex items-center justify-center rounded-full focus-visible:outline-none pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              onClick={() => scrollTo(i)}
              aria-label={t("media.goToSlide", { n: i + 1 })}
              aria-current={i === current ? "true" : undefined}
            >
              <span
                aria-hidden
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-300 group-focus-visible/dot:ring-2 group-focus-visible/dot:ring-primary group-focus-visible/dot:ring-offset-2",
                  i === current
                    ? "w-6 bg-primary"
                    : "w-1.5 bg-muted-foreground/30 group-hover/dot:bg-muted-foreground/50"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
