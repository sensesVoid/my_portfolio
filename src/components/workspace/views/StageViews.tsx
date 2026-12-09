"use client";

import { useState } from "react";
import { PROFILE } from "../../../data/profile";
import type { Repo } from "../../../lib/repos";
import { RepoCardView } from "../../genui/RepoComponents";
import { RepoDataProvider } from "../../genui/RepoData";


export function OverviewView({ repos }: { repos: Repo[] }) {
  const featured = repos.filter((repo) => repo.featured).slice(0, 4);
  return (
    <div className="space-y-10">
      <section>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand-accent">Generative UI developer</p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight">{PROFILE.offer}</h1>
        <p className="mt-4 max-w-2xl text-brand-muted">{PROFILE.subhead}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/playground/" className="rounded-md bg-brand-accent px-4 py-2 text-sm font-medium text-brand-bg">Try the playground</a>
          <a href="/work/" className="rounded-md border border-brand-border px-4 py-2 text-sm text-brand-text">See the work</a>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Selected work</h2>
        <RepoDataProvider repos={repos}>
          <div className="grid gap-3 md:grid-cols-2">
            {featured.map((repo) => <RepoCardView key={repo.slug} slug={repo.slug} note={repo.note ?? undefined} />)}
          </div>
        </RepoDataProvider>
        <a href="/work/" className="inline-block text-sm text-brand-accent underline">Browse all {repos.length} public repos</a>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">What I build</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {PROFILE.offers.map((offer) => (
            <article key={offer.id} className="rounded-lg border border-brand-border p-4">
              <h3 className="font-serif text-lg">{offer.name}</h3>
              <p className="mt-2 text-sm text-brand-muted">{offer.summary}</p>
              <p className="mt-3 font-mono text-[11px] text-brand-accent">{offer.timeline}</p>
            </article>
          ))}
        </div>
        <a href="/services/" className="inline-block text-sm text-brand-accent underline">See how engagements work</a>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Try it now</h2>
        <p className="max-w-2xl text-sm text-brand-muted">
          Switch the chat to <strong className="text-brand-text">Build</strong> and describe your business. The stage assembles a page concept from real components — no lorem ipsum, no fake testimonials.
        </p>
      </section>
    </div>
  );
}

