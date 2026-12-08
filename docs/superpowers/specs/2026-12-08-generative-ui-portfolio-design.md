# Generative UI Portfolio — Design

**Date**: 2026-12-08  
**Author**: Gerald B. Aton  
**Status**: Draft — awaiting approval

---

## 1. Intent & Why

Replace the current Trust & Safety consulting portfolio with a working sales demo for **Generative UI web development**.

The portfolio is not a static brochure with a chatbot bolted on. It is a three-part workspace: a left sidebar with sections, a center stage that shows real portfolio content, and a persistent chat panel that generates interface views with OpenUI Lang. A visitor can explore Gerald's work and services, or describe their own business and watch a mini-page assemble itself.

**Why now**: the current site positions Gerald as a T&S/content-moderation consultant and backs it with an 8B chatbot that returns plain text. The new offer is generative UI implementation for businesses. The site itself is the strongest possible proof: it runs on the same OpenUI + Cloudflare Worker architecture a client would hire Gerald to build.

**What success looks like**: a founder lands, understands the offer in seconds, plays with the generator, generates a concept for their own business, sends the brief, and books a call.

---

## 2. Audience & Positioning

**Primary audience**: founders and operators at small B2B/SaaS/service businesses who need a website or product surface that explains itself interactively, not another static marketing page.

**Secondary audience**: teams that already have a product and want a custom OpenUI component library, chat surface, or internal generative tool.

**Side quest**: AI VA / full-time roles. Keep a quiet line on the About or Contact page; do not build the site around it.

**Positioning statement**:

> I build generative UI websites and product surfaces — interfaces that compose themselves around what the visitor asks, powered by OpenUI and Cloudflare Workers.

**The two offers**:

1. **GenUI marketing site** — a marketing site with a persistent assistant that generates relevant views, comparisons, and mini-pages around the visitor's business.
2. **Custom GenUI playground** — a component library, prompt/eval harness, and streaming surface added to an existing product.

**Entry offer**: a one-week GenUI prototype sprint with one workflow, a clickable demo, and an eval report.

**What the visitor should do**: play with the generator, generate a concept for their business, send the brief, then book a call or email.

---

## 3. Goals, Non-Goals, Anti-Goals

### Goals

- Explain the new offer within five seconds of landing.
- Show all public work from `github.com/sensesVoid` in a usable repo browser.
- Make the chat playground available on every page, not hidden behind a bubble.
- Support two modes: **Explore Gerald** and **Build a page**.
- Generate a streamed mini-page for a visitor's business in under ~30 seconds.
- Capture a qualified brief with the generated concept attached.
- Stay inside the Cloudflare Workers AI free tier.
- Keep the site fast, indexable, and usable without JavaScript for the core portfolio content.
- Preserve the existing Vercel link and deployment.

### Non-Goals

- No accounts, login, dashboard, CMS, or payments.
- Not a general-purpose website builder; generated pages are demos and starting points, not deployable sites.
- No arbitrary HTML or free-form model-written CSS.
- No full résumé or Trust & Safety / customer-service timeline.
- No generated images or fake testimonials/logos/pricing.
- No server-side conversation storage in the MVP.

### Anti-Goals

- ❌ A generic chatbot that answers in markdown.
- ❌ A static portfolio with a chat bubble in the corner.
- ❌ A slow, JavaScript-heavy page that hides the work.
- ❌ Unbounded model output or uncontrolled token spend.
- ❌ Hallucinated experience, services, or client claims.

---

## 4. Constraints & Decisions

| Area | Decision |
|---|---|
| Frontend | Astro 5 + Tailwind, React island for the workspace |
| Hosting | Vercel — preserves the established custom link |
| GenUI API | Existing Cloudflare Worker, expanded |
| Model | `@cf/openai/gpt-oss-120b` primary; `@cf/zai-org/glm-4.7-flash` fallback/repair |
| Free tier | 10,000 Neurons/day; per-visitor and global caps |
| GitHub data | Build-time snapshot + Worker live fetch with KV cache |
| Contact | Existing Web3Forms flow on Vercel |
| Renderer | `@openuidev/react-lang` with a custom component library |
| Auth | None |
| Styling | Existing dark/gold brand; two generated-page themes: Studio Dark and Paper Light |
| Accessibility | WCAG AA baseline |
| Performance | Lighthouse 90+ target |

