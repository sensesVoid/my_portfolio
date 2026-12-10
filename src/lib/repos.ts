export type RepoSnapshot = {
	slug: string;
	name: string;
	description: string | null;
	language: string | null;
	stars: number;
	forks: number;
	pushedAt: string;
	url: string;
	homepage: string | null;
	topics: string[];
	license: string | null;
	readmeExcerpt: string | null;
};

export type CuratedRepo = {
	slug: string;
	featured: boolean;
	note: string | null;
	order: number;
};

export type Repo = RepoSnapshot & { featured: boolean; note: string | null };

/** Only repos with a README are shown; undocumented repos stay off the site. */
export function hasReadme(repo: RepoSnapshot): boolean {
  return Boolean(repo.readmeExcerpt && repo.readmeExcerpt.trim().length > 0);
}

/** First sentence of a README excerpt, for cards that lack a description. */
export function excerptLead(text: string | null): string {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  const sentence = clean.split(/(?<=[.!?])\s+/)[0] ?? clean;
  return sentence.length > 180 ? `${sentence.slice(0, 177).trimEnd()}…` : sentence;
}

/** The one line of body copy a repo card or row may show. Never a placeholder. */
export function repoLead(repo: Repo): string {
  return repo.description ?? repo.note ?? excerptLead(repo.readmeExcerpt);
}

export function mergeRepos(snapshot: RepoSnapshot[], curated: CuratedRepo[]): Repo[] {
	const bySlug = new Map(curated.map((c) => [c.slug, c]));
	return snapshot
		.filter(hasReadme)
		.map((repo) => {
			const pick = bySlug.get(repo.slug);
			return { ...repo, featured: pick?.featured ?? false, note: pick?.note ?? null };
		})
		.sort((a, b) => {
			const ao = bySlug.get(a.slug)?.order ?? 99;
			const bo = bySlug.get(b.slug)?.order ?? 99;
			if (ao !== bo) return ao - bo;
			return b.pushedAt.localeCompare(a.pushedAt);
		});
}

export function getRepo(repos: Repo[], slug: string): Repo | undefined {
	return repos.find((repo) => repo.slug === slug);
}
