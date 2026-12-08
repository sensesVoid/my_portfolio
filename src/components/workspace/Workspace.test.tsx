import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { Workspace } from "./Workspace";
import type { Repo } from "../../lib/repos";

vi.mock("@openuidev/react-lang", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@openuidev/react-lang")>();
  return {
    ...actual,
    Renderer: ({ response }: { response: string | null }) => <div data-testid="renderer">{response}</div>,
  };
});

afterEach(() => vi.unstubAllGlobals());

function sse(events: unknown[]) {
  return events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
}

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

test("a generated view takes over the stage and can be closed", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(
    sse([
      { type: "token", text: 'root = ExploreView("hi", [])' },
      { type: "done" },
    ]),
    { status: 200, headers: { "Content-Type": "text/event-stream" } },
  )));
  const user = userEvent.setup();
  render(<Workspace section="overview" repos={[]} apiUrl="https://worker.test" />);
  await user.type(screen.getByPlaceholderText(/ask about my work/i), "show sqac");
  await user.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(screen.getByTestId("renderer")).toHaveTextContent("ExploreView"));
  expect(screen.getByRole("button", { name: /back to portfolio/i })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /back to portfolio/i }));
  expect(screen.queryByTestId("renderer")).not.toBeInTheDocument();
  expect(screen.getByRole("heading", { name: /websites that answer back/i })).toBeInTheDocument();
});