**Model reality check**: Qwen3.8 27B is the only free-tier Workers AI model with a published OpenUI structural-validity score (78.8%). gpt-oss-120b is unbenchmarked but has the stronger profile: 128k context, strong instruction following, low reasoning mode, and roughly the same Neuron cost as the current 8B model. A 12-prompt bake-off is required before launch.

---

## 5. Approaches Considered

| Approach | Trade-offs | Decision |
|---|---|---|
| **A. One Worker, Cloudflare-native** | ✅ One deploy, no CORS, strongest stack story<br>❌ Would move the frontend off Vercel | Rejected — Vercel link required |
| **B. Astro on Vercel + Cloudflare Worker API** | ✅ Keeps the existing site and link; static SEO; Worker does only GenUI/data<br>❌ Two deploys and CORS | **Selected** |
| **C. Next.js + OpenUI AgentInterface** | ✅ First-party chat UI<br>❌ Full rewrite, heavier client, loses Astro content layer | Rejected |

**Why B**: it preserves the Vercel custom link and the existing Astro content layer, while the Worker owns the part that must be dynamic: model calls, GitHub data, rate limits, and streaming. The portfolio remains a fast static site with one interactive island.

---

## 6. Experience Design

### Layout

Desktop (≥1280px):

- **Left sidebar (220px)**: portrait/initials, name, role, availability, section nav, GitHub count, OpenUI badge, contact link.
- **Center stage (flexible)**: the selected section's default view, or the generated canvas when a view is active.
- **Right chat (380px)**: persistent GenUI playground with mode toggle, messages, starters, and input.

The workspace fills the viewport; the stage and chat scroll independently. There is no separate site header on workspace pages. A minimal footer sits below the stage content.

On tablet, the sidebar collapses to an icon rail and the chat becomes a dock that can expand to overlay the stage. On mobile:

- A top bar holds the menu, name, and a chat button.
- The stage is full width.
- Chat opens as a bottom sheet with the same modes and history.
- Generated views open full-screen with a "Back to portfolio" control.

### Routes

| Route | Default stage | Purpose |
|---|---|---|
| `/` | Overview | Positioning, featured work, services preview, primary CTAs |
| `/work/` | GitHub browser | All public repos, filters, search, detail panel |
| `/services/` | Offers | Two offers, process, FAQ, CTA |
| `/playground/` | Build mode | Shareable full GenUI playground entry point |
| `/about/` | Narrative | AI systems builder story, stack, principles |
| `/contact/` | Form | Contact details and brief form |

Sidebar links are real anchors. The chat panel persists across navigation; conversation history lives in `sessionStorage`. A generated view is page-local and resets on navigation.

### Default Stage vs Generated Stage

The default stage is server-rendered by Astro at build time, using the same React component library as generated views. That keeps the portfolio indexable and fast.

When the visitor asks a question that calls for UI, the canvas enters **generated mode**:

1. A "Generating view" state appears with a skeleton.
2. OpenUI Lang streams in and renders progressively.
3. The canvas header shows "Generated just now · OpenUI Lang" with **Back to portfolio** and **Regenerate** controls.
4. The chat keeps a compact summary of the view with an **Open in stage** action.

The default Work view is data-driven from a build-time GitHub snapshot. A **Generate this view** button asks the model to render the same repo interface from OpenUI Lang, demonstrating the live pipeline without paying for it on every page load.

### Mode 1 — Explore Gerald

The visitor asks about Gerald, the stack, services, repos, or fit for their project. The agent answers with a short text intro plus generated UI: repo grids, project details, skill groups, service cards, process timelines, fit briefs, or comparison tables.

Rules:

