// Deterministic 3-question intake for Build mode.
//
// The questions are asked by the client, not the model: model prose questions
// were discarded by the Worker's root gate, and a model free to skip them did.
// Each answer feeds a style archetype (theme + hero + section recipe), so two
// different businesses produce visibly different pages by construction rather
// than by hoping the model improvises variety at temperature 0.25.

export type BuildQuestion = {
  id: "style" | "goal" | "proof";
  question: string;
  hint: string;
  options: string[];
};

export const BUILD_QUESTIONS: BuildQuestion[] = [
  {
    id: "style",
    question: "What should the page feel like?",
    hint: "Pick one — or type your own words.",
    options: ["Warm and local", "Bold and technical", "Calm and premium", "Playful and bright", "Natural and fresh"],
  },
  {
    id: "goal",
    question: "What should a visitor do first?",
    hint: "This becomes the page's main call to action.",
    options: ["Book an appointment", "Buy or subscribe", "Send an enquiry", "Visit or call", "Join or sign up"],
  },
  {
    id: "proof",
    question: "What must the first screen prove?",
    hint: "Services, prices, photos, hours — whatever wins trust fastest.",
    options: ["Your services", "How it works", "Photos and atmosphere", "Prices or packages", "Why you're trustworthy"],
  },
];

export type BuildKind = "page" | "dashboard";

export const BUILD_DASHBOARD_QUESTIONS: BuildQuestion[] = [
  {
    id: "style",
    question: "What should this dashboard feel like?",
    hint: "Pick one — or type your own words.",
    options: ["Warm and local", "Bold and technical", "Calm and premium", "Playful and bright", "Natural and fresh"],
  },
  {
    id: "goal",
    question: "What decision should it answer at a glance?",
    hint: "The KPI row is built around this.",
    options: ["Revenue and sales", "Bookings and customers", "Team activity", "Stock and orders", "Support and tickets"],
  },
  {
    id: "proof",
    question: "Which numbers and tables must it show?",
    hint: "Charts, tables, and recent activity follow from this.",
    options: ["Sales trend", "Top customers", "Recent activity", "Tasks by status", "Stock levels"],
  },
];

export function questionsForKind(kind: BuildKind): BuildQuestion[] {
  return kind === "dashboard" ? BUILD_DASHBOARD_QUESTIONS : BUILD_QUESTIONS;
}

/** Dashboard/app intent in the visitor's own words — these get an app surface, not a marketing page. */
export function detectBuildKind(text: string): BuildKind {
  return /\b(dashboards?|analytics|metrics?|kpis?|admin panel|internal tool|back[- ]office|monitoring|tracking tool|insights?|charts?|graphs?)\b/i.test(text)
    ? "dashboard"
    : "page";
}

export type BuildIntake = { business: string; answers: string[]; kind?: BuildKind };

/**
 * In unified chat, the intake only runs when the visitor clearly wants a
 * prototype built — not for questions, edits, or chatter. A bare business
 * description ("A coffee roastery in Lisbon") also counts once paired with a
 * build verb or dashboard intent.
 */
export function isPrototypeRequest(text: string): boolean {
  const t = text.trim();
  // Questions about building are still questions ("What does Gerald build?").
  const isQuestion = t.endsWith("?") || /^(what|how|why|who|which|when|where|does|do|is|are|can|could|should|would|tell|explain|show me)\b/i.test(t);
  if (isQuestion) return false;
  // Explicit "build me a …" imperative.
  if (/\b(build|create|make|design|generate|prototype|mock ?up|wire ?up|sketch)\b\s+(me\s+)?(a|an|the|my|our)\b/i.test(t)) return true;
  // Dashboard intent stated as a need ("I need a metrics dashboard").
  if (detectBuildKind(t) === "dashboard" && /\b(need|want|build|create|make|set up)\b/i.test(t)) return true;
  if (/\b(landing page|one[- ]pager|marketing site|web ?site|booking form|contact form|signup form|dashboard)\b/i.test(t)) return true;
  // A bare business description at the start of a conversation.
  return /^(a|an|my|our)\b/i.test(t) && t.split(/\s+/).length <= 16
    && /\b(bakery|cafe|coffee|roastery|restaurant|salon|barber|studio|shop|clinic|firm|agency|saas|platform|app|service|business|brand|dashboard)\b/i.test(t);
}

export function intakeQuestionFor(intake: BuildIntake | null): (BuildQuestion & { index: number }) | null {
  if (!intake) return null;
  const questions = questionsForKind(intake.kind ?? "page");
  if (intake.answers.length >= questions.length) return null;
  const index = intake.answers.length;
  return { ...questions[index], index };
}

