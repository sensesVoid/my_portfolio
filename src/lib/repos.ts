import snapshot from "../data/github-snapshot.json";
import { CURATED_REPOS } from "../data/profile";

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

/** GitHub language colours, keyed by lowercase language name. */
export const LANGUAGE_COLORS: Record<string, string> = {
  rust: "#dea584", python: "#3572a5", typescript: "#3178c6", javascript: "#f1e05a",
  astro: "#ff5d01", go: "#00add8", shell: "#89e051", "jupyter notebook": "#da5b0b",
  css: "#663399", html: "#e34c26", java: "#b07219", "c++": "#f34b7d", c: "#555555",
  ruby: "#701516", php: "#4f5d95", swift: "#f05138", kotlin: "#a97bff", dart: "#00b4ab",
  vue: "#41b883", svelte: "#ff3e00",
};

export function languageColor(name: string | null): string {
  return name ? (LANGUAGE_COLORS[name.toLowerCase()] ?? "#8b949e") : "#8b949e";
}

/** The site's repos: snapshot filtered to documented repos, curated order applied. */
export function loadRepos(): Repo[] {
  return mergeRepos(snapshot as RepoSnapshot[], CURATED_REPOS);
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