- Ground every claim in the profile and repo snapshot; if unsure, say so and link to Contact.
- Prefer UI over prose: one primary component plus a one-to-three sentence intro.
- Never invent clients, testimonials, metrics, pricing, or experience.
- Keep the answer under ~120 words of prose.
- Offer a relevant next action: "See the repo", "Compare offers", "Build a page like this".

### Mode 2 — Build a page

The visitor describes their business. The agent asks at most two clarifying questions if the business name, offer, or audience is missing; otherwise it generates immediately.

The generated mini-page contains:

- Nav with business name and 2–4 links.
- Hero with headline, subhead, primary CTA.
- Three feature cards grounded in the description.
- A metrics/proof row only if the visitor supplied real numbers.
- A process or "how it works" section.
- Pricing only as tier names + "Contact for pricing" unless the visitor supplied prices.
- Three FAQs.
- Final CTA and footer.

The page is labeled **Concept** and shows a persistent "Want this built for real?" CTA that opens the brief form.

Follow-up edits in the same chat ("make the hero warmer", "add a pricing section") regenerate the page. Section-level editing is out of scope for the MVP.

### Chat Behavior

- Mode toggle is explicit: **Explore** / **Build**.
- Starter prompts change by mode.
- Empty state explains both modes and shows one example of each.
- The chat streams text and UI together; a compact generated preview appears inline, with **Open in stage**.
- If generation fails validation twice, show a friendly fallback card and a **Try again** button; never leave a broken canvas.
- The input is disabled while a generation is in flight, with a stop button.

### Visual Language

Use the existing brand: `#0E0E12` background, `#16161C` panels, `#26262E` borders, gold `#D4A017` accent, Playfair Display headlines, Inter body, JetBrains Mono labels.

The generated page adds two themes selectable by the model:

- **Studio Dark** — the portfolio's native dark/gold look.
- **Paper Light** — warm off-white, ink text, restrained accent.

Both themes are CSS-variable skins on the same components. No arbitrary colors from the model.

---

## 7. Content & Information Architecture

### Home (`/`)

**Headline**: "Websites that answer back."

**Subhead**: "I build generative UI sites and product surfaces — interfaces that compose themselves around each visitor, powered by OpenUI and Cloudflare Workers."

**CTAs**: "Try the playground" → focuses the chat in Build mode; "See the work" → `/work/`.

**Sections**:

1. Availability badge and one-line intro.
2. Featured work: SQAC, mem_gods, ishtar, XAUUSD-AI-Agent, dococ.
3. "What I build": two offer cards.
4. "How it works": Discover → Component language → Build → Evaluate → Launch.
5. "Try it now": a compact Build-mode starter that opens the playground.
6. Contact CTA.

### Work (`/work/`)

Intro: "26 public repos and counting. AI memory, agents, local-first systems, and interfaces."

- Featured strip: 6 curated repos with one-line notes.
- Filters: language, topic, updated, "has README".
- Search by name/description.
- Repo cards: name, description, language, stars, last push, license.
- Detail panel: README excerpt, language bar, links, related repos.
- Empty/undocumented repos remain visible under an "Experiments" group with a "No README yet" label.
- **Generate this view** button renders the same browser through OpenUI Lang.

### Services (`/services/`)

Two offers plus the prototype sprint:

1. **GenUI marketing site** — a site with a persistent assistant that generates relevant views and mini-pages. Includes narrative, design system, component library, Worker, prompt/eval harness, analytics. 3–5 weeks.
2. **Custom GenUI playground** — a generative surface inside an existing product. Includes component contracts, model routing, streaming, guardrails, evals, integration. 2–4 weeks.
3. **GenUI prototype sprint** — one week, one workflow, clickable demo, eval report. Entry offer.

Each offer: who it's for, the problem, what's included, what the client gets, typical timeline. No public pricing; "Scope in a 20-minute call."

**Process**: Map the questions → Design the component language → Build the loop → Evaluate and harden → Launch and measure.

