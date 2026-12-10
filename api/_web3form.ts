import type { VercelRequest, VercelResponse } from "@vercel/node";

type FormConfig = {
  required: string[];
  subject: (body: Record<string, unknown>) => string;
  notConfigured: string;
  failed: string;
  fields: (body: Record<string, unknown>) => Record<string, unknown>;
};

/** Shared Web3Forms proxy: honeypot, validation, submit. Routes only differ in fields. */
export function web3FormHandler(config: FormConfig) {
  return async (req: VercelRequest, res: VercelResponse) => {
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    const body = (req.body || {}) as Record<string, unknown>;
    if (body._gotcha) return res.status(200).json({ success: true });
    if (config.required.some((field) => !body[field])) return res.status(400).json({ error: "Missing required fields" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(body.email ?? ""))) return res.status(400).json({ error: "Invalid email format" });

    const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
    if (!accessKey) return res.status(500).json({ error: config.notConfigured });

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: accessKey,
          subject: config.subject(body),
          ...config.fields(body),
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
