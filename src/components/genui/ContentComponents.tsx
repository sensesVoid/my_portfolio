"use client";

import { z } from "zod/v4";
import { defineComponent } from "@openuidev/react-lang";
import { MailIcon } from "../icons";
import { PROFILE } from "../../data/profile";

export function SkillGroupView({ title, skills }: { title: string; skills: string[] }) {
  return (
    <section className="space-y-2.5">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-faint">{title}</h3>
      <ul className="flex flex-wrap gap-1.5">
        {(skills ?? []).map((skill) => (
          <li key={skill} className="border border-brand-border px-2.5 py-1 text-xs text-brand-text">{skill}</li>
        ))}
      </ul>
    </section>
  );
}

export function ServiceCardView({ offerId }: { offerId: string }) {
  const offer = PROFILE.offers.find((item) => item.id === offerId);
  if (!offer) return <p className="text-sm text-brand-muted">Service unavailable.</p>;
  return (
    <article className="flex h-full flex-col border border-brand-border bg-brand-elevated p-5">
      <h3 className="text-lg font-medium tracking-tight">{offer.name}</h3>
      <p className="mt-1 text-xs text-brand-muted">{offer.who}</p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-brand-muted">{offer.summary}</p>
      <p className="mt-4 border-t border-brand-border pt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-accent">{offer.timeline}</p>
    </article>
  );
}

