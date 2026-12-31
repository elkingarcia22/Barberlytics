import * as React from "react";
import type { ScheduleDrop, ScheduleDropValidator, ScheduleEvent } from "./scheduleTypes";
import { atMinutes, clamp, eventMinutes, minutesOfDay, snapMinutes } from "./scheduleUtils";
import { edgeStep, GRID_EDGE_PX, isTouch, TOUCH_HOLD_MS, TOUCH_SLOP_PX } from "./dragGesture";

/**
 * El arrastre de una tarjeta dentro de la rejilla: moverla a otra hora o a
 * otra columna, o estirarla desde el borde de abajo (dura más) o desde el de
 * arriba (empieza antes). El gesto se sigue desde la ventana, así no se pierde
 * aunque el cursor salga de la tarjeta o la rejilla se desplace debajo.
 *
 * Con el dedo hay que dejar pulsado un momento: un toque corto sigue
 * abriendo la cita y deslizar sigue desplazando la agenda. Al soltar sin
 * mover se abren sus acciones (`onHold`) o, si no tiene, queda en edición
 * (`editingId`), con sus dos asas a la vista para estirarla con el dedo;
 * tocar fuera la deja como estaba.
 *
 * Cerca de un borde la rejilla se desplaza sola, para llegar a una hora o a
 * una columna que no se ve.
 */

export type DragMode = "move" | "resize" | "resize-start";

export interface DragPreview {
  mode: DragMode;
  eventId: string;
  resourceId: string;
  startMin: number;
  endMin: number;
  /** Por qué ahí no se puede soltar, si no se puede. */
  reason: string | null;
  /** Se lleva sobre una zona de fuera de la rejilla (`data-schedule-dropzone`). */
  zone: string | null;
}

interface DragOrigin {
  mode: DragMode;
  event: ScheduleEvent;
  pointerId: number;
  target: Element;
  clientX: number;
  clientY: number;
  /** En qué minuto de la rejilla se agarró: de ahí sale cuánto se movió, aunque se desplace. */
  grabMin: number;
  startMin: number;
  endMin: number;
  active: boolean;
  /** Se activó dejando pulsado: soltar sin mover la deja en edición. */
  held: boolean;
  moved: boolean;
}

