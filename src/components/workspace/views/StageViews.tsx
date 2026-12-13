"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { PROFILE } from "../../../data/profile";
import type { Repo } from "../../../lib/repos";
import { RepoCardView } from "../../genui/RepoComponents";
import { RepoDataProvider } from "../../genui/RepoData";
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon } from "../../icons";
import { BrandIcon, hasBrand } from "../../brandIcons";
import { languageColor } from "../../../lib/repos";

const STACK_EXTRAS: Record<string, string> = {
  OpenUI: "#d9482b",
};

const STACK_ALIASES: Record<string, string> = {
  "cloudflare workers": "cloudflare",
};

/** Trademark logo(s) for a stack item; accent dot when no logo exists (OpenUI). */
function StackMark({ name }: { name: string }) {
  const slugs = name
    .split("/")
    .map((part) => part.trim().toLowerCase())
    .map((key) => STACK_ALIASES[key] ?? key);
  const known = slugs.filter(hasBrand);
  if (known.length === 0) {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-2 w-2 shrink-0 rounded-full"
        style={{ backgroundColor: STACK_EXTRAS[name] ?? languageColor(name) }}
      />
    );
  }
  return (
    <span className="flex items-center gap-1" aria-hidden="true">
      {known.map((slug) => (
        <BrandIcon
          key={slug}
          slug={slug}
          className={slug === "openui" ? "h-5 w-6 shrink-0" : "h-3.5 w-3.5 shrink-0"}
        />
      ))}
    </span>
  );
}

