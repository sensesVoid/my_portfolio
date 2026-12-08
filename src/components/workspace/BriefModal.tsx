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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={() => setSeed(null)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="brief-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-brand-border bg-brand-bg p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="brief-title" className="font-serif text-2xl">Send Gerald the brief</h2>
          <button ref={closeRef} type="button" onClick={() => setSeed(null)} className="text-sm text-brand-muted hover:text-brand-text">Close</button>
        </div>

        {sent ? (
          <div className="mt-5 space-y-3">
            <p className="text-brand-text">Brief sent. I'll reply within one business day.</p>
            <div className="flex gap-3 text-sm">
              <a href="/contact/" className="text-brand-accent underline">Contact page</a>
              <a href="mailto:geraldaton20@gmail.com" className="text-brand-accent underline">Email</a>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <p className="rounded-md border border-brand-border p-3 text-xs text-brand-muted">
              Concept: <span className="text-brand-text">{seed.businessName}</span> — {seed.summary}
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-brand-muted">Name
                <input name="name" required className="mt-1 w-full rounded-md border border-brand-border bg-brand-elevated px-3 py-2 text-sm text-brand-text" />
              </label>
              <label className="text-xs text-brand-muted">Email
                <input name="email" type="email" required className="mt-1 w-full rounded-md border border-brand-border bg-brand-elevated px-3 py-2 text-sm text-brand-text" />
              </label>
            </div>
            <label className="block text-xs text-brand-muted">Company (optional)
              <input name="company" className="mt-1 w-full rounded-md border border-brand-border bg-brand-elevated px-3 py-2 text-sm text-brand-text" />
            </label>
            <label className="block text-xs text-brand-muted">What do you need?
              <textarea name="message" required rows={4} defaultValue={`I want a page like ${seed.businessName} — ${seed.summary}.`}
                className="mt-1 w-full rounded-md border border-brand-border bg-brand-elevated px-3 py-2 text-sm text-brand-text" />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-brand-muted">Budget (optional)
                <select name="budget" className="mt-1 w-full rounded-md border border-brand-border bg-brand-elevated px-3 py-2 text-sm text-brand-text">
                  <option value="">Not sure yet</option>
                  <option value="under-3k">Under $3k</option>
                  <option value="3k-8k">$3k–$8k</option>
                  <option value="8k-plus">$8k+</option>
                </select>
              </label>
              <label className="text-xs text-brand-muted">Timeline (optional)
                <select name="timeline" className="mt-1 w-full rounded-md border border-brand-border bg-brand-elevated px-3 py-2 text-sm text-brand-text">
                  <option value="">Flexible</option>
                  <option value="asap">As soon as possible</option>
                  <option value="month">This month</option>
                  <option value="quarter">This quarter</option>
                </select>
              </label>
            </div>
            <input name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            {error ? <p role="alert" className="text-sm text-brand-warning">{error}</p> : null}
            <button type="submit" disabled={pending} className="w-full rounded-md bg-brand-accent px-4 py-2 text-sm font-medium text-brand-bg disabled:opacity-50">
              {pending ? "Sending…" : "Send brief"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}