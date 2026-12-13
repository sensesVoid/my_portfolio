import type { VercelRequest, VercelResponse } from "@vercel/node";

type FormConfig = {
  required: string[];
  subject: (body: Record<string, unknown>) => string;
  notConfigured: string;
  failed: string;
  fields: (body: Record<string, unknown>) => Record<string, unknown>;
};

// Strip control characters (email-header injection), clamp length (payload
// abuse), and trim. Values may arrive as any JSON type, so stringify safely.
function clean(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .trim()
    .slice(0, max);
}

/** Shared Web3Forms proxy: honeypot, validation, submit. Routes only differ in fields. */
export function web3FormHandler(config: FormConfig) {
  return async (req: VercelRequest, res: VercelResponse) => {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    const raw = req.body;
    // Vercel parses JSON bodies; anything else (string, array, null) is invalid.
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return res.status(400).json({ error: "Invalid body" });
    }
    const body = raw as Record<string, unknown>;
    if (body._gotcha) return res.status(200).json({ success: true });
    if (config.required.some((field) => !clean(body[field], 1))) return res.status(400).json({ error: "Missing required fields" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(body.email, 254))) return res.status(400).json({ error: "Invalid email format" });

    const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
    if (!accessKey) return res.status(500).json({ error: config.notConfigured });

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: clean(config.subject(body), 160),
          ...Object.fromEntries(
            Object.entries(config.fields(body)).map(([key, value]) => [key, clean(value, 4000)]),
          ),
          // Generated concepts can be long; give them a larger, still bounded slot.
          ...(body.concept ? { concept: clean(body.concept, 30000) } : {}),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result?.success === false) {
        console.error("Web3Forms error:", result);
        return res.status(502).json({ error: config.failed });
      }
      return res.status(200).json({ success: true });
    } catch (e) {
      console.error("Form error:", e);
      return res.status(500).json({ error: config.failed });
    }
  };
}
