// src/components/workspace/session.test.ts
import { expect, test } from "vitest";
import { loadMessages, saveMessages } from "./session";

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

test("round-trips messages", () => {
  const storage = memoryStorage();
  saveMessages("chat", [{ role: "user", content: "hi" }], storage);
  expect(loadMessages("chat", storage)).toEqual([{ role: "user", content: "hi" }]);
});

test("ignores corrupt history", () => {
  const storage = memoryStorage();
  storage.setItem("chat", "{not json");
  expect(loadMessages("chat", storage)).toEqual([]);
});

test("drops entries with the wrong shape", () => {
  const storage = memoryStorage();
  storage.setItem("chat", JSON.stringify([{ role: "user", content: "ok" }, { role: "bot" }]));
  expect(loadMessages("chat", storage)).toEqual([{ role: "user", content: "ok" }]);
});

import { renderHook, waitFor } from "@testing-library/react";
import { useChat } from "./useChat";

test("useChat hydrates from session storage", async () => {
  window.sessionStorage.setItem("genui-test", JSON.stringify([{ role: "user", content: "earlier" }]));
  const { result } = renderHook(() => useChat({ mode: "explore", apiUrl: "https://worker.test", storageKey: "genui-test" }));
  await waitFor(() => expect(result.current.messages).toEqual([{ role: "user", content: "earlier" }]));
  window.sessionStorage.clear();
});
