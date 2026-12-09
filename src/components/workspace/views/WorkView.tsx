"use client";

import { useState } from "react";
import type { Repo } from "../../../lib/repos";

function RepoRow({ repo, onOpen, index }: { repo: Repo; onOpen: () => void; index: number }) {
  return (
    <article className="group grid grid-cols-[40px_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-brand-border py-3.5">
      <span className="font-mono text-[10px] text-brand-muted">{String(index + 1).padStart(2, "0")}</span>
      <div className="min-w-0">
        <button type="button" onClick={onOpen} className="text-left text-sm font-medium tracking-tight text-brand-text transition-colors group-hover:text-brand-accent">
          {repo.name}
        </button>
        <p className="mt-0.5 truncate text-sm text-brand-muted">
          {repo.description ?? repo.note ?? "Experiment — no README yet."}
        </p>
        {repo.note && repo.description ? <p className="mt-0.5 text-xs text-brand-muted">{repo.note}</p> : null}
      </div>
      <div className="flex items-center gap-4 font-mono text-[10px] uppercase tracking-[0.1em] text-brand-muted">
        <span>{repo.language ?? "—"}</span>
        <span className="hidden sm:inline">★ {repo.stars}</span>
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="text-brand-muted hover:text-brand-accent" aria-label={`${repo.name} on GitHub`}>
          ↗
        </a>
      </div>
    </article>
  );
}

export function WorkView({ repos }: { repos: Repo[] }) {
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("all");
  const [selected, setSelected] = useState<string | null>(null);

  const languages = [...new Set(repos.map((repo) => repo.language).filter(Boolean))] as string[];
  const normalized = query.trim().toLowerCase();
  const filtered = repos.filter((repo) => {
    if (language !== "all" && repo.language !== language) return false;
    if (!normalized) return true;
    return [repo.name, repo.description, repo.note, ...repo.topics]
      .filter(Boolean)
      .some((value) => value!.toLowerCase().includes(normalized));
  });
  const featured = filtered.filter((repo) => repo.featured);
  const documented = filtered.filter((repo) => !repo.featured && (repo.description || repo.readmeExcerpt));
  const experiments = filtered.filter((repo) => !repo.featured && !repo.description && !repo.readmeExcerpt);
  const detail = repos.find((repo) => repo.slug === selected);

  return (
    <div className="space-y-12">
      <section className="max-w-3xl">
        <p className="eyebrow">Work · GitHub</p>
        <h1 className="mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          Everything public, <span className="font-serif font-normal italic">nothing staged.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-brand-muted">
          {repos.length} repositories pulled from github.com/sensesVoid. Descriptions come from each repo's README — not a pitch deck.
        </p>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-border pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {["all", ...languages].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setLanguage(value)}
                className={language === value
                  ? "border border-brand-text bg-brand-text px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-brand-bg"
                  : "border border-brand-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-brand-muted hover:border-brand-text hover:text-brand-text"}
              >
                {value}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2">
            <span className="sr-only">Search repos</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search repos…"
              className="w-48 border-0 border-b border-brand-border bg-transparent px-0 py-1.5 text-sm text-brand-text placeholder:text-brand-muted focus:border-brand-accent focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-8">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">Featured</h2>
            <span className="font-mono text-[10px] text-brand-muted">{featured.length}</span>
          </div>
          <div className="border-t border-brand-border">
            {featured.map((repo, index) => <RepoRow key={repo.slug} repo={repo} index={index} onOpen={() => setSelected(repo.slug)} />)}
          </div>
          {featured.length === 0 ? <p className="py-4 text-sm text-brand-muted">No featured repos match.</p> : null}
        </div>

        <div className="mt-10">
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">Also public</h2>
            <span className="font-mono text-[10px] text-brand-muted">{documented.length}</span>
          </div>
          <div className="border-t border-brand-border">
            {documented.map((repo, index) => <RepoRow key={repo.slug} repo={repo} index={featured.length + index} onOpen={() => setSelected(repo.slug)} />)}
            {documented.length === 0 ? <p className="py-4 text-sm text-brand-muted">Nothing here matches that filter.</p> : null}
          </div>
        </div>

        {experiments.length > 0 ? (
          <div className="mt-10">
            <div className="mb-2 flex items-baseline justify-between">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">Experiments</h2>
              <span className="font-mono text-[10px] text-brand-muted">{experiments.length}</span>
            </div>
            <p className="mb-2 text-xs text-brand-muted">Undocumented repos, still public.</p>
            <div className="border-t border-brand-border">
              {experiments.map((repo, index) => <RepoRow key={repo.slug} repo={repo} index={featured.length + documented.length + index} onOpen={() => setSelected(repo.slug)} />)}
            </div>
          </div>
        ) : null}
      </section>

      {detail ? (
        <>
          <button type="button" aria-label="Close detail" onClick={() => setSelected(null)} className="fixed inset-0 z-30 bg-brand-text/20" />
          <aside aria-label="Repository detail" className="fixed inset-x-0 bottom-0 z-40 max-h-[72vh] overflow-y-auto border-t border-brand-border bg-brand-elevated p-5 xl:inset-y-0 xl:left-auto xl:right-0 xl:max-h-none xl:w-[380px] xl:border-l xl:border-t-0">
          <div className="flex items-start justify-between gap-3 border-b border-brand-border pb-3">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-brand-muted">Repository</p>
              <h2 className="mt-1 text-xl font-medium tracking-tight">{detail.name}</h2>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="font-mono text-[10px] uppercase tracking-[0.12em] text-brand-muted hover:text-brand-text">
              Close
            </button>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-brand-muted">{detail.description ?? "Experiment — no README yet."}</p>
          {detail.readmeExcerpt ? (
            <p className="mt-4 border-l-2 border-brand-accent pl-3 text-sm leading-relaxed text-brand-muted">{detail.readmeExcerpt}</p>
          ) : null}
          <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-brand-border pt-3 font-mono text-[10px] uppercase tracking-[0.1em]">
            <div><dt className="text-brand-muted">Lang</dt><dd className="mt-1 text-brand-text">{detail.language ?? "—"}</dd></div>
            <div><dt className="text-brand-muted">Stars</dt><dd className="mt-1 text-brand-text">{detail.stars}</dd></div>
            <div><dt className="text-brand-muted">License</dt><dd className="mt-1 truncate text-brand-text">{detail.license ?? "None"}</dd></div>
          </dl>
          <a href={detail.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 border border-brand-text bg-brand-text px-4 py-2 text-xs font-medium text-brand-bg transition-colors hover:border-brand-accent hover:bg-brand-accent">
            Open on GitHub ↗
          </a>
          </aside>
        </>
      ) : null}
    </div>
  );
}
