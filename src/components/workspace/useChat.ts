"use client";

import { useEffect, useRef, useState } from "react";
import { loadMessages, loadStoredView, saveMessages, saveStoredView, type ChatMessage } from "./session";
import type { ChatMode } from "./sections";
import { createSseParser, type SseEvent } from "./sse";
import {
  composeBuildBrief, deriveIntake, detectBuildKind, isSkipAnswer, questionsForKind, type BuildIntake,
} from "./buildIntake";

export type { ChatMessage };

const VIEW_KEY = "genui-view";

// Models occasionally wrap OpenUI Lang in markdown fences despite the prompt.
// Strip fence lines before rendering so the parser always receives raw code.
function normalizeView(text: string): string {
  return text.replace(/^\s*```[a-zA-Z-]*\s*$/gm, "").trim();
}

function hasRoot(text: string): boolean {
  return /(^|\n)\s*root\s*=/.test(text);
}

export function useChat({ mode, apiUrl, storageKey = "genui-chat" }: {
  mode: ChatMode;
  apiUrl: string;
  storageKey?: string;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [view, setView] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "streaming" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [intake, setIntake] = useState<BuildIntake | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastBriefRef = useRef<{ brief: string; messages: ChatMessage[] } | null>(null);

  useEffect(() => {
    const loaded = loadMessages(storageKey);
    setMessages(loaded);
    const stored = loadStoredView(VIEW_KEY);
    if (stored) setView(stored.view);
    // Resume a half-finished Build intake after a reload; a stored view means
    // the previous intake already produced a page, so there is nothing to ask.
    setIntake(mode === "build" && !stored ? deriveIntake(loaded) : null);
    setHydrated(true);
    setLoadedKey(storageKey);
  }, [storageKey, mode]);

  const commitView = (text: string) => {
    setView(text);
    saveStoredView(VIEW_KEY, { view: text, mode, savedAt: Date.now() });
  };

  useEffect(() => {
    if (hydrated && loadedKey === storageKey) saveMessages(storageKey, messages);
  }, [hydrated, loadedKey, messages, storageKey]);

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
    let timer: ReturnType<typeof setTimeout> | null = null;
    const flush = () => {
      timer = null;
      const clean = normalizeView(output);
      if (hasRoot(clean)) setView(clean);
    };
    const parse = createSseParser((event: SseEvent) => {
      if (event.type === "token") {
        output += event.text;
        // Re-parsing the whole document per token is expensive; batch paints.
        if (!timer) timer = setTimeout(flush, 90);
      }
      if (event.type === "error") {
        failed = true;
        setError(event.message);
        setStatus("error");
      }
    });

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    // A stalled stream must not spin forever: abort after 75s of silence and
    // surface it as a failure instead of hanging on "Composing interface…".
    let timedOut = false;
    let stall: ReturnType<typeof setTimeout> | null = null;
    const armStall = () => {
      if (stall) clearTimeout(stall);
      stall = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, 75_000);
    };
    armStall();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        armStall();
        parse(decoder.decode(value, { stream: true }));
      }
    } catch (error) {
      if (!timedOut) throw error;
      failed = true;
      setError("The generator took too long. Try again, or email Gerald.");
      setStatus("error");
    } finally {
      if (stall) clearTimeout(stall);
    }
    if (timer) {
      clearTimeout(timer);
      flush();
    }
    if (!failed) setStatus("idle");
    const clean = normalizeView(output);
    return { output: clean, sawRoot: hasRoot(clean), failed };
  }

  function toWire(messages: ChatMessage[]) {
    return messages.map((message) => ({ role: message.role, content: message.view ?? message.content }));
  }

  async function generate(next: ChatMessage[], options?: { repair?: { invalid: string; error: string }; brief?: string }) {
    try {
      const wire = options?.brief
        ? [...toWire(next), { role: "user" as const, content: options.brief }]
        : toWire(next);
      const body = { mode, messages: wire, repair: options?.repair };
      let result = await request(body);
      // Build must return a page, and code-like Explore replies (assignments
      // with no root) render as nothing. Re-roll once silently in both cases;
      // plain prose answers are fine and shown as text.
      const looksLikeCode = /[A-Za-z_][\w ]*=\s*[A-Z]/.test(result.output);
      if (!options?.repair && !result.failed && !result.sawRoot && (mode === "build" || looksLikeCode)) {
        result = await request(body);
      }
      const { output, sawRoot, failed } = result;
      if (failed) return;
      if (sawRoot) {
        lastBriefRef.current = null;
        setMessages([...next, { role: "assistant", content: "Generated a view.", view: output }]);
        commitView(output);
      } else if (mode === "build") {
        const message = "The page generator returned text instead of a page. Try again — the fallback model is ready.";
        setError(message);
        setStatus("error");
        setMessages([...next, { role: "assistant", content: message }]);
      } else {
        setMessages([...next, { role: "assistant", content: output.trim() || "I couldn't finish that. Try again." }]);
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      setError((current) => current ?? "The generator could not finish. Try again, or email Gerald.");
      setStatus("error");
      setMessages([...next, { role: "assistant", content: "The generator could not finish. Try again, or email Gerald." }]);
    }
  }

  // Build mode runs a 3-question intake before any generation request: the
  // first message describes the business, the next three answers (style,
  // goal, first-screen proof) are composed into one brief. Tapping "skip" at
  // any point fills the rest from the business description. Once a view
  // exists, sends bypass intake so Regenerate and tweaks work as before.
  async function send(text: string, options?: { repair?: { invalid: string; error: string } }) {
    if (options?.repair || mode !== "build" || view) {
      const next = [...messages, { role: "user" as const, content: text }];
      setMessages(next);
      return generate(next, options);
    }
    if (!intake) {
      if (lastBriefRef.current && /^(regenerate|try again|retry)\b/i.test(text.trim())) {
        const retry = lastBriefRef.current;
        const next = [...retry.messages, { role: "user" as const, content: text }];
        setMessages(next);
        return generate(next, { brief: retry.brief });
      }
      const kind = detectBuildKind(text);
      const questions = questionsForKind(kind);
      setIntake({ business: text, answers: [], kind });
      setMessages([
        ...messages,
        { role: "user" as const, content: text },
        {
          role: "assistant" as const,
          content: kind === "dashboard"
            ? `Three quick questions before I build it, so the dashboard answers the right decisions at a glance.\n\n${questions[0].question}`
            : `Three quick questions before I build it, so the page fits your business instead of looking like everyone else's.\n\n${questions[0].question}`,
        },
      ]);
      return;
    }
    if (isSkipAnswer(text)) {
      const answers = [...intake.answers];
      const questionCount = questionsForKind(intake.kind ?? "page").length;
      while (answers.length < questionCount) answers.push("");
      const brief = composeBuildBrief(intake.business, answers, intake.kind);
      const next = [...messages, { role: "user" as const, content: text }];
      setIntake(null);
      setMessages(next);
      lastBriefRef.current = { brief, messages: next };
      return generate(next, { brief });
    }
    const answers = [...intake.answers, text];
    const questions = questionsForKind(intake.kind ?? "page");
    if (answers.length < questions.length) {
      setIntake({ business: intake.business, answers, kind: intake.kind });
      setMessages([
        ...messages,
        { role: "user" as const, content: text },
        { role: "assistant" as const, content: questions[answers.length].question },
      ]);
      return;
    }
    const brief = composeBuildBrief(intake.business, answers, intake.kind);
    const next = [...messages, { role: "user" as const, content: text }];
    setIntake(null);
    setMessages(next);
    lastBriefRef.current = { brief, messages: next };
    return generate(next, { brief });
  }

  async function repair(invalid: string, errorText: string) {
    try {
      const { output, sawRoot } = await request({ mode, messages: toWire(messages), repair: { invalid, error: errorText } });
      if (sawRoot) commitView(output);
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
    setIntake(null);
    lastBriefRef.current = null;
    setView(null);
    saveStoredView(VIEW_KEY, null);
    setStatus("idle");
    setError(null);
  }

  function clearError() {
    setError(null);
    setStatus((value) => (value === "streaming" ? value : "idle"));
  }

  return { messages, view, status, error, send, repair, stop, reset, clearError, intake };
}
