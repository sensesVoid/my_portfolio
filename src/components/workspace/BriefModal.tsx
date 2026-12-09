"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { OPEN_BRIEF_EVENT, type BriefSeed } from "./briefEvents";

export function BriefModal() {
  const [seed, setSeed] = useState<BriefSeed | null>(null);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onOpen(event: Event) {
      setSeed((event as CustomEvent<BriefSeed>).detail);
      setSent(false);
      setError(null);
    }
    window.addEventListener(OPEN_BRIEF_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_BRIEF_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!seed) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setSeed(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [seed]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!seed) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(form),
          business: seed.businessName,
          concept: seed.summary,
        }),
      });
      if (!response.ok) throw new Error("send failed");
      setSent(true);
    } catch {
      setError("The brief didn't send. Email geraldaton20@gmail.com instead.");
    } finally {
      setPending(false);
    }
  }

  if (!seed) return null;

  const field = "mt-1 w-full border border-brand-border bg-brand-elevated px-3 py-2 text-sm text-brand-text placeholder:text-brand-faint focus:border-brand-accent focus:outline-none";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-text/40 p-4 backdrop-blur-sm" onClick={() => setSeed(null)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="brief-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto border border-brand-border bg-brand-bg shadow-[0_24px_80px_-24px_rgba(20,19,15,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-brand-border px-6 py-4">
          <div>
            <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-brand-accent">Brief</p>
            <h2 id="brief-title" className="mt-1 text-xl font-medium tracking-tight">Send Gerald the brief</h2>
          </div>
          <button ref={closeRef} type="button" onClick={() => setSeed(null)} className="font-mono text-[10px] uppercase tracking-[0.12em] text-brand-muted hover:text-brand-text">
            Close
          </button>
        </div>

        {sent ? (
          <div className="space-y-3 px-6 py-6">
            <p className="text-brand-text">Brief sent. I'll reply within one business day.</p>
            <div className="flex gap-4 text-sm">
              <a href="/contact/" className="link">Contact page</a>
              <a href="mailto:geraldaton20@gmail.com" className="link">Email</a>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4 px-6 py-5">
            <p className="border-l-2 border-brand-accent bg-brand-elevated py-2 pl-3 pr-3 text-xs leading-relaxed text-brand-muted">
              <span className="font-mono uppercase tracking-[0.1em] text-brand-faint">Concept · </span>
              <span className="text-brand-text">{seed.businessName}</span> — {seed.summary}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Name</span>
                <input name="name" required className={field} />
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Email</span>
                <input name="email" type="email" required className={field} />
              </label>
            </div>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Company (optional)</span>
              <input name="company" className={field} />
            </label>
            <label className="block">
              <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">What do you need?</span>
              <textarea name="message" required rows={4} defaultValue={`I want a page like ${seed.businessName} — ${seed.summary.replace(/\.$/, "")}.`}
                className={`${field} resize-none`} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Budget (optional)</span>
                <span className="relative block">
                  <select name="budget" className={`${field} appearance-none pr-6`}>
                    <option value="">Not sure yet</option>
                    <option value="under-3k">Under $3k</option>
                    <option value="3k-8k">$3k–$8k</option>
                    <option value="8k-plus">$8k+</option>
                  </select>
                  <span className="pointer-events-none absolute bottom-3.5 right-1 text-xs text-brand-faint" aria-hidden="true">▾</span>
                </span>
              </label>
              <label className="block">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-brand-muted">Timeline (optional)</span>
                <span className="relative block">
                  <select name="timeline" className={`${field} appearance-none pr-6`}>
                    <option value="">Flexible</option>
                    <option value="asap">As soon as possible</option>
                    <option value="month">This month</option>
                    <option value="quarter">This quarter</option>
                  </select>
                  <span className="pointer-events-none absolute bottom-3.5 right-1 text-xs text-brand-faint" aria-hidden="true">▾</span>
                </span>
              </label>
            </div>
            <input name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            {error ? <p role="alert" className="text-sm text-brand-warning">{error}</p> : null}
            <button type="submit" disabled={pending} className="btn-primary w-full disabled:pointer-events-none disabled:opacity-40">
              {pending ? "Sending…" : "Send brief"} <span aria-hidden="true">→</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}