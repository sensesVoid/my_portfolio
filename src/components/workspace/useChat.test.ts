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

test("text-only build replies surface as an error", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => streamResponse([
    { type: "token", text: "What is the business name?" },
    { type: "done" },
  ])));
  const { result } = renderHook(() => useChat({ mode: "build", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("I need a site"); });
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
  expect(result.current.status).toBe("error");
  expect(result.current.error).toContain("Demo limit reached.");
  expect(result.current.view).toBeNull();
});