function SectionHead({ index, title, action }: { index: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b border-brand-border pb-3">
      <div className="flex items-baseline gap-4">
        <span className="font-mono text-[10px] tracking-[0.14em] text-brand-accent">
          {index === "—" ? <span className="inline-block h-1.5 w-1.5 bg-brand-accent align-middle" aria-hidden="true" /> : index}
        </span>
        <h2 className="text-xl font-medium tracking-[-0.02em]">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function OverviewView({ repos }: { repos: Repo[] }) {
  const featured = repos.filter((repo) => repo.featured).slice(0, 4);
  return (
    <div className="space-y-16">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-brand-available" aria-hidden="true" />
            {PROFILE.role} · Philippines, working worldwide
          </p>
          <h1 className="mt-6 max-w-3xl text-[clamp(2.6rem,5.4vw,4.75rem)] font-medium leading-[0.98] tracking-[-0.045em]">
            Websites that <span className="font-serif font-normal italic tracking-[-0.01em]">answer back.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-brand-muted">{PROFILE.subhead}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="/playground/" className="btn-primary w-full justify-center sm:w-auto">
              Open the playground <span aria-hidden="true">→</span>
            </a>
            <a href="/work/" className="btn-secondary w-full justify-center sm:w-auto">Browse the work</a>
          </div>
        </div>

        <aside className="border-t border-brand-border pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <p className="eyebrow">At a glance</p>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Public repos</dt>
              <dd className="mt-0.5 text-2xl font-medium tracking-tight">{repos.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Stack</dt>
              <dd className="mt-0.5 flex flex-wrap gap-x-3 gap-y-1.5 text-sm text-brand-text">
                {["OpenUI", "Cloudflare Workers", "Astro", "Rust"].map((name) => (
                  <span key={name} className="flex items-center gap-1.5">
                    <StackMark name={name} />
                    {name}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Response</dt>
              <dd className="mt-0.5 text-sm text-brand-text">Within one business day</dd>
            </div>
          </dl>
          <img
            src="/gerald-aton-portrait.jpg"
            alt="Gerald B. Aton"
            className="mt-6 aspect-[4/5] w-[200px] border border-brand-border object-cover grayscale dark:grayscale-0"
          />
        </aside>
      </section>

      <section>
        <SectionHead
          index="01"
          title="Selected work"
          action={<a href="/work/" className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted hover:text-brand-text">All {repos.length} repos →</a>}
        />
        <RepoDataProvider repos={repos}>
          <div className="grid gap-3 md:grid-cols-2">
            {featured.map((repo) => <RepoCardView key={repo.slug} slug={repo.slug} note={repo.note ?? undefined} />)}
          </div>
        </RepoDataProvider>
      </section>

      <section>
        <SectionHead index="02" title="What I build" action={<a href="/services/" className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted hover:text-brand-text">Services →</a>} />
        <ul className="border-t border-brand-border">
          {PROFILE.offers.map((offer, index) => (
            <li key={offer.id}>
              <a href="/services/" className="group grid gap-2 border-b border-brand-border py-5 md:grid-cols-[48px_1fr_2fr_120px] md:items-baseline md:gap-6">
                <span className="font-mono text-[10px] text-brand-faint">0{index + 1}</span>
                <span className="text-lg font-medium tracking-tight group-hover:text-brand-accent">{offer.name}</span>
                <span className="text-sm leading-relaxed text-brand-muted">{offer.summary}</span>
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted md:text-right">{offer.timeline}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-6 bg-brand-text px-6 py-8 text-brand-bg lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brand-bg/60">Live demo</p>
          <h2 className="mt-3 text-2xl font-medium tracking-tight">Describe a business. Watch a page assemble.</h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-bg/70">
            Describe your company in the chat and answer three quick questions. A page concept appears right in the conversation, styled to your answers — no lorem ipsum, no fake testimonials.
          </p>
        </div>
        <a href="/playground/" className="inline-flex items-center justify-center gap-2 border border-brand-bg/30 px-5 py-2.5 text-sm font-medium text-brand-bg transition-colors hover:border-brand-bg hover:bg-brand-bg hover:text-brand-text">
          Try it now <span aria-hidden="true">→</span>
        </a>
      </section>
    </div>
  );
}

export function ServicesView() {
  return (
    <div className="space-y-14">
      <section className="max-w-3xl">
        <p className="eyebrow">Services</p>
        <h1 className="mt-5 text-[clamp(2.4rem,4.6vw,3.75rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          Three ways to put generative UI to work.
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-brand-muted">
          Every engagement starts with a 20-minute scoping call. No public price list — the scope decides the number.
        </p>
      </section>

      <section className="grid gap-px border border-brand-border bg-brand-border md:grid-cols-3">
        {PROFILE.offers.map((offer, index) => (
          <article key={offer.id} className="flex flex-col bg-brand-elevated p-6">
            <span className="font-mono text-[10px] text-brand-faint">0{index + 1}</span>
            <h2 className="mt-4 text-xl font-medium tracking-tight">{offer.name}</h2>
            <p className="mt-1 min-h-[2rem] text-xs text-brand-muted">{offer.who}</p>
            <p className="mt-4 min-h-[4.5rem] text-sm leading-relaxed text-brand-text">{offer.summary}</p>
            <ul className="mt-5 space-y-1.5 border-t border-brand-border pt-4 text-sm text-brand-muted">
              {offer.includes.map((item) => (
                <li key={item} className="flex gap-2"><span className="text-brand-accent">+</span>{item}</li>
              ))}
            </ul>
            <p className="mt-auto pt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-accent">{offer.timeline}</p>
          </article>
        ))}
      </section>

      <section>
        <SectionHead index="—" title="Process" />
        <ol className="grid gap-6 md:grid-cols-5">
          {["Map the questions", "Design the component language", "Build the loop", "Evaluate and harden", "Launch and measure"].map((step, index) => (
            <li key={step} className="border-t border-brand-text pt-3">
              <p className="font-mono text-[10px] text-brand-accent">0{index + 1}</p>
              <p className="mt-2 text-sm leading-snug text-brand-text">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <SectionHead index="—" title="FAQ" />
        <div className="border-t border-brand-border">
          {[
            ["Why OpenUI?", "It gives the model a typed component language instead of raw HTML, so output is consistent, testable, and safe."],
            ["What does it cost to run?", "The demo runs on Cloudflare's free tier; production volume depends on traffic and model choice. I'll size it in scoping."],
            ["Can it use our data?", "Yes. Components resolve data through typed interfaces; the model chooses layout, not facts."],
            ["What if the model fails?", "One automatic repair, then a fallback view with a clear next step. The default site content never depends on the model."],
            ["Do we own the components?", "Yes. The library is delivered in your repo with tests and documentation."],
          ].map(([question, answer]) => (
            <details key={question} className="group border-b border-brand-border">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-sm text-brand-text">
                {question}
                <span className="font-mono text-brand-faint transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="max-w-2xl pb-4 text-sm leading-relaxed text-brand-muted">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-6 border border-brand-border bg-brand-elevated p-6">
        <div>
          <h2 className="text-2xl font-medium tracking-tight">Scope your project.</h2>
          <p className="mt-1 text-sm text-brand-muted">A short brief is enough to start.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="/contact/" className="btn-primary">Start a project</a>
          <a href={`mailto:${PROFILE.email}`} className="btn-secondary">{PROFILE.email}</a>
        </div>
      </section>
    </div>
  );
}

export function AboutView() {
  return (
    <div className="space-y-14">
      <section className="grid gap-10 lg:grid-cols-[1.35fr_1fr]">
        <div>
          <p className="eyebrow">About</p>
          <h1 className="mt-5 max-w-2xl text-[clamp(2.2rem,4.2vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.04em]">
            Systems that fail safely. Interfaces that <span className="font-serif font-normal italic">explain themselves.</span>
          </h1>
          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-brand-muted">
            I build AI systems and the interfaces that make them usable. I've shipped portable LLM memory (SQAC), push-based agent memory (mem_gods), local-first trading agents, and a control plane for AI-assisted work (ishtar).
          </p>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-brand-muted">
            I care about interfaces that explain themselves and systems that fail safely. Now I build generative UI websites for businesses.
          </p>
        </div>
        <aside className="border-t border-brand-border pt-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <p className="eyebrow">Stack</p>
          <ul className="mt-4 space-y-1.5 text-sm text-brand-text">
            {["Python", "Rust", "TypeScript", "PostgreSQL / SQLite", "React / Astro", "OpenUI", "Cloudflare Workers"].map((item) => (
              <li key={item} className="flex items-center gap-2 border-b border-brand-border/70 pb-1.5">
                <StackMark name={item} />
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section>
        <SectionHead index="—" title="Principles" />
        <ol className="border-t border-brand-border">
          {PROFILE.principles.map((principle, index) => (
            <li key={principle} className="grid grid-cols-[48px_1fr] gap-4 border-b border-brand-border py-4">
              <span className="font-mono text-[10px] text-brand-faint">0{index + 1}</span>
              <span className="text-sm text-brand-text">{principle}</span>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <SectionHead index="—" title="Elsewhere" />
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <a href={PROFILE.github} className="link inline-flex items-center gap-1.5" target="_blank" rel="noopener noreferrer"><GithubIcon className="h-3.5 w-3.5" />GitHub</a>
          <a href={PROFILE.linkedin} className="link inline-flex items-center gap-1.5" target="_blank" rel="noopener noreferrer"><LinkedinIcon className="h-3.5 w-3.5" />LinkedIn</a>
          <a href={`mailto:${PROFILE.email}`} className="link inline-flex items-center gap-1.5"><MailIcon className="h-3.5 w-3.5" />Email</a>
          <a href="/resume.pdf" className="link inline-flex items-center gap-1.5"><FileIcon className="h-3.5 w-3.5" />Resume PDF</a>
        </div>
        <p className="mt-6 border-t border-brand-border pt-4 font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">
          Also open to select AI VA or full-time roles — email me.
        </p>
      </section>
    </div>
  );
}

export function ContactView() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form)),
      });
      if (!response.ok) throw new Error("send failed");
      setSent(true);
    } catch {
      setError("The form didn't send. Email geraldaton20@gmail.com instead.");
    } finally {
      setPending(false);
    }
  }

  const inputClass = "mt-1 w-full border-0 border-b border-brand-border bg-transparent px-0 py-2.5 text-sm text-brand-text placeholder:text-brand-faint focus:border-brand-accent focus:outline-none";

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_280px]">
      <section>
        <p className="eyebrow">Contact</p>
        <h1 className="mt-5 text-[clamp(2.2rem,4.2vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.04em]">
          Tell me what you're building.
        </h1>
        <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-brand-muted">
          A few lines about the business, the audience, and what the site should do. I reply within one business day.
        </p>
        {sent ? (
          <div className="mt-8 border-l-2 border-brand-success pl-4">
            <p className="text-brand-text">Thanks — I'll reply within one business day.</p>
            <a href="/playground/" className="link mt-2 inline-block text-sm">Keep playing in the playground →</a>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Name</span>
                <input name="name" required className={inputClass} />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Email</span>
                <input name="email" type="email" required className={inputClass} />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Company (optional)</span>
                <input name="company" className={inputClass} />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Service</span>
                <span className="relative block">
                  <select name="service" className={`${inputClass} appearance-none pr-6`}>
                    {PROFILE.offers.map((offer) => <option key={offer.id} value={offer.name}>{offer.name}</option>)}
                    <option value="Other">Something else</option>
                  </select>
                  <span className="pointer-events-none absolute bottom-3.5 right-1 text-xs text-brand-faint" aria-hidden="true">▾</span>
                </span>
              </label>
            </div>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">What are you building?</span>
              <textarea name="message" required rows={5} className={`${inputClass} resize-none`} />
            </label>
            <input name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            {error ? <p role="alert" className="text-sm text-brand-warning">{error}</p> : null}
            <button type="submit" disabled={pending} className="btn-primary disabled:pointer-events-none disabled:opacity-40">
              {pending ? "Sending…" : "Send brief"} <span aria-hidden="true">→</span>
            </button>
          </form>
        )}
      </section>
      <aside>
        <p className="eyebrow">Direct</p>
        <div className="mt-4 border-t border-brand-border">
          {[
            { label: "Email", value: PROFILE.email, href: `mailto:${PROFILE.email}`, Icon: MailIcon },
            { label: "LinkedIn", value: "linkedin.com/in/geraldaton", href: PROFILE.linkedin, Icon: LinkedinIcon },
            { label: "GitHub", value: "github.com/sensesVoid", href: PROFILE.github, Icon: GithubIcon },
          ].map(({ label, value, href, Icon }) => (
            <a key={label} href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
              className="group flex items-baseline justify-between gap-3 border-b border-brand-border py-3 text-sm">
              <span className="flex items-center gap-2 text-brand-text">
                <Icon className="h-4 w-4 shrink-0 text-brand-accent" />
                {label}
              </span>
              <span className="truncate text-xs text-brand-muted group-hover:text-brand-accent">{value} ↗</span>
            </a>
          ))}
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-brand-faint">
          Based in the Philippines<br />Working worldwide
        </p>
      </aside>
    </div>
  );
}

export function PlaygroundView() {
  return (
    <div className="space-y-12">
      <section className="max-w-3xl">
        <p className="eyebrow">Playground · Ask or prototype</p>
        <h1 className="mt-5 text-[clamp(2.2rem,4.4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.04em]">
          Describe it. <span className="font-serif font-normal italic">Watch it assemble.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-brand-muted">
          One conversation, two jobs. Ask about Gerald's work and the answers render as interfaces. Describe your business — name, offer, audience — answer three quick questions about style, goal, and proof, and a page concept appears inline in the thread, shaped by your answers.
        </p>
      </section>

      <section>
        <SectionHead index="—" title="Try a prompt" />
        <ol className="border-t border-brand-border">
          {[
            "A coffee roastery in Lisbon with weekly subscriptions.",
            "A bookkeeping studio for freelancers with a flat monthly fee.",
            "A boutique cybersecurity firm for small healthcare clinics.",
          ].map((prompt, index) => (
            <li key={prompt} className="grid grid-cols-[48px_1fr] gap-4 border-b border-brand-border py-4 text-sm text-brand-text">
              <span className="font-mono text-[10px] text-brand-faint">0{index + 1}</span>
              {prompt}
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-6 border border-brand-border bg-brand-elevated p-6 md:grid-cols-3">
        {[
          ["Data-bound", "Repo cards resolve real GitHub data. Nothing is invented."],
          ["Typed components", "The model chooses layout from a fixed component library, not raw HTML."],
          ["Safe failure", "One automatic repair, then a fallback with a clear next step."],
        ].map(([title, copy]) => (
          <div key={title}>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-accent">{title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-brand-muted">{copy}</p>
          </div>
        ))}
      </section>

      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">
        Generated pages are concepts, not deployable sites. Every concept has a brief button that sends it to Gerald.
      </p>
    </div>
  );
}
