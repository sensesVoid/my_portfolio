"use client";

import { lazy, Suspense, useState } from "react";
import type { Repo } from "../../lib/repos";
import { BriefModal } from "./BriefModal";
import { ChatPanel } from "./ChatPanel";
import { MobileBar } from "./MobileBar";
import { Sidebar } from "./Sidebar";
import { Stage } from "./Stage";
import { useChat } from "./useChat";
import type { ChatMode, SectionId } from "./sections";

const GeneratedCanvas = lazy(() =>
  import("./GeneratedCanvas").then((module) => ({ default: module.GeneratedCanvas })),
);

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
  const chat = useChat({ mode, apiUrl });

  async function send(text: string) {
    setGeneration((value) => value + 1);
    await chat.send(text);
  }

  function changeMode(next: ChatMode) {
    setMode(next);
    chat.reset();
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-brand-bg text-brand-text lg:flex-row">
      <MobileBar active={section} onOpenChat={() => setChatOpen(true)} />
      <Sidebar active={section} repoCount={repos.length} />
      <main className="flex min-h-0 min-w-0 flex-1 flex-col lg:w-auto">
        {chat.view ? (
          <Suspense fallback={<p className="p-6 font-mono text-xs text-brand-muted">Loading renderer…</p>}>
            <GeneratedCanvas
              mode={mode}
              response={chat.view}
              isStreaming={chat.status === "streaming"}
              repos={repos}
              generation={generation}
              onBack={chat.reset}
              onRegenerate={() => send("Regenerate this view.")}
              onRepair={chat.repair}
            />
          </Suspense>
        ) : (
          <Stage
            section={section}
            repos={repos}
            onGenerate={section === "work"
              ? () => send("Generate a visual repo browser for Gerald's featured work using the repo index. Static cards, no interactions.")
              : undefined}
          />
        )}
      </main>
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
      />
      <BriefModal />
    </div>
  );
}
