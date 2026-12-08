import { writeFile, mkdir } from "node:fs/promises";
import { readFile } from "node:fs/promises";

const USER = "sensesVoid";
const OUT = new URL("../src/data/github-snapshot.json", import.meta.url);
const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-sync" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, { headers });
if (!res.ok) throw new Error(`GitHub API ${res.status}`);
const raw = await res.json();

async function excerpt(name) {
	try {
		const r = await fetch(`https://raw.githubusercontent.com/${USER}/${name}/HEAD/README.md`);
		if (!r.ok) return null;
		const text = await r.text();
		return text.replace(/```[\s\S]*?```/g, "").replace(/[#>*_`\[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, 800) || null;
	} catch {
		return null;
	}
}

const repos = [];
for (const repo of raw.filter((r) => !r.fork && !r.archived)) {
	repos.push({
		slug: repo.name,
		name: repo.name,
		description: repo.description,
		language: repo.language,
		stars: repo.stargazers_count,
		forks: repo.forks_count,
		pushedAt: repo.pushed_at,
		url: repo.html_url,
		homepage: repo.homepage || null,
		topics: repo.topics ?? [],
		license: repo.license?.spdx_id ?? null,
		readmeExcerpt: await excerpt(repo.name),
	});
}

await mkdir(new URL("../src/data/", import.meta.url), { recursive: true });
await writeFile(OUT, JSON.stringify(repos, null, 2) + "\n");
console.log(`Wrote ${repos.length} repos to src/data/github-snapshot.json`);
