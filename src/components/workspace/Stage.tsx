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
  section, repos, onGenerate,
}: {
  section: SectionId;
  repos: Repo[];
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
      <div className="flex-1 overflow-y-auto px-6 py-10 lg:px-10">
        {section === "work" && onGenerate ? (
          <div className="mb-6 flex justify-end">
            <button type="button" onClick={onGenerate} className="rounded-md border border-brand-accent/50 px-3 py-1.5 text-xs text-brand-accent hover:bg-brand-accent/10">
              Generate this view
            </button>
          </div>
        ) : null}
        {content}
      </div>
    </Suspense>
  );
}