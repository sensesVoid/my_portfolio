// src/worker/chat.ts
import { EXPLORE_PROMPT } from "../generated/prompts/explore";
import { BUILD_PROMPT } from "../generated/prompts/build";
import { checkRateLimits, hashIp, type KVLike, type Mode } from "./rateLimit";
import { corsHeaders, isAllowedOrigin } from "./cors";
import { fetchRepos } from "./repos";

interface Env {
  AI: { run(model: string, input: unknown): Promise<AsyncIterable<unknown>> };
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

function chunkText(chunk: unknown): string {
  const value = chunk as { response?: string; choices?: { delta?: { content?: string } }[] };
  return value?.response ?? value?.choices?.[0]?.delta?.content ?? "";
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
      const model = body.repair ? env.FALLBACK_MODEL : env.PRIMARY_MODEL;
      const encoder = new TextEncoder();

      const stream = new ReadableStream({
        async start(controller) {
          const send = (payload: unknown) =>
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
          try {
            const response = await env.AI.run(model, {
              messages,
              stream: true,
              max_tokens: 4096,
              temperature: 0.25,
            });
            for await (const chunk of response) {
              const text = chunkText(chunk);
              if (text) send({ type: "token", text });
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