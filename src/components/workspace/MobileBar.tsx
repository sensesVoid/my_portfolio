"use client";

import { useState } from "react";
import { SECTIONS, type SectionId } from "./sections";

export function MobileBar({ active, onOpenChat }: { active: SectionId; onOpenChat: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="relative flex items-center justify-between border-b border-brand-border px-4 py-3 lg:hidden">
      <button
        type="button"
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        onClick={() => setMenuOpen((value) => !value)}
        className="rounded border border-brand-border px-3 py-1.5 text-sm text-brand-text"
      >
        Menu
      </button>

      <a href="/" className="flex items-center">
        <img
          src="/gerald-aton-portrait.jpg"
          alt=""
          className="h-8 w-8 rounded-full border border-brand-accent/40 object-cover"
        />
      </a>

      <button
        type="button"
        onClick={onOpenChat}
        aria-controls="chat-panel"
        className="rounded bg-brand-accent px-3 py-1.5 text-sm font-medium text-brand-bg"
      >
        Open chat
      </button>

      <nav
        id="mobile-menu"
        aria-label="Mobile sections"
        hidden={!menuOpen}
        className="absolute left-2 top-14 z-40 w-52 rounded-lg border border-brand-border bg-brand-bg p-2 shadow-lg"
      >
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={section.href}
            aria-current={section.id === active ? "page" : undefined}
            className="block rounded px-3 py-2 text-sm text-brand-muted hover:bg-brand-elevated hover:text-brand-text"
          >
            {section.label}
          </a>
        ))}
      </nav>
    </header>
  );
}