export function ServicesView() {
  return (
    <div className="space-y-10">
      <section>
        <h1 className="font-serif text-4xl">Services</h1>
        <p className="mt-3 max-w-2xl text-brand-muted">
          Two ways to add generative UI, plus a one-week sprint to prove it. Every engagement starts with a 20-minute scoping call.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {PROFILE.offers.map((offer) => (
          <article key={offer.id} className="rounded-lg border border-brand-border bg-brand-elevated p-5">
            <h2 className="font-serif text-2xl">{offer.name}</h2>
            <p className="mt-2 text-sm text-brand-muted">{offer.who}</p>
            <p className="mt-3 text-sm text-brand-text">{offer.summary}</p>
            <ul className="mt-3 space-y-1 text-sm text-brand-muted">
              {offer.includes.map((item) => <li key={item}>— {item}</li>)}
            </ul>
            <p className="mt-3 font-mono text-[11px] text-brand-accent">{offer.timeline}</p>
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl">Process</h2>
        <ol className="grid gap-4 md:grid-cols-5">
          {["Map the questions", "Design the component language", "Build the loop", "Evaluate and harden", "Launch and measure"].map((step, index) => (
            <li key={step}>
              <p className="font-mono text-[11px] text-brand-accent">0{index + 1}</p>
              <p className="mt-1 text-sm text-brand-text">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl">FAQ</h2>
        {[
          ["Why OpenUI?", "It gives the model a typed component language instead of raw HTML, so output is consistent, testable, and safe."],
          ["What does it cost to run?", "The demo runs on Cloudflare's free tier; production volume depends on traffic and model choice. I'll size it in scoping."],
          ["Can it use our data?", "Yes. Components resolve data through typed interfaces; the model chooses layout, not facts."],
          ["What if the model fails?", "One automatic repair, then a fallback view with a clear next step. The default site content never depends on the model."],
          ["Do we own the components?", "Yes. The library is delivered in your repo with tests and documentation."],
        ].map(([question, answer]) => (
          <details key={question} className="rounded-lg border border-brand-border p-4">
            <summary className="cursor-pointer text-sm text-brand-text">{question}</summary>
            <p className="mt-2 text-sm text-brand-muted">{answer}</p>
          </details>
        ))}
      </section>

      <section className="rounded-lg border border-brand-accent/40 p-5">
        <h2 className="font-serif text-2xl">Scope your project</h2>
        <p className="mt-2 text-sm text-brand-muted">No public price list — the scope decides the number.</p>
        <div className="mt-4 flex gap-3 text-sm">
          <a href="/contact/" className="rounded-md bg-brand-accent px-4 py-2 font-medium text-brand-bg">Start a project</a>
          <a href={`mailto:${PROFILE.email}`} className="rounded-md border border-brand-border px-4 py-2 text-brand-text">{PROFILE.email}</a>
        </div>
      </section>
    </div>
  );
}

export function AboutView() {
  return (
    <div className="space-y-8">
      <section>
        <h1 className="font-serif text-4xl">About</h1>
        <p className="mt-4 max-w-2xl text-brand-muted">
          I build AI systems and the interfaces that make them usable. I've shipped portable LLM memory (SQAC), push-based agent memory (mem_gods), local-first trading agents, and a control plane for AI-assisted work (ishtar). I care about interfaces that explain themselves and systems that fail safely.
        </p>
        <p className="mt-3 max-w-2xl text-brand-muted">Now I build generative UI websites for businesses.</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl">Stack</h2>
        <p className="text-sm text-brand-muted">Python · Rust · TypeScript · PostgreSQL · SQLite · React · Astro · OpenUI · Cloudflare Workers</p>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl">Principles</h2>
        <ul className="space-y-1 text-sm text-brand-muted">
          {PROFILE.principles.map((principle) => <li key={principle}>— {principle}</li>)}
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="font-serif text-2xl">Links</h2>
        <div className="flex flex-wrap gap-4 text-sm">
          <a href={PROFILE.github} className="text-brand-accent underline" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={PROFILE.linkedin} className="text-brand-accent underline" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`mailto:${PROFILE.email}`} className="text-brand-accent underline">Email</a>
          <a href="/resume.pdf" className="text-brand-accent underline">Resume</a>
        </div>
        <p className="pt-2 text-xs text-brand-muted">Also open to select AI VA or full-time roles — email me.</p>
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

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <section>
        <h1 className="font-serif text-4xl">Contact</h1>
        <p className="mt-3 text-brand-muted">Tell me what you're building. I reply within one business day.</p>
        {sent ? (
          <div className="mt-6 rounded-lg border border-brand-success/50 p-5">
            <p className="text-brand-text">Thanks — I'll reply within one business day.</p>
            <a href="/playground/" className="mt-3 inline-block text-sm text-brand-accent underline">Keep playing in the playground</a>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-brand-muted">
                Name
                <input name="name" required className="mt-1 w-full rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text" />
              </label>
              <label className="text-xs text-brand-muted">
                Email
                <input name="email" type="email" required className="mt-1 w-full rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text" />
              </label>
            </div>
            <label className="block text-xs text-brand-muted">Company (optional)
              <input name="company" className="mt-1 w-full rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text" />
            </label>
            <label className="block text-xs text-brand-muted">Service
              <select name="service" className="mt-1 w-full rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text">
                {PROFILE.offers.map((offer) => <option key={offer.id} value={offer.name}>{offer.name}</option>)}
                <option value="Other">Something else</option>
              </select>
            </label>
            <label className="block text-xs text-brand-muted">What are you building?
              <textarea name="message" required rows={5} className="mt-1 w-full rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text" />
            </label>
            <input name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            {error ? <p role="alert" className="text-sm text-brand-warning">{error}</p> : null}
            <button type="submit" disabled={pending} className="rounded-md bg-brand-accent px-4 py-2 text-sm font-medium text-brand-bg disabled:opacity-50">
              {pending ? "Sending…" : "Send brief"}
            </button>
          </form>
        )}
      </section>
      <aside className="space-y-3 text-sm">
        <a href={`mailto:${PROFILE.email}`} className="block rounded-lg border border-brand-border p-4 hover:border-brand-accent/40">
          <p className="text-brand-text">Email</p><p className="text-brand-muted">{PROFILE.email}</p>
        </a>
        <a href={PROFILE.linkedin} className="block rounded-lg border border-brand-border p-4 hover:border-brand-accent/40">
          <p className="text-brand-text">LinkedIn</p><p className="text-brand-muted">linkedin.com/in/geraldaton</p>
        </a>
        <a href={PROFILE.github} className="block rounded-lg border border-brand-border p-4 hover:border-brand-accent/40">
          <p className="text-brand-text">GitHub</p><p className="text-brand-muted">github.com/sensesVoid</p>
        </a>
        <p className="px-1 font-mono text-[11px] text-brand-muted">Based in the Philippines · working worldwide</p>
      </aside>
    </div>
  );
}

export function PlaygroundView() {
  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="font-serif text-4xl">Describe it. Watch it assemble.</h1>
      <p className="text-brand-muted">
        The chat is in <strong className="text-brand-text">Build</strong> mode. Describe your business — name, offer, audience — and the stage generates a page concept from typed components.
      </p>
      <div className="rounded-lg border border-brand-border p-5 text-sm text-brand-muted">
        <p className="text-brand-text">Try a prompt like:</p>
        <ul className="mt-2 space-y-1">
          <li>“A coffee roastery in Lisbon with weekly subscriptions.”</li>
          <li>“A bookkeeping studio for freelancers with a flat monthly fee.”</li>
          <li>“A boutique cybersecurity firm for small healthcare clinics.”</li>
        </ul>
        <p className="mt-4">The generated concept appears here in the stage, with a brief button to send it to Gerald.</p>
      </div>
      <p className="text-xs text-brand-muted">Generated pages are concepts, not deployable sites. Every concept has a brief button that sends it to Gerald.</p>
    </div>
  );
}