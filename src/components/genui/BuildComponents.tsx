// src/components/genui/BuildComponents.tsx
"use client";

import { z } from "zod/v4";
import { defineComponent } from "@openuidev/react-lang";
import { openBrief } from "../workspace/briefEvents";

const safeHref = z.string().refine(
  (value) => /^(https:\/\/|mailto:|\/)/.test(value),
  "Use https, mailto, or an internal path",
);

/** The one CTA button every generated section shares. */
function BriefButton({ businessName, summary, label, className = "" }: {
  businessName: string; summary: string; label: string; className?: string;
}) {
  return (
    <button type="button" onClick={() => openBrief({ businessName, summary })}
      className={`inline-flex items-center gap-2 rounded-[var(--page-radius,2px)] bg-[var(--page-accent)] px-5 py-2.5 text-sm font-medium text-[var(--page-bg)] transition-opacity hover:opacity-90 ${className}`}>
      {label} <span aria-hidden="true">→</span>
    </button>
  );
}

export function SiteNavView({ businessName, links }: { businessName: string; links: { label: string; href: string }[] }) {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--page-border)] pb-4">
      <span className="text-sm font-medium tracking-tight text-[var(--page-text)]">{businessName}</span>
      <ul className="flex gap-5 text-xs text-[var(--page-muted)]">
        {(links ?? []).map((link) => (
          <li key={link.label}><a href={link.href} className="transition-colors hover:text-[var(--page-text)]">{link.label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

export function MetricsRowView({ metrics }: { metrics: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-3 gap-4 border-y border-[var(--page-border)] py-6">
      {(metrics ?? []).map((metric) => (
        <div key={metric.label}>
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--page-muted)]">{metric.label}</dt>
          <dd className="mt-1 text-3xl font-medium tracking-tight text-[var(--page-text)]">{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProcessSectionView({ title, steps }: { title: string; steps: { title: string; body: string }[] }) {
  return (
    <section className="py-8">
      <h2 className="text-2xl font-medium tracking-tight text-[var(--page-text)]">{title}</h2>
      <ol className="mt-5 grid gap-6 sm:grid-cols-3">
        {(steps ?? []).map((step, index) => (
          <li key={step.title} className="border-t border-[var(--page-border)] pt-3">
            <p className="font-mono text-[10px] text-[var(--page-accent)]">0{index + 1}</p>
            <h3 className="mt-1.5 text-sm font-medium text-[var(--page-text)]">{step.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--page-muted)]">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PricingTableView({ tiers }: { tiers: { name: string; price: string; features: string[] }[] }) {
  return (
    <section className="grid gap-6 py-8 sm:grid-cols-3">
      {(tiers ?? []).map((tier) => (
        <article key={tier.name} className="border border-[var(--page-border)] p-5">
          <h3 className="text-base font-medium tracking-tight text-[var(--page-text)]">{tier.name}</h3>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--page-accent)]">{tier.price}</p>
          <ul className="mt-4 space-y-1.5 border-t border-[var(--page-border)] pt-3 text-sm text-[var(--page-muted)]">
            {(tier.features ?? []).map((feature) => <li key={feature} className="flex gap-2"><span className="text-[var(--page-accent)]">+</span>{feature}</li>)}
          </ul>
        </article>
      ))}
    </section>
  );
}

export function FAQView({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <section className="border-t border-[var(--page-border)] py-8">
      {(items ?? []).map((item) => (
        <details key={item.question} className="group border-b border-[var(--page-border)]">
          <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-sm font-medium text-[var(--page-text)]">
            {item.question}
            <span className="font-mono text-[var(--page-muted)] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <p className="max-w-xl pb-4 text-sm leading-relaxed text-[var(--page-muted)]">{item.answer}</p>
        </details>
      ))}
    </section>
  );
}

export function CTASectionView({ businessName, headline, body, ctaLabel }: {
  businessName: string; headline: string; body: string; ctaLabel: string;
}) {
  return (
    <section className="my-8 bg-[var(--page-text)] px-6 py-8 text-[var(--page-bg)]">
      <h2 className="max-w-xl text-2xl font-medium leading-tight tracking-[-0.03em]">{headline}</h2>
      <p className="mt-3 max-w-lg text-sm leading-relaxed opacity-70">{body}</p>
      <BriefButton businessName={businessName} summary={body} label={ctaLabel} className="mt-5" />
    </section>
  );
}

export function SiteFooterView({ businessName }: { businessName: string }) {
  return (
    <footer className="flex flex-wrap justify-between gap-2 border-t border-[var(--page-border)] py-5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--page-muted)]">
      <span>{businessName}</span>
      <span>Concept · OpenUI</span>
    </footer>
  );
}

export function BriefFormView({ businessName, summary }: { businessName: string; summary: string }) {
  return (
    <section className="border border-[var(--page-accent)] p-5">
      <h2 className="text-xl font-medium tracking-tight text-[var(--page-text)]">Want this built for real?</h2>
      <p className="mt-1 text-sm leading-relaxed text-[var(--page-muted)]">Send Gerald the brief and get a reply within one business day.</p>
      <BriefButton businessName={businessName} summary={summary} label="Start the brief" className="mt-4" />
    </section>
  );
}

export function SplitHeroView({ businessName, headline, subhead, ctaLabel, points }: {
  businessName: string; headline: string; subhead: string; ctaLabel: string; points: string[];
}) {
  const initial = (businessName.trim()[0] ?? "·").toUpperCase();
  return (
    <header className="grid gap-6 py-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-10">
      <div>
        <h1 className="mt-4 max-w-2xl text-4xl font-medium leading-[0.96] tracking-[-0.045em] text-[var(--page-text)] lg:text-6xl">{headline}</h1>
        <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-[var(--page-muted)]">{subhead}</p>
        <BriefButton businessName={businessName} summary={subhead} label={ctaLabel} className="mt-6" />
      </div>
      <aside
        className="relative overflow-hidden p-6 text-[var(--page-bg)]"
        style={{
          background:
            "repeating-linear-gradient(135deg, var(--page-accent) 0px, var(--page-accent) 14px, color-mix(in srgb, var(--page-accent) 80%, #000 20%) 14px, color-mix(in srgb, var(--page-accent) 80%, #000 20%) 28px)",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(120% 90% at 15% 0%, rgba(255,255,255,0.16), transparent 55%)" }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 -top-10 select-none font-serif italic leading-none opacity-25"
          style={{ fontSize: "11rem" }}
        >
          {initial}
        </span>
        <div className="relative">
          <p className="font-mono text-[9px] uppercase tracking-[0.18em] opacity-75">{businessName}</p>
          <ul className="mt-4">
            {(points ?? []).slice(0, 3).map((point, index) => (
              <li key={point} className="flex items-baseline gap-3 border-t border-[var(--page-bg)]/30 py-3 first:border-t-0 first:pt-1">
                <span className="font-serif text-lg italic leading-none opacity-80">0{index + 1}</span>
                <span className="text-sm leading-snug">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </header>
  );
}

export function CenterHeroView({ businessName, headline, subhead, ctaLabel, eyebrow }: {
  businessName: string; headline: string; subhead: string; ctaLabel: string; eyebrow?: string;
}) {
  return (
    <header className="mx-auto max-w-3xl py-14 text-center lg:py-20">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--page-accent)]">
        {eyebrow ?? businessName}
      </p>
      <h1 className="mt-5 text-5xl leading-[1.02] tracking-[-0.03em] text-[var(--page-text)] lg:text-7xl">{headline}</h1>
      <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--page-muted)]">{subhead}</p>
      <div className="mt-7 flex justify-center">
        <BriefButton businessName={businessName} summary={subhead} label={ctaLabel} />
      </div>
    </header>
  );
}

export function BentoGridView({ features }: { features: { title: string; body: string }[] }) {
  return (
    <section className="grid gap-3 py-8 sm:grid-cols-2 lg:grid-cols-3">
      {(features ?? []).map((feature, index) => (
        <article key={feature.title} className={index === 0
          ? "bg-[var(--page-text)] p-6 text-[var(--page-bg)] sm:col-span-2"
          : "border-t border-[var(--page-border)] pt-4"}>
          <p className="font-mono text-[10px] text-[var(--page-accent)]">0{index + 1}</p>
          <h3 className={index === 0
            ? "mt-2 text-xl font-medium tracking-tight text-[var(--page-bg)] lg:text-2xl"
            : "mt-2 text-base font-medium tracking-tight text-[var(--page-text)]"}>{feature.title}</h3>
          <p className={index === 0 ? "mt-1.5 text-sm leading-relaxed opacity-75" : "mt-1.5 text-sm leading-relaxed text-[var(--page-muted)]"}>{feature.body}</p>
        </article>
      ))}
    </section>
  );
}

export function StatementBandView({ statement, support }: { statement: string; support?: string }) {
  return (
    <section className="border-y border-[var(--page-border)] py-12">
      <span aria-hidden="true" className="block h-1.5 w-10 bg-[var(--page-accent)]" />
      <p className="mt-5 max-w-3xl font-serif text-3xl italic leading-[1.15] tracking-[-0.01em] text-[var(--page-text)] lg:text-4xl">{statement}</p>
      {support ? <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--page-muted)]">{support}</p> : null}
    </section>
  );
}

// Curated Picsum photos (subjects verified by eye). Picked deterministically
// by seed hash within the model's declared subject category, so a bakery gets
// food/coffee photography and a tech firm gets a workspace — never animals or
// random landscapes.
const MEDIA_POOLS = {
  workspace: [8, 180, 60, 48],
  food: [42, 292, 425, 1060, 312, 488],
  architecture: [1048, 1076],
  city: [1029, 1067, 57, 376, 195, 122],
  nature: [216, 235, 530],
} as const;

export type MediaSubject = keyof typeof MEDIA_POOLS;

function poolOffset(seed: string, subject?: MediaSubject): { pool: readonly number[]; hash: number } {
  const slug =
    encodeURIComponent(
      seed.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/^-+|-+$/g, "").slice(0, 40),
    ) || "panel";
  const pool = MEDIA_POOLS[subject ?? "workspace"] ?? MEDIA_POOLS.workspace;
  const hash = [...slug].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return { pool, hash };
}

const MEDIA_RATIOS = {
  standard: "aspect-[4/3]",
  wide: "aspect-[16/9]",
  tall: "aspect-[3/4]",
  square: "aspect-square",
} as const;

export type MediaRatio = keyof typeof MEDIA_RATIOS;

export function MediaPanelView({ seed, subject, caption, ratio }: {
  seed: string; subject?: MediaSubject; caption?: string; ratio?: MediaRatio;
}) {
  const { pool, hash } = poolOffset(seed, subject);
  const photoId = pool[hash % pool.length];
  return (
    <figure className="py-2">
      <div className={`relative overflow-hidden border border-[var(--page-border)] bg-[var(--page-border)] ${MEDIA_RATIOS[ratio ?? "standard"]}`}>
        <img
          src={`https://picsum.photos/id/${photoId}/960/720`}
          alt={caption ?? ""}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover contrast-[1.06] grayscale-[0.85] sepia-[0.32]"
        />
      </div>
      {caption ? (
        <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--page-muted)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function GalleryStripView({ seed, subject, caption }: { seed: string; subject?: MediaSubject; caption?: string }) {
  const { pool, hash } = poolOffset(seed, subject);
  const photos = [0, 1, 2].map((step) => pool[(hash + step) % pool.length]);
  return (
    <figure className="py-2">
      <div className="grid grid-cols-3 gap-3">
        {photos.map((photoId, index) => (
          <div
            key={`${photoId}-${index}`}
            className={`relative overflow-hidden border border-[var(--page-border)] bg-[var(--page-border)] ${index === 1 ? "aspect-[3/4] translate-y-4" : "aspect-[3/4]"}`}
          >
            <img
              src={`https://picsum.photos/id/${photoId}/480/640`}
              alt={caption ?? ""}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover contrast-[1.06] grayscale-[0.85] sepia-[0.32]"
            />
          </div>
        ))}
      </div>
      {caption ? (
        <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--page-muted)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export function StoryPanelView({ title, body, points }: { title: string; body: string; points?: string[] }) {
  return (
    <section className="grid gap-6 border-t border-[var(--page-border)] py-12 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
      <h2 className="font-serif text-3xl italic leading-tight tracking-[-0.01em] text-[var(--page-text)] lg:text-4xl">{title}</h2>
      <div>
        <p className="max-w-xl text-[15px] leading-relaxed text-[var(--page-muted)]">{body}</p>
        {(points ?? []).length > 0 ? (
          <ul className="mt-6">
            {(points ?? []).map((point) => (
              <li key={point} className="flex gap-3 border-t border-[var(--page-border)] py-3 text-sm text-[var(--page-text)]">
                <span aria-hidden="true" className="text-[var(--page-accent)]">—</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

export function IndexListView({ title, items }: { title?: string; items: { title: string; body: string }[] }) {
  return (
    <section className="py-8">
      {title ? <h2 className="text-2xl font-medium tracking-tight text-[var(--page-text)]">{title}</h2> : null}
      <ol className={title ? "mt-6 border-t border-[var(--page-border)]" : "border-t border-[var(--page-border)]"}>
        {(items ?? []).map((item, index) => (
          <li key={item.title} className="grid gap-2 border-b border-[var(--page-border)] py-5 sm:grid-cols-[72px_1fr_1.2fr] sm:items-baseline sm:gap-6">
            <span className="font-serif text-3xl italic leading-none text-[var(--page-accent)]">0{index + 1}</span>
            <h3 className="text-base font-medium tracking-tight text-[var(--page-text)]">{item.title}</h3>
            <p className="text-sm leading-relaxed text-[var(--page-muted)]">{item.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export const SiteNav = defineComponent({
  name: "SiteNav",
  description: "Top navigation for the generated page.",
  props: z.object({ businessName: z.string(), links: z.array(z.object({ label: z.string(), href: safeHref })) }),
  component: ({ props }) => <SiteNavView {...props} />,
});

export const SplitHero = defineComponent({
  name: "SplitHero",
  description: "Asymmetric hero: copy on the left, an accent panel with three short concrete highlights on the right.",
  props: z.object({
    businessName: z.string(),
    headline: z.string(),
    subhead: z.string(),
    ctaLabel: z.string(),
    points: z.array(z.string()),
  }),
  component: ({ props }) => <SplitHeroView {...props} />,
});

export const CenterHero = defineComponent({
  name: "CenterHero",
  description: "Centred hero: eyebrow, large headline, subhead, and one centred CTA. Use for warm, premium, and natural archetypes instead of SplitHero.",
  props: z.object({
    businessName: z.string(),
    headline: z.string(),
    subhead: z.string(),
    ctaLabel: z.string(),
    eyebrow: z.string().optional(),
  }),
  component: ({ props }) => <CenterHeroView {...props} />,
});

export const GalleryStrip = defineComponent({
  name: "GalleryStrip",
  description: "A staggered strip of three treated photographs from the declared subject pool. Use for warm, playful, and natural archetypes. Seed is a short slug from the business name; subject: food (bakery/cafe/restaurant), city (urban/retail/events), nature (outdoor/wellness), workspace (tech/services), architecture (property/design).",
  props: z.object({
    seed: z.string(),
    subject: z.enum(["workspace", "food", "architecture", "city", "nature"]).optional(),
    caption: z.string().optional(),
  }),
  component: ({ props }) => <GalleryStripView {...props} />,
});

export const StoryPanel = defineComponent({
  name: "StoryPanel",
  description: "Editorial two-column story block: a large serif title beside a paragraph and short proved points. Use for premium and natural archetypes, or any about/why-us moment.",
  props: z.object({
    title: z.string(),
    body: z.string(),
    points: z.array(z.string()).optional(),
  }),
  component: ({ props }) => <StoryPanelView {...props} />,
});

export const BentoGrid = defineComponent({
  name: "BentoGrid",
  description: "Four or five features in an asymmetric bento layout; the first cell is inverted and spans two columns.",
  props: z.object({ features: z.array(z.object({ title: z.string(), body: z.string() })) }),
  component: ({ props }) => <BentoGridView {...props} />,
});

export const StatementBand = defineComponent({
  name: "StatementBand",
  description: "A full-width statement between sections for rhythm. One grounded sentence plus optional supporting line.",
  props: z.object({ statement: z.string(), support: z.string().optional() }),
  component: ({ props }) => <StatementBandView {...props} />,
});

export const MediaPanel = defineComponent({
  name: "MediaPanel",
  description: "A treated photograph panel (sepia/grayscale). Use once per page unless a GalleryStrip recipe replaces it. Seed is a short slug from the business name; subject fits the business: workspace (tech/services), food (bakery/cafe/restaurant), architecture (property/design), city (urban/retail), nature (outdoor/wellness). Caption is a short factual label. Ratio: standard 4/3, wide 16/9, tall 3/4, square.",
  props: z.object({
    seed: z.string(),
    subject: z.enum(["workspace", "food", "architecture", "city", "nature"]).optional(),
    caption: z.string().optional(),
    ratio: z.enum(["standard", "wide", "tall", "square"]).optional(),
  }),
  component: ({ props }) => <MediaPanelView {...props} />,
});

export const IndexList = defineComponent({
  name: "IndexList",
  description: "Editorial numbered list with oversized serif indexes and hairline rules. Use for services, offers, or deliverables instead of cards.",
  props: z.object({
    items: z.array(z.object({ title: z.string(), body: z.string() })),
    title: z.string().optional(),
  }),
  component: ({ props }) => <IndexListView {...props} />,
});

export const MetricsRow = defineComponent({
  name: "MetricsRow",
  description: "Only use when the visitor supplied real numbers.",
  props: z.object({ metrics: z.array(z.object({ label: z.string(), value: z.string() })) }),
  component: ({ props }) => <MetricsRowView {...props} />,
});

export const ProcessSection = defineComponent({
  name: "ProcessSection",
  description: "A three-step how-it-works section.",
  props: z.object({ title: z.string(), steps: z.array(z.object({ title: z.string(), body: z.string() })) }),
  component: ({ props }) => <ProcessSectionView {...props} />,
});

export const PricingTable = defineComponent({
  name: "PricingTable",
  description: "Tier names and features. Use 'Contact for pricing' unless the visitor supplied prices.",
  props: z.object({ tiers: z.array(z.object({ name: z.string(), price: z.string(), features: z.array(z.string()) })) }),
  component: ({ props }) => <PricingTableView {...props} />,
});

export const FAQ = defineComponent({
  name: "FAQ",
  description: "Three questions and answers.",
  props: z.object({ items: z.array(z.object({ question: z.string(), answer: z.string() })) }),
  component: ({ props }) => <FAQView {...props} />,
});

export const CTASection = defineComponent({
  name: "CTASection",
  description: "Closing call to action.",
  props: z.object({ businessName: z.string(), headline: z.string(), body: z.string(), ctaLabel: z.string() }),
  component: ({ props }) => <CTASectionView {...props} />,
});

export const SiteFooter = defineComponent({
  name: "SiteFooter",
  description: "Small page footer.",
  props: z.object({ businessName: z.string() }),
  component: ({ props }) => <SiteFooterView {...props} />,
});

export const BriefForm = defineComponent({
  name: "BriefForm",
  description: "Persistent conversion card that opens the brief modal.",
  props: z.object({ businessName: z.string(), summary: z.string() }),
  component: ({ props }) => <BriefFormView {...props} />,
});
