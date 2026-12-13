// src/worker/chat.ts
import { EXPLORE_PROMPT } from "../generated/prompts/explore";
import { BUILD_PROMPT } from "../generated/prompts/build";
import { CHAT_PROMPT } from "../generated/prompts/chat";
import { checkRateLimits, hashIp, type KVLike, type Mode } from "./rateLimit";
import { corsHeaders, isAllowedOrigin } from "./cors";

interface Env {
  AI: { run(model: string, input: unknown): Promise<unknown> };
  CHAT_HISTORY: KVLike;
  ALLOWED_ORIGINS: string;
  PRIMARY_MODEL: string;
  FALLBACK_MODEL: string;
  OPENROUTER_MODEL?: string;
  OPENROUTER_API_KEY?: string;
}

const OPENROUTER_MODEL_DEFAULT = "nvidia/nemotron-3.5-lightning:free";

type ChatBody = {
  mode: Mode;
  messages: { role: "user" | "assistant"; content: string }[];
  repair?: { invalid: string; error: string };
  // Unified chat accepts prose-only replies, so the root gate only runs when
  // the client knows a surface is required (brief-driven builds).
  expect?: "surface";
};

function json(body: unknown, status: number, headers: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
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
    const parsed = JSON.parse(data) as AiChunk & { error?: { message?: string; code?: number } };
    if (parsed.error) {
      throw new Error(`openrouter_stream_error:${parsed.error.message ?? parsed.error.code ?? "unknown"}`);
    }
    return extractToken(parsed);
  } catch (error) {
    // Stream errors are fatal; malformed lines are just skipped.
    if (error instanceof Error && error.message.startsWith("openrouter_stream_error:")) throw error;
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

    if (url.pathname === "/api/chat" && request.method === "POST") {
      // Cap request size before parsing so a huge body cannot exhaust memory.
      const declared = Number(request.headers.get("Content-Length") ?? "0");
      if (declared > 256_000) return json({ error: "payload_too_large" }, 413, cors);
      let body: ChatBody;
      try {
        body = (await request.json()) as ChatBody;
      } catch {
        return json({ error: "bad_json" }, 400, cors);
      }
      if (body.mode !== "chat" && body.mode !== "explore" && body.mode !== "build") {
        return json({ error: "bad_mode" }, 400, cors);
      }
      if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 60) {
        return json({ error: "bad_messages" }, 400, cors);
      }
      if (body.expect !== undefined && body.expect !== "surface") {
        return json({ error: "bad_expect" }, 400, cors);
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

      const system = body.mode === "build"
        ? BUILD_PROMPT
        : body.mode === "chat"
          ? CHAT_PROMPT
          : EXPLORE_PROMPT;
      // Build and chat carry the intake transcript (business + Q&A pairs) plus
      // the composed brief, so they need a longer window than Explore.
      const history = body.messages.slice(body.mode === "explore" ? -6 : -10).map((message) => ({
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
          // Flush an SSE comment immediately so browsers and proxies start
          // delivering bytes instead of buffering while the model warms up
          // (Chrome is the worst offender here).
          controller.enqueue(encoder.encode(": connected\n\n"));
          const send = (payload: unknown) =>
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
          let emitted = false;
          // Stream one model's output. When `gate` is set, hold tokens until
          // the accumulated text contains `root =`; a root-less reply (bare
          // assignments or prose) is discarded and reports false so the caller
          // can re-roll on another model instead of streaming a dead page.
          // Build pages get more temperature so archetype recipes actually
          // diverge; repairs and Explore stay cool for correctness. Unified
          // chat needs some warmth for conversational prose.
          const temperature = body.repair ? 0.25 : body.mode === "build" ? 0.45 : body.mode === "chat" ? 0.5 : 0.25;
          // Unified chat replies may be pure prose, so only gate when a
          // surface is required; build always expects one.
          const gatePrimary = body.mode === "build" || body.expect === "surface";
          const runModel = async (model: string, viaOpenRouter: boolean, gate: boolean): Promise<boolean> => {
            let source: unknown;
            if (viaOpenRouter) {
              // The free Nemotron endpoint burns its whole budget on reasoning
              // unless explicitly switched off.
              const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
                  "HTTP-Referer": "https://gerald-aton.vercel.app",
                  "X-Title": "Gerald Aton GenUI Portfolio",
                },
                signal: AbortSignal.timeout(90_000),
                body: JSON.stringify({
                  model,
                  messages,
                  stream: true,
                  max_tokens: 6000,
                  temperature,
                  reasoning: { enabled: false },
                }),
              });
              if (!res.ok) throw new Error(`openrouter_${res.status}`);
              source = res.body!;
            } else {
              source = await env.AI.run(model, { messages, stream: true, max_tokens: 4096, temperature });
            }
            let text = "";
            let released = !gate;
            let count = 0;
            for await (const chunk of readTokens(source)) {
              count += 1;
              text += chunk;
              if (!released && /(^|\n)\s*root\s*=/.test(text)) {
                released = true;
                emitted = true;
                send({ type: "token", text });
              } else if (released) {
                emitted = true;
                send({ type: "token", text: chunk });
              }
            }
            if (count === 0) throw new Error(viaOpenRouter ? "openrouter_empty" : "model_empty");
            return released;
          };

          try {
            let model: string;
            let primaryOk = false;
            if (env.OPENROUTER_API_KEY) {
              model = env.OPENROUTER_MODEL || OPENROUTER_MODEL_DEFAULT;
              try {
                primaryOk = await runModel(model, true, gatePrimary);
              } catch (error) {
                console.error("openrouter_failed", String(error));
              }
            } else {
              model = env.PRIMARY_MODEL;
              try {
                primaryOk = await runModel(model, false, gatePrimary);
              } catch {
                primaryOk = false;
              }
            }
            if (!primaryOk) {
              if (emitted) throw new Error("primary stream failed after partial output");
              model = env.FALLBACK_MODEL;
              await runModel(model, false, false);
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
          "Cache-Control": "no-store",
          Connection: "keep-alive",
          "X-Accel-Buffering": "no",
          "X-Content-Type-Options": "nosniff",
          ...cors,
        },
      });
    }

    return json({ error: "not_found" }, 404, cors);
  },
};