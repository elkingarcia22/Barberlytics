import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { CaseWorks } from "./FollowUpCaseSections";
import type { CaseInsight } from "./followUpCaseModel";
import type { LoyaltyInsight } from "./clientLoyaltyModel";

const early: CaseInsight = { total: 1, decided: 1, returned: 1, replied: 0, daysToReturn: 8, verdict: "early", best: null, byWay: [{ way: "gift", tries: 1, returned: 1 }] };
const none: CaseInsight = { total: 0, decided: 0, returned: 0, replied: 0, daysToReturn: null, verdict: "early", best: null, byWay: [] };
const campaign = { key: "campaign", action: null, reason: null, campaign: true, tries: 3, brought: 2 };
const loyalty: LoyaltyInsight = { verdict: "works", total: 3, decided: 3, brought: 2, best: campaign, ways: [campaign] };

describe("CaseWorks con lo de Fidelización", () => {
  it("con pocos seguimientos, dice qué lo trae en Fidelización y lista sus formas", () => {
    renderWithProviders(<CaseWorks insight={early} loyalty={loyalty} />);
    expect(screen.getByText(/hacen falta al menos 2 seguimientos/)).toBeInTheDocument();
    expect(screen.getByTestId("follow-up-case-works-loyalty")).toHaveTextContent("«Campañas»: lo trajo 2 de 3 veces");
    expect(screen.getByTestId("follow-up-case-works-loyalty-ways")).toHaveTextContent("Momentos y campañas");
  });

  it("sin seguimientos pero con momentos o campañas, la sección sale igual; sin nada, no sale", () => {
    const { unmount } = renderWithProviders(<CaseWorks insight={none} loyalty={loyalty} />);
    expect(screen.getByTestId("follow-up-case-works")).toBeInTheDocument();
    expect(screen.queryByText("Seguimientos")).not.toBeInTheDocument();
    unmount();
    renderWithProviders(<CaseWorks insight={none} loyalty={null} />);
    expect(screen.queryByTestId("follow-up-case-works")).not.toBeInTheDocument();
  });
});
