import * as React from "react";
import { Command as CommandPrimitive } from "cmdk";
import { Button } from "@/components/ui/button";
import { Command } from "@/components/ui/command";
import { Kbd } from "@/components/ui/kbd";
import { useT } from "@/i18n";
import { Search } from "@/icons/glyphs/Search";
import { X } from "@/icons/glyphs/X";
import { cn } from "@/lib/utils";
import { claimGlobalSearch } from "./searchOpener";

/** Lo que necesitan los resultados bajo el campo; con menos, la página sube hasta dejarlo arriba. */
const ROOM_BELOW = 440;
const COMPACT_WIDTH = 1024;

interface InlineSearchProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  query: string;
  onQueryChange: (query: string) => void;
  label: string;
  idleHint?: React.ReactNode;
  hasShortcut: boolean;
  marked: string;
  onMark: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  className?: string;
  /** Las pestañas y los resultados: los mismos de la ventana. */
  children: React.ReactNode;
}

/**
 * La búsqueda general en la propia página. El campo es la parte de arriba de una superficie que crece hacia abajo con
 * los resultados, por encima de lo que siga: nada se mueve de sitio y no se abre ninguna ventana.
 */
export function InlineSearch({ open, onOpen, onClose, query, onQueryChange, label, idleHint, hasShortcut, marked, onMark, onKeyDown, className, children }: InlineSearchProps) {
  const t = useT();
  const root = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);

  const makeRoom = () => {
    const box = root.current;
    if (!box) return;
    // En el teléfono sube siempre: el teclado se queda con la mitad de abajo.
    const hasKeyboard = window.innerWidth < COMPACT_WIDTH;
    if (!hasKeyboard && window.innerHeight - box.getBoundingClientRect().bottom >= ROOM_BELOW) return;
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollIntoView({ block: "start", behavior: isCalm ? "auto" : "smooth" });
  };

  const start = () => {
    if (!open) makeRoom();
    onOpen();
  };

  // ⌘K también la cierra. El campo puede tener el foco y estar cerrado, tras tocar fuera: entonces se abre.
  const toggle = React.useEffectEvent((canClose: boolean) => {
    if (open && canClose) {
      onClose();
      input.current?.blur();
      return;
    }
    input.current?.focus();
    start();
  });
  React.useEffect(() => {
    if (!hasShortcut) return;
    const release = claimGlobalSearch(() => toggle(false));
    const onKey = (event: KeyboardEvent) => {
      const isInField = event.target instanceof Element && event.target.closest("input, textarea, [contenteditable], [role=dialog]") !== null;
      const isCommandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (!isCommandK && (event.key !== "/" || isInField)) return;
      event.preventDefault();
      toggle(isCommandK);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      release();
      window.removeEventListener("keydown", onKey);
    };
  }, [hasShortcut]);

  // Tocar fuera la cierra; lo escrito se queda.
  const close = React.useEffectEvent(onClose);
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Escape borra lo escrito y, ya vacío, cierra.
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "Escape") {
      if (!open && event.target === input.current && event.key !== "Tab" && event.key !== "Shift") start();
      if (open) onKeyDown(event);
      return;
    }
    if (!open) return;
    event.preventDefault();
    if (query) onQueryChange("");
    else {
      onClose();
      input.current?.blur();
    }
  };

  const showsHint = !open && !query && Boolean(idleHint);
  return (
    // La caja guarda el sitio del campo cerrado: la superficie crece por encima de la página sin empujarla.
    <div ref={root} data-global-search data-inline className="relative h-16 w-full scroll-mt-24 text-left sm:h-[72px]">
      <Command
        shouldFilter={false}
        loop
        label={label}
        value={marked}
        onValueChange={onMark}
        onKeyDown={handleKeyDown}
        onBlur={(event) => {
          // Sin destino es un clic dentro o cambiar de pestaña del navegador: ahí no se cierra.
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onClose();
        }}
        data-open={open}
        className={cn("absolute inset-x-0 top-0 z-rail h-auto rounded-[2rem] bg-card p-0 sm:rounded-[2.25rem]", className)}
      >
        <div className="relative flex h-16 shrink-0 cursor-text items-center gap-3 pl-6 pr-4 sm:h-[72px]" onClick={() => input.current?.focus()}>
          <Search className="size-5 shrink-0 text-text-muted" />
          <div className="relative min-w-0 flex-1">
            {showsHint && (
              <span aria-hidden className="pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-nowrap text-lg text-text-muted sm:text-xl">
                {idleHint}
              </span>
            )}
            <CommandPrimitive.Input
              ref={input}
              value={query}
              onValueChange={(next) => {
                onQueryChange(next);
                start();
              }}
              onFocus={start}
              onClick={start}
              placeholder={showsHint ? undefined : label}
              className="w-full bg-transparent text-lg text-text-primary outline-none placeholder:text-text-muted sm:text-xl"
            />
          </div>
          {query ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("common.clear")}
              onClick={() => {
                onQueryChange("");
                input.current?.focus();
              }}
            >
              <X className="size-4" />
            </Button>
          ) : (
            (open || hasShortcut) && <Kbd className="mr-2 hidden sm:inline-flex">{open ? "esc" : "⌘K"}</Kbd>
          )}
        </div>
        {open && (
          // El foco no sale del campo al tocar un resultado: se sigue escribiendo y moviéndose con las flechas.
          <div className="border-t border-border/60 duration-moderate animate-in fade-in motion-reduce:animate-none" onMouseDown={(event) => event.preventDefault()}>
            {children}
          </div>
        )}
      </Command>
    </div>
  );
}
