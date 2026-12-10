// src/components/workspace/session.ts
export type ChatMessage = { role: "user" | "assistant"; content: string; view?: string };

type StorageLike = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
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

export type StoredView = { view: string; mode: "explore" | "build"; savedAt: number };

export function loadStoredView(key: string, storage: StorageLike | null = defaultStorage()): StoredView | null {
  if (!storage) return null;
  try {
    const parsed = JSON.parse(storage.getItem(key) ?? "null");
    if (!parsed || typeof parsed.view !== "string") return null;
    return {
      view: parsed.view,
      mode: parsed.mode === "build" ? "build" : "explore",
      savedAt: typeof parsed.savedAt === "number" ? parsed.savedAt : 0,
    };
  } catch {
    return null;
  }
}

export function saveStoredView(
  key: string,
  value: StoredView | null,
  storage: StorageLike | null = defaultStorage(),
) {
  if (!storage) return;
  try {
    if (value) storage.setItem(key, JSON.stringify(value));
    else storage.removeItem(key);
  } catch {
    // Persistence is best-effort.
  }
}
