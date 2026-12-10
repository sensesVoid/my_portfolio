"use client";

import { lazy, Suspense } from "react";
import type { Repo } from "../../lib/repos";
import { SECTION_LABEL, type SectionId } from "./sections";

const OverviewView = lazy(() =>
  import("./views/StageViews").then((module) => ({ default: module.OverviewView })),
);
const ServicesView = lazy(() =>
  import("./views/StageViews").then((module) => ({ default: module.ServicesView })),
);
const AboutView = lazy(() =>
  import("./views/StageViews").then((module) => ({ default: module.AboutView })),
);
const ContactView = lazy(() =>
  import("./views/StageViews").then((module) => ({ default: module.ContactView })),
);
const PlaygroundView = lazy(() =>
  import("./views/StageViews").then((module) => ({ default: module.PlaygroundView })),
);
const WorkView = lazy(() =>
  import("./views/WorkView").then((module) => ({ default: module.WorkView })),
);

export function Stage({
  section, repos, error, onDismissError, onGenerate,
}: {
  section: SectionId;
  repos: Repo[];
  error?: string | null;
  onDismissError?: () => void;
  onGenerate?: () => void;
}) {
  const content = section === "work"
    ? <WorkView repos={repos} />
    : section === "services"
      ? <ServicesView />
      : section === "about"
        ? <AboutView />
        : section === "contact"
          ? <ContactView />
          : section === "playground"
            ? <PlaygroundView />
            : <OverviewView repos={repos} />;

  return (
    <Suspense fallback={<p className="p-6 font-mono text-xs text-brand-muted">Loading view…</p>}>
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[1180px] px-6 py-8 lg:px-10 lg:py-12">
          <div className="mb-8 flex items-center justify-between gap-4 border-b border-brand-border pb-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-muted">
              {SECTION_LABEL[section]} / Gerald B. Aton
            </p>
            {section === "work" && onGenerate ? (
              <button type="button" onClick={onGenerate}
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-accent hover:text-brand-accent-hover">
                Generate this view
              </button>
            ) : null}
          </div>
          {error ? (
            <div role="alert" className="mb-8 flex flex-wrap items-start justify-between gap-3 border-l-2 border-brand-warning bg-brand-elevated px-4 py-3">
              <div>
                <p className="text-sm text-brand-text">{error}</p>
                <a href="/contact/" className="mt-1 inline-block font-mono text-[10px] uppercase tracking-[0.12em] text-brand-accent hover:text-brand-accent-hover">Email Gerald</a>
              </div>
              {onDismissError ? (
                <button type="button" onClick={onDismissError} aria-label="Dismiss error" className="font-mono text-[10px] uppercase tracking-[0.12em] text-brand-muted hover:text-brand-text">Dismiss</button>
              ) : null}
            </div>
          ) : null}
          {content}
        </div>
      </div>
    </Suspense>
  );
}