export function isSkipAnswer(text: string): boolean {
  return /^(skip|just build|surprise me|you choose|let (you|gerald) choose|anything|no preference|your choice)\b/i.test(text.trim());
}

export type BuildArchetype = {
  id: string;
  label: string;
  theme: string;
  hero: string;
  recipe: string;
  media: string;
};

export const BUILD_ARCHETYPES: Record<string, BuildArchetype> = {
  warm: {
    id: "warm",
    label: "Warm and local",
    theme: "paper",
    hero: "CenterHero",
    recipe: "SiteNav, CenterHero, GalleryStrip, IndexList, ProcessSection, FAQ, CTASection, SiteFooter, BriefForm",
    media: 'GalleryStrip subject "food" for food and drink, otherwise "city"',
  },
  technical: {
    id: "technical",
    label: "Bold and technical",
    theme: "studio",
    hero: "SplitHero",
    recipe: "SiteNav, SplitHero, BentoGrid, ProcessSection, PricingTable (optional), FAQ, CTASection, SiteFooter, BriefForm",
    media: 'MediaPanel subject "workspace"',
  },
  premium: {
    id: "premium",
    label: "Calm and premium",
    theme: "porcelain",
    hero: "CenterHero",
    recipe: "SiteNav, CenterHero, StoryPanel, IndexList, StatementBand, FAQ, CTASection, SiteFooter, BriefForm",
    media: 'MediaPanel subject "architecture", ratio "wide", sparse layout with generous whitespace',
  },
  playful: {
    id: "playful",
    label: "Playful and bright",
    theme: "pop",
    hero: "SplitHero",
    recipe: "SiteNav, SplitHero, GalleryStrip, BentoGrid, ProcessSection, FAQ, CTASection, SiteFooter, BriefForm",
    media: 'GalleryStrip subject "city" for events and retail, "food" for food trucks',
  },
  natural: {
    id: "natural",
    label: "Natural and fresh",
    theme: "sage",
    hero: "CenterHero",
    recipe: "SiteNav, CenterHero, GalleryStrip, StoryPanel, IndexList, ProcessSection, FAQ, CTASection, SiteFooter, BriefForm",
    media: 'GalleryStrip subject "nature"',
  },
};

const STYLE_KEYWORDS: [string, RegExp][] = [
  ["technical", /\b(bold|technical|tech|modern|dark|sharp|professional software|saas)\b/i],
  ["premium", /\b(calm|premium|minimal|quiet|luxury|elegant|refined|understated)\b/i],
  ["playful", /\b(playful|bright|fun|colourful|colorful|energetic|youthful)\b/i],
  ["natural", /\b(natural|fresh|outdoor|wellness|green|organic|botanical)\b/i],
  ["warm", /\b(warm|local|friendly|cosy|cozy|welcoming|homely|neighbourhood|neighborhood)\b/i],
];

const BUSINESS_KEYWORDS: [string, RegExp][] = [
  ["technical", /\b(saas|software|cybersecurity|cyber ?security|security|dev(ops)?|data|artificial intelligence|\bai\b|platform|cloud|startup tech|it services|managed services)\b/i],
  ["premium", /\b(law|legal|attorney|solicitor|finance|account\w*|architec\w*|interior|clinics?|dental|consult\w*|estate|advisors?|wealth|insurance|therapy practice)\b/i],
  ["playful", /\b(event|wedding|party|kids?|toy|creator|music|entertain|game|food truck|comedy|festival)\b/i],
  ["natural", /\b(yoga|garden|plant|outdoor|retreat|nature|organic|farm|landscape|hiking|wellness retreat)\b/i],
  ["warm", /\b(bakery|cafe|coffee|roaster|restaurant|bistro|salon|barber|plumb|electric|tradie|cleaning|pet|dog|pottery|florist|bookshop|breakfast|lunch|dinner)\b/i],
];

/** Style answer wins; otherwise infer from the business description. */
export function inferArchetype(business: string, styleAnswer = ""): BuildArchetype {
  for (const [id, pattern] of STYLE_KEYWORDS) {
    if (pattern.test(styleAnswer)) return BUILD_ARCHETYPES[id];
  }
  for (const [id, pattern] of BUSINESS_KEYWORDS) {
    if (pattern.test(business)) return BUILD_ARCHETYPES[id];
  }
  return BUILD_ARCHETYPES.warm;
}

