import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { ServiceCardView, ComparisonTableView } from "./ContentComponents";
import { exploreLibrary } from "./ExploreLibrary";

test("service card resolves an offer by id", () => {
  render(<ServiceCardView offerId="genui-sprint" />);
  expect(screen.getByText("GenUI prototype sprint")).toBeInTheDocument();
  expect(screen.getByText("1 week")).toBeInTheDocument();
});

test("unknown offer id renders a fallback", () => {
  render(<ServiceCardView offerId="nope" />);
  expect(screen.getByText(/service unavailable/i)).toBeInTheDocument();
});

test("comparison table renders columns and rows", () => {
  render(
    <ComparisonTableView
      columns={["Site", "Playground"]}
      rows={[{ label: "Timeline", values: ["3–5 weeks", "2–4 weeks"] }]}
    />,
  );
  expect(screen.getByRole("columnheader", { name: "Playground" })).toBeInTheDocument();
  expect(screen.getByRole("cell", { name: "2–4 weeks" })).toBeInTheDocument();
});

test("explore library has the right root and repos are registered", () => {
  expect(exploreLibrary.root).toBe("ExploreView");
  expect(exploreLibrary.components.RepoCard).toBeDefined();
  expect(exploreLibrary.components.ServiceCard).toBeDefined();
});