"use client";

import { useState } from "react";
import type { ChatMode } from "./sections";

const STARTERS: Record<ChatMode, string[]> = {
  explore: ["What does Gerald build?", "Show me the memory projects", "Which offer fits my startup?"],
  build: ["A coffee roastery in Lisbon", "A bookkeeping studio for freelancers", "A boutique cybersecurity firm"],
};

export function ChatPanel({
  mode,
  onModeChange,
  onSend,
}: {
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  onSend?: (text: string) => void;
}) {
  const [input, setInput] = useState("");

  function submit() {
    const text = input.trim();
    if (!text) return;
    onSend?.(text);
    setInput("");
  }

  return (
    <aside className="hidden w-[380px] shrink-0 flex-col border-l border-brand-border bg-brand-elevated md:flex">
      <div className="border-b border-brand-border p-4">
        <div role="tablist" aria-label="Chat mode" className="grid grid-cols-2 gap-1 rounded-md bg-brand-bg p-1">
          {(["explore", "build"] as ChatMode[]).map((value) => (
            <button
              key={value}
              role="tab"
              type="button"
              aria-selected={mode === value}
              onClick={() => onModeChange(value)}
              className={
                mode === value
                  ? "rounded bg-brand-elevated px-3 py-1.5 text-sm text-brand-text"
                  : "rounded px-3 py-1.5 text-sm text-brand-muted hover:text-brand-text"
              }
            >
              {value === "explore" ? "Explore" : "Build"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <p className="text-sm text-brand-muted">
          {mode === "explore"
            ? "Ask about my work, stack, or services. Answers render as interfaces."
            : "Describe your business and I'll assemble a page concept in the stage."}
        </p>
        <div className="space-y-2">
          {STARTERS[mode].map((starter) => (
            <button
              key={starter}
              type="button"
              onClick={() => setInput(starter)}
              className="block w-full rounded-md border border-brand-border px-3 py-2 text-left text-sm text-brand-muted hover:border-brand-accent/40 hover:text-brand-text"
            >
              {starter}
            </button>
          ))}
        </div>
      </div>

      <form
        className="border-t border-brand-border p-4"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-input"
          rows={3}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={
            mode === "explore"
              ? "Ask about my work, stack, or services…"
              : "Describe your business and I'll generate a page concept…"
          }
          className="w-full resize-none rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="mt-2 w-full rounded-md bg-brand-accent px-3 py-2 text-sm font-medium text-brand-bg disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </aside>
  );
}