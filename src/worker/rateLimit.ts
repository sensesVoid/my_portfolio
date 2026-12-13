// src/worker/rateLimit.ts
export type KVLike = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
};

export type Mode = "chat" | "explore" | "build";

// Demo guardrails, sized so a visitor can explore and iterate on a concept
// without hitting a wall, while keeping the free Workers AI tier in budget.
// "chat" is the unified conversation, sized between the two legacy modes.
const LIMITS = {
  chat: { hour: 30, day: 100, globalDay: 400 },
  explore: { hour: 30, day: 120, globalDay: 500 },
  build: { hour: 20, day: 60, globalDay: 120 },
} as const;

export async function consume(kv: KVLike, key: string, limit: number, ttlSeconds: number) {
  const count = Number((await kv.get(key)) ?? "0");
  if (count >= limit) return { allowed: false, remaining: 0 };
  await kv.put(key, String(count + 1), { expirationTtl: ttlSeconds });
  return { allowed: true, remaining: limit - count - 1 };
}

export async function hashIp(ip: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function parts(now: Date) {
  const iso = now.toISOString();
  return { day: iso.slice(0, 10), hour: iso.slice(0, 13) };
}

export async function checkRateLimits(
  kv: KVLike,
  ipHash: string,
  mode: Mode,
  now = new Date(),
): Promise<{ allowed: boolean; reason?: string }> {
  const { day, hour } = parts(now);
  const limit = LIMITS[mode];
  const checks: [string, number, number, string][] = [
    [`rl:${mode}:ip:${ipHash}:h:${hour}`, limit.hour, 3600, "ip-hour"],
    [`rl:${mode}:ip:${ipHash}:d:${day}`, limit.day, 86400, "ip-day"],
    [`rl:${mode}:global:d:${day}`, limit.globalDay, 86400, "global-day"],
  ];
  for (const [key, max, ttl, reason] of checks) {
    const result = await consume(kv, key, max, ttl);
    if (!result.allowed) return { allowed: false, reason };
  }
  return { allowed: true };
}