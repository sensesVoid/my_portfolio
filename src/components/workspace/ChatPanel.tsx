"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "./useChat";
import type { ChatMode } from "./sections";
import type { BuildQuestion } from "./buildIntake";

const STARTERS: Record<ChatMode, string[]> = {
  explore: ["What does Gerald build?", "Show me the memory projects", "Which offer fits my startup?"],
  build: ["A coffee roastery in Lisbon", "A bookkeeping studio for freelancers", "A boutique cybersecurity firm"],
};

export function ChatPanel({
  mode, onModeChange, messages, status, error, onSend, onStop, open, onClose, hasView, intakeQuestion = null,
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
  hasView: boolean;
  intakeQuestion?: (BuildQuestion & { index: number }) | null;
}) {
  const [input, setInput] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open) setHistoryOpen(true);
  }, [open, messages.length]);

  function submit() {
    const text = input.trim();
    if (!text || status === "streaming") return;
    onSend(text);
    setInput("");
  }

  const transcriptOpen = historyOpen && messages.length > 0;
  const latest = [...messages].reverse().find((message) => message.role === "assistant");

  return (
    <section
      id="chat-panel"
      aria-label="Chat"
      className={open
        ? "fixed inset-0 z-40 flex flex-col bg-brand-bg lg:static lg:z-auto lg:bg-transparent"
        : "relative z-20 shrink-0 border-t border-brand-border bg-brand-bg"}
    >
      {open ? (
        <div className="flex items-center justify-between border-b border-brand-border px-4 py-3 lg:hidden">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-muted">Chat</span>
          <button type="button" onClick={onClose} aria-label="Close chat" className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">
            Close
          </button>
        </div>
      ) : null}
      {transcriptOpen ? (
        <div className={open ? "flex-1 overflow-y-auto" : "hidden max-h-[36vh] overflow-y-auto border-b border-brand-border/60 lg:block"}>
          <div className="mx-auto w-full max-w-5xl space-y-4 px-4 py-4 lg:px-8">
            {messages.map((message, index) => (
              <div key={index} className={message.role === "user" ? "flex justify-end" : "flex"}>
                {message.role === "user" ? (
                  <div className="max-w-[80%] bg-brand-text px-3 py-2 text-sm text-brand-bg">{message.content}</div>
                ) : (
                  <div className="max-w-[80%] border-l border-brand-accent pl-3 text-sm leading-relaxed text-brand-muted">{message.content}</div>
                )}
              </div>
            ))}
            {status === "streaming" ? <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-accent">Generating interface…</p> : null}
            {error ? (
              <p role="alert" className="border-l-2 border-brand-warning pl-3 text-sm text-brand-warning">
                {error} <a href="/contact/" className="underline">Contact Gerald</a>.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
      {!transcriptOpen && (error || (latest && !hasView)) ? (
        <div className="mx-auto w-full max-w-5xl px-4 pt-2 lg:px-8">
          <div className={error ? "border-l-2 border-brand-warning bg-brand-elevated px-3 py-2" : "border-l-2 border-brand-accent bg-brand-elevated px-3 py-2"}>
            <p role={error ? "alert" : undefined} className="line-clamp-2 text-xs leading-relaxed text-brand-muted">
              {error ?? latest?.content}
            </p>
            {messages.length > 0 ? (
              <button type="button" onClick={() => setHistoryOpen(true)} className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-brand-accent hover:text-brand-accent-hover">
                Open transcript
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="mx-auto mt-auto w-full max-w-5xl px-4 pb-3 pt-2 lg:px-8">
        <div className="flex items-center justify-between gap-3 border-b border-brand-border pb-2">
          <div className="flex items-center gap-1">
            {(["explore", "build"] as ChatMode[]).map((value) => (
              <button key={value} type="button" role="tab" aria-label={value === "explore" ? "Explore" : "Build"} aria-selected={mode === value} onClick={() => onModeChange(value)}
                className={mode === value
                  ? "border border-brand-text bg-brand-text px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-bg"
                  : "border border-transparent px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-muted hover:text-brand-text"}>
                {value}
              </button>
            ))}
          </div>
          {messages.length > 0 ? (
            <button type="button" onClick={() => setHistoryOpen((value) => !value)}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted hover:text-brand-text">
              {transcriptOpen ? "Hide history" : `History ${messages.length}`}
            </button>
          ) : null}
        </div>
        {messages.length === 0 ? (
          <div className="hidden flex-wrap gap-2 pt-2 sm:flex">
            {STARTERS[mode].map((starter) => (
              <button key={starter} type="button" onClick={() => setInput(starter)}
                className="border border-brand-border px-2 py-1 text-xs text-brand-muted hover:border-brand-text hover:text-brand-text">
                {starter}
              </button>
            ))}
          </div>
        ) : null}
        {intakeQuestion && status !== "streaming" ? (
          <div className="border border-brand-accent/40 bg-brand-elevated px-3 py-3" data-testid="intake-questions">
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
        <form onSubmit={(event) => { event.preventDefault(); submit(); }} className="mt-2 flex items-end gap-2">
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
            placeholder={intakeQuestion
              ? "Type your own answer…"
              : mode === "build"
                ? "Describe your business…"
                : "Ask about my work, stack, or services…"}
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
          {mode === "build" ? "Build · 3 quick questions, then a page that fits your business" : "Explore · answers render as interface blocks"}
        </p>
      </div>
    </section>
  );
}
