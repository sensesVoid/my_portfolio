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
  mode, response, isStreaming, repos, generation, onBack, onDelete, onRegenerate, onRepair,
}: {
  mode: ChatMode;
  response: string;
  isStreaming: boolean;
  repos: Repo[];
  generation: number;
  onBack: () => void;
  onDelete: () => void;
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
    <section aria-label="Generated view" className="flex min-h-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border bg-brand-bg px-4 py-2.5 lg:px-6">
        <div className="flex items-center gap-3">
          {mode === "build" ? (
            <span className="border border-brand-accent px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-brand-accent">
              Concept
            </span>
          ) : (
            <span className="border border-brand-border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-brand-muted">
              Explore
            </span>
          )}
          <p ref={headingRef} tabIndex={-1} className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted focus:outline-none">
            {isStreaming ? "Composing interface…" : "Generated · OpenUI Lang"}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button type="button" onClick={onDelete} aria-label="Discard generated view" title="Discard generated view"
            className="flex h-6 w-6 items-center justify-center border border-brand-border font-mono text-xs text-brand-muted transition-colors hover:border-brand-accent hover:text-brand-accent">
            ×
          </button>
          <button type="button" onClick={onRegenerate} className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted transition-colors hover:text-brand-text">
            Regenerate
          </button>
          <button type="button" onClick={onBack} className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-accent transition-colors hover:text-brand-accent-hover">
            Back to portfolio
          </button>
        </div>
      </header>

      {failed ? (
        <div role="alert" className="border-b border-brand-warning/40 bg-brand-warning/5 px-4 py-2 text-sm text-brand-warning">
          This view didn't render cleanly.{" "}
          <button type="button" onClick={onRegenerate} className="underline">Try again</button>{" "}
          or <a href="/contact/" className="underline">email Gerald</a>.
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto bg-brand-bg">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-6 lg:px-8 lg:py-8">
          <div className="border border-brand-border bg-brand-elevated">
            <RepoDataProvider repos={repos}>
              <Renderer
                library={mode === "build" ? buildLibrary : exploreLibrary}
                response={response}
                isStreaming={isStreaming}
                onError={(next) => setErrors(next as unknown as ParseError[])}
              />
            </RepoDataProvider>
          </div>
        </div>
      </div>
    </section>
  );
}