/**
 * Compose the single generation request from the intake answers. Sent as the
 * final user message so the brief is self-contained even if the Worker trims
 * chat history; the transcript keeps the readable Q&A.
 */
export function composeBuildBrief(business: string, answers: string[], kind?: BuildKind): string {
  const [style = "", goal = "", proof = ""] = answers;
  const archetype = inferArchetype(business, style);
  const resolvedKind = kind ?? detectBuildKind(`${business} ${answers.join(" ")}`);
  if (resolvedKind === "dashboard") {
    return [
      "BUILD BRIEF — generate the dashboard now. No questions, no prose, raw OpenUI Lang only.",
      `Business: ${business.trim()}`,
      `Style: ${style.trim() || archetype.label}`,
      `Decision at a glance: ${goal.trim() || "See the key numbers"} — the KPI row answers this.`,
      `Must show: ${proof.trim() || "Totals, a trend, and recent activity"}.`,
      "KIND (binding): dashboard — build an app dashboard surface, NOT a marketing web page. No hero, no StatementBand, no GalleryStrip.",
      `ARCHETYPE (binding): ${archetype.id} — theme "${archetype.theme}". Section recipe: SiteNav (app section links: Overview, Reports, Customers, Settings), KpiGrid, BarChart, LineChart, DataTable, ActivityList, BriefForm. Keep at least one chart and the table; drop LineChart only if no time-series fits. Add a LeadForm only if the dashboard needs data entry.`,
      "Data rules: chart values are numbers (unquoted). Use numbers the visitor supplied exactly. If none were supplied, the data is concept data: set sample=true on BarChart/LineChart/DonutChart, caption “Sample data” on DataTable, and never describe sample numbers as the business's real results in copy.",
      "Do not fall back to a marketing-page template. A different archetype theme must produce a visibly different dashboard.",
    ].join("\n");
  }
  const goalText = goal.trim() || "Send an enquiry";
  const proofText = proof.trim() || "Your services";
  const wantsForm = /\b(forms?|sign ?up|reservation)\b/i.test(`${business} ${answers.join(" ")}`);
  const recipe = wantsForm ? archetype.recipe.replace(" BriefForm", " LeadForm, BriefForm") : archetype.recipe;
  const lines = [
    "BUILD BRIEF — generate the page now. No questions, no prose, raw OpenUI Lang only.",
    `Business: ${business.trim()}`,
    `Style: ${style.trim() || archetype.label}`,
    `Primary goal: ${goalText} — every CTA label must serve this goal.`,
    `First screen must prove: ${proofText}.`,
    ...(wantsForm
      ? ["FORM (binding): the visitor asked for a form — the recipe below includes LeadForm. Always include it with fields matching the goal (for example name, email, and a request/message field), placed before BriefForm. A page without the LeadForm block is wrong."]
      : []),
    `ARCHETYPE (binding): ${archetype.id} — theme "${archetype.theme}", hero ${archetype.hero}. Use exactly this theme and hero component, and this section recipe: ${recipe}.`,
    `Media: ${archetype.media}. Seed from a slug of the business name; caption is a short factual label.`,
    "Do not fall back to a default template. A different archetype must produce a visibly different page.",
  ];
  return lines.join("\n");
}

/**
 * Rebuild an in-progress intake from a persisted transcript (page reload
 * mid-intake). Returns null once all three questions were answered — the
 * brief itself is not stored in the transcript, so a completed intake whose
 * generation never landed simply starts again from the business line.
 */
export function deriveIntake(
  messages: { role: "user" | "assistant"; content: string }[],
): BuildIntake | null {
  const allQuestions = [...BUILD_QUESTIONS, ...BUILD_DASHBOARD_QUESTIONS];
  const asked = messages.filter(
    (message) =>
      message.role === "assistant" &&
      allQuestions.some((question) => message.content.includes(question.question)),
  ).length;
  if (asked === 0) return null;
  const userMessages = messages.filter((message) => message.role === "user");
  const business = userMessages[0]?.content;
  if (!business) return null;
  const answers = userMessages.slice(1).map((message) => message.content);
  if (answers.length >= BUILD_QUESTIONS.length) return null;
  const askedDashboard = messages.some(
    (message) =>
      message.role === "assistant" &&
      BUILD_DASHBOARD_QUESTIONS.some((question) => message.content.includes(question.question)),
  );
  const kind: BuildKind = askedDashboard || detectBuildKind(`${business} ${answers.join(" ")}`) === "dashboard"
    ? "dashboard"
    : "page";
  return { business, answers, kind };
}
