import { resolveWebUrl } from "./webUrl";

test("la dirección puesta al compilar manda y va sin barra final", () => {
  expect(resolveWebUrl({ configured: "https://dash.example.com/", hostUri: "192.168.1.5:8081", isDev: true, isWeb: false })).toBe("https://dash.example.com");
});

test("en desarrollo es la web del equipo que sirve el código", () => {
  expect(resolveWebUrl({ hostUri: "192.168.1.5:8081", isDev: true, isWeb: false })).toBe("http://192.168.1.5:5173");
});

test("una versión para la gente sin dirección no inventa una", () => {
  expect(resolveWebUrl({ isDev: false, isWeb: false })).toBeNull();
});