export interface UseScheduleDragOptions {
  /** El cuerpo de la rejilla (columnas sin cabecera): de su alto salen los minutos por píxel. */
  bodyRef: React.RefObject<HTMLElement | null>;
  /** La región con scroll: se desplaza sola al acercarse a un borde. */
  scrollRef?: React.RefObject<HTMLElement | null>;
  day: Date;
  /** El día de una columna cuando no es el de la rejilla (la semana de una persona): la fecha al soltar es la suya. */
  dayOf?: (resourceId: string) => Date;
  dayStart: number;
  dayEnd: number;
  /** De a cuántos minutos se mueve y se estira. */
  step: number;
  onMove?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  onResize?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  /** Decide si un destino vale; mientras se arrastra se enseña el motivo y al soltar no se mueve. */
  validate?: ScheduleDropValidator;
  /** Se soltó en un sitio que no vale. */
  onRejected?: (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => void;
  /** Se soltó sobre una zona de fuera de la rejilla. Sin él, fuera de la rejilla no hay destino. */
  onDropOut?: (event: ScheduleEvent, zone: string) => void;
  /** Se soltó en la rejilla algo que venía de fuera (`dropIn`). */
  onDropIn?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  /** Se dejó pulsada con el dedo y se soltó sin moverla. `true` si abrió algo; si no, queda en edición. */
  onHold?: (event: ScheduleEvent, card: Element, x: number, y: number) => boolean;
}

/**
 * Lo que la rejilla le presta a quien arrastra algo hacia ella desde fuera (`useScheduleCarry`): enseñar dónde
 * caería, soltarlo y olvidarlo. El `event` no está en la agenda: solo dice qué es y cuánto dura.
 */
export interface ScheduleDropIn {
  over: (event: ScheduleEvent, x: number, y: number) => void;
  drop: (event: ScheduleEvent, x: number, y: number) => void;
  leave: () => void;
}

/** Cuántos píxeles hay que moverse antes de que un clic pase a ser arrastre. */
const DRAG_THRESHOLD_PX = 4;

/** La zona de fuera de la rejilla que hay bajo el puntero. */
const zoneAt = (x: number, y: number): HTMLElement | null =>
  (typeof document.elementFromPoint === "function" ? document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-schedule-dropzone]") : null) ?? null;

export function useScheduleDrag(options: UseScheduleDragOptions) {
  const latest = React.useRef(options);
  React.useLayoutEffect(() => {
    latest.current = options;
  });
  const suppressClick = React.useRef(false);
  const stop = React.useRef<(() => void) | null>(null);
  const [preview, setPreview] = React.useState<DragPreview | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const latestEditing = React.useRef(editingId);
  React.useLayoutEffect(() => {
    latestEditing.current = editingId;
  });

  // Si la rejilla se desmonta a mitad del gesto, no quedan escuchas ni desplazamiento.
  React.useEffect(() => () => stop.current?.(), []);

  // Tocar fuera de la tarjeta en edición la deja como estaba, sin agendar en el hueco que se tocó.
  React.useEffect(() => {
    if (!editingId) return;
    const leave = (event: PointerEvent) => {
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-schedule-event]") : null;
      if (card?.dataset.scheduleEvent === editingId) return;
      setEditingId(null);
      suppressClick.current = true;
      window.addEventListener("click", () => window.setTimeout(() => (suppressClick.current = false), 0), { once: true });
    };
    const escape = (event: KeyboardEvent) => event.key === "Escape" && setEditingId(null);
    window.addEventListener("pointerdown", leave, true);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pointerdown", leave, true);
      window.removeEventListener("keydown", escape);
    };
  }, [editingId]);

  const minuteAt = (clientY: number): number => {
    const { bodyRef, dayStart, dayEnd } = latest.current;
    const rect = bodyRef.current?.getBoundingClientRect();
    const pxPerMinute = rect && rect.height > 0 ? rect.height / (dayEnd - dayStart) : 1;
    return (clientY - (rect?.top ?? 0)) / pxPerMinute;
  };

  const resourceAt = (clientX: number, fallback: string): string => {
    for (const column of latest.current.bodyRef.current?.querySelectorAll<HTMLElement>("[data-resource-id]") ?? []) {
      const rect = column.getBoundingClientRect();
      if (clientX >= rect.left && clientX < rect.right) return column.dataset.resourceId ?? fallback;
    }
    return fallback;
  };

  const toDrop = (resourceId: string, startMin: number, endMin: number): ScheduleDrop => {
    const { day, dayOf } = latest.current;
    const target = dayOf?.(resourceId) ?? day;
    return { resourceId, start: atMinutes(target, startMin), end: atMinutes(target, endMin) };
  };

  const compute = (current: DragOrigin, clientX: number, clientY: number): DragPreview => {
    const { dayStart, dayEnd, step, validate, onDropOut } = latest.current;
    const { event, mode } = current;
    const delta = minuteAt(clientY) - current.grabMin;
    // Menos de medio paso es no haberla movido: una cita a las 10:50 no salta a las 10:45 al rozarla.
    const snapped = (minute: number): number => (Math.abs(delta) < step / 2 ? minute : snapMinutes(minute + delta, step));
    const duration = current.endMin - current.startMin;
    const at = (resourceId: string, startMin: number, endMin: number): DragPreview => ({
      mode,
      eventId: event.id,
      resourceId,
      startMin,
      endMin,
      zone: null,
      reason: validate?.(event, toDrop(resourceId, startMin, endMin)) ?? null,
    });
    if (mode === "resize") return at(event.resourceId, current.startMin, clamp(snapped(current.endMin), current.startMin + Math.min(step, duration), dayEnd));
    if (mode === "resize-start") return at(event.resourceId, clamp(snapped(current.startMin), dayStart, current.endMin - Math.min(step, duration)), current.endMin);
    const zone = (onDropOut && event.kind !== "block" && zoneAt(clientX, clientY)?.dataset.scheduleDropzone) || null;
    if (zone) return { mode, eventId: event.id, resourceId: event.resourceId, startMin: current.startMin, endMin: current.endMin, reason: null, zone };
    const startMin = clamp(snapped(current.startMin), dayStart, Math.max(dayStart, dayEnd - duration));
    return at(resourceAt(clientX, event.resourceId), startMin, startMin + duration);
  };

  const begin = (event: ScheduleEvent, mode: DragMode, down: React.PointerEvent<HTMLElement>) => {
    const { onMove, onResize, onHold } = latest.current;
    const canDrag = mode === "move" ? Boolean(onMove) : Boolean(onResize);
    const touch = isTouch(down.pointerType);
    // Con el dedo, una tarjeta que no se mueve de sitio (solo se estira, o ya está cobrada) también se deja pulsar.
    const canHold = touch && Boolean(onHold || (onResize && !event.locked));
    if (!((canDrag && !event.locked) || canHold) || event.ghost || down.button !== 0) return;
    const isFixed = mode === "move" && (!onMove || Boolean(event.locked));
    stop.current?.();
    const startMin = minutesOfDay(event.start);
    const current: DragOrigin = {
      mode,
      event,
      pointerId: down.pointerId,
      target: down.currentTarget,
      clientX: down.clientX,
      clientY: down.clientY,
      grabMin: minuteAt(down.clientY),
      startMin,
      endMin: startMin + eventMinutes(event),
      active: false,
      held: false,
      moved: false,
    };
    let last = { x: down.clientX, y: down.clientY };
    let frame = 0;
    let hold = 0;

    let marked: HTMLElement | null = null;
    // La zona de fuera sabe que le van a soltar algo: se pinta con `data-[schedule-over]:`.
    const mark = (zone: HTMLElement | null) => {
      if (zone === marked) return;
      marked?.removeAttribute("data-schedule-over");
      zone?.setAttribute("data-schedule-over", "");
      marked = zone;
    };
    const show = () => {
      const next = compute(current, last.x, last.y);
      mark(next.zone ? zoneAt(last.x, last.y) : null);
      setPreview(next);
    };
    const autoScroll = () => {
      const node = latest.current.scrollRef?.current;
      const body = latest.current.bodyRef.current;
      if (node && body && current.active) {
        const rect = node.getBoundingClientRect();
        // La cabecera y la columna de horas tapan su sitio: el borde empieza después de ellas.
        const x = current.mode === "move" ? edgeStep(last.x, rect.left + body.offsetLeft, rect.right) : 0;
        const y = edgeStep(last.y, rect.top + body.offsetTop, rect.bottom);
        // Fuera de la rejilla (hacia el panel de al lado) no se desplaza: va a otra parte.
        const inside = last.x > rect.left - GRID_EDGE_PX && last.x < rect.right && last.y > rect.top - GRID_EDGE_PX && last.y < rect.bottom + GRID_EDGE_PX;
        if (current.moved && inside && (x || y)) {
          const before = node.scrollTop + node.scrollLeft;
          node.scrollBy(x, y);
          if (node.scrollTop + node.scrollLeft !== before) show();
        }
      }
      frame = requestAnimationFrame(autoScroll);
    };
    const activate = () => {
      current.active = true;
      frame = requestAnimationFrame(autoScroll);
      show();
    };

    const cleanup = () => {
      window.clearTimeout(hold);
      cancelAnimationFrame(frame);
      mark(null);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("contextmenu", onContextMenu, true);
      stop.current = null;
      setPreview(null);
    };
    const onPointerMove = (move: PointerEvent) => {
      if (move.pointerId !== current.pointerId) return;
      last = { x: move.clientX, y: move.clientY };
      const travelled = Math.hypot(move.clientX - current.clientX, move.clientY - current.clientY);
      if (!current.active) {
        if (touch) {
          // Se movió antes de tiempo: era para desplazar la agenda.
          if (travelled > TOUCH_SLOP_PX) cleanup();
          return;
        }
        if (travelled < DRAG_THRESHOLD_PX) return;
        current.moved = true;
        activate();
        try {
          current.target.setPointerCapture?.(current.pointerId);
        } catch {
          // El puntero ya se soltó: el gesto termina en su `pointerup`.
        }
      }
      // El dedo tiembla más que el ratón: un roce mientras se deja pulsada no es moverla.
      if (travelled >= (current.held ? TOUCH_SLOP_PX : DRAG_THRESHOLD_PX)) current.moved = true;
      if (isFixed || (current.held && !current.moved)) return;
      move.preventDefault();
      show();
    };
    const onPointerUp = (up: PointerEvent) => {
      if (up.pointerId !== current.pointerId) return;
      const { active, held, moved } = current;
      const result = active && moved && up.type !== "pointercancel" ? compute(current, up.clientX, up.clientY) : null;
      cleanup();
      if (!active || !(held || moved)) return;
      // El clic que sigue a un arrastre no debe abrir la tarjeta.
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 0);
      if (held && !moved && up.type !== "pointercancel") {
        if (latest.current.onHold?.(event, current.target, up.clientX, up.clientY)) return;
        if (latest.current.onResize && !event.locked) setEditingId(event.id);
        return;
      }
      if (!result || isFixed) return;
      if (result.zone) {
        setEditingId(null);
        latest.current.onDropOut?.(event, result.zone);
        return;
      }
      if (result.resourceId === event.resourceId && result.startMin === current.startMin && result.endMin === current.endMin) return;
      const drop = toDrop(result.resourceId, result.startMin, result.endMin);
      if (result.reason) {
        latest.current.onRejected?.(event, drop, result.reason);
        return;
      }
      if (mode === "move") latest.current.onMove?.(event, drop);
      else latest.current.onResize?.(event, drop);
    };
    // Escape a mitad del gesto lo anula.
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape" || !current.active) return;
      key.stopPropagation();
      cleanup();
      suppressClick.current = true;
      window.addEventListener("pointerup", () => window.setTimeout(() => (suppressClick.current = false), 0), { once: true });
    };
    // Con la tarjeta tomada, el dedo la mueve a ella y no a la agenda ni al día.
    const onTouchMove = (move: TouchEvent) => {
      if (current.active && move.cancelable) move.preventDefault();
    };
    const onTouchEnd = (end: TouchEvent) => {
      if (!(current.held || current.moved)) return;
      if (end.cancelable) end.preventDefault();
      end.stopPropagation();
    };
    const onContextMenu = (menu: Event) => {
      if (!touch) return;
      menu.preventDefault();
      menu.stopPropagation();
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("keydown", onKey, true);
    if (touch) {
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      // En captura: deslizar de lado para pasar de día no debe oír el final de este gesto. Llega después de
      // `pointerup`, así que se quita sola y no en `cleanup`.
      window.addEventListener("touchend", onTouchEnd, { capture: true, passive: false, once: true });
      window.addEventListener("contextmenu", onContextMenu, true);
      // El asa a la vista ya dice qué se hace: no hay que esperar.
      const immediate = mode !== "move" || latestEditing.current === event.id;
      const take = () => {
        current.held = !immediate;
        navigator.vibrate?.(10);
        activate();
      };
      if (immediate) take();
      else hold = window.setTimeout(take, TOUCH_HOLD_MS);
    }
    stop.current = cleanup;
  };

  /** Dónde caería algo que viene de fuera: el puntero marca la hora de inicio. Fuera de las columnas, en ninguna parte. */
  const landing = (event: ScheduleEvent, x: number, y: number): DragPreview | null => {
    const { scrollRef, bodyRef, dayStart, dayEnd, step, validate } = latest.current;
    const view = scrollRef?.current?.getBoundingClientRect();
    const body = bodyRef.current;
    if (!view || !body || x < view.left + body.offsetLeft || x > view.right || y < view.top + body.offsetTop || y > view.bottom) return null;
    const resourceId = resourceAt(x, "");
    if (!resourceId) return null;
    const duration = eventMinutes(event);
    const startMin = clamp(snapMinutes(dayStart + minuteAt(y), step), dayStart, Math.max(dayStart, dayEnd - duration));
    const endMin = startMin + duration;
    return { mode: "move", eventId: event.id, resourceId, startMin, endMin, zone: null, reason: validate?.(event, toDrop(resourceId, startMin, endMin)) ?? null };
  };
  const carry = React.useRef<{ event: ScheduleEvent; x: number; y: number; frame: number } | null>(null);
  const carried = {
    over: (event: ScheduleEvent, x: number, y: number) => {
      if (carry.current) {
        Object.assign(carry.current, { event, x, y });
      } else {
        const state = { event, x, y, frame: 0 };
        carry.current = state;
        // Quieto junto a un borde, la rejilla sigue avanzando.
        const follow = () => {
          const node = latest.current.scrollRef?.current;
          const body = latest.current.bodyRef.current;
          if (node && body && landing(state.event, state.x, state.y)) {
            const rect = node.getBoundingClientRect();
            const before = node.scrollTop + node.scrollLeft;
            node.scrollBy(edgeStep(state.x, rect.left + body.offsetLeft, rect.right), edgeStep(state.y, rect.top + body.offsetTop, rect.bottom));
            if (node.scrollTop + node.scrollLeft !== before) setPreview(landing(state.event, state.x, state.y));
          }
          state.frame = requestAnimationFrame(follow);
        };
        state.frame = requestAnimationFrame(follow);
      }
      setPreview(landing(event, x, y));
    },
    drop: (event: ScheduleEvent, x: number, y: number) => {
      const target = landing(event, x, y);
      carried.leave();
      if (!target) return;
      const drop = toDrop(target.resourceId, target.startMin, target.endMin);
      if (target.reason) latest.current.onRejected?.(event, drop, target.reason);
      else latest.current.onDropIn?.(event, drop);
    },
    leave: () => {
      if (carry.current) cancelAnimationFrame(carry.current.frame);
      carry.current = null;
      setPreview(null);
    },
  };
  const latestCarried = React.useRef(carried);
  React.useLayoutEffect(() => {
    latestCarried.current = carried;
  });
  React.useEffect(() => () => cancelAnimationFrame(carry.current?.frame ?? 0), []);
  const dropIn = React.useMemo<ScheduleDropIn>(
    () => ({
      over: (event, x, y) => latestCarried.current.over(event, x, y),
      drop: (event, x, y) => latestCarried.current.drop(event, x, y),
      leave: () => latestCarried.current.leave(),
    }),
    []
  );

  const latestBegin = React.useRef(begin);
  React.useLayoutEffect(() => {
    latestBegin.current = begin;
  });

  /** Las props de puntero de una tarjeta o de un asa. `mode` decide qué gesto empieza. */
  const bind = React.useCallback(
    (event: ScheduleEvent, mode: DragMode) => ({
      onPointerDown: (down: React.PointerEvent<HTMLElement>) => latestBegin.current(event, mode, down),
    }),
    []
  );

  /** `true` justo después de soltar un arrastre: el clic no cuenta. */
  const wasDragged = React.useCallback(() => suppressClick.current, []);

  return { preview, bind, wasDragged, editingId, edit: setEditingId, dropIn };
}
