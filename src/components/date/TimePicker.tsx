import * as React from "react";
import { Clock } from "@/icons/glyphs/Clock";
import { useLocale } from "@/i18n";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { formatTime, isTimeAllowed, isTimeValue, parseTimeText, timeOptions, timeToMinutes, type TimeLimits } from "./timeUtils";

const DEFAULT_STEP = 30;

export interface TimePickerProps extends TimeLimits {
  /** La hora elegida, «HH:mm» de 24 horas. Vacía si no hay. */
  value?: string | null;
  /** Recibe «HH:mm», o la cadena vacía al borrarla con `clearable`. */
  onChange: (value: string) => void;
  /** Cada cuántos minutos hay una hora en la lista. Escribiendo se puede poner cualquiera. */
  step?: number;
  /** Deja borrar la hora. Sin él, un campo vacío recupera la que tenía. */
  clearable?: boolean;
  placeholder?: string;
  /** `sm` mide 32 px, para filas de tabla y horarios por día. */
  size?: "sm" | "default";
  disabled?: boolean;
  className?: string;
  /** Lo pone `Field` para enlazar su etiqueta. */
  id?: string;
  /** El nombre del campo cuando no va dentro de un `Field`. */
  "aria-label"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  "aria-describedby"?: string;
  "data-testid"?: string;
}

/**
 * Elegir una hora escribiéndola («930», «9:30 pm») o de la lista. Por fuera se lee como la escribe el idioma; por
 * dentro siempre es «HH:mm». Lo que no se entiende o no se puede elegir no se guarda: al salir vuelve la de antes.
 */
export function TimePicker({ value, onChange, step = DEFAULT_STEP, min, max, isTimeDisabled, clearable = false, placeholder, size = "default", disabled = false, className, id, "data-testid": testId, ...aria }: TimePickerProps) {
  const { current, t } = useLocale();
  const listId = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  /** Lo escrito sin confirmar; `null` cuando el campo muestra la hora guardada. */
  const [draft, setDraft] = React.useState<string | null>(null);
  const [moved, setMoved] = React.useState<string | null>(null);

  const limits: TimeLimits = { min, max, isTimeDisabled };
  const saved = isTimeValue(value) ? value : "";
  const typed = draft === null ? null : parseTimeText(draft);
  const typedAllowed = typed !== null && isTimeAllowed(typed, limits);
  // La hora guardada y la escrita pueden no caer en un paso: se ofrecen igual.
  const options = [...new Set([...timeOptions(step, min, max), ...(saved ? [saved] : []), ...(typedAllowed ? [typed] : [])])].sort();
  const selectable = options.filter((option) => isTimeAllowed(option, limits));
  const active = moved ?? (typedAllowed ? typed : draft === null && selectable.includes(saved) ? saved : null);
  const optionId = (option: string) => `${listId}-${option.replace(":", "")}`;

  const close = () => {
    setOpen(false);
    setMoved(null);
  };
  const pick = (next: string) => {
    setDraft(null);
    close();
    if (next !== saved) onChange(next);
  };
  const settle = () => {
    if (draft === null) return close();
    if (draft.trim() === "") return pick(clearable ? "" : saved);
    pick(typedAllowed ? typed : saved);
  };
  const move = (direction: 1 | -1) => {
    if (selectable.length === 0) return;
    if (!open) return setOpen(true);
    const index = active === null ? -1 : selectable.indexOf(active);
    if (index >= 0) return setMoved(selectable[Math.min(selectable.length - 1, Math.max(0, index + direction))]);
    setMoved(direction === 1 ? selectable[0] : selectable[selectable.length - 1]);
  };
  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      move(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && (open || draft !== null)) {
      // Confirma la hora; no envía el formulario.
      event.preventDefault();
      if (moved !== null) pick(moved);
      else settle();
    } else if (event.key === "Escape" && (open || draft !== null)) {
      event.preventDefault();
      event.stopPropagation();
      setDraft(null);
      close();
    }
  };

  // Al abrir se ve la elegida; sin ninguna, la lista empieza por arriba.
  const scrollTarget = active ?? nearest(selectable, saved);

  return (
    <Popover open={open && !disabled} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <PopoverAnchor asChild>
        <div ref={boxRef} className={cn("relative w-full", className)}>
          <Input
            {...aria}
            ref={inputRef}
            id={id}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-activedescendant={open && active !== null ? optionId(active) : undefined}
            disabled={disabled}
            placeholder={placeholder ?? t("time.placeholder")}
            value={draft ?? (saved ? formatTime(saved, current.intl) : "")}
            data-testid={testId}
            onClick={() => setOpen(true)}
            onFocus={(event) => event.target.select()}
            onChange={(event) => {
              setDraft(event.target.value);
              setMoved(null);
              setOpen(true);
            }}
            onBlur={settle}
            onKeyDown={onKeyDown}
            className={cn("tabular-nums", size === "sm" ? "h-8 px-2.5 py-1 pr-8" : "pr-10")}
          />
          {/* Con el dedo abre la lista sin sacar el teclado. El tabulador ya pasa por el campo. */}
          <button
            type="button"
            tabIndex={-1}
            disabled={disabled}
            aria-label={t("time.openList")}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => (open ? close() : setOpen(true))}
            className={cn("absolute inset-y-0 right-0 flex items-center justify-center rounded-md text-text-muted transition-colors hover:text-text-primary disabled:pointer-events-none disabled:opacity-50", size === "sm" ? "w-8" : "w-10")}
          >
            <Clock className="size-4" aria-hidden />
          </button>
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] min-w-32 gap-0 p-1"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if (boxRef.current?.contains(event.target as Node)) event.preventDefault();
        }}
        // La lista no le quita el foco al campo: si no, al tocar una hora se confirmaría antes lo escrito.
        onMouseDown={(event) => event.preventDefault()}
      >
        {draft !== null && draft.trim() !== "" && !typedAllowed && (
          <p role="status" className="px-2 py-1.5 text-xs text-text-muted">
            {t(typed === null ? "time.notUnderstood" : "time.notAvailable")}
          </p>
        )}
        <ul id={listId} role="listbox" aria-label={aria["aria-label"] ?? t("time.list")} className="max-h-60 overflow-y-auto overscroll-contain">
          {options.map((option) => {
            const allowed = isTimeAllowed(option, limits);
            return (
              <li
                key={option}
                id={optionId(option)}
                ref={option === scrollTarget ? scrollTo : undefined}
                role="option"
                aria-selected={option === saved}
                aria-disabled={!allowed || undefined}
                onClick={() => allowed && pick(option)}
                className={cn(
                  "cursor-pointer rounded-md px-2 py-1.5 text-sm tabular-nums text-text-primary hover:bg-surface-muted",
                  option === saved && "font-semibold text-primary",
                  option === active && "bg-primary/10",
                  !allowed && "cursor-not-allowed text-text-muted line-through opacity-60 hover:bg-transparent"
                )}
              >
                {formatTime(option, current.intl)}
              </li>
            );
          })}
          {options.length === 0 && <li className="px-2 py-1.5 text-sm text-text-muted">{t("time.none")}</li>}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

const scrollTo = (node: HTMLLIElement | null) => node?.scrollIntoView?.({ block: "nearest" });

/** La opción más cercana a una hora que no se puede elegir, para abrir la lista por ahí. */
function nearest(options: readonly string[], value: string): string | null {
  const target = timeToMinutes(value);
  if (target === null) return null;
  return options.find((option) => (timeToMinutes(option) ?? 0) >= target) ?? options[options.length - 1] ?? null;
}