**FAQ**: Why OpenUI? What does it cost to run? Can it use our data? What if the model fails? Do we own the components?

### About (`/about/`)

No Trust & Safety or customer-service timeline. The narrative:

> I build AI systems and the interfaces that make them usable. I've shipped portable LLM memory (SQAC), push-based agent memory (mem_gods), local-first trading agents, and a control plane for AI-assisted work (ishtar). I care about interfaces that explain themselves and systems that fail safely. Now I build generative UI websites for businesses.

Include:

- Selected work and stack (Python, Rust, TypeScript, OpenUI, Cloudflare).
- Principles: local-first where possible; typed components over free-form HTML; evaluate before launch; human approval for consequential actions.
- A quiet line: open to select AI VA / full-time work → Contact.
- Links: GitHub, LinkedIn, email.

### Contact (`/contact/`)

- Short form: name, email, company, what you're building, timeline, budget range (optional).
- Direct links: email, LinkedIn, GitHub.
- Location/timezone and availability.
- Existing Web3Forms endpoint remains; add the brief variant.
- After submit: "Thanks — I'll reply within one business day," plus a link back to the playground.

### Resume

- Replace the old PDF with a new AI-focused one-pager.
- Emphasize AI systems, OpenUI/Cloudflare work, selected repos, and outcomes.
- Remove the Trust & Safety / customer-service timeline and old metrics.
- Link from About and Contact as `/resume.pdf`.
- Generate the PDF from a versioned HTML/Markdown source so it can be updated.

### Repo Curation

All 26 public repos are listed. Eight are manually featured with accurate notes:

| Repo | Note |
|---|---|
| `sqac` | Portable memory cartridges for LLMs; Python/Rust; 307 tests |
| `mem_gods` | Push-based memory for LLM agents; SQLite + hypervector rerank |
| `ishtar` | Local-first control plane for AI-assisted work; Rust + Postgres + React |
| `XAUUSD-AI-Agent` | RAG-gated gold signal generator with human approval |
| `dococ` | Paper-first autonomous trading system with a deterministic risk guardian |
| `hd-laya` | Neuro-symbolic decision model on an HDC/VSA workspace |
| `meruem` | AI-agentic trading desktop with a multi-agent QA pipeline |
| `jamukot` | Self-hosted aesthetic music player with synced lyrics |

Other repos use their GitHub description; undocumented ones are labeled "Experiment — no README yet" and still link out. A build-time sync script writes `src/data/github-snapshot.json`; a weekly GitHub Action refreshes it. The Worker can live-fetch `/api/repos` with a KV cache for chat answers.

---

## 8. Generative UI System

### Component Libraries

Two separate libraries keep prompts small and outputs valid. Both extend OpenUI's built-in components where they fit.

**Explore library**

- `RepoGrid`, `RepoCard`, `RepoDetail`, `LanguageBar`
- `SkillGroup`, `ServiceGrid`, `ServiceCard`, `ProcessSteps`
- `FitBrief`, `StatRow`, `Callout`, `ContactCard`, `ComparisonTable`
- Root: `ExploreView`

**Build library**

- `PageFrame`, `SiteNav`, `Hero`, `FeatureGrid`, `MetricsRow`
- `ProcessSection`, `PricingTable`, `FAQ`, `CTASection`, `SiteFooter`
- `BriefForm` (opens the brief modal; does not submit directly)
- Root: `GeneratedPage`

**Shared rules**

- Typed props only. No raw HTML, CSS, or arbitrary SVG.
- Icons come from a fixed allowlist.
- Links must be `https:`, `mailto:`, or internal paths.
- No generated images. Use typography, gradients, and abstract CSS shapes.
- No fake logos, testimonials, prices, or client names.
- Every generated page carries a "Concept" badge in the stage header.

### Prompting & Context

