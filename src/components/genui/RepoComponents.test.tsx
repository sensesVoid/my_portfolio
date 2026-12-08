// src/components/genui/RepoComponents.test.tsx
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { RepoDataProvider } from "./RepoData";
import { RepoCardView, RepoDetailView } from "./RepoComponents";
import type { Repo } from "../../lib/repos";

const repo: Repo = {
  slug: "sqac", name: "sqac", description: "Portable memory cartridges", language: "Python",
  stars: 7, forks: 1, pushedAt: "2026-06-01T00:00:00Z", url: "https://github.com/sensesVoid/sqac",
  homepage: null, topics: ["memory"], license: "MIT", readmeExcerpt: "A memory engine for LLMs.",
  featured: true, note: "Memory engine",
};

test("repo card resolves data from the provider by slug", () => {
  render(<RepoDataProvider repos={[repo]}><RepoCardView slug="sqac" /></RepoDataProvider>);
  expect(screen.getByRole("link", { name: /sqac/i })).toHaveAttribute("href", repo.url);
  expect(screen.getByText("Portable memory cartridges")).toBeInTheDocument();
  expect(screen.getByText(/Python/)).toBeInTheDocument();
});

test("unknown slug renders a fallback, not a crash", () => {
  render(<RepoDataProvider repos={[]}><RepoCardView slug="ghost" /></RepoDataProvider>);
  expect(screen.getByText(/repository unavailable/i)).toBeInTheDocument();
});

test("repo detail shows the readme excerpt", () => {
  render(<RepoDataProvider repos={[repo]}><RepoDetailView slug="sqac" /></RepoDataProvider>);
  expect(screen.getByText("A memory engine for LLMs.")).toBeInTheDocument();
  expect(screen.getByText(/MIT/)).toBeInTheDocument();
});
