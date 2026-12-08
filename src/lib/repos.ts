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

export function mergeRepos(snapshot: RepoSnapshot[], curated: CuratedRepo[]): Repo[] {
	const bySlug = new Map(curated.map((c) => [c.slug, c]));
	return snapshot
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
