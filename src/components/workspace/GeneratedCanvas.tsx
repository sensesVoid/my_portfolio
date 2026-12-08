"use client";

import { useEffect, useRef, useState } from "react";
import { Renderer } from "@openuidev/react-lang";
import { exploreLibrary } from "../genui/ExploreLibrary";
import { buildLibrary } from "../genui/BuildLibrary";
import { RepoDataProvider } from "../genui/RepoData";
import type { Repo } from "../../lib/repos";
import type { ChatMode } from "./sections";

type ParseError = { message?: string };

export function GeneratedCanvas({
  mode, response, isStreaming, repos, generation, onBack, onRegenerate, onRepair,
}: {
  mode: ChatMode;
  response: string;
  isStreaming: boolean;
  repos: Repo[];
  generation: number;
  onBack: () => void;
  onRegenerate: () => void;
  onRepair: (invalid: string, error: string) => void;
}) {
  const [errors, setErrors] = useState<ParseError[]>([]);
  const [repairing, setRepairing] = useState(false);
  const headingRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setErrors([]);
    setRepairing(false);
    headingRef.current?.focus();
  }, [generation]);

  useEffect(() => {
    if (isStreaming || errors.length === 0 || repairing) return;
    setRepairing(true);
    onRepair(response, String(errors[0]?.message ?? "Invalid OpenUI Lang"));
  }, [isStreaming, errors, repairing, response, onRepair]);

  const failed = repairing && !isStreaming && errors.length > 0;

  return (
    <section aria-label="Generated view" className="flex h-full flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border bg-brand-elevated px-4 py-3">
        <div className="flex items-center gap-2">
          {mode === "build" ? (
            <span className="rounded-full border border-brand-accent/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-brand-accent">
              Concept
            </span>
          ) : null}
          <p ref={headingRef} tabIndex={-1} className="font-mono text-[11px] text-brand-muted">
            {isStreaming ? "Generating view…" : "Generated just now · OpenUI Lang"}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onRegenerate} className="rounded border border-brand-border px-2 py-1 text-xs text-brand-text hover:border-brand-accent/50">
            Regenerate
          </button>
          <button type="button" onClick={onBack} className="rounded border border-brand-border px-2 py-1 text-xs text-brand-text hover:border-brand-accent/50">
            Back to portfolio
          </button>
        </div>
      </header>

      {failed ? (
        <div role="alert" className="border-b border-brand-warning/50 bg-brand-warning/10 px-4 py-2 text-sm text-brand-warning">
          This view didn't render cleanly.{" "}
          <button type="button" onClick={onRegenerate} className="underline">Try again</button>{" "}
          or <a href="/contact/" className="underline">email Gerald</a>.
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <RepoDataProvider repos={repos}>
          <Renderer
            library={mode === "build" ? buildLibrary : exploreLibrary}
            response={response}
            isStreaming={isStreaming}
            onError={(next) => setErrors(next as unknown as ParseError[])}
          />
        </RepoDataProvider>
      </div>
    </section>
  );
}
