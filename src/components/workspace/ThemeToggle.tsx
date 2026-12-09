"use client";

export type ThemeName = "light" | "dark";

export function ThemeToggle({
  theme, onToggle, className = "",
}: {
  theme: ThemeName;
  onToggle: () => void;
  className?: string;
}) {
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className={`inline-flex items-center gap-1.5 border border-brand-border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-muted transition-colors hover:border-brand-text hover:text-brand-text ${className}`}
    >
      <span aria-hidden="true" className="text-[11px] leading-none">{dark ? "◐" : "◑"}</span>
      {dark ? "Light" : "Dark"}
    </button>
  );
}

export function applyTheme(next: ThemeName) {
  const root = document.documentElement;
  root.dataset.theme = next;
  root.classList.toggle("dark", next === "dark");
  root.style.colorScheme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute(
    "content", next === "dark" ? "#171410" : "#EFE6D0",
  );
  try {
    localStorage.setItem("gerald-theme", next);
  } catch {
    // storage unavailable — theme still applies for this page
  }
}
