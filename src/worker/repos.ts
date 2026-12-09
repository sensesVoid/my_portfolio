// src/worker/repos.ts
import type { KVLike } from "./rateLimit";

const CACHE_KEY = "github:repos:v1";
const TTL = 3600;

export async function fetchRepos(kv: KVLike, token?: string): Promise<unknown[]> {
  const cached = await kv.get(CACHE_KEY);
  if (cached) return JSON.parse(cached);
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "gerald-portfolio-worker",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch("https://api.github.com/users/sensesVoid/repos?per_page=100&sort=pushed", { headers });
  if (!response.ok) throw new Error(`GitHub ${response.status}`);
  const raw = (await response.json()) as { fork: boolean; archived: boolean }[];
  const repos = raw.filter((repo) => !repo.fork && !repo.archived);
  await kv.put(CACHE_KEY, JSON.stringify(repos), { expirationTtl: TTL });
  return repos;
}