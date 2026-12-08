import { PROFILE } from "../../data/profile";
import { SECTIONS, type SectionId } from "./sections";

export function Sidebar({ active, repoCount }: { active: SectionId; repoCount: number }) {
  return (
    <aside className="hidden w-[220px] shrink-0 flex-col border-r border-brand-bg bg-brand-bg p-5 lg:flex">
      <a href="/" className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full border border-brand-accent/40 font-serif text-lg text-brand-accent">
          GA
        </span>
        <span>
          <span className="block text-sm font-medium">{PROFILE.name}</span>
          <span className="block font-mono text-[11px] text-brand-muted">{PROFILE.role}</span>
        </span>
      </a>

      <p className="mt-5 flex items-center gap-2 font-mono text-[11px] text-brand-muted">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-available" aria-hidden="true" />
        {PROFILE.availability}
      </p>

      <nav aria-label="Sections" className="mt-8 flex flex-col gap-1">
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={section.href}
            aria-current={section.id === active ? "page" : undefined}
            className={
              section.id === active
                ? "rounded-md bg-brand-elevated px-3 py-2 text-sm text-brand-text"
                : "rounded-md px-3 py-2 text-sm text-brand-muted hover:bg-brand-elevated hover:text-brand-text"
            }
          >
            {section.label}
          </a>
        ))}
      </nav>

      <div className="mt-auto space-y-3 border-t border-brand-border pt-4">
        <p className="font-mono text-[11px] text-brand-muted">{repoCount} public repos</p>
        <a
          href="/contact/"
          className="block rounded-md bg-brand-accent px-3 py-2 text-center text-sm font-medium text-brand-bg hover:bg-brand-accent-hover"
        >
          Start a project
        </a>
        <p className="font-mono text-[10px] uppercase tracking-wider text-brand-muted">Built with OpenUI</p>
      </div>
    </aside>
  );
}