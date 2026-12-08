// src/components/genui/BuildComponents.tsx
"use client";

import { z } from "zod/v4";
import { defineComponent } from "@openuidev/react-lang";
import { openBrief } from "../workspace/briefEvents";

const safeHref = z.string().refine(
  (value) => /^(https:\/\/|mailto:|\/)/.test(value),
  "Use https, mailto, or an internal path",
);

export function SiteNavView({ businessName, links }: { businessName: string; links: { label: string; href: string }[] }) {
  return (
    <nav className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--page-border)] pb-4">
      <span className="font-serif text-lg text-[var(--page-text)]">{businessName}</span>
      <ul className="flex gap-4 text-sm text-[var(--page-muted)]">
        {links.map((link) => (
          <li key={link.label}><a href={link.href} className="hover:text-[var(--page-text)]">{link.label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

export function HeroView({ businessName, eyebrow, headline, subhead, ctaLabel }: {
  businessName: string; eyebrow?: string; headline: string; subhead: string; ctaLabel: string;
}) {
  return (
    <header className="space-y-4 py-6">
      {eyebrow ? <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--page-accent)]">{eyebrow}</p> : null}
      <h1 className="max-w-2xl font-serif text-4xl leading-tight text-[var(--page-text)]">{headline}</h1>
      <p className="max-w-xl text-[var(--page-muted)]">{subhead}</p>
      <button type="button" onClick={() => openBrief({ businessName, summary: subhead })}
        className="rounded-md bg-[var(--page-accent)] px-4 py-2 text-sm font-medium text-[var(--page-bg)]">
        {ctaLabel}
      </button>
    </header>
  );
}

export function FeatureGridView({ features }: { features: { title: string; body: string }[] }) {
  return (
    <section className="grid gap-4 py-6 sm:grid-cols-3">
      {features.map((feature) => (
        <article key={feature.title} className="rounded-lg border border-[var(--page-border)] p-4">
          <h3 className="font-serif text-lg text-[var(--page-text)]">{feature.title}</h3>
          <p className="mt-2 text-sm text-[var(--page-muted)]">{feature.body}</p>
        </article>
      ))}
    </section>
  );
}

export function MetricsRowView({ metrics }: { metrics: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-3 gap-4 border-y border-[var(--page-border)] py-6">
      {metrics.map((metric) => (
        <div key={metric.label}>
          <dt className="font-mono text-[11px] text-[var(--page-muted)]">{metric.label}</dt>
          <dd className="mt-1 font-serif text-3xl text-[var(--page-text)]">{metric.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProcessSectionView({ title, steps }: { title: string; steps: { title: string; body: string }[] }) {
  return (
    <section className="space-y-4 py-6">
      <h2 className="font-serif text-2xl text-[var(--page-text)]">{title}</h2>
      <ol className="grid gap-4 sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title}>
            <p className="font-mono text-[11px] text-[var(--page-accent)]">0{index + 1}</p>
            <h3 className="mt-1 text-sm font-medium text-[var(--page-text)]">{step.title}</h3>
            <p className="mt-1 text-sm text-[var(--page-muted)]">{step.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function PricingTableView({ tiers }: { tiers: { name: string; price: string; features: string[] }[] }) {
  return (
    <section className="grid gap-4 py-6 sm:grid-cols-3">
      {tiers.map((tier) => (
        <article key={tier.name} className="rounded-lg border border-[var(--page-border)] p-4">
          <h3 className="font-serif text-lg text-[var(--page-text)]">{tier.name}</h3>
          <p className="mt-1 font-mono text-[11px] text-[var(--page-accent)]">{tier.price}</p>
          <ul className="mt-3 space-y-1 text-sm text-[var(--page-muted)]">
            {tier.features.map((feature) => <li key={feature}>— {feature}</li>)}
          </ul>
        </article>
      ))}
    </section>
  );
}

export function FAQView({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <section className="space-y-2 py-6">
      {items.map((item) => (
        <details key={item.question} className="rounded-lg border border-[var(--page-border)] p-4">
          <summary className="cursor-pointer text-sm font-medium text-[var(--page-text)]">{item.question}</summary>
          <p className="mt-2 text-sm text-[var(--page-muted)]">{item.answer}</p>
        </details>
      ))}
    </section>
  );
}

export function CTASectionView({ businessName, headline, body, ctaLabel }: {
  businessName: string; headline: string; body: string; ctaLabel: string;
}) {
  return (
    <section className="space-y-3 border-t border-[var(--page-border)] py-8">
      <h2 className="font-serif text-3xl text-[var(--page-text)]">{headline}</h2>
      <p className="max-w-xl text-[var(--page-muted)]">{body}</p>
      <button type="button" onClick={() => openBrief({ businessName, summary: body })}
        className="rounded-md bg-[var(--page-accent)] px-4 py-2 text-sm font-medium text-[var(--page-bg)]">
        {ctaLabel}
      </button>
    </section>
  );
}

export function SiteFooterView({ businessName }: { businessName: string }) {
  return (
    <footer className="flex flex-wrap justify-between gap-2 border-t border-[var(--page-border)] py-6 font-mono text-[11px] text-[var(--page-muted)]">
      <span>{businessName}</span>
      <span>Concept generated with OpenUI</span>
    </footer>
  );
}

export function BriefFormView({ businessName, summary }: { businessName: string; summary: string }) {
  return (
    <section className="rounded-lg border border-[var(--page-accent)] p-5">
      <h2 className="font-serif text-xl text-[var(--page-text)]">Want this built for real?</h2>
      <p className="mt-1 text-sm text-[var(--page-muted)]">Send Gerald the brief and get a reply within one business day.</p>
      <button type="button" onClick={() => openBrief({ businessName, summary })}
        className="mt-3 rounded-md bg-[var(--page-accent)] px-4 py-2 text-sm font-medium text-[var(--page-bg)]">
        Want this built for real?
      </button>
    </section>
  );
}

export const SiteNav = defineComponent({
  name: "SiteNav",
  description: "Top navigation for the generated page.",
  props: z.object({ businessName: z.string(), links: z.array(z.object({ label: z.string(), href: safeHref })) }),
  component: ({ props }) => <SiteNavView {...props} />,
});

export const Hero = defineComponent({
  name: "Hero",
  description: "Page hero with the business name, a headline, subhead, and one CTA.",
  props: z.object({
    businessName: z.string(),
    eyebrow: z.string().optional(),
    headline: z.string(),
    subhead: z.string(),
    ctaLabel: z.string(),
  }),
  component: ({ props }) => <HeroView {...props} />,
});

export const FeatureGrid = defineComponent({
  name: "FeatureGrid",
  description: "Three feature cards grounded in the visitor's description.",
  props: z.object({ features: z.array(z.object({ title: z.string(), body: z.string() })) }),
  component: ({ props }) => <FeatureGridView {...props} />,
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
