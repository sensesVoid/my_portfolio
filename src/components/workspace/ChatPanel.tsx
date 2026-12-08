"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "./useChat";
import type { ChatMode } from "./sections";

const STARTERS: Record<ChatMode, string[]> = {
  explore: ["What does Gerald build?", "Show me the memory projects", "Which offer fits my startup?"],
  build: ["A coffee roastery in Lisbon", "A bookkeeping studio for freelancers", "A boutique cybersecurity firm"],
};

export function ChatPanel({
  mode, onModeChange, messages, status, error, onSend, onStop, open, onClose,
}: {
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  messages: ChatMessage[];
  status: "idle" | "streaming" | "error";
  error: string | null;
  onSend: (text: string) => void;
  onStop: () => void;
  open: boolean;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) closeRef.current?.focus();
  }, [open]);

  function submit() {
    const text = input.trim();
    if (!text || status === "streaming") return;
    onSend(text);
    setInput("");
  }

  return (
    <aside
      id="chat-panel"
      aria-label="Chat"
      className={[
        "flex-col border-brand-border bg-brand-elevated",
        open ? "fixed inset-0 z-40 flex h-dvh w-full" : "hidden",
        "lg:static lg:z-auto lg:flex lg:h-auto lg:w-[380px] lg:shrink-0 lg:border-l",
      ].join(" ")}
    >
      <div className="border-b border-brand-border p-4">
        <div role="tablist" aria-label="Chat mode" className="grid grid-cols-2 gap-1 rounded-md bg-brand-bg p-1">
          {(["explore", "build"] as ChatMode[]).map((value) => (
            <button key={value} role="tab" type="button" aria-selected={mode === value} onClick={() => onModeChange(value)}
              className={mode === value
                ? "rounded bg-brand-elevated px-3 py-1.5 text-sm text-brand-text"
                : "rounded px-3 py-1.5 text-sm text-brand-muted hover:text-brand-text"}>
              {value === "explore" ? "Explore" : "Build"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 ? (
          <>
            <p className="text-sm text-brand-muted">
              {mode === "explore"
                ? "Ask about my work, stack, or services. Answers render as interfaces."
                : "Describe your business and I'll assemble a page concept in the stage."}
            </p>
            <div className="space-y-2">
              {STARTERS[mode].map((starter) => (
                <button key={starter} type="button" onClick={() => setInput(starter)}
                  className="block w-full rounded-md border border-brand-border px-3 py-2 text-left text-sm text-brand-muted hover:border-brand-accent/40 hover:text-brand-text">
                  {starter}
                </button>
              ))}
            </div>
          </>
        ) : (
          messages.map((message, index) => (
            <div key={index} className={message.role === "user"
              ? "ml-auto max-w-[85%] rounded-lg bg-brand-accent/15 px-3 py-2 text-sm text-brand-text"
              : "max-w-[90%] text-sm text-brand-muted"}>
              {message.content}
            </div>
          ))
        )}
        {status === "streaming" ? <p className="font-mono text-[11px] text-brand-accent">Generating interface…</p> : null}
        {error ? (
          <p role="alert" className="rounded-md border border-brand-warning/50 p-3 text-sm text-brand-warning">
            {error} <a href="/contact/" className="underline">Contact Gerald</a>.
          </p>
        ) : null}
      </div>

      {open ? (
        <button ref={closeRef} type="button" onClick={onClose} className="ml-2 text-xs text-brand-muted lg:hidden">
          Close chat
        </button>
      ) : null}

      <form className="border-t border-brand-border p-4" onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <label htmlFor="chat-input" className="sr-only">Message</label>
        <textarea id="chat-input" rows={3} value={input} onChange={(event) => setInput(event.target.value)}
          placeholder={mode === "explore"
            ? "Ask about my work, stack, or services…"
            : "Describe your business and I'll generate a page concept…"}
          className="w-full resize-none rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-accent focus:outline-none" />
        {status === "streaming" ? (
          <button type="button" onClick={onStop} className="mt-2 w-full rounded-md border border-brand-border px-3 py-2 text-sm text-brand-text">
            Stop
          </button>
        ) : (
          <button type="submit" disabled={!input.trim()} className="mt-2 w-full rounded-md bg-brand-accent px-3 py-2 text-sm font-medium text-brand-bg disabled:opacity-40">
            Send
          </button>
        )}
      </form>
    </aside>
  );
}
