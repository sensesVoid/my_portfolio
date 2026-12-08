"use client";

import { useState } from "react";
import type { Repo } from "../../lib/repos";
import { ChatPanel } from "./ChatPanel";
import { Sidebar } from "./Sidebar";
import { Stage } from "./Stage";
import type { ChatMode, SectionId } from "./sections";

export function Workspace({ section, repos }: { section: SectionId; repos: Repo[] }) {
  const [mode, setMode] = useState<ChatMode>(section === "playground" ? "build" : "explore");

  return (
    <div className="flex h-dvh overflow-hidden bg-brand-bg text-brand-text">
      <Sidebar active={section} repoCount={repos.length} />
      <main className="flex min-w-0 flex-1 flex-col">
        <Stage section={section} repos={repos} />
      </main>
      <ChatPanel mode={mode} onModeChange={setMode} />
    </div>
  );
}