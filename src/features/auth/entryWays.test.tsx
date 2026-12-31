import { beforeEach, describe, expect, test } from "vitest";
import { Route, Routes } from "react-router";
import { renderWithProviders, screen, userEvent, waitFor, within } from "@/test/render";
import { db } from "@/mocks/db";
import { OTP_CODE } from "@/mocks/handlers";
import { LoginPage } from "./LoginPage";
import { RequireAuth } from "./RequireAuth";
import { useAuth } from "./useAuth";

function Home() {
  return <p>Hola {useAuth().user?.name}</p>;
}
const App = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/change-number/:token" element={<LoginPage />} />
    <Route element={<RequireAuth />}>
      <Route path="/" element={<Home />} />
    </Route>
  </Routes>
);
type User = ReturnType<typeof userEvent.setup>;
async function typeCode(user: User) {
  const group = await screen.findByRole("group", { name: /código de verificación/i });
  await user.click(within(group).getByLabelText(/carácter 1 de 6/i));
  await user.paste(OTP_CODE);
}

beforeEach(() => {
  db.reset();
  db.loginFailures.clear();
  window.localStorage.clear();
});

describe("otras formas de entrar", () => {
  test("con el correo, y el navegador recuerda que fue así", async () => {
    const { unmount } = renderWithProviders(<App />, { route: "/login" });
    const user = userEvent.setup();
    await user.click(await screen.findByTestId("login-method"));
    await user.type(screen.getByTestId("login-email"), "nadie");
    await user.click(screen.getByTestId("login-email-submit"));
    expect(await screen.findByText(/ese correo no parece válido/i)).toBeInTheDocument();
    await user.clear(screen.getByTestId("login-email"));
    await user.type(screen.getByTestId("login-email"), "nadie@example.com");
    await user.click(screen.getByTestId("login-email-submit"));
    expect(await screen.findByText(/si nadie@example.com tiene una cuenta/i)).toBeInTheDocument();
    unmount();
    renderWithProviders(<App />, { route: "/login" });
    expect(await screen.findByTestId("login-email")).toBeInTheDocument();
  });

  test("recepción con la contraseña de su ficha", async () => {
    db.accounts = { ...db.accounts, passwords: { "team-03": { value: "clave-de-prueba", updatedAt: new Date().toISOString(), updatedBy: "Carolina" } } };
    renderWithProviders(<App />, { route: "/login" });
    const user = userEvent.setup();
    await user.type(await screen.findByTestId("login-phone"), "3005550103");
    await user.click(screen.getByTestId("login-submit"));
    await user.click(await screen.findByTestId("login-use-password"));
    await user.type(screen.getByTestId("login-password"), "otra");
    await user.click(screen.getByTestId("login-password-submit"));
    expect(await screen.findByText(/el número o la contraseña no son correctos/i)).toBeInTheDocument();
    await user.clear(screen.getByTestId("login-password"));
    await user.type(screen.getByTestId("login-password"), "clave-de-prueba");
    await user.click(screen.getByTestId("login-password-submit"));
    expect(await screen.findByText(/^hola /i)).toBeInTheDocument();
  });

  test("quien trabaja en dos barberías elige antes de entrar", async () => {
    renderWithProviders(<App />, { route: "/login" });
    const user = userEvent.setup();
    await user.type(await screen.findByTestId("login-phone"), "3007654321");
    await user.click(screen.getByTestId("login-submit"));
    await typeCode(user);
    const options = await screen.findByTestId("login-companies");
    expect(within(options).getAllByRole("radio")).toHaveLength(2);
    expect(within(options).getByText("Plan vencido")).toBeInTheDocument();
    await user.click(screen.getByTestId("login-company-enter"));
    expect(await screen.findByText(/^hola /i)).toBeInTheDocument();
  });

  test("el enlace del correo cambia el celular y sigue con el código", async () => {
    renderWithProviders(<App />, { route: "/change-number/cambio-demo" });
    const user = userEvent.setup();
    await user.type(await screen.findByTestId("change-number-phone"), "3005550199");
    await user.click(screen.getByTestId("change-number-send"));
    await typeCode(user);
    await waitFor(() => expect(screen.getByText(/^hola /i)).toBeInTheDocument());
    expect(db.accounts.byId.acc_reception?.phone).toBe("+573005550199");
  });
});
