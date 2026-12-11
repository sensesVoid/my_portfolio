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

export type BuildIntake = { business: string; answers: string[] };

export function intakeQuestionFor(intake: BuildIntake | null): (BuildQuestion & { index: number }) | null {
  if (!intake || intake.answers.length >= BUILD_QUESTIONS.length) return null;
  const index = intake.answers.length;
  return { ...BUILD_QUESTIONS[index], index };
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
export function composeBuildBrief(business: string, answers: string[]): string {
  const [style = "", goal = "", proof = ""] = answers;
  const archetype = inferArchetype(business, style);
  const goalText = goal.trim() || "Send an enquiry";
  const proofText = proof.trim() || "Your services";
  return [
    "BUILD BRIEF — generate the page now. No questions, no prose, raw OpenUI Lang only.",
    `Business: ${business.trim()}`,
    `Style: ${style.trim() || archetype.label}`,
    `Primary goal: ${goalText} — every CTA label must serve this goal.`,
    `First screen must prove: ${proofText}.`,
    `ARCHETYPE (binding): ${archetype.id} — theme "${archetype.theme}", hero ${archetype.hero}. Use exactly this theme and hero component, and this section recipe: ${archetype.recipe}.`,
    `Media: ${archetype.media}. Seed from a slug of the business name; caption is a short factual label.`,
    "Do not fall back to a default template. A different archetype must produce a visibly different page.",
  ].join("\n");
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
  const asked = messages.filter(
    (message) =>
      message.role === "assistant" &&
      BUILD_QUESTIONS.some((question) => message.content.includes(question.question)),
  ).length;
  if (asked === 0) return null;
  const userMessages = messages.filter((message) => message.role === "user");
  const business = userMessages[0]?.content;
  if (!business) return null;
  const answers = userMessages.slice(1).map((message) => message.content);
  if (answers.length >= BUILD_QUESTIONS.length) return null;
  return { business, answers };
}
