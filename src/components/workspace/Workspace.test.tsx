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

test("the about section renders AboutView", async () => {
  render(<Workspace section="about" repos={[]} />);
  await waitFor(() => expect(screen.getByRole("heading", { name: /systems that fail safely/i })).toBeInTheDocument());
  await waitFor(() => expect(screen.getByText(/^I build AI systems/)).toBeInTheDocument());
});

test("the work section renders WorkView", () => {
  render(<Workspace section="work" repos={[]} />);
  expect(screen.getByText("Featured")).toBeInTheDocument();
});

test("the services section renders ServicesView", async () => {
  render(<Workspace section="services" repos={[]} />);
  await waitFor(() => expect(screen.getByRole("heading", { name: /three ways/i })).toBeInTheDocument());
});

test("the contact section renders ContactView", async () => {
  render(<Workspace section="contact" repos={[]} />);
  await waitFor(() => expect(screen.getByRole("heading", { name: /tell me what you're building/i })).toBeInTheDocument());
});

test("the playground section renders PlaygroundView", () => {
  render(<Workspace section="playground" repos={[]} />);
  expect(screen.getByRole("heading", { name: /describe it/i })).toBeInTheDocument();
  expect(screen.getByText(/The chat below is in/i)).toBeInTheDocument();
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

test("build retries once when the model answers with prose instead of a page", async () => {
  const fetchMock = vi.fn(async () => new Response(
    sse([{ type: "token", text: "Here is a concept for your firm." }, { type: "done" }]),
    { status: 200, headers: { "Content-Type": "text/event-stream" } },
  ));
  fetchMock.mockImplementationOnce(async () => new Response(
    sse([{ type: "token", text: "Here is a concept for your firm." }, { type: "done" }]),
    { status: 200, headers: { "Content-Type": "text/event-stream" } },
  ));
  fetchMock.mockImplementationOnce(async () => new Response(
    sse([{ type: "token", text: 'root = GeneratedPage("studio", "Lumen", "Security", [])' }, { type: "done" }]),
    { status: 200, headers: { "Content-Type": "text/event-stream" } },
  ));
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  render(<Workspace section="playground" repos={[]} apiUrl="https://worker.test" />);
  await user.type(screen.getByPlaceholderText(/describe your business/i), "A boutique cybersecurity firm");
  await user.click(screen.getByRole("button", { name: "Send" }));
  // Intake first: no generation until the questions are answered or skipped.
  expect(fetchMock).not.toHaveBeenCalled();
  expect(screen.getByTestId("intake-questions")).toHaveTextContent(/question 1 of 3/i);
  await user.click(screen.getByRole("button", { name: /skip questions/i }));
  await waitFor(() => expect(screen.getByTestId("renderer")).toHaveTextContent("GeneratedPage"));
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("build intake chips answer all three questions before generating", async () => {
  const fetchMock = vi.fn(async () => new Response(
    sse([{ type: "token", text: 'root = GeneratedPage("paper", "Lisbon Roastery", "Coffee", [])' }, { type: "done" }]),
    { status: 200, headers: { "Content-Type": "text/event-stream" } },
  ));
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  render(<Workspace section="playground" repos={[]} apiUrl="https://worker.test" />);
  await user.type(screen.getByPlaceholderText(/describe your business/i), "A coffee roastery in Lisbon");
  await user.click(screen.getByRole("button", { name: "Send" }));
  await user.click(screen.getByRole("button", { name: "Warm and local" }));
  expect(screen.getByTestId("intake-questions")).toHaveTextContent(/question 2 of 3/i);
  await user.click(screen.getByRole("button", { name: "Buy or subscribe" }));
  expect(screen.getByTestId("intake-questions")).toHaveTextContent(/question 3 of 3/i);
  expect(fetchMock).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Photos and atmosphere" }));
  await waitFor(() => expect(screen.getByTestId("renderer")).toHaveTextContent("GeneratedPage"));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
  expect(body.messages.at(-1).content).toContain('theme "paper"');
});

test("GeneratedCanvas still works after stage update", async () => {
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