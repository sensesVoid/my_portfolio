// scripts/eval-genui.ts
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createParser } from "@openuidev/react-lang";
import { exploreLibrary } from "../src/components/genui/ExploreLibrary";
import { buildLibrary } from "../src/components/genui/BuildLibrary";
import { EXPLORE_PROMPT } from "../src/generated/prompts/explore";
import { BUILD_PROMPT } from "../src/generated/prompts/build";

// Load the local .env without adding a dependency. Existing shell vars win.
try {
  const envFile = readFileSync(new URL("../.env", import.meta.url), "utf8");
  for (const line of envFile.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].trim();
  }
} catch {
  // No local .env; rely on the shell environment.
}

const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!account || !token) throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN");

const models = [
  "@cf/openai/gpt-oss-120b",
  "@cf/zai-org/glm-4.7-flash",
  "@cf/qwen/qwen3.8-27b",
];

const cases = {
  explore: [
    "What does Gerald build?",
    "Tell me about SQAC.",
    "Show me the AI memory projects.",
    "Which offer fits a seed-stage SaaS?",
    "Compare the two main offers.",
    "What stack does Gerald use?",
  ],
  build: [
    "A coffee roastery in Lisbon with weekly subscriptions.",
    "A bookkeeping studio for freelancers with a flat monthly fee.",
    "A boutique cybersecurity firm for small healthcare clinics.",
    "A dog-walking service in Austin with recurring walks.",
    "An AI resume review SaaS for new graduates.",
    "A pottery studio with beginner classes and memberships.",
  ],
} as const;

type Result = { model: string; mode: keyof typeof cases; prompt: string; valid: boolean; ms: number; errors: string[] };

async function run(model: string, mode: keyof typeof cases, prompt: string): Promise<Result> {
  const library = mode === "explore" ? exploreLibrary : buildLibrary;
  const system = mode === "explore" ? EXPLORE_PROMPT : BUILD_PROMPT;
  const started = Date.now();
  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
        max_tokens: 4096,
        temperature: 0.25,
      }),
    });
    const json = await response.json().catch(() => ({}));
    const output =
      json?.result?.response ??
      json?.result?.choices?.[0]?.message?.content ??
      "";
    const parser = createParser(library.toJSONSchema(), library.root);
    const parsed = parser.parse(output);
    const errors = parsed.meta.errors.filter((error) => error.severity !== "warning").map((error) => error.code);
    const valid = Boolean(parsed.root) && !parsed.meta.incomplete && errors.length === 0;
    return { model, mode, prompt, valid, ms: Date.now() - started, errors };
  } catch (error) {
    return { model, mode, prompt, valid: false, ms: Date.now() - started, errors: [String(error)] };
  }
}

const results: Result[] = [];
for (const model of models) {
  for (const mode of ["explore", "build"] as const) {
    for (const prompt of cases[mode]) {
      const result = await run(model, mode, prompt);
      console.log(`${result.valid ? "PASS" : "FAIL"} ${model} ${mode} ${result.ms}ms — ${prompt}`);
      results.push(result);
    }
  }
}

const summary = models.map((model) => {
  const rows = results.filter((result) => result.model === model);
  const valid = rows.filter((result) => result.valid).length;
  const median = rows.map((row) => row.ms).sort((a, b) => a - b)[Math.floor(rows.length / 2)];
  return { model, valid, total: rows.length, validity: Math.round((valid / rows.length) * 100), medianMs: median };
});

mkdirSync(new URL("../docs/superpowers/evals/", import.meta.url), { recursive: true });
writeFileSync(
  new URL("../docs/superpowers/evals/genui-bakeoff.json", import.meta.url),
  JSON.stringify({ generatedAt: new Date().toISOString(), summary, results }, null, 2),
);
console.table(summary);