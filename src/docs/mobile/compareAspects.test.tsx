import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ALL_ENTRIES } from "../registry";
import { APP_STAND_INS, standInsFor } from "./appStandIns";
import { compareAspects } from "./compareAspects";
import { allMobileInfo, isBrowserOnly, mobileInfo, replacedOnSmall } from "./mobilePlatform";
import { NATIVE_SCENES, type NativeSceneSection } from "./nativeScenes";

const entryOf = (id: string) => ALL_ENTRIES.find((entry) => entry.id === id);

describe("qué se enseña del lado de la app", () => {
  it("cada muestra que hace de reemplazo existe en la app", () => {
    const missing = Object.values(APP_STAND_INS).flat().filter(({ piece, scene }) => {
      if (!piece) return false;
      const [section, id] = (scene ?? "").split(".");
      const found = NATIVE_SCENES[piece]?.[section as NativeSceneSection]?.find((item) => item.id === id);
      return !found || Boolean(found.skip);
    });
    expect(missing).toEqual([]);
  });

  it("cada reemplazo es de una pieza que solo vive en el navegador", () => {
    expect(Object.keys(APP_STAND_INS).filter((id) => !isBrowserOnly(mobileInfo(id)))).toEqual([]);
  });

  it("si la app no tiene la pieza, el otro lado es la web en pantalla chica y nunca la app", () => {
    render(<>{compareAspects(entryOf("scroll-area")!)[0].app}</>);
    expect(document.querySelector("iframe")).toBeNull();
    expect(document.querySelector('[data-slot="scroll-area"]')).not.toBeNull();
  });

  it("si en pantalla chica cede su sitio, dice a qué en vez de enseñarla", () => {
    render(<>{compareAspects(entryOf("table")!)[0].app}</>);
    expect(screen.getByText(/^Pasa a lista/)).toBeInTheDocument();
    expect(document.querySelector("table")).toBeNull();
  });

  it("solo ceden su sitio las que viven en el navegador", () => {
    expect(allMobileInfo().filter((info) => replacedOnSmall(info) && !isBrowserOnly(info)).map(({ id }) => id)).toEqual([]);
  });

  it("una pieza que la app no tiene siempre dice qué pasa allí", () => {
    const silent = ALL_ENTRIES.filter((entry) => standInsFor(mobileInfo(entry.id))?.some(({ text }) => !text)).map((entry) => entry.id);
    expect(silent).toEqual([]);
    const empty = ALL_ENTRIES.filter((entry) => mobileInfo(entry.id) && (entry.playground || entry.examples.length) && !compareAspects(entry).length).map((entry) => entry.id);
    expect(empty).toEqual([]);
  });
});
