import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Workspace } from "./Workspace";
import type { Repo } from "../../lib/repos";

test("marks the active section in the sidebar", () => {
  render(<Workspace section="work" repos={[]} />);
  expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Services" })).not.toHaveAttribute("aria-current");
});

test("switches the chat between explore and build", async () => {
  const user = userEvent.setup();
  render(<Workspace section="overview" repos={[]} />);
  expect(screen.getByPlaceholderText(/ask about my work/i)).toBeInTheDocument();
  await user.click(screen.getByRole("tab", { name: "Build" }));
  expect(screen.getByRole("tab", { name: "Build" })).toHaveAttribute("aria-selected", "true");
  expect(screen.getByPlaceholderText(/describe your business/i)).toBeInTheDocument();
});

test("playground starts in build mode", () => {
  render(<Workspace section="playground" repos={[]} />);
  expect(screen.getByRole("tab", { name: "Build" })).toHaveAttribute("aria-selected", "true");
});

test("shows the repo count", () => {
  const repos = [{ slug: "a" }, { slug: "b" }] as Repo[];
  render(<Workspace section="overview" repos={repos} />);
  expect(screen.getByText("2 public repos")).toBeInTheDocument();
});