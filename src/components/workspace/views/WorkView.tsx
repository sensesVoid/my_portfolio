"use client";

import { useState } from "react";
import type { Repo } from "../../../lib/repos";

function RepoRow({ repo, onOpen }: { repo: Repo; onOpen: () => void }) {
  return (
    <article className="flex items-start justify-between gap-4 rounded-lg border border-brand-border p-4">
      <div className="min-w-0">
        <button type="button" onClick={onOpen} className="font-mono text-sm text-brand-accent hover:text-brand-accent-hover">
          {repo.name}
        </button>
        <p className="mt-1 text-sm text-brand-muted">
          {repo.description ?? "Experiment — no README yet."}
        </p>
        {repo.note ? <p className="mt-1 text-xs text-brand-text">{repo.note}</p> : null}
        <p className="mt-2 font-mono text-[11px] text-brand-muted">
          {repo.language ?? "Unknown"} · ★ {repo.stars} · pushed {repo.pushedAt.slice(0, 10)}
        </p>
      </div>
      <a href={repo.url} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs text-brand-muted underline hover:text-brand-text">
        GitHub
      </a>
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
    <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="space-y-3">
          <h2 className="font-serif text-2xl">Featured work</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {featured.map((repo) => <RepoRow key={repo.slug} repo={repo} onOpen={() => setSelected(repo.slug)} />)}
          </div>
          {featured.length === 0 ? <p className="text-sm text-brand-muted">No featured repos match.</p> : null}
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs text-brand-muted">
              Search repos
              <input value={query} onChange={(event) => setQuery(event.target.value)}
                className="mt-1 block w-56 rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text" />
            </label>
            <label className="text-xs text-brand-muted">
              Language
              <select value={language} onChange={(event) => setLanguage(event.target.value)}
                className="mt-1 block rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text">
                <option value="all">All</option>
                {languages.map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
          </div>
          <div className="space-y-2">
            {documented.map((repo) => <RepoRow key={repo.slug} repo={repo} onOpen={() => setSelected(repo.slug)} />)}
          </div>
        </section>

        {experiments.length > 0 ? (
          <section className="space-y-3">
            <h2 className="font-serif text-2xl">Experiments</h2>
            <p className="text-sm text-brand-muted">Undocumented repos, still public.</p>
            <div className="space-y-2">
              {experiments.map((repo) => <RepoRow key={repo.slug} repo={repo} onOpen={() => setSelected(repo.slug)} />)}
            </div>
          </section>
        ) : null}
      </div>

      {detail ? (
        <aside aria-label="Repository detail" className="h-fit rounded-lg border border-brand-border bg-brand-elevated p-4 xl:sticky xl:top-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-serif text-xl">{detail.name}</h2>
            <button type="button" onClick={() => setSelected(null)} className="text-xs text-brand-muted hover:text-brand-text">Close</button>
          </div>
          <p className="mt-2 text-sm text-brand-muted">{detail.description ?? "Experiment — no README yet."}</p>
          {detail.readmeExcerpt ? (
            <p className="mt-3 border-l-2 border-brand-accent/40 pl-3 text-sm text-brand-muted">{detail.readmeExcerpt}</p>
          ) : null}
          <p className="mt-3 font-mono text-[11px] text-brand-muted">
            {detail.language ?? "Unknown"} · ★ {detail.stars} · {detail.license ?? "No license"}
          </p>
          <a href={detail.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-brand-accent underline">
            Open on GitHub
          </a>
        </aside>
      ) : null}
    </div>
  );
}