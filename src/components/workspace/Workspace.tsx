"use client";

import { useEffect, useRef, useState } from "react";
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
import type { SectionId } from "./sections";

export function Workspace({
  section, repos, apiUrl = import.meta.env.PUBLIC_GENUI_API_URL ?? "http://localhost:8787",
}: {
  section: SectionId;
  repos: Repo[];
  apiUrl?: string;
}) {
  const [chatOpen, setChatOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeName>("light");
  const chat = useChat({ mode: "chat", apiUrl, storageKey: "genui-chat" });

  // The blocking ThemeScript sets data-theme before paint; mirror it into state.
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  // On narrow screens the chat is a full-screen drawer that stays open: it is
  // now the primary surface, not an overlay on a generated canvas.
  function toggleTheme() {
    const next: ThemeName = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  }

  const send = chat.send;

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
        {chat.messages.length === 0 && chat.status !== "streaming" ? (
          <Stage
            section={section}
            repos={repos}
            error={chat.error}
            onDismissError={chat.clearError}
            onGenerate={section === "work"
              ? () => send("Generate a visual repo browser for Gerald's featured work using the repo index. Static cards, no interactions.")
              : undefined}
          />
        ) : null}
        <ChatPanel
          open={chatOpen}
          onClose={() => setChatOpen(false)}
          messages={chat.messages}
          draft={chat.draft}
          status={chat.status}
          error={chat.error}
          onSend={send}
          onStop={chat.stop}
          onRetrySurface={chat.retrySurface}
          repos={repos}
          intakeQuestion={intakeQuestionFor(chat.intake)}
        />
        </main>
      </div>
      <BriefModal />
    </div>
  );
}