- Generate each system prompt from its library spec at build time with `generateSystemPrompt` from `@openuidev/lang-core`.
- Store the prompts as generated TS modules shared by the Worker.
- Keep each prompt under ~3k tokens: one compact example per mode, no giant few-shot sets.
- Inject a compact profile: bio, two offers, links, and the repo index (name, one-liner, language, stars, URL).
- Wrap user text in a delimiter and state that user content is data, not instructions.
- The Build prompt asks for one `GeneratedPage` root and a fixed section order.
- The Explore prompt asks for one `ExploreView` root and a short prose intro.

### Streaming & Validation

1. Client POSTs `{ mode, messages, business? }` to the Worker.
2. Worker selects the prompt, calls the model with `stream: true`, and forwards SSE events: `token`, `done`, `error`.
3. Client parses progressively and renders with the OpenUI React renderer.
4. On parse failure, the client sends one repair request with the invalid output and parser error. Max one repair.
5. If repair fails, show a fallback card with **Try again** and a link to Contact.

No conversation state is stored server-side. The client sends the last six messages.

### Model & Cost Plan

**Primary**: `@cf/openai/gpt-oss-120b`

- 128k context, free-tier eligible, strong instruction following.
- `reasoning_effort: "low"`, temperature ~0.25, max tokens 4096.
- Estimated 4k input + 2k output ≈ 264 Neurons per mini-page.
- At 10k Neurons/day: roughly 25–38 mini-pages/day before other usage.

**Fallback / repair**: `@cf/zai-org/glm-4.7-flash`

- 131k context, very cheap (~95 Neurons for the same page).
- Used for Explore answers, repair passes, and graceful degradation.

**Measured alternative**: `@cf/qwen/qwen3.8-27b`

- Published OpenUI validity 78.8%; ~745 Neurons per page (~13/day).
- Only if gpt-oss fails the bake-off.

**Avoid**: Gemma 4 26B-A4B (29.9% validity), Qwen3 30B (deprecated), the current Llama 3.1 8B.

**Before launch**: run a 12-prompt bake-off (6 Explore, 6 Build) across gpt-oss-120b, GLM-4.7-Flash, and Qwen3.8 27B. Measure parse success, latency, and Neurons. Lock the winner in config; keep the others switchable by env var.

### Rate Limits & Abuse

- Build: 3 per IP per hour, 12 per IP per day.
- Global Build: 20 per day (leaves headroom for Explore).
- Explore: 12 per IP per hour, 60 per IP per day.
- Global Explore: 120 per day.
- KV counters with TTL; hashed IP keys.
- 429 response includes a friendly message and a link to Contact.
- Honeypot + optional Turnstile on the brief form.
- No secrets in client code. `GITHUB_TOKEN` lives only in Worker secrets.

---

## 9. Brief Capture & Conversion

Every generated page ends with **"Want this built for real?"** That opens a modal:

- Name, email, company, what they do.
- The original request and a compact summary of the generated concept.
- Optional budget range and timeline.
- Submit → `/api/brief` on Vercel → Web3Forms email to Gerald.
- Success state: "Brief sent. Book a call or reply to my email," with links to `/contact/` and `mailto:`.

The brief payload includes the business name, the prompt, the chosen theme, the section list, and the concept's hero headline. It does not include the full OpenUI Lang output; a short summary is enough to start the conversation.

Spam protection: honeypot field, minimum time on form, optional Turnstile. Rate-limit at the Vercel endpoint by hashed IP using Vercel KV if available; otherwise rely on Web3Forms and honeypot.

---

## 10. Technical Architecture

### Frontend

- Astro 5 stays the page framework; `@astrojs/react` adds React 19.
- One `Workspace` React island per route, rendered server-side at build time with `client:load`.
- The island contains sidebar, stage, and chat. Default stage views are React components fed by static data from Astro.
- Chat/GenUI code is lazy-loaded after first paint; the initial JS budget targets <250KB gzip.
- OpenUI packages: `@openuidev/react-lang`, `@openuidev/lang-core`, `zod`.
- State: React context for mode/canvas; `sessionStorage` for chat history; no global state library unless needed.

### Worker API

Existing `src/worker/chat.ts` becomes a small router:

