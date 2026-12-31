import { act, fireEvent, screen } from "@testing-library/react-native";
import { router, useLocalSearchParams } from "expo-router";
import { AccessibilityInfo } from "react-native";

import SelectionRoute from "~/app/seleccion-hoja/[id]";
import { FilterSheetScreen } from "~/vaho/filters";
import { renderVaho } from "~/test/render";
import { clampDay, isDayAllowed, systemRange } from "./dateLimits";
import { DatePicker } from "./DatePicker";
import { DateRangePicker } from "./DateRangePicker";
import { shortDate, shortRange, spokenRange } from "./dateText";
import { PeriodNavigator } from "./PeriodNavigator";
import { swipeStep } from "./PeriodSwipe";
import type { SystemPickerProps } from "./pickerTypes";
import { TimePicker } from "./TimePicker";

// El selector es del sistema: aquí se mira lo que Vaho le pasa y lo que hace con lo que devuelve.
const mockPicker: { props: SystemPickerProps; byLabel: Record<string, SystemPickerProps> } = { props: undefined as never, byLabel: {} };
jest.mock("./SystemPicker", () => ({
  SystemPicker: (props: SystemPickerProps) => {
    const { Text } = require("react-native");
    mockPicker.props = props;
    mockPicker.byLabel[props.label] = props;
    return <Text>{props.valueText ?? "Elegir"}</Text>;
  },
}));

// En Android es de Material, que pide el módulo nativo.
jest.mock("~/vaho/selection/SegmentedControl", () => ({ SegmentedControl: () => null }));

const day = (month: number, date: number, year = 2026) => new Date(year, month - 1, date);
const at = (hours: number, minutes: number) => new Date(2026, 11, 22, hours, minutes);

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: day(12, 22) });
});
afterEach(() => jest.useRealTimers());

describe("fechas escritas", () => {
  test("el año solo sale si no es el actual y el mes no se repite", () => {
    expect(shortDate(day(12, 9))).toBe("9 dic");
    expect(shortDate(day(12, 9, 2025))).toBe("9 dic 2025");
    expect(shortRange(day(12, 2), day(12, 9))).toBe("2 – 9 dic");
    expect(shortRange(day(11, 28), day(12, 4))).toBe("28 nov – 4 dic");
    expect(shortRange(day(12, 2), undefined)).toBe("Desde 2 dic");
    expect(shortRange(undefined, undefined)).toBeUndefined();
    expect(spokenRange(day(12, 2), day(12, 9))).toBe("del 2 al 9 de diciembre");
  });

  test("los límites cuentan el día entero", () => {
    expect(isDayAllowed(day(12, 22), at(18, 0), at(8, 0))).toBe(true);
    expect(clampDay(day(12, 1), day(12, 22))).toEqual(day(12, 22));
  });
});

describe("los límites que recibe iOS", () => {
  test("dos horas del mismo día no salen al revés", () => {
    const range = systemRange(at(18, 0), at(8, 0));
    expect(range?.start).toEqual(at(0, 0));
    expect(range!.end! > range!.start!).toBe(true);
  });

  test("dos días al revés no llegan juntos, y sin límites no hay rango", () => {
    expect(systemRange(day(12, 23), day(12, 22))).toEqual({ start: day(12, 23) });
    expect(systemRange(undefined, at(8, 0))?.start).toBeUndefined();
    expect(systemRange()).toBeUndefined();
  });
});

describe("DatePicker", () => {
  test("una fecha fuera de los límites sale vacía y propone la más cercana", async () => {
    await renderVaho(<DatePicker label="Fecha" value={day(12, 1)} onValueChange={jest.fn()} minDate={day(12, 25)} />);
    expect(screen.getByText("Elegir")).toBeTruthy();
    expect(mockPicker.props.initial).toEqual(day(12, 25));
  });

  test("solo se quita si es opcional y tiene valor", async () => {
    const onChange = jest.fn();
    await renderVaho(<DatePicker label="Repetir hasta" value={day(12, 30)} onValueChange={onChange} clearable error="Elige otra" />);
    expect(mockPicker.props).toMatchObject({ invalid: true, hint: "Elige otra", valueText: "30 dic" });
    await fireEvent.press(screen.getByLabelText("Quitar repetir hasta"));
    expect(onChange).toHaveBeenCalledWith(null);
    await screen.rerender(<DatePicker label="Repetir hasta" value={null} onValueChange={onChange} clearable />);
    expect(screen.queryByLabelText("Quitar repetir hasta")).toBeNull();
  });
});

