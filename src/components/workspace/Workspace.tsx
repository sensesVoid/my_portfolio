"use client";

import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { PROFILE } from "../../data/profile";
import type { Repo } from "../../lib/repos";
import { BriefModal } from "./BriefModal";
import { ChatPanel } from "./ChatPanel";
import { MobileBar } from "./MobileBar";
import { Sidebar } from "./Sidebar";
import { Stage } from "./Stage";
import { ThemeToggle, applyTheme, type ThemeName } from "./ThemeToggle";
import { useChat } from "./useChat";
import { intakeQuestionFor } from "./buildIntake";
import { loadStoredView } from "./session";
import type { ChatMode, SectionId } from "./sections";

const GeneratedCanvas = lazy(() =>
  import("./GeneratedCanvas").then((module) => ({ default: module.GeneratedCanvas })),
);

// After a deploy, a tab that is still running the previous HTML can request a
// chunk that no longer exists. Reload once so it picks up the current build
// instead of sitting on a blank canvas with no error.
class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    if (!/chunk|dynamically imported|Failed to fetch/i.test(error.message)) return;
    try {
      const last = Number(sessionStorage.getItem("genui-reload-at") ?? 0);
      if (Date.now() - last < 30_000) return;
      sessionStorage.setItem("genui-reload-at", String(Date.now()));
      window.location.reload();
    } catch {
      // storage unavailable: the fallback below still offers a manual reload.
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <p className="p-6 font-mono text-xs text-brand-muted">
          This view couldn't load.{" "}
          <a href="" onClick={(event) => { event.preventDefault(); window.location.reload(); }} className="underline">Refresh the page</a>{" "}
          to pick up the latest version.
        </p>
      );
    }
    return this.props.children;
  }
}

export function Workspace({
  section, repos, apiUrl = import.meta.env.PUBLIC_GENUI_API_URL ?? "http://localhost:8787",
}: {
  section: SectionId;
  repos: Repo[];
  apiUrl?: string;
}) {
  const [mode, setMode] = useState<ChatMode>(section === "playground" ? "build" : "explore");
  const [generation, setGeneration] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeName>("light");
  const chat = useChat({ mode, apiUrl, storageKey: `genui-chat-${mode}` });

  // The blocking ThemeScript sets data-theme before paint; mirror it into state.
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  // Restore the mode that produced a persisted view so the canvas renders
  // with the matching component library after navigation.
  useEffect(() => {
    const stored = loadStoredView("genui-view");
    if (stored) setMode(stored.mode);
  }, []);

  // On narrow screens the chat is a full-screen drawer. Close it when a
  // generation succeeds so the new page is actually visible; keep it open on
  // error so the failure stays in view.
  const wasStreamingRef = useRef(false);
  useEffect(() => {
    if (chat.status === "streaming") {
      wasStreamingRef.current = true;
      return;
    }
    if (wasStreamingRef.current && chat.status === "idle" && chat.view) {
      setChatOpen(false);
    }
    wasStreamingRef.current = false;
  }, [chat.status, chat.view]);

  function toggleTheme() {
    const next: ThemeName = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }

  async function send(text: string) {
    setGeneration((value) => value + 1);
    await chat.send(text);
  }

  function changeMode(next: ChatMode) {
    setMode(next);
    chat.reset();
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-brand-bg text-brand-text">
      <MobileBar active={section} onOpenChat={() => setChatOpen(true)} theme={theme} onToggleTheme={toggleTheme} />

      <header className="hidden h-14 shrink-0 items-center justify-between border-b border-brand-border px-5 lg:flex">
        <a href="/" className="flex items-center gap-3">
          <img src="/gerald-aton-portrait.jpg" alt="" className="h-8 w-8 border border-brand-border object-cover" />
          <span className="text-sm font-medium">{PROFILE.name}</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-muted">{PROFILE.role}</span>
        </a>
        <div className="flex items-center gap-6">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">
            <span className="h-1.5 w-1.5 bg-brand-available" aria-hidden="true" />
            {PROFILE.availability}
          </span>
          <a href="/contact/" className="border border-brand-text bg-brand-text px-4 py-2 text-xs font-medium text-brand-bg transition-colors hover:border-brand-accent hover:bg-brand-accent">
            Start a project
          </a>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <Sidebar active={section} repoCount={repos.length} />
        <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        {chat.view ? (
          <CanvasBoundary>
            <Suspense fallback={<p className="p-6 font-mono text-xs text-brand-muted">Loading renderer…</p>}>
            <GeneratedCanvas
              key={generation}
              mode={mode}
              response={chat.view}
              isStreaming={chat.status === "streaming"}
              repos={repos}
              onBack={chat.reset}
              onDelete={chat.reset}
              onRegenerate={() => send("Regenerate this view.")}
              onRepair={chat.repair}
            />
            </Suspense>
          </CanvasBoundary>
        ) : (
          <Stage
            section={section}
            repos={repos}
            error={chat.error}
            onDismissError={chat.clearError}
            onGenerate={section === "work"
              ? () => send("Generate a visual repo browser for Gerald's featured work using the repo index. Static cards, no interactions.")
              : undefined}
          />
        )}
        <ChatPanel
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          mode={mode}
          onModeChange={changeMode}
          messages={chat.messages}
          status={chat.status}
          error={chat.error}
          onSend={send}
          onStop={chat.stop}
          hasView={Boolean(chat.view)}
          intakeQuestion={mode === "build" ? intakeQuestionFor(chat.intake) : null}
        />
        </main>
      </div>
      <BriefModal />
    </div>
  );
}
