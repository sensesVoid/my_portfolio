// src/worker/cors.ts
const PREVIEW = /^https:\/\/gerald-aton(?:-[a-z0-9-]+)?\.vercel\.app$/;

export function isAllowedOrigin(origin: string | null, allowlist: string): boolean {
  if (!origin) return false;
  const allowed = allowlist.split(",").map((value) => value.trim()).filter(Boolean);
  if (allowed.includes(origin)) return true;
  if (origin === "http://localhost:4321") return true;
  return PREVIEW.test(origin);
}

export function corsHeaders(origin: string | null, allowlist: string): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    Vary: "Origin",
  };
  if (isAllowedOrigin(origin, allowlist)) headers["Access-Control-Allow-Origin"] = origin!;
  return headers;
}