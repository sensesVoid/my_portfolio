// src/components/genui/RepoComponents.tsx
"use client";

import { z } from "zod/v4";
import { defineComponent } from "@openuidev/react-lang";
import { useRepo } from "./RepoData";

export function LanguageBarView({ languages }: { languages: { name: string; percent: number }[] }) {
  return (
    <div className="space-y-1">
      <div className="flex h-2 overflow-hidden rounded-full bg-brand-border">
        {languages.map((language) => (
          <span
            key={language.name}
            title={`${language.name} ${language.percent}%`}
            style={{ width: `${language.percent}%` }}
            className="bg-brand-accent"
          />
        ))}
      </div>
      <p className="font-mono text-[11px] text-brand-muted">
        {languages.map((language) => `${language.name} ${language.percent}%`).join(" · ")}
      </p>
    </div>
  );
}

export function RepoCardView({ slug, note }: { slug: string; note?: string }) {
  const repo = useRepo(slug);
  if (!repo) {
    return (
      <div className="rounded-lg border border-brand-border p-4 text-sm text-brand-muted">
        Repository unavailable. See <a className="underline" href="https://github.com/sensesVoid">GitHub</a>.
      </div>
    );
  }
  return (
    <article className="rounded-lg border border-brand-border bg-brand-elevated p-4">
      <div className="flex items-start justify-between gap-3">
        <a href={repo.url} target="_blank" rel="noopener noreferrer" className="font-mono text-sm text-brand-accent hover:text-brand-accent-hover">
          {repo.name}
        </a>
        <span className="font-mono text-[11px] text-brand-muted">★ {repo.stars}</span>
      </div>
      <p className="mt-2 text-sm text-brand-muted">{repo.description ?? "Experiment — no description yet."}</p>
      {note ? <p className="mt-2 text-xs text-brand-text">{note}</p> : null}
      <p className="mt-3 font-mono text-[11px] text-brand-muted">
        {repo.language ?? "Unknown"} · pushed {repo.pushedAt.slice(0, 10)}
      </p>
    </article>
  );
}

export function RepoGridView({ slugs, title }: { slugs: string[]; title?: string }) {
  return (
    <section className="space-y-3">
      {title ? <h2 className="font-serif text-xl">{title}</h2> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {slugs.map((slug) => <RepoCardView key={slug} slug={slug} />)}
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
    <article className="space-y-3 rounded-lg border border-brand-border bg-brand-elevated p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl">{repo.name}</h2>
        <span className="font-mono text-[11px] text-brand-muted">★ {repo.stars}</span>
      </div>
      <p className="text-sm text-brand-muted">{repo.description ?? "Experiment — no description yet."}</p>
      {repo.note ? <p className="text-sm text-brand-text">{repo.note}</p> : null}
      {repo.readmeExcerpt ? (
        <p className="border-l-2 border-brand-accent/40 pl-3 text-sm text-brand-muted">{repo.readmeExcerpt}</p>
      ) : (
        <p className="text-sm text-brand-muted">No README yet.</p>
      )}
      <p className="font-mono text-[11px] text-brand-muted">
        {repo.language ?? "Unknown"} · {repo.license ?? "No license"} · pushed {repo.pushedAt.slice(0, 10)}
      </p>
      <a href={repo.url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm text-brand-accent underline">
        Open on GitHub
      </a>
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
