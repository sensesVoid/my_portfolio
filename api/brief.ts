import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { name, email, company, business, message, budget, timeline, concept, _gotcha } = req.body || {};
  if (_gotcha) return res.status(200).json({ success: true });
  if (!name || !email || !business || !message) return res.status(400).json({ error: "Missing required fields" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "Invalid email format" });

  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) return res.status(500).json({ error: "Brief form not configured" });

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `New GenUI brief: ${business}`,
        from_name: name,
        name, email,
        company: company || "",
        business,
        budget: budget || "",
        timeline: timeline || "",
        concept,
        message,
        replyto: email,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result?.success === false) return res.status(502).json({ error: "Failed to send brief" });
    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ error: "Failed to send brief" });
  }
}