// src/components/workspace/session.ts
export type ChatMessage = { role: "user" | "assistant"; content: string; view?: string };

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

function defaultStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function loadMessages(key: string, storage: StorageLike | null = defaultStorage()): ChatMessage[] {
  if (!storage) return [];
  try {
    const parsed = JSON.parse(storage.getItem(key) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is ChatMessage =>
        item && (item.role === "user" || item.role === "assistant") && typeof item.content === "string",
    );
  } catch {
    return [];
  }
}

export function saveMessages(key: string, messages: ChatMessage[], storage: StorageLike | null = defaultStorage()) {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(messages));
  } catch {
    // Storage can be full or disabled; chat still works in memory.
  }
}
