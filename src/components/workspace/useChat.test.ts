// src/components/workspace/useChat.test.ts
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { splitReply, useChat } from "./useChat";

function streamResponse(events: unknown[]) {
  const sse = events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("");
  return new Response(sse, { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

afterEach(() => {
  vi.unstubAllGlobals();
  if (typeof window !== "undefined") window.sessionStorage.clear();
});

test("splitReply separates a prose line from the generated surface", () => {
  const { prose, view } = splitReply('Here you go.\nroot = ExploreView("Hi", [])');
  expect(prose).toBe("Here you go.");
  expect(view).toBe('root = ExploreView("Hi", [])');
  expect(splitReply("Just prose.").view).toBeNull();
});

test("prose-only replies stay prose in the thread", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => streamResponse([
    { type: "token", text: "Gerald builds generative UI sites and " },
    { type: "token", text: "memory systems." },
    { type: "done" },
  ])));
  const { result } = renderHook(() => useChat({ mode: "chat", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("What does Gerald do?"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(result.current.messages).toHaveLength(2);
  expect(result.current.messages[1].content).toContain("generative UI sites");
  expect(result.current.messages[1].view).toBeUndefined();
});

test("answers can carry an inline surface with their prose", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => streamResponse([
    { type: "token", text: 'Here are the memory projects.\nroot = ExploreView("Memory projects", [RepoGrid(["sqac"], "Work")])' },
    { type: "done" },
  ])));
  const { result } = renderHook(() => useChat({ mode: "chat", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("Show the memory projects"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  const reply = result.current.messages[1];
  expect(reply.content).toBe("Here are the memory projects.");
  expect(reply.view).toContain("root = ExploreView");
});

test("a prototype request runs the intake, then sends a surface-expecting brief", async () => {
  const fetchMock = vi.fn(async () => streamResponse([
    { type: "token", text: 'Here it is.\nroot = GeneratedPage("paper", "Lisbon Roastery", "Coffee", [])' },
    { type: "done" },
  ]));
  vi.stubGlobal("fetch", fetchMock);
  const { result } = renderHook(() => useChat({ mode: "chat", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("Build me a site for a coffee roastery in Lisbon"); });
  expect(fetchMock).not.toHaveBeenCalled();
  expect(result.current.intake?.kind).toBe("page");
  await act(async () => { await result.current.send("Warm and local"); });
  await act(async () => { await result.current.send("Buy or subscribe"); });
  await act(async () => { await result.current.send("Photos and atmosphere"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  const body = JSON.parse((fetchMock.mock.calls[0][1] as { body: string }).body);
  expect(body.expect).toBe("surface");
  expect(body.messages.at(-1).content).toContain("BUILD BRIEF");
  const reply = result.current.messages.at(-1);
  expect(reply?.view).toContain("GeneratedPage");
  expect(reply?.content).toBe("Here it is.");
});

test("questions after a surface skip the intake", async () => {
  const fetchMock = vi.fn(async () => streamResponse([
    { type: "token", text: 'Here are the memory projects.\nroot = ExploreView("Memory projects", [])' },
    { type: "done" },
  ]));
  fetchMock.mockImplementationOnce(async () => streamResponse([
    { type: "token", text: 'Here are the memory projects.\nroot = ExploreView("Memory projects", [])' },
    { type: "done" },
  ]));
  fetchMock.mockImplementationOnce(async () => streamResponse([
    { type: "token", text: "SQAC is a portable memory-cartridge engine." },
    { type: "done" },
  ]));
  vi.stubGlobal("fetch", fetchMock);
  const { result } = renderHook(() => useChat({ mode: "chat", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("Show the memory projects"); });
  await act(async () => { await result.current.send("What is SQAC in one line?"); });
  await waitFor(() => expect(result.current.status).toBe("idle"));
  expect(result.current.intake).toBeNull();
  expect(result.current.messages.at(-1)?.content).toContain("portable memory-cartridge");
});

test("429 becomes a friendly error", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(
    JSON.stringify({ error: "rate_limited", message: "Demo limit reached." }),
    { status: 429, headers: { "Content-Type": "application/json" } },
  )));
  const { result } = renderHook(() => useChat({ mode: "chat", apiUrl: "https://worker.test" }));
  await act(async () => { await result.current.send("hello"); });
  expect(result.current.status).toBe("error");
  expect(result.current.error).toContain("Demo limit reached.");
});




