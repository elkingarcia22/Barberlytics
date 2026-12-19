import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

test("la rueda y el dedo sobre el contenido no llegan al bloqueo del cajón, y los avisos propios sí", () => {
  const blocked = vi.fn();
  const onWheel = vi.fn();
  document.addEventListener("wheel", blocked);
  document.addEventListener("touchmove", blocked);
  render(
    <Popover open>
      <PopoverTrigger>Abrir</PopoverTrigger>
      <PopoverContent onWheel={onWheel}>Lista</PopoverContent>
    </Popover>
  );
  fireEvent.wheel(screen.getByText("Lista"));
  fireEvent.touchMove(screen.getByText("Lista"));
  document.removeEventListener("wheel", blocked);
  document.removeEventListener("touchmove", blocked);
  expect(onWheel).toHaveBeenCalledTimes(1);
  expect(blocked).not.toHaveBeenCalled();
});
