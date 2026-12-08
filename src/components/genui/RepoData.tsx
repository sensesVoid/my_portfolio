// src/components/genui/RepoData.tsx
"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Repo } from "../../lib/repos";

const RepoContext = createContext<Map<string, Repo>>(new Map());

export function RepoDataProvider({ repos, children }: { repos: Repo[]; children: ReactNode }) {
  const value = useMemo(() => new Map(repos.map((repo) => [repo.slug, repo])), [repos]);
  return <RepoContext.Provider value={value}>{children}</RepoContext.Provider>;
}

export function useRepo(slug: string): Repo | undefined {
  return useContext(RepoContext).get(slug);
}
