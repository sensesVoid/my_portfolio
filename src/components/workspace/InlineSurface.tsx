// src/components/workspace/InlineSurface.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { Renderer } from "@openuidev/react-lang";
import { exploreLibrary } from "../genui/ExploreLibrary";
import { buildLibrary } from "../genui/BuildLibrary";
import { RepoDataProvider } from "../genui/RepoData";
import type { Repo } from "../../lib/repos";

type RenderError = { code?: string; message?: string };

const WARNING_CODES = new Set(["excess-args"]);

/** GeneratedPage is the prototype root; anything else renders as an Explore answer. */
export function surfaceLibraryFor(view: string): "build" | "explore" {
  return /(^|\n)\s*root\s*=\s*GeneratedPage\s*\(/.test(view) ? "build" : "explore";
}

/** One generated surface inside the chat transcript, like a canvas card. */
export function InlineSurface({ view, repos, isStreaming = false, onRetry }: {
  view: string;
  repos: Repo[];
  isStreaming?: boolean;
  onRetry?: () => void;
}) {
  const [errors, setErrors] = useState<RenderError[]>([]);
  const [measured, setMeasured] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const build = surfaceLibraryFor(view) === "build";

  useEffect(() => {
    if (isStreaming) return;
    const node = bodyRef.current;
    if (!node) return;
    const check = () => {
      setHasContent((node.textContent ?? "").trim().length > 0);
      setMeasured(true);
    };
    check();
    const timer = window.setTimeout(check, 120);
    return () => window.clearTimeout(timer);
  }, [view, isStreaming]);

  const needsRepair = errors.some((error) => !WARNING_CODES.has(error.code ?? ""));
  const broken = !isStreaming && measured && !hasContent && needsRepair;

  return (
    <figure className="mt-2 w-full" data-testid="inline-surface">
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-brand-accent">
          {build ? "Prototype · generated" : "Interface · generated"}
        </span>
        {isStreaming ? null : (
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-brand-faint">OpenUI Lang</span>
        )}
      </div>
      <div ref={bodyRef} className="max-h-[560px] overflow-auto border border-brand-border bg-brand-elevated">
        <RepoDataProvider repos={repos}>
          <Renderer
            library={build ? buildLibrary : exploreLibrary}
            response={view}
            isStreaming={isStreaming}
            onError={(next) => setErrors(next as unknown as RenderError[])}
          />
        </RepoDataProvider>
      </div>
      {broken ? (
        <figcaption className="mt-1.5 text-xs text-brand-warning">
          This surface didn't render cleanly.{" "}
          {onRetry ? (
            <button type="button" onClick={onRetry} className="underline">Try again</button>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  );
}
