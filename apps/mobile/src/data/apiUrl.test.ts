import { resolveApiUrl } from "./apiUrl";

test("la dirección puesta al compilar manda y va sin barra final", () => {
  expect(resolveApiUrl({ configured: "https://api.example.com/api/", hostUri: "192.168.1.5:8081", isDev: true, isWeb: false })).toBe("https://api.example.com/api");
});

test("en desarrollo, el teléfono va al equipo que sirve el código", () => {
  expect(resolveApiUrl({ hostUri: "192.168.1.5:8081", isDev: true, isWeb: false })).toBe("http://192.168.1.5:8790/api");
  expect(resolveApiUrl({ isDev: true, isWeb: true })).toBe("http://localhost:8790/api");
});

test("una versión para la gente sin dirección no inventa una", () => {
  expect(resolveApiUrl({ isDev: false, isWeb: false })).toBeNull();
});
