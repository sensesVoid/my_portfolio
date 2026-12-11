// src/components/workspace/useChat.test.ts
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { useChat } from "./useChat";

function streamResponse(events: unknown[]) {
  const sse = events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
  return new Response(sse, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (typeof window !== "undefined") window.sessionStorage.clear();
});

test("send streams openui lang into view", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => streamResponse([
    { type: "token", text: "root = " },
    { type: "token", text: 'ExploreView("hi", [])' },
    { type: "done" },
  ])));
  const { result } = renderHook(() => useChat({ mode: "explore", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("show me sqac"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(result.current.view).toBe('root = ExploreView("hi", [])');
  expect(result.current.messages).toHaveLength(2);
  expect(result.current.messages[0].content).toBe("show me sqac");
});

test("build asks three intake questions before any fetch, then sends a brief", async () => {
  const fetchMock = vi.fn(async () => streamResponse([
    { type: "token", text: 'root = GeneratedPage("paper", "Lisbon Roastery", "Coffee", [])' },
    { type: "done" },
  ]));
  vi.stubGlobal("fetch", fetchMock);
  const { result } = renderHook(() => useChat({ mode: "build", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("A coffee roastery in Lisbon"); });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(result.current.messages.at(-1)?.content).toContain("What should the page feel like?");
  await act(async () => { await result.current.send("Warm and local"); });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(result.current.messages.at(-1)?.content).toBe("What should a visitor do first?");
  await act(async () => { await result.current.send("Buy or subscribe"); });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(result.current.messages.at(-1)?.content).toBe("What must the first screen prove?");
  await act(async () => { await result.current.send("Photos and atmosphere"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(result.current.view).toContain("GeneratedPage");
  const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
  const brief = body.messages.at(-1).content as string;
  expect(brief).toContain("BUILD BRIEF");
  expect(brief).toContain("Business: A coffee roastery in Lisbon");
  expect(brief).toContain('theme "paper"');
  expect(brief).toContain("CenterHero");
  expect(brief).toContain("Primary goal: Buy or subscribe");
});

test("skip at the first question generates immediately with an inferred archetype", async () => {
  const fetchMock = vi.fn(async () => streamResponse([
    { type: "token", text: 'root = GeneratedPage("studio", "Clinic Shield", "Security", [])' },
    { type: "done" },
  ]));
  vi.stubGlobal("fetch", fetchMock);
  const { result } = renderHook(() => useChat({ mode: "build", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("A boutique cybersecurity firm for small healthcare clinics"); });
  await act(async () => { await result.current.send("skip"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
  expect(body.messages.at(-1).content).toContain('theme "studio"');
  expect(result.current.intake).toBeNull();
});

test("a dashboard request runs the dashboard intake and briefs a dashboard, not a page", async () => {
  const fetchMock = vi.fn(async () => streamResponse([
    { type: "token", text: 'root = GeneratedPage("studio", "Bakery Ops", "Sales dashboard", [])' },
    { type: "done" },
  ]));
  vi.stubGlobal("fetch", fetchMock);
  const { result } = renderHook(() => useChat({ mode: "build", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("I need a metrics dashboard for my bakery"); });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(result.current.intake?.kind).toBe("dashboard");
  expect(result.current.messages.at(-1)?.content).toContain("dashboard feel like");
  await act(async () => { await result.current.send("Bold and technical"); });
  expect(result.current.messages.at(-1)?.content).toContain("decision");
  await act(async () => { await result.current.send("Revenue and sales"); });
  expect(result.current.messages.at(-1)?.content).toContain("numbers and tables");
  await act(async () => { await result.current.send("Sales trend"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
  const brief = body.messages.at(-1).content as string;
  expect(brief).toContain("KIND (binding): dashboard");
  expect(brief).toContain("NOT a marketing web page");
  expect(brief).toContain("KpiGrid");
  expect(brief).toContain("DataTable");
  expect(brief).toContain("sample=true");
});

test("text-only build replies surface as an error", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => streamResponse([
    { type: "token", text: "What is the business name?" },
    { type: "done" },
  ])));
  const { result } = renderHook(() => useChat({ mode: "build", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("I need a site"); });
  await act(async () => { await result.current.send("skip"); });
  await waitFor(() => expect(result.current.status).toBe("error"));
  expect(result.current.view).toBeNull();
  expect(result.current.error).toMatch(/text instead of a page/i);
});

test("code-like explore replies without a root are retried once", async () => {
  const fetchMock = vi.fn(async () => streamResponse([
    { type: "token", text: 'memory projects = RepoGrid(["sqac"], "Memory Projects")' },
    { type: "done" },
  ]));
  fetchMock.mockImplementationOnce(async () => streamResponse([
    { type: "token", text: 'memory projects = RepoGrid(["sqac"], "Memory Projects")' },
    { type: "done" },
  ]));
  fetchMock.mockImplementationOnce(async () => streamResponse([
    { type: "token", text: 'root = ExploreView("Memory projects", [])' },
    { type: "done" },
  ]));
  vi.stubGlobal("fetch", fetchMock);
  const { result } = renderHook(() => useChat({ mode: "explore", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("show me the memory projects"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(result.current.view).toBe('root = ExploreView("Memory projects", [])');
});

test("429 becomes a friendly error", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(
    JSON.stringify({ error: "rate_limited", message: "Demo limit reached." }),
    { status: 429, headers: { "Content-Type": "application/json" } },
  )));
  const { result } = renderHook(() => useChat({ mode: "build", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("a coffee shop"); });
  await act(async () => { await result.current.send("skip"); });
  expect(result.current.status).toBe("error");
  expect(result.current.error).toContain("Demo limit reached.");
  expect(result.current.view).toBeNull();
});
