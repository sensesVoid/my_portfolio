import type { CuratedRepo } from "../lib/repos";

export const PROFILE = {
	name: "Gerald B. Aton",
	role: "Generative UI developer",
	availability: "Available for select projects",
	email: "geraldaton20@gmail.com",
	github: "https://github.com/sensesVoid",
	linkedin: "https://linkedin.com/in/geraldaton",
	offer: "Websites that answer back.",
	subhead:
		"I build generative UI sites and product surfaces — interfaces that compose themselves around each visitor, powered by OpenUI and Cloudflare Workers.",
	offers: [
		{
			id: "genui-site",
			name: "GenUI marketing site",
			who: "Founders who need a site that explains itself.",
			summary:
				"A marketing site with a persistent assistant that generates relevant views, comparisons, and mini-pages around the visitor's business.",
			includes: ["Narrative and page design", "Component library", "Cloudflare Worker", "Prompt and eval harness"],
			timeline: "3–5 weeks",
		},
		{
			id: "genui-playground",
			name: "Custom GenUI playground",
			who: "Teams adding a generative surface to an existing product.",
			summary:
				"A component language, model routing, streaming, guardrails, and evals added to your product.",
			includes: ["Component contracts", "Model routing", "Streaming UI", "Guardrails and evals"],
			timeline: "2–4 weeks",
		},
		{
			id: "genui-sprint",
			name: "GenUI prototype sprint",
			who: "Teams that want to see one workflow working before committing.",
			summary: "One week, one workflow, a clickable demo, and an eval report.",
			includes: ["Discovery", "One workflow", "Clickable demo", "Eval report"],
			timeline: "1 week",
		},
	],
	principles: [
		"Local-first where possible.",
		"Typed components over free-form HTML.",
		"Evaluate before launch.",
		"Human approval for consequential actions.",
	],
} as const;

export const CURATED_REPOS: CuratedRepo[] = [
	{ slug: "sqac", featured: true, note: "Portable memory cartridges for LLMs; Python/Rust; 307 tests", order: 1 },
	{ slug: "mem_gods", featured: true, note: "Push-based memory for LLM agents; SQLite + hypervector rerank", order: 2 },
	{ slug: "ishtar", featured: true, note: "Local-first control plane for AI-assisted work; Rust + Postgres + React", order: 3 },
	{ slug: "XAUUSD-AI-Agent", featured: true, note: "RAG-gated gold signal generator with human approval", order: 4 },
	{ slug: "dococ", featured: true, note: "Paper-first autonomous trading system with a deterministic risk guardian", order: 5 },
	{ slug: "hd-laya", featured: true, note: "Neuro-symbolic decision model on an HDC/VSA workspace", order: 6 },
	{ slug: "meruem", featured: true, note: "AI-agentic trading desktop with a multi-agent QA pipeline", order: 7 },
	{ slug: "jamukot", featured: true, note: "Self-hosted aesthetic music player with synced lyrics", order: 8 },
	{ slug: "project_herald", featured: false, note: "Fixed-64K-memory research project", order: 9 },
	{ slug: "Oddyseus", featured: false, note: "Agent workflow experiments", order: 10 },
	{ slug: "cuepal", featured: false, note: "Local-first agent tooling", order: 11 },
	{ slug: "kestrel", featured: false, note: "Systems and interface experiments", order: 12 },
];
