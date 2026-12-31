import { describe, expect, test, vi } from "vitest";
import { act, fireEvent, renderWithProviders, screen } from "@/test/render";
import { ResourceDayGrid } from "./ResourceDayGrid";
import { SCHEDULE_COLUMN_MIN_PX } from "./scheduleUtils";
import type { ScheduleEvent, ScheduleResource } from "./scheduleTypes";

const DAY = new Date(2026, 8, 25);
const RESOURCES: ScheduleResource[] = [
  { id: "andres", name: "Andrés Beltrán", workingHours: [{ start: "09:00", end: "18:00" }] },
  { id: "lorena", name: "Lorena Lemos", workingHours: [{ start: "09:00", end: "18:00" }] },
];

const columnOf = (container: HTMLElement, id: string) => container.querySelector<HTMLElement>(`[data-resource-id="${id}"]`)?.parentElement;

describe("ResourceDayGrid: ancho de las columnas", () => {
  test("sin onColumnResize las columnas no tienen asa", () => {
    renderWithProviders(<ResourceDayGrid date={DAY} resources={RESOURCES} events={[]} now={DAY} />);
    expect(screen.queryByTestId("schedule-column-resize")).not.toBeInTheDocument();
  });

  test("pinta el ancho guardado como pista fija y deja las demás repartiendo el sitio", () => {
    const { container } = renderWithProviders(<ResourceDayGrid date={DAY} resources={RESOURCES} events={[]} now={DAY} columnWidths={{ lorena: 320 }} onColumnResize={() => {}} />);
    expect(columnOf(container, "andres")?.style.gridTemplateColumns).toBe("minmax(11rem, 1fr) 320px");
  });

  test("las flechas cambian el ancho y el doble clic lo devuelve al de siempre", () => {
    const onColumnResize = vi.fn();
    renderWithProviders(<ResourceDayGrid date={DAY} resources={RESOURCES} events={[]} now={DAY} columnWidths={{ andres: 240 }} onColumnResize={onColumnResize} />);
    const [handle] = screen.getAllByRole("separator", { name: /Andrés Beltrán/ });
    expect(handle).toHaveAttribute("aria-valuenow", "240");

    // jsdom no mide: la columna mide 0 y el ancho nuevo topa con el mínimo.
    fireEvent.keyDown(handle, { key: "ArrowRight" });
    expect(onColumnResize).toHaveBeenLastCalledWith("andres", SCHEDULE_COLUMN_MIN_PX);

    fireEvent.doubleClick(handle);
    expect(onColumnResize).toHaveBeenLastCalledWith("andres", null);
  });
});

