import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import App from "../src/App.jsx";
import { AppProvider } from "../src/context/AppProvider.jsx";
import { readProbes, resetProbes } from "../src/components/RenderProbe.jsx";
import { EVIDENCE } from "../shared/evidence.js";

describe("Sprint 1 — Dashboard shell", () => {
  it("đổi trang 3 lần: EvidenceGrid render 3 lần, ThemeToggle 0 lần", async () => {
    render(
      <MemoryRouter initialEntries={["/evidence"]}>
        <AppProvider overrides={{ evidenceList: EVIDENCE }}><App /></AppProvider>
      </MemoryRouter>,
    );
    await screen.findByRole("heading", { name: /Evidence Dashboard/ });
    act(() => resetProbes());
    for (const p of ["Trang 2", "Trang 3", "Trang 4"]) await userEvent.click(screen.getByRole("button", { name: p }));
    expect(readProbes().EvidenceGrid).toBe(3);
    expect(readProbes().ThemeToggle).toBeUndefined();
  });
});