export function ServiceGridView({ offerIds, title }: { offerIds: string[]; title?: string }) {
  return (
    <section className="space-y-3">
      {title ? <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">{title}</h2> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {(offerIds ?? []).map((offerId) => <ServiceCardView key={offerId} offerId={offerId} />)}
      </div>
    </section>
  );
}

export function ProcessStepsView({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="border-t border-brand-border">
      {(steps ?? []).map((step, index) => (
        <li key={step.title} className="grid grid-cols-[40px_1fr] gap-3 border-b border-brand-border py-3">
          <span className="font-mono text-[10px] text-brand-accent">0{index + 1}</span>
          <div>
            <p className="text-sm font-medium text-brand-text">{step.title}</p>
            <p className="mt-0.5 text-sm leading-relaxed text-brand-muted">{step.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function FitBriefView({ fit, headline, body, nextStep }: {
  fit: "strong" | "partial" | "weak"; headline: string; body: string; nextStep: string;
}) {
  const tone = {
    strong: "border-brand-success",
    partial: "border-brand-warning",
    weak: "border-brand-border",
  }[fit];
  const label = {
    strong: "text-brand-success",
    partial: "text-brand-warning",
    weak: "text-brand-muted",
  }[fit];
  return (
    <article className={`border-l-2 bg-brand-elevated py-4 pl-4 pr-5 ${tone}`}>
      <p className={`font-mono text-[10px] uppercase tracking-[0.16em] ${label}`}>{fit} fit</p>
      <h3 className="mt-1.5 text-xl font-medium tracking-tight">{headline}</h3>
      <p className="mt-2 text-sm leading-relaxed text-brand-muted">{body}</p>
      <p className="mt-3 text-sm text-brand-text">{nextStep}</p>
    </article>
  );
}

export function StatRowView({ stats }: { stats: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px border border-brand-border bg-brand-border sm:grid-cols-4">
      {(stats ?? []).map((stat) => (
        <div key={stat.label} className="bg-brand-elevated p-4">
          <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-brand-faint">{stat.label}</dt>
          <dd className="mt-1.5 text-2xl font-medium tracking-tight text-brand-text">{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CalloutView({ tone, title, body }: { tone: "info" | "warn" | "success"; title: string; body: string }) {
  const color = { info: "border-brand-accent", warn: "border-brand-warning", success: "border-brand-success" }[tone];
  return (
    <aside className={`border-l-2 bg-brand-elevated py-3 pl-4 pr-4 ${color}`}>
      <p className="text-sm font-medium text-brand-text">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-brand-muted">{body}</p>
    </aside>
  );
}

export function ContactCardView({ reason }: { reason?: string }) {
  return (
    <section className="border border-brand-text bg-brand-text p-6 text-brand-bg">
      <h3 className="text-2xl font-medium tracking-tight">Let's build it.</h3>
      {reason ? <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-bg/70">{reason}</p> : null}
      <div className="mt-5 flex flex-wrap gap-3 text-sm">
        <a href="/contact/" className="border border-brand-bg bg-brand-bg px-4 py-2 font-medium text-brand-text transition-colors hover:border-brand-accent hover:bg-brand-accent">Start a project</a>
        <a href={`mailto:${PROFILE.email}`} className="inline-flex items-center gap-1.5 border border-brand-bg/30 px-4 py-2 text-brand-bg transition-colors hover:border-brand-bg"><MailIcon className="h-3.5 w-3.5" />{PROFILE.email}</a>
      </div>
    </section>
  );
}

export function ComparisonTableView({ columns, rows }: { columns: string[]; rows: { label: string; values: string[] }[] }) {
  return (
    <div className="overflow-x-auto border border-brand-border">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-brand-border bg-brand-elevated font-mono text-[10px] uppercase tracking-[0.12em] text-brand-faint">
          <tr>
            <th scope="col" className="p-3"> </th>
            {(columns ?? []).map((column) => <th key={column} scope="col" className="p-3 font-normal">{column}</th>)}
          </tr>
        </thead>
        <tbody>
          {(rows ?? []).map((row) => (
            <tr key={row.label} className="border-t border-brand-border first:border-0">
              <th scope="row" className="p-3 font-normal text-brand-muted">{row.label}</th>
              {(row.values ?? []).map((value, index) => <td key={index} className="p-3 text-brand-text">{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const SkillGroup = defineComponent({
  name: "SkillGroup",
  description: "A titled group of skill tags.",
  props: z.object({ title: z.string(), skills: z.array(z.string()) }),
  component: ({ props }) => <SkillGroupView {...props} />,
});

export const ServiceCard = defineComponent({
  name: "ServiceCard",
  description: "One service offer by id: genui-site, genui-playground, or genui-sprint.",
  props: z.object({ offerId: z.string() }),
  component: ({ props }) => <ServiceCardView {...props} />,
});

export const ServiceGrid = defineComponent({
  name: "ServiceGrid",
  description: "A grid of service offers by id.",
  props: z.object({ offerIds: z.array(z.string()), title: z.string().optional() }),
  component: ({ props }) => <ServiceGridView {...props} />,
});

export const ProcessSteps = defineComponent({
  name: "ProcessSteps",
  description: "A numbered process list.",
  props: z.object({ steps: z.array(z.object({ title: z.string(), body: z.string() })) }),
  component: ({ props }) => <ProcessStepsView {...props} />,
});

export const FitBrief = defineComponent({
  name: "FitBrief",
  description: "A fit assessment for the visitor's project: strong, partial, or weak.",
  props: z.object({
    fit: z.enum(["strong", "partial", "weak"]),
    headline: z.string(),
    body: z.string(),
    nextStep: z.string(),
  }),
  component: ({ props }) => <FitBriefView {...props} />,
});

export const StatRow = defineComponent({
  name: "StatRow",
  description: "A row of labeled stats.",
  props: z.object({ stats: z.array(z.object({ label: z.string(), value: z.string() })) }),
  component: ({ props }) => <StatRowView {...props} />,
});

export const Callout = defineComponent({
  name: "Callout",
  description: "A short highlighted note.",
  props: z.object({ tone: z.enum(["info", "warn", "success"]), title: z.string(), body: z.string() }),
  component: ({ props }) => <CalloutView {...props} />,
});

export const ContactCard = defineComponent({
  name: "ContactCard",
  description: "A conversion card with a contact link.",
  props: z.object({ reason: z.string().optional() }),
  component: ({ props }) => <ContactCardView {...props} />,
});

export const ComparisonTable = defineComponent({
  name: "ComparisonTable",
  description: "A compact comparison table. Each row has a label and one value per column.",
  props: z.object({
    columns: z.array(z.string()),
    rows: z.array(z.object({ label: z.string(), values: z.array(z.string()) })),
  }),
  component: ({ props }) => <ComparisonTableView {...props} />,
});