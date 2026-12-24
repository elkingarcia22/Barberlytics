import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Button } from "./button";
import { Popover, PopoverTrigger } from "./popover";

test("dentro de un disparador pierde su data-slot pero conserva la zona de toque de 44 px", () => {
  render(
    <Popover>
      <PopoverTrigger asChild>
        <Button size="icon-sm" aria-label="Ajustes" />
      </PopoverTrigger>
    </Popover>
  );
  const trigger = screen.getByRole("button", { name: "Ajustes" });
  expect(trigger).toHaveAttribute("data-slot", "popover-trigger");
  expect(trigger).toHaveClass("tap-target");
});
