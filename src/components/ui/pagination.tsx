import * as React from "react"

import { cn } from "@/lib/utils"
import { useT } from "@/i18n"
import { Button } from "@/components/ui/button"
import { ChevronLeftIcon } from "@/icons/glyphs/ChevronLeftIcon";
import { ChevronRightIcon } from "@/icons/glyphs/ChevronRightIcon";
import { MoreHorizontalIcon } from "@/icons/glyphs/MoreHorizontalIcon";

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  const t = useT()
  return (
    <nav
      aria-label={t("pagination.label")}
      data-slot="pagination"
      /* La página activa ya se distingue por su variante outline; sin esto, el
         acabado premium le añadiría encima un segundo relleno. */
      data-nav-plain
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-0.5", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      asChild
      variant={isActive ? "outline" : "ghost"}
      size={size}
      className={cn(className)}
    >
      <a
        aria-current={isActive ? "page" : undefined}
        data-slot="pagination-link"
        data-active={isActive}
        {...props}
      />
    </Button>
  )
}

function PaginationPrevious({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const t = useT()
  return (
    <PaginationLink
      aria-label={text ?? t("pagination.previous")}
      size="default"
      className={cn("pl-1.5", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" />
      <span className="hidden sm:block">{text ?? t("pagination.previous")}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const t = useT()
  return (
    <PaginationLink
      aria-label={text ?? t("pagination.next")}
      size="default"
      className={cn("pr-1.5", className)}
      {...props}
    >
      <span className="hidden sm:block">{text ?? t("pagination.next")}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  const t = useT()
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-8 items-center justify-center [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon aria-hidden
      />
      <span className="sr-only">{t("pagination.morePages")}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
