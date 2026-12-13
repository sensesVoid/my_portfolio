// src/worker/chat.test.ts
// @vitest-environment node
import { expect, test, vi } from "vitest";
import worker from "./chat";
import { hashIp } from "./rateLimit";

function memoryKv() {
  const data = new Map<string, string>();
  return {
    data,
    async get(key: string) { return data.get(key) ?? null; },
    async put(key: string, value: string) { data.set(key, value); },
  };
}

function env(kv = memoryKv()) {
  return {
    AI: {
      run: vi.fn(async () => (async function* () {
        yield { response: "root = ExploreView(" };
        yield { response: '"Hello", [])' };
      })()),
    },
    CHAT_HISTORY: kv,
    ALLOWED_ORIGINS: "https://gerald-aton.vercel.app",
    PRIMARY_MODEL: "@cf/openai/gpt-oss-120b",
    FALLBACK_MODEL: "@cf/zai-org/glm-4.7-flash",
  } as any;
}

const origin = "https://gerald-aton.vercel.app";

test("answers preflight for an allowed origin", async () => {
  const response = await worker.fetch(
    new Request("https://worker.example/api/chat", { method: "OPTIONS", headers: { Origin: origin } }),
    env(),
  );
  expect(response.status).toBe(204);
  expect(response.headers.get("Access-Control-Allow-Origin")).toBe(origin);
});

test("rejects a disallowed origin", async () => {
  const response = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "https://evil.example" },
      body: JSON.stringify({ mode: "explore", messages: [{ role: "user", content: "hi" }] }),
    }),
    env(),
  );
  expect(response.status).toBe(403);
});

test("streams tokens and done", async () => {
  const response = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin, "CF-Connecting-IP": "203.0.113.9" },
      body: JSON.stringify({ mode: "explore", messages: [{ role: "user", content: "show sqac" }] }),
    }),
    env(),
  );
  expect(response.headers.get("Content-Type")).toContain("text/event-stream");
  const text = await response.text();
  expect(text).toContain('"type":"token"');
  expect(text).toContain('"type":"done"');
});

test("parses SSE byte streams and skips reasoning tokens", async () => {
  const payload = [
    'data: {"choices":[{"delta":{"reasoning":"private thinking"}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"root = ExploreView("}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"\\"Hi\\", [])"}}]}\n\n',
    "data: [DONE]\n\n",
  ].join("");
  const bytes = new TextEncoder().encode(payload);
  const testEnv = env();
  testEnv.AI.run = vi.fn(async () => new ReadableStream({
    start(controller) {
      // Split mid-frame to exercise the line buffer.
      controller.enqueue(bytes.slice(0, 73));
      controller.enqueue(bytes.slice(73));
      controller.close();
    },
  }));
  const response = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin, "CF-Connecting-IP": "203.0.113.10" },
      body: JSON.stringify({ mode: "explore", messages: [{ role: "user", content: "show sqac" }] }),
    }),
    testEnv,
  );
  const text = await response.text();
  expect(text).toContain("root = ExploreView(");
  expect(text).not.toContain("private thinking");
  expect(text).toContain('"type":"done"');
});

test("chat mode streams prose replies without a root", async () => {
  const testEnv = env();
  testEnv.AI.run = vi.fn(async () => (async function* () {
    yield { response: "Gerald builds generative UI sites." };
  })());
  const response = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin, "CF-Connecting-IP": "203.0.113.11" },
      body: JSON.stringify({ mode: "chat", messages: [{ role: "user", content: "What does he do?" }] }),
    }),
    testEnv,
  );
  const text = await response.text();
  expect(text).toContain("Gerald builds generative UI sites.");
  expect(text).toContain('"type":"done"');
});

test("returns 429 when the build day limit is spent", async () => {
  const kv = memoryKv();
  const ipHash = await hashIp("203.0.113.9");
  const day = new Date().toISOString().slice(0, 10);
  kv.data.set(`rl:build:ip:${ipHash}:d:${day}`, "999");
  const response = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin, "CF-Connecting-IP": "203.0.113.9" },
      body: JSON.stringify({ mode: "build", messages: [{ role: "user", content: "coffee shop" }] }),
    }),
    env(kv),
  );
  expect(response.status).toBe(429);
  expect((await response.json()).error).toBe("rate_limited");
});

test("rejects oversized payloads and bad expect values", async () => {
  const big = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin, "Content-Length": "300000" },
      body: JSON.stringify({ mode: "chat", messages: [{ role: "user", content: "hi" }] }),
    }),
    env(),
  );
  expect(big.status).toBe(413);
  const badExpect = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ mode: "chat", messages: [{ role: "user", content: "hi" }], expect: "everything" }),
    }),
    env(),
  );
  expect(badExpect.status).toBe(400);
});

test("rejects a malformed body", async () => {
  const response = await worker.fetch(
    new Request("https://worker.example/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify({ mode: "nope" }),
    }),
    env(),
  );
  expect(response.status).toBe(400);
});