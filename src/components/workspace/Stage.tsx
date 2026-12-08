import { PROFILE } from "../../data/profile";
import type { Repo } from "../../lib/repos";
import { SECTION_LABEL, type SectionId } from "./sections";

export function Stage({ section, repos }: { section: SectionId; repos: Repo[] }) {
  return (
    <div className="flex-1 overflow-y-auto px-6 py-10 lg:px-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand-accent">
        {SECTION_LABEL[section]}
      </p>
      <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight lg:text-5xl">
        {section === "overview" ? PROFILE.offer : SECTION_LABEL[section]}
      </h1>
      <p className="mt-4 max-w-2xl text-brand-muted">
        {section === "overview" ? PROFILE.subhead : `${repos.length} public repos and counting.`}
      </p>
    </div>
  );
}