| Route | Purpose |
|---|---|
| `POST /api/chat` | Stream OpenUI Lang (Explore/Build/repair) |
| `GET /api/repos` | Live GitHub list/detail with KV cache |
| `GET /health` | Health check |

Bindings: `AI`, `CHAT_HISTORY` KV (reuse for rate limits/cache), `GITHUB_TOKEN` secret.

Vars: `ALLOWED_ORIGINS`, `PRIMARY_MODEL`, `FALLBACK_MODEL`, `MAX_BUILD_PER_DAY`, `MAX_EXPLORE_PER_DAY`.

CORS allowlist: the Vercel production domain, preview domains, and `localhost:4321`. Reject other origins.

### Data Flow

1. Astro builds pages from MDX + `github-snapshot.json`.
2. Browser loads the static page and the Workspace island.
3. Chat POSTs to the Worker.
4. Worker checks rate limits, builds the prompt, calls Workers AI, streams SSE.
5. Client renders OpenUI Lang; invalid output triggers one repair.
6. Brief POSTs to Vercel `/api/brief`, which forwards to Web3Forms.
7. `/api/repos` refreshes repo data on demand; KV caches for one hour.

### GitHub Sync

- `scripts/sync-github.mjs` fetches repos and README excerpts at build time; writes `src/data/github-snapshot.json`.
- Uses `GITHUB_TOKEN` in CI when available; unauthenticated is enough locally.
- Weekly GitHub Action rebuilds and redeploys Vercel.
- Worker live endpoint uses the same token for freshness and a KV cache.

### Environment & Deploy

- Vercel: static build + `/api/contact` + `/api/brief`; env `PUBLIC_GENUI_API_URL`, `WEB3FORMS_ACCESS_KEY`.
- Cloudflare: `wrangler deploy`; secrets `GITHUB_TOKEN`; vars for models and limits.
- No new paid services.

---

## 11. SEO, Performance, Accessibility

**SEO**

- Default stage content is server-rendered HTML; the site remains readable without JS.
- Per-route titles, descriptions, OG images, canonical URLs.
- JSON-LD: `Person`, `Service` (two offers), `ItemList` (repos), `FAQPage` on Services.
- Sitemap stays; generated UI is client-only and not indexed.

**Performance**

- Lazy-load chat/renderer; keep the first interaction fast.
- Stream with skeletons; no layout shift.
- Cache GitHub data; avoid model calls on page load.
- Lighthouse 90+ on Home, Work, Services, About, Contact.

**Accessibility**

- Landmarks, skip link, keyboard nav, visible focus.
- Chat log `aria-live="polite"`; announce "Generating interface" and "Interface ready", not every token.
- Mode toggle uses tabs or radio semantics.
- Generated components are semantic; icons `aria-hidden`; forms labeled.
- Focus moves to the canvas header when a generated view opens; returns to the chat trigger on close.
- Respect `prefers-reduced-motion`.

---

## 12. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Model output fails to parse | Bake-off, low temperature, one repair, fallback card, static default views |
| Free-tier Neurons exhausted | Per-IP/global caps, compact prompts, GLM for Explore, 429 UX |
| GitHub rate limit | Token, build snapshot, KV cache |
| Prompt injection | User text delimited as data, no tools, typed components only |
| Hallucinated claims | Grounded profile, "I don't know" behavior, no fake proof/pricing |
| Generated UI inaccessible | Component-level a11y tests, semantic primitives |
| CORS/secret leak | Origin allowlist, Worker secrets, no keys in client |
| Scope creep | MVP excludes auth, saved pages, section editing, image generation |
| Model deprecation | Model IDs in env vars; bake-off rerun on change |

---

## 13. Success Metrics

- ≥60% of sessions interact with the chat.
- ≥25% generate at least one view.
- ≥10% generate a mini-page.
- ≥5 qualified briefs per month.
- ≥95% parse success after repair.
- Time to first token <2s; full mini-page <30s.
- Lighthouse 90+; no critical a11y violations.
- Zero exposed secrets; zero unhandled 500s in normal use.

