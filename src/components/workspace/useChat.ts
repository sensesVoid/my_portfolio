"use client";

import { useEffect, useRef, useState } from "react";
import { loadMessages, saveMessages, type ChatMessage } from "./session";
import type { ChatMode } from "./sections";
import { createSseParser, type SseEvent } from "./sse";

export type { ChatMessage };

// Models occasionally wrap OpenUI Lang in markdown fences despite the prompt.
// Strip fence lines before rendering so the parser always receives raw code.
function normalizeView(text: string): string {
  return text.replace(/^\s*```[a-zA-Z-]*\s*$/gm, "").trim();
}

export function useChat({ mode, apiUrl, storageKey = "genui-chat" }: {
  mode: ChatMode;
  apiUrl: string;
  storageKey?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [view, setView] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [status, setStatus] = useState<"idle" | "streaming" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setMessages(loadMessages(storageKey));
    setHydrated(true);
  }, [storageKey]);

  useEffect(() => {
    if (hydrated) saveMessages(storageKey, messages);
  }, [hydrated, messages, storageKey]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function request(body: unknown): Promise<{ output: string; sawRoot: boolean; failed: boolean }> {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setStatus("streaming");
    setError(null);
    let output = "";

    const response = await fetch(`${apiUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      const message = payload.message ?? "The generator is unavailable. Email Gerald and he'll help.";
      setError(message);
      setStatus("error");
      throw new Error(message);
    }

    let failed = false;
    const parse = createSseParser((event: SseEvent) => {
      if (event.type === "token") {
        output += event.text;
        const clean = normalizeView(output);
        if (/(^|\n)\s*root\s*=/.test(clean)) setView(clean);
      }
      if (event.type === "error") {
        failed = true;
        setError(event.message);
        setStatus("error");
      }
    });

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      parse(decoder.decode(value, { stream: true }));
    }
    if (!failed) setStatus("idle");
    const clean = normalizeView(output);
    return { output: clean, sawRoot: /(^|\n)\s*root\s*=/.test(clean), failed };
  }

  function toWire(messages: ChatMessage[]) {
    return messages.map((message) => ({ role: message.role, content: message.view ?? message.content }));
  }

  async function send(text: string, options?: { repair?: { invalid: string; error: string } }) {
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    try {
      const { output, sawRoot, failed } = await request({ mode, messages: toWire(next), repair: options?.repair });
      if (failed) return;
      if (sawRoot) {
        setMessages([...next, { role: "assistant", content: "Generated a view.", view: output }]);
        setView(output);
      } else {
        setMessages([...next, { role: "assistant", content: output.trim() || "I couldn't finish that. Try again." }]);
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      setMessages([...next, { role: "assistant", content: "The generator could not finish. Try again, or email Gerald." }]);
    }
  }

  async function repair(invalid: string, errorText: string) {
    try {
      const { output, sawRoot } = await request({ mode, messages: toWire(messages), repair: { invalid, error: errorText } });
      if (sawRoot) setView(output);
    } catch {
      // request already set the visible error state; an abort is harmless.
    }
  }

  function stop() {
    abortRef.current?.abort();
    setStatus("idle");
  }

  function reset() {
    abortRef.current?.abort();
    setView(null);
    setStatus("idle");
    setError(null);
  }

  return { messages, view, status, error, send, repair, stop, reset };
}
