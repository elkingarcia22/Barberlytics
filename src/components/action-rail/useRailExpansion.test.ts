import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { useRailExpansion } from "./useRailExpansion";

const REST = { stayOpen: false, isBlocked: false, isDragging: false };
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
const wait = () => act(() => vi.advanceTimersByTime(500));

test("con auto-ocultar se abre al entrar y se recoge un poco después de salir", () => {
  const { result } = renderHook(useRailExpansion, { initialProps: REST });
  expect(result.current.isExpanded).toBe(false);
  act(() => result.current.expand());
  act(() => result.current.collapseSoon());
  expect(result.current.isExpanded).toBe(true);
  // Volver a entrar a tiempo la deja abierta.
  act(() => result.current.expand());
  wait();
  expect(result.current.isExpanded).toBe(true);
  act(() => result.current.collapseSoon());
  wait();
  expect(result.current.isExpanded).toBe(false);
});

test("arrastrarla la mantiene abierta, y bloqueada no se abre", () => {
  const { result, rerender } = renderHook(useRailExpansion, { initialProps: REST });
  rerender({ ...REST, isDragging: true });
  act(() => result.current.collapseSoon());
  wait();
  expect(result.current.isExpanded).toBe(true);
  rerender(REST);
  expect(result.current.isExpanded).toBe(true);
  rerender({ ...REST, isBlocked: true });
  act(() => result.current.expand());
  expect(result.current.isExpanded).toBe(false);
});

test("quitar el auto-ocultar la abre sin esperar al puntero", () => {
  const { result, rerender } = renderHook(useRailExpansion, { initialProps: REST });
  rerender({ ...REST, stayOpen: true });
  act(() => result.current.collapseSoon());
  wait();
  expect(result.current.isExpanded).toBe(true);
});
