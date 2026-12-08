import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { WorkView } from "./WorkView";
import type { Repo } from "../../../lib/repos";

const base = {
  stars: 1, forks: 0, pushedAt: "2026-06-01T00:00:00Z", homepage: null,
  topics: [], license: "MIT", readmeExcerpt: null, featured: false, note: null,
} as const;

const repos: Repo[] = [
  { ...base, slug: "sqac", name: "sqac", description: "Portable memory cartridges", language: "Python",
    url: "https://github.com/sensesVoid/sqac", readmeExcerpt: "A memory engine for LLMs.", featured: true, note: "Memory engine" },
  { ...base, slug: "jamukot", name: "jamukot", description: "Aesthetic music player", language: "TypeScript",
    url: "https://github.com/sensesVoid/jamukot" },
  { ...base, slug: "experiment", name: "experiment", description: null, language: null,
    url: "https://github.com/sensesVoid/experiment", readmeExcerpt: null },
] as const;

test("lists repos and separates undocumented experiments", () => {
  render(<WorkView repos={repos} />);
  expect(screen.getByText("sqac")).toBeInTheDocument();
  expect(screen.getByText("jamukot")).toBeInTheDocument();
  expect(screen.getByText(/experiments/i)).toBeInTheDocument();
  expect(screen.getByText(/no readme yet/i)).toBeInTheDocument();
});

test("search narrows the list", async () => {
  const user = userEvent.setup();
  render(<WorkView repos={repos} />);
  await user.type(screen.getByLabelText(/search repos/i), "memory");
  expect(screen.getByText("sqac")).toBeInTheDocument();
  expect(screen.queryByText("jamukot")).not.toBeInTheDocument();
});

test("clicking a repo opens its detail with the readme excerpt", async () => {
  const user = userEvent.setup();
  render(<WorkView repos={repos} />);
  await user.click(screen.getByRole("button", { name: /sqac/i }));
  expect(screen.getByLabelText("Repository detail")).toHaveTextContent("A memory engine for LLMs.");
});

test("language filter narrows the list", async () => {
  const user = userEvent.setup();
  render(<WorkView repos={repos} />);
  await user.selectOptions(screen.getByLabelText(/language/i), "Python");
  expect(screen.getByText("sqac")).toBeInTheDocument();
  expect(screen.queryByText("jamukot")).not.toBeInTheDocument();
});