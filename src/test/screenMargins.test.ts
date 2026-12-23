import { describe, expect, test } from "vitest";
import { looseScreenMargins } from "../../scripts/lib/screen-margins.mjs";

const found = (code: string) => looseScreenMargins(code).map((item) => item.found);

describe("margen-suelto: el margen lateral de la app va con su token", () => {
  test.each([
    ['<View className="mx-4 gap-2">', "mx-4"],
    ['<View className="-mx-4">', "-mx-4"],
    ['<View className="gap-3 px-4 pt-2">', "px-4"],
    ['<View className={cn("gap-3 px-4", tabs && "pb-3")}>', "px-4"],
    ['<ScrollView horizontal contentContainerClassName="gap-2 px-4">', "px-4"],
    ['<ScrollView contentContainerClassName="p-5">', "p-5"],
    ["<FlashList contentContainerStyle={{ gap: 8, padding: 16 }} />", "padding en contentContainerStyle"],
  ])("marca %s", (code, expected) => {
    expect(found(code)).toEqual([expected]);
  });

  test.each([
    '<View className="px-page">',
    '<View className="mx-page overflow-hidden border-x">',
    '<ScrollView contentContainerClassName="gap-2 px-page pb-8">',
    '<View className="rounded-xl bg-muted px-4">',
    '<VahoPressable className="min-h-11 px-4">',
    '<View className="mx-auto mx-1">',
    '<VahoPressable className="-mx-2 rounded-lg px-2">',
    "<FlashList contentContainerStyle={{ padding: SCREEN_MARGIN, paddingBottom: 32 }} />",
    '// antes era <View className="mx-4">',
  ])("deja pasar %s", (code) => {
    expect(found(code)).toEqual([]);
  });

  test("dice qué usar y en qué línea", () => {
    const [item] = looseScreenMargins('<View>\n  <View className="mx-4" />');
    expect(item?.line).toBe(2);
    expect(item?.message).toContain("px-page");
    expect(item?.message).toContain("px-card");
  });
});
