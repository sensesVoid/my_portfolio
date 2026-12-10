// src/components/genui/RepoComponents.tsx
"use client";

import { z } from "zod/v4";
import { defineComponent } from "@openuidev/react-lang";
import { useRepo } from "./RepoData";
import { repoLead } from "../../lib/repos";

const LANGUAGE_COLORS: Record<string, string> = {
  rust: "#dea584", python: "#3572a5", typescript: "#3178c6", javascript: "#f1e05a",
  astro: "#ff5d01", go: "#00add8", shell: "#89e051", "jupyter notebook": "#da5b0b",
  css: "#663399", html: "#e34c26", java: "#b07219", "c++": "#f34b7d", c: "#555555",
  ruby: "#701516", php: "#4f5d95", swift: "#f05138", kotlin: "#a97bff", dart: "#00b4ab",
  vue: "#41b883", svelte: "#ff3e00",
};

/** GitHub-style language dot so stacks are scannable without reading labels. */
export function LanguageDot({ language }: { language: string | null }) {
  if (!language) return null;
  const color = LANGUAGE_COLORS[language.toLowerCase()] ?? "#8b949e";
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2 w-2 shrink-0 rounded-full"
      style={{ backgroundColor: color }}
    />
  );
}

export function LanguageBarView({ languages }: { languages: { name: string; percent: number }[] }) {
  return (
    <div className="space-y-1.5">
      <div className="flex h-1.5 overflow-hidden bg-brand-border">
        {(languages ?? []).map((language) => (
          <span
            key={language.name}
            title={`${language.name} ${language.percent}%`}
            style={{ width: `${language.percent}%` }}
            className="bg-brand-accent"
          />
        ))}
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-brand-muted">
        {(languages ?? []).map((language) => `${language.name} ${language.percent}%`).join(" · ")}
      </p>
    </div>
  );
}

export function RepoCardView({ slug, note }: { slug: string; note?: string }) {
  const repo = useRepo(slug);
  if (!repo) {
    return (
      <div className="border border-brand-border p-4 text-sm text-brand-muted">
        Repository unavailable. See <a className="underline" href="https://github.com/sensesVoid">GitHub</a>.
      </div>
    );
  }
  return (
    <article className="group flex h-full flex-col border border-brand-border bg-brand-elevated p-5 transition-colors hover:border-brand-text/40">
      <div className="flex items-start justify-between gap-3">
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="text-base font-medium tracking-tight transition-colors group-hover:text-brand-accent">
          {repo.name}
        </a>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-brand-muted">
        {repo.description ?? note ?? repoLead(repo)}
      </p>
      {note && repo.description ? <p className="mt-3 border-l border-brand-accent pl-2.5 text-xs leading-relaxed text-brand-text">{note}</p> : null}
      <div className="mt-auto flex items-center justify-between gap-3 pt-4 font-mono text-[10px] uppercase tracking-[0.1em] text-brand-muted">
        <span className="flex items-center gap-1.5"><LanguageDot language={repo.language} />{repo.language ?? "Unknown"}</span>
        <span>{repo.pushedAt.slice(0, 10)}</span>
      </div>
    </article>
  );
}

export function RepoGridView({ slugs, title }: { slugs: string[]; title?: string }) {
  return (
    <section className="space-y-3">
      {title ? <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">{title}</h2> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {(slugs ?? []).map((slug) => <RepoCardView key={slug} slug={slug} />)}
      </div>
    </section>
  );
}

export function RepoDetailView({ slug }: { slug: string }) {
  const repo = useRepo(slug);
  if (!repo) {
    return <p className="text-sm text-brand-muted">Repository unavailable.</p>;
  }
  return (
    <article className="border border-brand-border bg-brand-elevated p-5">
      <div className="flex items-baseline justify-between gap-3 border-b border-brand-border pb-3">
        <h2 className="text-2xl font-medium tracking-tight">{repo.name}</h2>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-brand-muted">{repoLead(repo)}</p>
      {repo.note && repo.description ? <p className="mt-2 text-sm text-brand-text">{repo.note}</p> : null}
      {repo.readmeExcerpt ? (
        <p className="mt-4 border-l-2 border-brand-accent pl-3 text-sm leading-relaxed text-brand-muted">{repo.readmeExcerpt}</p>
      ) : null}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-3">
        <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-brand-muted">
          <LanguageDot language={repo.language} />
          <span>{repo.language ?? "Unknown"}</span>
          <span aria-hidden="true">·</span>
          <span>{repo.license ?? "No license"}</span>
          <span aria-hidden="true">·</span>
          <span>pushed {repo.pushedAt.slice(0, 10)}</span>
        </p>
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="font-mono text-[10px] uppercase tracking-[0.12em] text-brand-accent hover:text-brand-accent-hover">
          Open on GitHub ↗
        </a>
      </div>
    </article>
  );
}

export const LanguageBar = defineComponent({
  name: "LanguageBar",
  description: "A horizontal language breakdown bar. languages is an array of {name, percent}; percents sum to 100.",
  props: z.object({ languages: z.array(z.object({ name: z.string(), percent: z.number() })) }),
  component: ({ props }) => <LanguageBarView {...props} />,
});

export const RepoCard = defineComponent({
  name: "RepoCard",
  description: "A card for one GitHub repo, resolved by slug. Optional note adds a curated one-liner.",
  props: z.object({ slug: z.string(), note: z.string().optional() }),
  component: ({ props }) => <RepoCardView {...props} />,
});

export const RepoGrid = defineComponent({
  name: "RepoGrid",
  description: "A responsive grid of RepoCards. Use repo slugs from the provided index.",
  props: z.object({ slugs: z.array(z.string()), title: z.string().optional() }),
  component: ({ props }) => <RepoGridView {...props} />,
});

export const RepoDetail = defineComponent({
  name: "RepoDetail",
  description: "A detailed view of one repo by slug, including the README excerpt.",
  props: z.object({ slug: z.string() }),
  component: ({ props }) => <RepoDetailView {...props} />,
});
