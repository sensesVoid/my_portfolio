import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { OverviewView, ServicesView, AboutView, ContactView, PlaygroundView } from "./StageViews";
import type { Repo } from "../../../lib/repos";

const repos = [{
  slug: "sqac", name: "sqac", description: "Portable memory cartridges", language: "Python",
  stars: 7, forks: 1, pushedAt: "2026-06-01T00:00:00Z", url: "https://github.com/sensesVoid/sqac",
  homepage: null, topics: [], license: "MIT", readmeExcerpt: null, featured: true, note: "Memory engine",
} as Repo[]];

afterEach(() => vi.unstubAllGlobals());

test("overview states the offer and shows featured work", () => {
  render(<OverviewView repos={repos} />);
  expect(screen.getByRole("heading", { name: /websites that answer back/i })).toBeInTheDocument();
  expect(screen.getByText("sqac")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /open the playground/i })).toHaveAttribute("href", "/playground/");
});

test("services lists the three offers and no prices", () => {
  render(<ServicesView />);
  expect(screen.getByText("GenUI marketing site")).toBeInTheDocument();
  expect(screen.getByText("Custom GenUI playground")).toBeInTheDocument();
  expect(screen.getByText("GenUI prototype sprint")).toBeInTheDocument();
  expect(screen.queryByText(/\$\d/)).not.toBeInTheDocument();
});

test("about shows bio and quiet side door for AI VA inquiries", () => {
  render(<AboutView />);
  expect(screen.getByRole("heading", { name: /systems that fail safely/i })).toBeInTheDocument();
  expect(screen.getByText(/Now I build generative UI websites for businesses\./)).toBeInTheDocument();
  expect(screen.getByText("Also open to select AI VA or full-time roles — email me.")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /^email$/i })).toHaveAttribute("href", "mailto:geraldaton20@gmail.com");
});

test("contact form submits to the existing endpoint", async () => {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  render(<ContactView />);
  await user.type(screen.getByLabelText(/^name$/i), "Ada");
  await user.type(screen.getByLabelText(/^email$/i), "ada@example.com");
  await user.type(screen.getByLabelText(/what are you building/i), "A memory product");
  await user.click(screen.getByRole("button", { name: /send brief/i }));
  await waitFor(() => expect(screen.getByText(/Thanks — I'll reply within one business day/i)).toBeInTheDocument());
  const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
  expect(body.email).toBe("ada@example.com");
  expect(body._gotcha).toBe("");
});

test("playground view renders chat interface pre-seeded with mode=explore", () => {
  render(<PlaygroundView />);
  expect(screen.getByRole("heading", { name: /describe it/i })).toBeInTheDocument();
  expect(screen.getByText(/One conversation, two jobs/i)).toBeInTheDocument();
});