import { act, fireEvent, renderHook, screen } from "@testing-library/react-native";

import { SOURCE_KEYS } from "@/features/customers/customerLabels";
import { CONDITION_KEYS, STAGE_KEYS } from "@/features/customers2/bookModel";
import { NEXT_ACTION_KEYS } from "@/features/customers2/nextAction";
import type { BookConditionKind, BookRow, BookVisit } from "@/features/customers2/types";
import { t } from "~/i18n";
import { renderVaho } from "~/test/render";

import { CustomerNoteSheet } from "./CustomerNoteSheet";
import { CustomerVisitsTab } from "./CustomerVisitsTab";
import { rowText } from "./customerText";
import { useCustomerList } from "./useCustomerList";

const mockConsent = { data: false, isError: false };
const mockAdd = jest.fn(async () => undefined);
jest.mock("~/data/customers", () => ({
  useAddCustomerNote: () => ({ mutateAsync: mockAdd, isPending: false }),
  useHealthConsent: () => mockConsent,
}));

const row = (name: string, kind: BookConditionKind | null, state: Partial<BookRow["state"]> = {}): BookRow => ({
  id: name,
  name,
  phone: "+573000000000",
  avatarUrl: null,
  email: "",
  branchId: "ma",
  preferredBarberId: null,
  medicalNotes: 0,
  tags: [],
  source: null,
  ltv: 0,
  restrictions: [],
  promo: null,
  experience: null,
  moment: null,
  state: {
    stage: "new",
    completedVisits: 2,
    cancellations: 0,
    noShows: 0,
    firstVisitAt: null,
    lastVisitAt: null,
    rhythmDays: null,
    condition: kind ? { kind, expectedAt: "2026-12-01T10:00:00" } : null,
    relationship: { kind: "shop", barberId: null, since: null },
    wonBackAt: null,
    nextAppointment: null,
    ...state,
  },
});

test("los textos que salen de la web existen todos en la app", () => {
  const keys = [...Object.values(SOURCE_KEYS), ...Object.values(CONDITION_KEYS), ...Object.values(STAGE_KEYS), ...Object.values(NEXT_ACTION_KEYS).flatMap(({ title, hint }) => [title, hint])];
  expect(keys.filter((key) => t(key) === key)).toEqual([]);
});

test("la fila dice primero la cita; sin cita, la última visita; y si no ha venido, lo dice", () => {
  const year = new Date().getFullYear();
  const last = { lastVisitAt: `${year}-03-05T10:00:00` };
  expect(rowText(row("Ana", null, last))).toBe("Última el 5 mar · 2 visitas");
  expect(rowText(row("Ana", null, { ...last, completedVisits: 1, nextAppointment: { start: `${year}-04-09T10:00:00`, barberId: null, newToBarber: false } }))).toBe("Cita el 9 abr · 1 visita");
  expect(rowText(row("Ana", null))).toBe("Aún no viene");
});

test("cada grupo cuenta lo que deja al tocarlo, y limpiar la hoja no quita el grupo", async () => {
  const rows = [row("Zoe", "late"), row("Ana", "due"), row("Leo", "late", { stage: "vip" })];
  const { result } = await renderHook(() => useCustomerList(rows));
  expect(result.current.visible.map(({ name }) => name)).toEqual(["Ana", "Leo", "Zoe"]);
  expect(result.current.tiles).toEqual([{ value: "all", count: 3 }, { value: "due", count: 1 }, { value: "late", count: 2 }]);
  await act(async () => {
    result.current.setFilter("condition", "late");
    result.current.setFilter("stage", "vip");
  });
  expect(result.current.visible.map(({ name }) => name)).toEqual(["Leo"]);
  await act(async () => result.current.clearFilters());
  expect(result.current.visible.map(({ name }) => name)).toEqual(["Leo", "Zoe"]);
});

test("las visitas salen de diez en diez, y solo se dice el importe que toca", async () => {
  const visits = Array.from({ length: 12 }, (_, index): BookVisit => ({
    id: `v${index}`,
    start: new Date(2026, 0, index + 1, 10).toISOString(),
    status: "completed",
    preference: "none",
    requestedBarberId: null,
    barberId: index === 11 ? "yo" : "otro",
    walkIn: false,
    service: `Corte ${index}`,
    total: 45,
    source: "internal",
    method: null,
    bookedAt: "2026-01-01T10:00:00",
    paidWith: [],
    branchId: null,
  }));
  await renderVaho(<CustomerVisitsTab visits={visits} nameOf={() => null} canSeeTotal={(visit) => visit.barberId === "yo"} currency="USD" />);
  expect(screen.getAllByText(/45/)).toHaveLength(1);
  expect(screen.queryByText("Corte 0")).toBeNull();
  await fireEvent.press(screen.getByText("Ver 2 más"));
  expect(screen.getByText("Corte 0")).toBeOnTheScreen();
});

test("una alergia no se guarda sin el permiso del cliente", async () => {
  await renderVaho(<CustomerNoteSheet id="c1" name="Ana" />);
  await fireEvent.changeText(screen.getByTestId("cliente-nota"), "Alérgica al mentol");
  await fireEvent.press(screen.getByText("Alergia"));
  expect(screen.getByText("Falta su permiso")).toBeOnTheScreen();
  await fireEvent.press(screen.getByText("Guardar nota"));
  expect(mockAdd).not.toHaveBeenCalled();
});