describe("ResourceDayGrid: una columna por día", () => {
  const MONDAY = new Date(2026, 8, 21);
  const WEEK: ScheduleResource[] = [0, 1, 2].map((offset) => {
    const date = new Date(2026, 8, 21 + offset);
    return { id: `d${offset}`, name: `Día ${offset}`, date, workingHours: [{ start: "09:00", end: "18:00" }] };
  });

  test("cada columna enseña sus citas, su día en la cabecera y hoy resaltado", () => {
    const events = [{ id: "e1", resourceId: "d1", start: new Date(2026, 8, 22, 10), end: new Date(2026, 8, 22, 11), title: "Marcela Gómez" }];
    renderWithProviders(<ResourceDayGrid date={MONDAY} resources={WEEK} events={events} now={new Date(2026, 8, 23, 11)} />);
    expect(screen.getByText("Marcela Gómez")).toBeInTheDocument();
    expect(screen.getByText("23")).toHaveAttribute("aria-current", "date");
    expect(screen.getByText("22")).not.toHaveAttribute("aria-current");
  });

  test("tocar un hueco devuelve la fecha de su columna, no la de la rejilla", () => {
    const onSlotClick = vi.fn();
    renderWithProviders(<ResourceDayGrid date={MONDAY} resources={WEEK} events={[]} now={MONDAY} startHour={9} endHour={10} onSlotClick={onSlotClick} />);
    const [slot] = screen.getAllByRole("button", { name: /Día 2/ });
    fireEvent.click(slot);
    expect(onSlotClick).toHaveBeenCalledWith(expect.objectContaining({ resourceId: "d2", start: new Date(2026, 8, 23, 9) }));
  });

  test("arrastrar una cita a otra columna la lleva a ese día, y la validación ve el día destino", () => {
    const onEventMove = vi.fn();
    const validateDrop = vi.fn(() => null);
    const events = [{ id: "e1", resourceId: "d0", start: new Date(2026, 8, 21, 10), end: new Date(2026, 8, 21, 10, 30), title: "Marcela Gómez" }];
    const { container } = renderWithProviders(
      <ResourceDayGrid date={MONDAY} resources={WEEK} events={events} now={MONDAY} startHour={9} endHour={12} onEventClick={() => undefined} onEventMove={onEventMove} validateDrop={validateDrop} />
    );
    // jsdom no mide: cada columna ocupa 100 px a lo ancho y el cuerpo 360 px de alto para 3 horas (2 px por minuto).
    const body = container.querySelector<HTMLElement>("[data-resource-id='d0']")!.parentElement!;
    vi.spyOn(body, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 300, 360));
    WEEK.forEach((resource, index) => {
      const column = container.querySelector<HTMLElement>(`[data-resource-id='${resource.id}']`)!;
      vi.spyOn(column, "getBoundingClientRect").mockReturnValue(new DOMRect(index * 100, 0, 100, 360));
    });
    // jsdom no captura el puntero: basta con que exista.
    Element.prototype.setPointerCapture ??= () => undefined;
    Element.prototype.releasePointerCapture ??= () => undefined;
    Element.prototype.hasPointerCapture ??= () => false;
    // Los eventos burbujean hasta la tarjeta, que es la que escucha el arrastre.
    const card = screen.getByText("Marcela Gómez");
    const at = (x: number, y: number) => ({ pointerId: 1, pointerType: "mouse", button: 0, clientX: x, clientY: y });
    fireEvent.pointerDown(card, at(50, 60));
    fireEvent.pointerMove(card, at(150, 90));
    // Una hora más tarde (120 px = 60 min) y una columna a la derecha: martes 22 a las 11:00.
    fireEvent.pointerUp(card, at(150, 180));
    const drop = { resourceId: "d1", start: new Date(2026, 8, 22, 11), end: new Date(2026, 8, 22, 11, 30) };
    expect(validateDrop).toHaveBeenLastCalledWith(expect.objectContaining({ id: "e1" }), drop);
    expect(onEventMove).toHaveBeenCalledWith(expect.objectContaining({ id: "e1" }), drop);
  });

  describe("arrastre de a 15 minutos, por arriba y con el dedo", () => {
    const EVENTS: readonly ScheduleEvent[] = [{ id: "e1", resourceId: "andres", start: new Date(2026, 8, 25, 10), end: new Date(2026, 8, 25, 11), title: "Marcela Gómez" }];
    const setup = (events: readonly ScheduleEvent[] = EVENTS, eventActions?: React.ComponentProps<typeof ResourceDayGrid>["eventActions"]) => {
      const onEventMove = vi.fn();
      const onEventResize = vi.fn();
      const onEventClick = vi.fn();
      const view = renderWithProviders(
        <ResourceDayGrid date={DAY} resources={RESOURCES} events={events} startHour={8} endHour={18} onEventMove={onEventMove} onEventResize={onEventResize} onEventClick={onEventClick} eventActions={eventActions} />
      );
      const body = view.container.querySelector<HTMLElement>("[data-schedule-body]")!;
      // Diez horas en 1200 px: dos píxeles por minuto.
      body.getBoundingClientRect = () => ({ top: 0, left: 0, right: 200, bottom: 1200, width: 200, height: 1200, x: 0, y: 0, toJSON: () => ({}) });
      Element.prototype.setPointerCapture ??= () => undefined;
      const card = view.container.querySelector<HTMLElement>('[data-schedule-event="e1"]')!;
      const at = (y: number, pointerType = "mouse") => ({ pointerId: 1, pointerType, button: 0, clientX: 50, clientY: y });
      return { ...view, card, at, onEventMove, onEventResize, onEventClick };
    };
    const minutesMoved = (from: Date, to: Date) => (to.getTime() - from.getTime()) / 60_000;

    test("mueve de a 15 minutos aunque las líneas vayan cada media hora", () => {
      const { card, at, onEventMove } = setup();
      fireEvent.pointerDown(card, at(300));
      fireEvent.pointerMove(card, at(330));
      fireEvent.pointerUp(card, at(330));
      const [event, drop] = onEventMove.mock.calls[0];
      expect(minutesMoved(event.start, drop.start)).toBe(15);
      expect(minutesMoved(drop.start, drop.end)).toBe(minutesMoved(event.start, event.end));
    });

    test("el asa de arriba cambia el inicio y deja quieto el final", () => {
      const { card, at, onEventResize } = setup();
      const handle = card.querySelector('[data-resize-handle="top"]')!;
      fireEvent.pointerDown(handle, at(300));
      fireEvent.pointerMove(handle, at(270));
      fireEvent.pointerUp(handle, at(270));
      const [event, drop] = onEventResize.mock.calls[0];
      expect(minutesMoved(event.start, drop.start)).toBe(-15);
      expect(drop.end).toEqual(event.end);
    });

    test("un bloqueo sin `locked` también se mueve y se estira", () => {
      const { card, at, onEventMove } = setup([{ ...EVENTS[0], id: "e1", kind: "block", locked: false }]);
      expect(card.querySelector('[data-resize-handle="bottom"]')).not.toBeNull();
      fireEvent.pointerDown(card, at(300));
      fireEvent.pointerMove(card, at(360));
      fireEvent.pointerUp(card, at(360));
      expect(onEventMove).toHaveBeenCalledOnce();
    });

    test("con el dedo hay que dejar pulsado: deslizar enseguida no mueve la cita", () => {
      vi.useFakeTimers();
      try {
        const { card, at, onEventMove } = setup();
        fireEvent.pointerDown(card, at(300, "touch"));
        fireEvent.pointerMove(card, at(340, "touch"));
        act(() => void vi.advanceTimersByTime(400));
        fireEvent.pointerUp(card, at(360, "touch"));
        expect(onEventMove).not.toHaveBeenCalled();

        fireEvent.pointerDown(card, at(300, "touch"));
        act(() => void vi.advanceTimersByTime(400));
        fireEvent.pointerMove(card, at(360, "touch"));
        fireEvent.pointerUp(card, at(360, "touch"));
        expect(onEventMove).toHaveBeenCalledOnce();
      } finally {
        vi.useRealTimers();
      }
    });

    test("soltar sin mover la deja en edición, y tocar fuera la saca", () => {
      vi.useFakeTimers();
      try {
        const { card, at, onEventMove, onEventClick } = setup();
        fireEvent.pointerDown(card, at(300, "touch"));
        act(() => void vi.advanceTimersByTime(400));
        fireEvent.pointerUp(card, at(300, "touch"));
        fireEvent.click(card);
        expect(card).toHaveAttribute("data-editing", "true");
        expect(onEventMove).not.toHaveBeenCalled();
        expect(onEventClick).not.toHaveBeenCalled();
        fireEvent.pointerDown(document.body);
        expect(card).not.toHaveAttribute("data-editing");
      } finally {
        vi.useRealTimers();
      }
    });

    const hold = (card: HTMLElement, at: (y: number, type?: string) => object, to = 300) => {
      vi.useFakeTimers();
      try {
        fireEvent.pointerDown(card, at(300, "touch"));
        act(() => void vi.advanceTimersByTime(400));
        if (to !== 300) fireEvent.pointerMove(card, at(to, "touch"));
        fireEvent.pointerUp(card, at(to, "touch"));
        act(() => void vi.advanceTimersByTime(10));
      } finally {
        vi.useRealTimers();
      }
    };

    test("con acciones, dejar pulsada la abre en su menú, y «Cambiar duración» saca las asas", () => {
      const { card, at, onEventMove } = setup(EVENTS, () => [{ id: "pay", label: "Cobrar" }]);
      // Un temblor del dedo no es moverla.
      hold(card, at, 306);
      expect(screen.getByRole("menuitem", { name: "Cobrar" })).toBeInTheDocument();
      expect(card).not.toHaveAttribute("data-editing");
      fireEvent.click(screen.getByRole("menuitem", { name: "Cambiar duración" }));
      expect(card).toHaveAttribute("data-editing", "true");
      expect(onEventMove).not.toHaveBeenCalled();
    });

    test("una cita ya cobrada no se mueve, pero sus acciones se abren igual", () => {
      const locked = [{ ...EVENTS[0], locked: true }];
      const { card, at, onEventMove } = setup(locked, () => [{ id: "rebook", label: "Agendar la próxima" }]);
      hold(card, at, 380);
      expect(onEventMove).not.toHaveBeenCalled();
      expect(screen.queryByRole("menu")).toBeNull();
      hold(card, at);
      expect(screen.getByRole("menuitem", { name: "Agendar la próxima" })).toBeInTheDocument();
      expect(screen.queryByRole("menuitem", { name: "Cambiar duración" })).toBeNull();
    });
  });
});
