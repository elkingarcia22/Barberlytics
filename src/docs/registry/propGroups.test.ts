import { describe, expect, it } from "vitest";
import { groupProps } from "./propGroups";
import { PROP_SECTIONS } from "./propSections";
import { ALL_ENTRIES } from "./index";

const prop = (name: string) => ({ name, type: "string", description: name });
/** A partir de aquí una tabla seguida ya no se lee: pide bloques. */
const LONG_TABLE = 15;

describe("groupProps", () => {
  it("separa las props de cada subpieza y les quita el prefijo", () => {
    const groups = groupProps({ id: "x", name: "Kanban", props: [prop("items"), prop("KanbanItem.title"), prop("KanbanItem · meta")] });

    expect(groups.map(({ title, props }) => [title, props.map(({ name }) => name)])).toEqual([
      ["Kanban", ["items"]],
      ["KanbanItem", ["title", "meta"]],
    ]);
  });

  it("deja en un bloque sin título la ficha que no tiene subpiezas", () => {
    expect(groupProps({ id: "x", name: "Switch", props: [prop("checked"), prop("size")] })).toEqual([{ title: null, isCode: false, props: [prop("checked"), prop("size")] }]);
  });

  it("no pierde ni repite ninguna prop de las fichas", () => {
    const wrong = ALL_ENTRIES.filter((entry) => {
      const sections = PROP_SECTIONS[entry.id];
      const named = sections ? Object.values(sections).flat() : (entry.props ?? []).map(({ name }) => name);
      const shown = groupProps(entry).flatMap(({ props }) => props);
      return shown.length !== (entry.props ?? []).length || new Set(named).size !== shown.length;
    }).map(({ id }) => id);

    expect(wrong).toEqual([]);
  });

  it("toda tabla larga va en bloques", () => {
    const flat = ALL_ENTRIES.filter((entry) => (entry.props ?? []).length >= LONG_TABLE && groupProps(entry).length === 1).map(({ id }) => id);

    expect(flat).toEqual([]);
  });
});
