import { SECTIONS, type SectionId } from "./sections";

export function Sidebar({ active, repoCount }: { active: SectionId; repoCount: number }) {
  return (
    <aside className="hidden w-[184px] shrink-0 flex-col border-r border-brand-border bg-brand-bg px-4 py-6 lg:flex">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-muted">Index</p>

      <nav aria-label="Sections" className="mt-4 flex flex-col">
        {SECTIONS.map((section, index) => {
          const isActive = section.id === active;
          return (
            <a
              key={section.id}
              href={section.href}
              aria-label={section.label}
              aria-current={isActive ? "page" : undefined}
              className={[
                "group flex items-baseline gap-3 border-b border-brand-border/70 py-2.5 text-sm transition-colors",
                isActive ? "text-brand-text" : "text-brand-muted hover:text-brand-text",
              ].join(" ")}
            >
              <span className={isActive ? "font-mono text-[10px] text-brand-accent" : "font-mono text-[10px] text-brand-muted"}>
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="flex-1">{section.label}</span>
              {isActive ? <span className="h-1.5 w-1.5 bg-brand-accent" aria-hidden="true" /> : null}
            </a>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">
          {repoCount} public repos
        </p>
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Built with OpenUI</p>
      </div>
    </aside>
  );
}
