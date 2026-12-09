"use client";

import { useState } from "react";
import { PROFILE } from "../../data/profile";
import { SECTIONS, type SectionId } from "./sections";
import { ThemeToggle, type ThemeName } from "./ThemeToggle";

export function MobileBar({ active, onOpenChat, theme, onToggleTheme }: {
  active: SectionId;
  onOpenChat: () => void;
  theme: ThemeName;
  onToggleTheme: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="relative z-30 border-b border-brand-border bg-brand-bg lg:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((value) => !value)}
          className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand-muted"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>

        <a href="/" className="flex items-center gap-2">
          <img src="/gerald-aton-portrait.jpg" alt="" className="h-7 w-7 border border-brand-border object-cover" />
          <span className="text-sm font-medium">{PROFILE.name}</span>
        </a>

        <span className="flex items-center gap-3">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} className="px-2 py-1" />
          <button
            type="button"
            onClick={onOpenChat}
            aria-label="Open chat"
            aria-controls="chat-panel"
            className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand-accent"
          >
            Chat
          </button>
        </span>
      </div>

      <nav id="mobile-menu" aria-label="Mobile sections" hidden={!menuOpen} className="border-t border-brand-border px-4 py-2">
        {SECTIONS.map((section, index) => (
          <a
            key={section.id}
            href={section.href}
            aria-current={section.id === active ? "page" : undefined}
            className="flex items-baseline gap-3 border-b border-brand-border/70 py-2.5 text-sm text-brand-muted last:border-0"
          >
            <span className="font-mono text-[10px] text-brand-faint">{String(index + 1).padStart(2, "0")}</span>
            {section.label}
          </a>
        ))}
      </nav>
    </header>
  );
}
