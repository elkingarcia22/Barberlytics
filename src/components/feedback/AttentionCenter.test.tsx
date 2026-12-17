import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Hourglass } from "@/icons/glyphs/Hourglass";
import { Send } from "@/icons/glyphs/Send";
import { TrendingDown } from "@/icons/glyphs/TrendingDown";
import { UserX } from "@/icons/glyphs/UserX";
import { describe, expect, test, vi } from "vitest";
import { AttentionCenter, type AttentionTopic } from "./AttentionCenter";

const remind = vi.fn();
const view = vi.fn();
const goQueue = vi.fn();
const openBoard = vi.fn();

const TOPICS: readonly AttentionTopic[] = [
  {
    id: "slipping",
    icon: TrendingDown,
    label: "Se están yendo",
    hint: "Llevan el doble de su ritmo sin venir.",
    count: 2,
    tone: "warning",
    action: { label: "Ir a Seguimiento", icon: <Send />, onSelect: goQueue },
    cases: [
      { id: "c1", title: "Andrés Gil", description: "Hace 46 días · cada 3 semanas", action: { label: "Escribirle", onSelect: remind }, onView: view, detail: <p>Su ficha resumida</p> },
      { id: "c2", title: "Bruno Díaz", description: "Hace 50 días", onView: view },
    ],
  },
  { id: "late", icon: Hourglass, label: "Van tarde", hint: "Pasó su ventana.", count: 5, cases: [] },
  { id: "lost", icon: UserX, label: "Para recuperar", hint: "Tres veces su ritmo.", count: 7, onOpen: openBoard },
  { id: "none", icon: UserX, label: "Sin nada", hint: "No sale.", count: 0 },
  { id: "a", icon: UserX, label: "Tema A", hint: "—", count: 1 },
  { id: "b", icon: UserX, label: "Tema B", hint: "—", count: 1 },
];

const renderCenter = (topics: readonly AttentionTopic[] = TOPICS) => render(<AttentionCenter label="Por atender" topics={topics} calmTitle="Todo al día" calmDetail="Nada pendiente." />);

describe("AttentionCenter", () => {
  test("cerrado dice cuántos temas y casos hay y lo más urgente, sin enseñar los temas", () => {
    // Arrange / Act
    renderCenter();
    // Assert: el tema en 0 no cuenta
    const toggle = screen.getByTestId("attention-toggle");
    expect(toggle).toHaveTextContent("5 temas por atender · 16 casos");
    expect(toggle).toHaveTextContent("Lo más urgente: Se están yendo (2)");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("attention-topics")).not.toBeInTheDocument();
  });

  test("abierto enseña los cuatro primeros y el resto con «ver más»", async () => {
    // Arrange
    const user = userEvent.setup();
    renderCenter();
    // Act
    await user.click(screen.getByTestId("attention-toggle"));
    // Assert
    const list = screen.getByTestId("attention-topics");
    expect(within(list).getAllByRole("button", { name: /Se están yendo|Van tarde|Para recuperar|Tema/ })).toHaveLength(4);
    await user.click(within(list).getByRole("button", { name: "Ver 1 tema más" }));
    expect(within(list).getByTestId("attention-topic-b")).toBeInTheDocument();
  });

  test("un tema abre su panel con los casos, cada uno con su acción o «Ver el caso», y se puede ir más a fondo", async () => {
    // Arrange
    const user = userEvent.setup();
    renderCenter();
    await user.click(screen.getByTestId("attention-toggle"));
    // Act
    await user.click(screen.getByTestId("attention-topic-slipping"));
    // Assert: los casos
    const drawer = await screen.findByTestId("attention-drawer");
    expect(drawer).toHaveAttribute("data-level", "cases");
    // La acción del caso cierra el panel y hace lo suyo.
    await user.click(within(within(drawer).getAllByTestId("attention-case")[0]).getByRole("button", { name: "Escribirle" }));
    expect(remind).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByTestId("attention-drawer")).not.toBeInTheDocument());
    await user.click(screen.getByTestId("attention-topic-slipping"));
    const cases = within(await screen.findByTestId("attention-drawer")).getAllByTestId("attention-case");
    // Act: el detalle del primero
    await user.click(within(cases[0]).getByRole("button", { name: /Andrés Gil/ }));
    // Assert
    expect(await screen.findByText("Su ficha resumida")).toBeInTheDocument();
    expect(screen.getByTestId("attention-drawer")).toHaveAttribute("data-level", "case");
    await user.click(screen.getByRole("button", { name: "Volver a Se están yendo" }));
    expect(screen.getByTestId("attention-drawer")).toHaveAttribute("data-level", "cases");
    // La acción del tema, en el pie; y de vuelta a todos los temas.
    await user.click(screen.getByRole("button", { name: "Ir a Seguimiento" }));
    expect(goQueue).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "Volver a los temas" }));
    expect(screen.getByTestId("attention-drawer")).toHaveAttribute("data-level", "topics");
    // «Ver el caso» cierra el panel y lleva al caso.
    await user.click(within(screen.getByTestId("attention-drawer")).getByTestId("attention-topic-slipping"));
    await user.click(within(screen.getAllByTestId("attention-case")[1]).getByRole("button", { name: "Ver el caso" }));
    expect(view).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByTestId("attention-drawer")).not.toBeInTheDocument());
  });

  test("un tema sin casos lleva a donde se atiende", async () => {
    // Arrange
    const user = userEvent.setup();
    renderCenter();
    await user.click(screen.getByTestId("attention-toggle"));
    // Act
    await user.click(screen.getByTestId("attention-topic-lost"));
    // Assert
    expect(openBoard).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("attention-drawer")).not.toBeInTheDocument();
  });

  test("sin nada pendiente dice que todo está al día y no se despliega", () => {
    // Arrange / Act
    renderCenter([]);
    // Assert
    const toggle = screen.getByTestId("attention-toggle");
    expect(toggle).toHaveTextContent("Todo al día");
    expect(toggle).toBeDisabled();
  });
});