describe("TimePicker", () => {
  // Abre la hoja y pinta la pantalla de selección que recibe.
  const openList = async () => {
    await fireEvent.press(screen.getByLabelText("Empieza"));
    const { params } = (router.push as jest.Mock).mock.lastCall[0] as { params: { id: string } };
    (useLocalSearchParams as jest.Mock).mockReturnValue(params);
    await screen.rerender(<SelectionRoute />);
  };

  test("la lista va por pasos, sin buscador, y la hora guardada fuera del paso sigue ahí", async () => {
    const onChange = jest.fn();
    await renderVaho(<TimePicker label="Empieza" value="09:10" onValueChange={onChange} min="08:00" max="12:00" />);
    await openList();
    expect(screen.getAllByRole("radio")).toHaveLength(10);
    expect(screen.queryByLabelText("Buscar")).toBeNull();
    expect(screen.getByLabelText(/^9:10/)).toBeChecked();
    expect(screen.queryByText("Sin hora")).toBeNull();
    await fireEvent.press(screen.getByLabelText(/^10:30/));
    expect(onChange).toHaveBeenCalledWith("10:30");
  });

  test("una hora bloqueada dice por qué y no se elige; la opcional se quita", async () => {
    const onChange = jest.fn();
    await renderVaho(<TimePicker label="Empieza" value="12:00" onValueChange={onChange} step={60} min="12:00" max="14:00" clearable isTimeDisabled={(time) => time === "13:00" && "Es la hora del almuerzo"} />);
    await openList();
    await fireEvent.press(screen.getByLabelText(/^1:00.*, Es la hora del almuerzo$/));
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Sin hora"));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});

describe("DateRangePicker", () => {
  test("un atajo cierra la hoja; una fecha no", async () => {
    const onPresetChange = jest.fn();
    const onChange = jest.fn();
    const ui = () => (
      <>
        <DateRangePicker label="Periodo" value={{ from: day(12, 2), to: day(12, 9) }} onValueChange={onChange} presets={[{ id: "month", label: "Este mes" }]} onPresetChange={onPresetChange} />
        <FilterSheetScreen />
      </>
    );
    await renderVaho(ui());
    await fireEvent.press(screen.getByLabelText("Periodo, del 2 al 9 de diciembre"));
    const { params } = (router.push as jest.Mock).mock.lastCall[0] as { params: { id: string } };
    (useLocalSearchParams as jest.Mock).mockReturnValue(params);
    await screen.rerender(ui());
    const { Desde: from, Hasta: to } = mockPicker.byLabel;
    expect(from?.max).toEqual(day(12, 9));
    expect(to?.min).toEqual(day(12, 2));
    await act(async () => to?.onPick(day(12, 12)));
    expect(onChange).toHaveBeenCalledWith({ from: day(12, 2), to: day(12, 12) });
    expect(router.back).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Este mes"));
    expect(onPresetChange).toHaveBeenCalledWith("month");
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  test("una fecha fuera de los límites no deja sin días a la otra", async () => {
    const ui = () => (
      <>
        <DateRangePicker label="Periodo" value={{ from: day(12, 30), to: day(12, 1) }} onValueChange={jest.fn()} minDate={day(12, 10)} maxDate={day(12, 20)} />
        <FilterSheetScreen />
      </>
    );
    await renderVaho(ui());
    await fireEvent.press(screen.getByLabelText(/^Periodo, /));
    const { params } = (router.push as jest.Mock).mock.lastCall[0] as { params: { id: string } };
    (useLocalSearchParams as jest.Mock).mockReturnValue(params);
    await screen.rerender(ui());
    const { Desde: from, Hasta: to } = mockPicker.byLabel;
    expect(from).toMatchObject({ min: day(12, 10), max: day(12, 20) });
    expect(to).toMatchObject({ min: day(12, 10), max: day(12, 20) });
  });
});

describe("PeriodNavigator", () => {
  test("no pasa de hoy, y al moverse lo anuncia", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => undefined);
    const onDateChange = jest.fn();
    const ui = (date: Date) => <PeriodNavigator granularity="month" onGranularityChange={jest.fn()} date={date} onDateChange={onDateChange} />;
    await renderVaho(ui(day(12, 22)));
    expect(screen.queryByText("Hoy")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Periodo siguiente"));
    expect(onDateChange).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText("Periodo anterior"));
    expect(onDateChange).toHaveBeenCalledWith(day(11, 1));
    await screen.rerender(ui(day(11, 1)));
    expect(announce).toHaveBeenCalledWith("Noviembre de 2026");
    // A la vista va corto, para caber junto a «Hoy».
    expect(screen.getByText("Noviembre")).toBeTruthy();
    expect(screen.getByText("Hoy")).toBeTruthy();
  });

  test("deslizar: un cuarto del ancho o un tirón, y nunca más allá del tope", () => {
    expect(swipeStep(-50, 0, 375, false)).toBe(0);
    expect(swipeStep(-100, 0, 375, false)).toBe(1);
    expect(swipeStep(100, 0, 375, false)).toBe(-1);
    expect(swipeStep(-40, -900, 375, false)).toBe(1);
    expect(swipeStep(-40, 900, 375, false)).toBe(0);
    expect(swipeStep(-200, 0, 375, true)).toBe(0);
  });
});