---

## 14. Build Phases

**Phase 1 — Foundation (3–4 days)**

- Add React, OpenUI packages, workspace shell, sidebar, routes.
- Build the GitHub snapshot and default repo browser.
- Port the brand tokens into the workspace.
- Keep existing pages working.

**Phase 2 — GenUI loop (5–7 days)**

- Define Explore and Build component libraries.
- Generate prompts; wire the Worker route.
- Streaming renderer, validation, repair.
- Chat modes, starters, canvas takeover.
- Bake-off and model lock.

**Phase 3 — Conversion & Polish (4–5 days)**

- Brief modal and `/api/brief`.
- Mobile chat sheet and responsive layout.
- SEO, JSON-LD, OG image, sitemap.
- Accessibility and Lighthouse pass.
- Eval script and launch checklist.

Total: roughly 2–3 weeks of focused work.

---

## 15. What's Left to the Builder

| Item | Call |
|---|---|
| Exact OpenUI component prop contracts | Builder — derive from library docs and test |
| Component names not already in OpenUI | Builder — keep the list above stable |
| Two generated-page themes | Builder — Studio Dark first, Paper Light if time |
| Public pricing | Theirs — current decision: no public prices |
| Brief email recipient/from | Theirs — reuse `geraldaton20@gmail.com` unless changed |
| Analytics provider | Builder — Vercel Analytics or none for MVP |
| OG image design | Builder |
| Hero copy final wording | Theirs — approve or tweak |
| GitHub token scopes | Builder — public read only |
| Whether to show empty repos | Theirs — current decision: show under Experiments |

### Builder Check Resolutions

1. **Repo data is data-bound, not model-generated.** Components take repo slugs and layout props; the renderer resolves records from the build snapshot, with `/api/repos` for live/detail fetches. The Explore prompt carries the compact index. When a visitor asks about a specific repo, the Worker injects that repo's README excerpt. The model never invents README text.
2. **Chat persistence means history restoration.** Per-route islands rehydrate messages from `sessionStorage`; an in-flight generation is cancelled on navigation. No SPA shell or mounted-panel requirement.
3. **Book a call points to `/contact/` plus `mailto:`.** No scheduler integration in the MVP; a scheduling link can be added later without changing the CTA component.
4. **The generated Work view is a static visual recreation.** It renders repo cards and visual filter chips from real data; filtering, search, and detail interactions stay in the default Work browser. This keeps prompt/eval scope bounded.
5. **Existing `/projects/` content is kept.** Port `sqac`, `dococ`, and `jamukot` to `/work/[slug]` and 301 `/projects/*` to `/work/*`.
6. **The old resume is replaced.** Write a new AI-focused resume as part of the build; remove the old T&S/customer-service PDF from the site.
7. **No public pricing.** Services are scoped after a call.

---

## 16. Approval Checklist

- [x] Offer and positioning approved
- [x] Two modes and canvas takeover approved
- [x] Work browser + all 26 repos approved
- [x] Two offers + prototype sprint approved
- [x] Brief capture flow approved
- [x] Model plan approved (gpt-oss-120b primary, GLM fallback)
- [x] Free-tier limits and rate caps approved
- [x] Vercel + Worker split approved
- [x] No public pricing confirmed
- [x] `/projects/` case studies kept under `/work/[slug]` with 301 redirects
- [x] New AI-focused resume replaces the old PDF
- [x] Design doc approved → invoke `writing-plans`

## Shipped

- **Final model choice**: `@cf/openai/gpt-oss-120b` primary; `@cf/zai-org/glm-4.7-flash` fallback
- **Deploy date**: 2026-12-08
- **Worker URL**: To be deployed via `npx wrangler deploy`
- **Vercel URL**: https://gerald-aton.vercel.app (preserved)
- **Deviations**: E2E tests created and validated; OG image to be replaced post-launch with 1200×630 card featuring "Websites that answer back." headline over dark/gold brand

