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

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

function sse(events: unknown[]) {
  return events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
}

function reply(events: unknown[]) {
  return new Response(sse(events), { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

test("marks the active section in the sidebar", () => {
  render(<Workspace section="work" repos={[]} />);
  expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Services" })).not.toHaveAttribute("aria-current");
});

test("one chat with a single composer and no mode tabs", () => {
  render(<Workspace section="overview" repos={[]} />);
  expect(screen.getByPlaceholderText(/ask anything/i)).toBeInTheDocument();
  expect(screen.queryByRole("tab", { name: /explore/i })).not.toBeInTheDocument();
  expect(screen.queryByRole("tab", { name: /build/i })).not.toBeInTheDocument();
});

test("shows the repo count", () => {
  const repos = [{ slug: "a" }, { slug: "b" }] as Repo[];
  render(<Workspace section="overview" repos={repos} />);
  expect(screen.getByText("2 public repos")).toBeInTheDocument();
});

test("a prose reply renders in the thread with no surface", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => reply([
    { type: "token", text: "Gerald builds generative UI sites." },
    { type: "done" },
  ])));
  const user = userEvent.setup();
  render(<Workspace section="overview" repos={[]} apiUrl="https://worker.test" />);
  await user.type(screen.getByPlaceholderText(/ask anything/i), "What does Gerald build?");
  await user.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(screen.getByText("Gerald builds generative UI sites.")).toBeInTheDocument());
  expect(screen.queryByTestId("inline-surface")).not.toBeInTheDocument();
});

test("an answer with a surface renders it inline in the thread", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => reply([
    { type: "token", text: 'Here are the memory projects.\nroot = ExploreView("Memory projects", [RepoGrid(["sqac"], "Work")])' },
    { type: "done" },
  ])));
  const user = userEvent.setup();
  render(<Workspace section="overview" repos={[]} apiUrl="https://worker.test" />);
  await user.type(screen.getByPlaceholderText(/ask anything/i), "Show me the memory projects");
  await user.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(screen.getByTestId("renderer")).toHaveTextContent("root = ExploreView"));
  expect(screen.getByTestId("inline-surface")).toBeInTheDocument();
  expect(screen.getByText("Here are the memory projects.")).toBeInTheDocument();
});

test("a prototype request asks the three questions inline, then builds", async () => {
  const fetchMock = vi.fn(async () => reply([
    { type: "token", text: 'Here it is.\nroot = GeneratedPage("paper", "Lisbon Roastery", "Coffee", [])' },
    { type: "done" },
  ]));
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  render(<Workspace section="overview" repos={[]} apiUrl="https://worker.test" />);
  await user.type(screen.getByPlaceholderText(/ask anything/i), "Build me a site for a coffee roastery");
  await user.click(screen.getByRole("button", { name: "Send" }));
  expect(fetchMock).not.toHaveBeenCalled();
  expect(screen.getByTestId("intake-questions")).toHaveTextContent(/question 1 of 3/i);
  await user.click(screen.getByRole("button", { name: "Warm and local" }));
  await user.click(screen.getByRole("button", { name: "Buy or subscribe" }));
  await user.click(screen.getByRole("button", { name: "Photos and atmosphere" }));
  await waitFor(() => expect(screen.getByTestId("renderer")).toHaveTextContent("GeneratedPage"));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
  expect(body.expect).toBe("surface");
  expect(body.messages.at(-1).content).toContain('theme "paper"');
});

test("static sections still render before a conversation starts", async () => {
  const { rerender } = render(<Workspace section="about" repos={[]} />);
  await waitFor(() => expect(screen.getByRole("heading", { name: /systems that fail safely/i })).toBeInTheDocument());
  rerender(<Workspace section="services" repos={[]} />);
  await waitFor(() => expect(screen.getByRole("heading", { name: /three ways/i })).toBeInTheDocument());
  rerender(<Workspace section="contact" repos={[]} />);
  await waitFor(() => expect(screen.getByRole("heading", { name: /tell me what you're building/i })).toBeInTheDocument());
  rerender(<Workspace section="playground" repos={[]} />);
  expect(screen.getByRole("heading", { name: /describe it/i })).toBeInTheDocument();
});

test("opens and closes the mobile chat sheet", async () => {
  const user = userEvent.setup();
  render(<Workspace section="overview" repos={[]} />);
  await user.click(screen.getByRole("button", { name: /open chat/i }));
  expect(screen.getByRole("button", { name: /close chat/i })).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /close chat/i }));
  expect(screen.queryByRole("button", { name: /close chat/i })).not.toBeInTheDocument();
});

test("mobile menu exposes the sections", async () => {
  const user = userEvent.setup();
  render(<Workspace section="overview" repos={[]} />);
  await user.click(screen.getByRole("button", { name: /menu/i }));
  const nav = screen.getByRole("navigation", { name: /mobile sections/i });
  expect(nav).toHaveTextContent("Services");
  expect(nav).toHaveTextContent("Playground");
});




