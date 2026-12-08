// src/components/genui/BuildComponents.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { HeroView, PricingTableView, BriefFormView } from "./BuildComponents";
import { OPEN_BRIEF_EVENT } from "../workspace/briefEvents";
import { buildLibrary } from "./BuildLibrary";

test("hero renders copy and opens the brief", async () => {
  const handler = vi.fn();
  window.addEventListener(OPEN_BRIEF_EVENT, handler);
  render(<HeroView businessName="Lisbon Roastery" headline="Fresh coffee, daily" subhead="Roasted in Lisbon." ctaLabel="Start an order" />);
  expect(screen.getByRole("heading", { name: "Fresh coffee, daily" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Start an order" }));
  expect(handler).toHaveBeenCalledOnce();
  expect((handler.mock.calls[0][0] as CustomEvent).detail.businessName).toBe("Lisbon Roastery");
  window.removeEventListener(OPEN_BRIEF_EVENT, handler);
});

test("pricing table shows contact-for-pricing without inventing numbers", () => {
  render(
    <PricingTableView
      tiers={[
        { name: "Starter", price: "Contact for pricing", features: ["One workflow"] },
        { name: "Studio", price: "Contact for pricing", features: ["Full site"] },
      ]}
    />,
  );
  expect(screen.getAllByText("Contact for pricing")).toHaveLength(2);
});

test("brief form opens the modal with the business name", async () => {
  const handler = vi.fn();
  window.addEventListener(OPEN_BRIEF_EVENT, handler);
  render(<BriefFormView businessName="Lisbon Roastery" summary="Coffee subscription" />);
  await userEvent.click(screen.getByRole("button", { name: /want this built/i }));
  expect(handler).toHaveBeenCalledOnce();
  expect((handler.mock.calls[0][0] as CustomEvent).detail.businessName).toBe("Lisbon Roastery");
  window.removeEventListener(OPEN_BRIEF_EVENT, handler);
});

test("build library has the generated page root", () => {
  expect(buildLibrary.root).toBe("GeneratedPage");
  expect(buildLibrary.components.Hero).toBeDefined();
});
