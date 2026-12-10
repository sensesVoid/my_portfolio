import { expect, test } from "vitest";
import { mergeRepos, getRepo } from "./repos";

const snapshot = [
  { slug: "b", name: "b", description: null, language: "Rust", stars: 1, forks: 0,
    pushedAt: "2026-01-01T00:00:00Z", url: "https://github.com/sensesVoid/b", homepage: null,
    topics: [], license: "MIT", readmeExcerpt: "Second repo. Many details." },
  { slug: "a", name: "a", description: "First", language: "Python", stars: 5, forks: 1,
    pushedAt: "2026-06-01T00:00:00Z", url: "https://github.com/sensesVoid/a", homepage: null,
    topics: ["ai"], license: null, readmeExcerpt: "Hello" },
  { slug: "undocumented", name: "undocumented", description: null, language: "Go", stars: 0, forks: 0,
    pushedAt: "2026-01-01T00:00:00Z", url: "https://github.com/sensesVoid/undocumented", homepage: null,
    topics: [], license: null, readmeExcerpt: null },
];

const curated = [
  { slug: "a", featured: true, note: "Memory engine", order: 1 },
  { slug: "b", featured: false, note: null, order: 99 },
];

test("featured repos come first in curated order", () => {
  const repos = mergeRepos(snapshot as any, curated);
  expect(repos.map((r) => r.slug)).toEqual(["a", "b"]);
  expect(repos[0].featured).toBe(true);
  expect(repos[0].note).toBe("Memory engine");
});

test("uncurated repos are visible and marked not featured", () => {
  const repos = mergeRepos(snapshot as any, []);
  expect(repos).toHaveLength(2);
  expect(repos.every((r) => r.featured === false)).toBe(true);
});

test("repos without a README are not shown", () => {
  const repos = mergeRepos(snapshot as any, curated);
  expect(repos.map((r) => r.slug)).not.toContain("undocumented");
});

test("getRepo finds by slug and returns undefined for unknown", () => {
  const repos = mergeRepos(snapshot as any, curated);
  expect(getRepo(repos, "a")?.stars).toBe(5);
  expect(getRepo(repos, "missing")).toBeUndefined();
});
