// src/worker/chat.ts
import { EXPLORE_PROMPT } from "../generated/prompts/explore";
import { BUILD_PROMPT } from "../generated/prompts/build";
import { checkRateLimits, hashIp, type KVLike, type Mode } from "./rateLimit";
import { corsHeaders, isAllowedOrigin } from "./cors";
import { fetchRepos } from "./repos";

interface Env {
  AI: { run(model: string, input: unknown): Promise<unknown> };
  CHAT_HISTORY: KVLike;
  ALLOWED_ORIGINS: string;
  PRIMARY_MODEL: string;
  FALLBACK_MODEL: string;
  GITHUB_TOKEN?: string;
}

type ChatBody = {
  mode: Mode;
  messages: { role: "user" | "assistant"; content: string }[];
  repair?: { invalid: string; error: string };
};

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

type AiChunk = {
  response?: string;
  choices?: { delta?: { content?: string }; message?: { content?: string } }[];
};

function extractToken(chunk: AiChunk): string {
  const delta = chunk?.choices?.[0]?.delta?.content;
  if (typeof delta === "string") return delta;
  if (typeof chunk?.response === "string") return chunk.response;
  const message = chunk?.choices?.[0]?.message?.content;
  return typeof message === "string" ? message : "";
}

function parseSseLine(line: string): string {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return "";
  const data = trimmed.slice(5).trim();
  if (!data || data === "[DONE]") return "";
  try {
    return extractToken(JSON.parse(data) as AiChunk);
  } catch {
    return "";
  }
}

// env.AI.run({ stream: true }) returns a ReadableStream of SSE bytes, but tests
// and some legacy models yield parsed objects. Support both without dropping
// tokens that straddle chunk boundaries.
async function* readTokens(stream: unknown): AsyncGenerator<string> {
  if (!stream) return;
  const decoder = new TextDecoder();
  let buffer = "";

  const feed = (text: string): string[] => {
    buffer += text;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    return lines.map(parseSseLine).filter(Boolean);
  };

  const readable = stream as { getReader?: () => ReadableStreamDefaultReader<Uint8Array> };
  if (typeof readable.getReader === "function") {
    const reader = readable.getReader();
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = typeof value === "string" ? value : decoder.decode(value, { stream: true });
        for (const token of feed(text)) yield token;
      }
    } finally {
      reader.releaseLock();
    }
    const tail = parseSseLine(buffer);
    if (tail) yield tail;
    return;
  }

  for await (const chunk of stream as AsyncIterable<unknown>) {
    if (typeof chunk === "string") {
      for (const token of feed(chunk)) yield token;
    } else if (chunk instanceof Uint8Array) {
      for (const token of feed(decoder.decode(chunk, { stream: true }))) yield token;
    } else {
      const token = extractToken(chunk as AiChunk);
      if (token) yield token;
    }
  }
  const tail = parseSseLine(buffer);
  if (tail) yield tail;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const cors = corsHeaders(origin, env.ALLOWED_ORIGINS);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok" }, 200, cors);
    }

    if (!isAllowedOrigin(origin, env.ALLOWED_ORIGINS)) {
      return json({ error: "origin_not_allowed" }, 403, {});
    }

    if (url.pathname === "/api/repos" && request.method === "GET") {
      try {
        return json({ repos: await fetchRepos(env.CHAT_HISTORY, env.GITHUB_TOKEN) }, 200, cors);
      } catch {
        return json({ error: "github_unavailable" }, 502, cors);
      }
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      let body: ChatBody;
      try {
        body = (await request.json()) as ChatBody;
      } catch {
        return json({ error: "bad_json" }, 400, cors);
      }
      if (body.mode !== "explore" && body.mode !== "build") {
        return json({ error: "bad_mode" }, 400, cors);
      }
      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return json({ error: "bad_messages" }, 400, cors);
      }

      const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
      const limit = await checkRateLimits(env.CHAT_HISTORY, await hashIp(ip), body.mode);
      if (!limit.allowed) {
        return json(
          {
            error: "rate_limited",
            reason: limit.reason,
            message: "This demo has hit its limit for now. Email Gerald and he'll show you the full version.",
          },
          429,
          cors,
        );
      }

      const system = body.mode === "build" ? BUILD_PROMPT : EXPLORE_PROMPT;
      const history = body.messages.slice(-6).map((message) => ({
        role: message.role === "assistant" ? "assistant" : "user",
        content: String(message.content).slice(0, 4000),
      }));
      const messages = [
        { role: "system", content: system },
        ...history,
        ...(body.repair
          ? [
              { role: "assistant", content: body.repair.invalid.slice(0, 6000) },
              {
                role: "user",
                content: `That output failed validation: ${body.repair.error}. Return corrected OpenUI Lang only.`,
              },
            ]
          : []),
      ];
      const encoder = new TextEncoder();

      const stream = new ReadableStream({
        async start(controller) {
          const send = (payload: unknown) =>
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
          let emitted = false;
          const generate = async (model: string) => {
            const response = await env.AI.run(model, {
              messages,
              stream: true,
              max_tokens: 4096,
              temperature: 0.25,
            });
            for await (const text of readTokens(response)) {
              emitted = true;
              send({ type: "token", text });
            }
          };

          try {
            let model = env.PRIMARY_MODEL;
            let primaryFailed = false;
            try {
              await generate(model);
            } catch {
              primaryFailed = true;
            }
            if (primaryFailed && !emitted) {
              model = env.FALLBACK_MODEL;
              await generate(model);
            } else if (primaryFailed) {
              throw new Error("primary stream failed after partial output");
            }
            if (!emitted) {
              send({ type: "error", message: "Generation returned no output. Try again, or email Gerald." });
              return;
            }
            send({ type: "done", model });
          } catch (error) {
            const quota = /quota|neuron|limit/i.test(String(error));
            send({
              type: "error",
              message: quota
                ? "The demo has hit its daily limit. Email Gerald and he'll show you the full version."
                : "Generation failed. Try again, or email Gerald.",
            });
          } finally {
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
          ...cors,
        },
      });
    }

    return json({ error: "not_found" }, 404, cors);
  },
};