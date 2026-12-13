"use client";

import { useEffect, useRef, useState } from "react";
import { loadMessages, saveMessages, type ChatMessage } from "./session";
import type { ChatMode } from "./sections";
import { createSseParser, type SseEvent } from "./sse";
import {
  composeBuildBrief, deriveIntake, detectBuildKind, isPrototypeRequest, isSkipAnswer,
  questionsForKind, type BuildIntake,
} from "./buildIntake";

export type { ChatMessage };

/** Split "one sentence of prose + root = ..." into its parts. */
export function splitReply(output: string): { prose: string; view: string | null } {
  const match = output.match(/(^|\n)\s*root\s*=/);
  if (!match || match.index === undefined) return { prose: output.trim(), view: null };
  const start = match.index + match[1].length;
  const prose = output.slice(0, start).trim();
  const view = output.slice(start).trim();
  return { prose, view: view || null };
}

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
  const [draft, setDraft] = useState<string | null>(null);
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
    // Resume a half-finished intake after a reload; if a surface already
    // landed the flow is complete, so there is nothing left to ask.
    setIntake(loaded.some((message) => message.view) ? null : deriveIntake(loaded));
    setHydrated(true);
    setLoadedKey(storageKey);
  }, [storageKey]);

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
      setDraft(normalizeView(output));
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
    setDraft(null);
    if (!failed) setStatus("idle");
    const clean = normalizeView(output);
    return { output: clean, sawRoot: hasRoot(clean), failed };
  }

  function toWire(messages: ChatMessage[]) {
    return messages.map((message) => ({ role: message.role, content: message.view ?? message.content }));
  }

  async function generate(next: ChatMessage[], options?: { brief?: string; expectSurface?: boolean }) {
    try {
      const wire = options?.brief
        ? [...toWire(next), { role: "user" as const, content: options.brief }]
        : toWire(next);
      const body = { mode, messages: wire, expect: options?.expectSurface ? "surface" : undefined };
      let result = await request(body);
      // A required surface that came back as prose, or a code-like reply with
      // no root, renders as nothing useful — re-roll once. Plain prose answers
      // are legitimate replies in unified chat.
      const looksLikeCode = /[A-Za-z_][\w ]*=\s*[A-Z]/.test(result.output);
      if (!result.failed && !result.sawRoot && (options?.expectSurface || looksLikeCode)) {
        result = await request(body);
      }
      const { output, failed } = result;
      if (failed) return;
      const { prose, view } = splitReply(output);
      if (view) {
        lastBriefRef.current = null;
        const fallbackProse = /^\s*root\s*=\s*GeneratedPage/.test(view)
          ? "Here's the prototype."
          : "Here's the interface.";
        setMessages([...next, {
          role: "assistant",
          content: prose || fallbackProse,
          view,
        }]);
      } else if (options?.expectSurface) {
        const message = "I couldn't finish that surface. Ask me again and I'll rebuild it.";
        setError(message);
        setStatus("error");
        setMessages([...next, { role: "assistant", content: message }]);
      } else {
        setMessages([...next, { role: "assistant", content: prose || "I couldn't finish that. Try again." }]);
      }
    } catch (error) {
      if ((error as Error).name === "AbortError") return;
      setError((current) => current ?? "The generator could not finish. Try again, or email Gerald.");
      setStatus("error");
      setMessages([...next, { role: "assistant", content: "The generator could not finish. Try again, or email Gerald." }]);
    }
  }

  // One conversation, three shapes of reply: prose, prose + ExploreView, or
  // prose + GeneratedPage. The 3-question intake only interrupts a *new*
  // prototype request before any surface exists; everything else — questions,
  // edits, follow-ups — goes straight to the model.
  async function send(text: string) {
    if (intake) return answerIntake(text);
    if (lastBriefRef.current && /^(regenerate|try again|retry)\b/i.test(text.trim())) {
      const retry = lastBriefRef.current;
      const next = [...retry.messages, { role: "user" as const, content: text }];
      setMessages(next);
      return generate(next, { brief: retry.brief, expectSurface: true });
    }
    const hasSurface = messages.some((message) => message.view);
    if (!hasSurface && isPrototypeRequest(text)) {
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
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    return generate(next);
  }

  async function answerIntake(text: string) {
    if (!intake) return;
    if (isSkipAnswer(text)) {
      const answers = [...intake.answers];
      const questionCount = questionsForKind(intake.kind ?? "page").length;
      while (answers.length < questionCount) answers.push("");
      const brief = composeBuildBrief(intake.business, answers, intake.kind);
      const next = [...messages, { role: "user" as const, content: text }];
      setIntake(null);
      setMessages(next);
      lastBriefRef.current = { brief, messages: next };
      return generate(next, { brief, expectSurface: true });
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
    return generate(next, { brief, expectSurface: true });
  }

  /** Drop a surface that failed to render and regenerate it in place. */
  async function retrySurface(view: string) {
    const kept = messages.filter((message) => message.view !== view);
    setMessages(kept);
    return generate(kept, { expectSurface: true });
  }

  function stop() {
    abortRef.current?.abort();
    setDraft(null);
    setStatus("idle");
  }

  function reset() {
    abortRef.current?.abort();
    setIntake(null);
    lastBriefRef.current = null;
    setMessages([]);
    setDraft(null);
    setStatus("idle");
    setError(null);
  }

  function clearError() {
    setError(null);
    setStatus((value) => (value === "streaming" ? value : "idle"));
  }

  return { messages, draft, status, error, send, stop, reset, clearError, intake, retrySurface };
}
