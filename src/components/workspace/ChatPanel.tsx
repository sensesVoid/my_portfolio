// src/components/workspace/ChatPanel.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "./useChat";
import type { BuildQuestion } from "./buildIntake";
import type { Repo } from "../../lib/repos";
import { InlineSurface } from "./InlineSurface";

const STARTERS = [
  "What does Gerald build?",
  "Show me the memory projects",
  "A coffee roastery prototype",
  "A bakery sales dashboard",
];

/** A surface still streaming: rendered directly from the live draft. */
function draftSurface(draft: string): string | null {
  return /(^|\n)\s*root\s*=/.test(draft) ? draft : null;
}

function proseOf(draft: string): string {
  const index = draft.search(/(^|\n)\s*root\s*=/);
  return (index === -1 ? draft : draft.slice(0, index)).trim();
}

export function ChatPanel({
  messages, draft, status, error, onSend, onStop, onRetrySurface, repos,
  open, onClose, intakeQuestion = null,
}: {
  messages: ChatMessage[];
  draft: string | null;
  status: "idle" | "streaming" | "error";
  error: string | null;
  onSend: (text: string) => void;
  onStop: () => void;
  onRetrySurface: (view: string) => void;
  repos: Repo[];
  open: boolean;
  onClose: () => void;
  intakeQuestion?: (BuildQuestion & { index: number }) | null;
}) {
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  // Follow the conversation as it grows (and while a surface streams in).
  useEffect(() => {
    // jsdom (tests) has no layout, so scrollIntoView may be absent.
    endRef.current?.scrollIntoView?.({ block: "end" });
  }, [messages.length, draft, status]);

  function submit() {
    const text = input.trim();
    if (!text || status === "streaming") return;
    onSend(text);
    setInput("");
  }

  const liveSurface = status === "streaming" && draft ? draftSurface(draft) : null;
  const liveProse = status === "streaming" && draft ? proseOf(draft) : "";

  return (
    <section
      id="chat-panel"
      aria-label="Chat"
      className={open
        ? "fixed inset-0 z-40 flex h-dvh flex-col bg-brand-bg lg:static lg:z-auto lg:h-auto"
        : "hidden min-h-0 flex-1 flex-col bg-brand-bg lg:flex"}
    >
      {open ? (
        <div className="flex items-center justify-between border-b border-brand-border px-4 py-3 lg:hidden">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-muted">Chat</span>
          <button type="button" onClick={onClose} aria-label="Close chat" className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">
            Close
          </button>
        </div>
      ) : null}
      <div className="min-h-0 flex-1 overflow-y-auto" aria-live="polite">
        <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 lg:px-8">
          {messages.length === 0 && status !== "streaming" ? (
            <div className="space-y-3 border border-brand-border bg-brand-elevated p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">Ask or prototype</p>
              <p className="max-w-xl text-sm leading-relaxed text-brand-muted">
                Ask about Gerald's work and offers — answers render as interfaces. Describe a business and I'll
                build a page, dashboard, or form prototype right here in the chat.
              </p>
              <div className="flex flex-wrap gap-2">
                {STARTERS.map((starter) => (
                  <button key={starter} type="button" onClick={() => onSend(starter)}
                    className="border border-brand-border px-2.5 py-1.5 text-xs text-brand-muted transition-colors hover:border-brand-text hover:text-brand-text">
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {messages.map((message, index) => (
            <div key={index} className={message.role === "user" ? "flex justify-end" : "flex"}>
              {message.role === "user" ? (
                <div className="max-w-[85%] bg-brand-text px-3 py-2 text-sm text-brand-bg">{message.content}</div>
              ) : (
                <div className="w-full max-w-full border-l border-brand-accent pl-3">
                  {message.content ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-brand-text">{message.content}</p>
                  ) : null}
                  {message.view ? (
                    <InlineSurface view={message.view} repos={repos} onRetry={() => onRetrySurface(message.view!)} />
                  ) : null}
                </div>
              )}
            </div>
          ))}

          {status === "streaming" ? (
            <div className="flex">
              <div className="w-full border-l border-brand-accent pl-3">
                {liveProse ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-brand-text">{liveProse}</p>
                ) : (
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-accent">Composing…</p>
                )}
                {liveSurface ? <InlineSurface view={liveSurface} repos={repos} isStreaming /> : null}
              </div>
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="border-l-2 border-brand-warning pl-3 text-sm text-brand-warning">
              {error} <a href="/contact/" className="underline">Contact Gerald</a>.
            </p>
          ) : null}
          <div ref={endRef} />
        </div>
      </div>

      <div className="border-t border-brand-border">
        <div className="mx-auto w-full max-w-4xl px-4 pb-3 pt-3 lg:px-8">
          {intakeQuestion && status !== "streaming" ? (
            <div className="mb-2 border border-brand-accent/40 bg-brand-elevated px-3 py-3" data-testid="intake-questions">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-accent">
                Question {intakeQuestion.index + 1} of 3 · {intakeQuestion.question}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">{intakeQuestion.hint}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {intakeQuestion.options.map((option) => (
                  <button key={option} type="button" onClick={() => onSend(option)}
                    className="border border-brand-border px-2.5 py-1.5 text-xs text-brand-text transition-colors hover:border-brand-accent hover:text-brand-accent">
                    {option}
                  </button>
                ))}
                <button type="button" onClick={() => onSend("Surprise me — you choose")}
                  className="px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-muted hover:text-brand-text">
                  Skip questions
                </button>
              </div>
            </div>
          ) : null}
          <form onSubmit={(event) => { event.preventDefault(); submit(); }} className="flex items-end gap-2">
            <label htmlFor="chat-input" className="sr-only">Message</label>
            <textarea
              ref={inputRef}
              id="chat-input"
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  submit();
                }
              }}
              placeholder={intakeQuestion ? "Type your own answer…" : "Ask anything, or describe a business to prototype…"}
              className="min-h-[44px] flex-1 resize-none border border-brand-border bg-brand-elevated px-3 py-3 text-sm text-brand-text placeholder:text-brand-faint focus:border-brand-accent focus:outline-none"
            />
            {status === "streaming" ? (
              <button type="button" onClick={onStop} className="h-11 border border-brand-border px-4 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-text">
                Stop
              </button>
            ) : (
              <button type="submit" disabled={!input.trim()} className="h-11 border border-brand-text bg-brand-text px-5 text-sm font-medium text-brand-bg transition-colors hover:border-brand-accent hover:bg-brand-accent disabled:pointer-events-none disabled:opacity-30">
                Send
              </button>
            )}
          </form>
          <p className="mt-1.5 hidden font-mono text-[9px] uppercase tracking-[0.14em] text-brand-faint sm:block">
            Chat · answers and interfaces in one thread · click a prototype's CTA to send a brief
          </p>
        </div>
      </div>
    </section>
  );
}
