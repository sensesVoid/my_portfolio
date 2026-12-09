/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          bg: 'rgb(var(--brand-bg) / <alpha-value>)',
          elevated: 'rgb(var(--brand-elevated) / <alpha-value>)',
          sheet: 'rgb(var(--brand-elevated) / <alpha-value>)',
          border: 'rgb(var(--brand-border) / <alpha-value>)',
          faint: 'rgb(var(--brand-faint) / <alpha-value>)',
          text: 'rgb(var(--brand-text) / <alpha-value>)',
          ink: 'rgb(var(--brand-text) / <alpha-value>)',
          muted: 'rgb(var(--brand-muted) / <alpha-value>)',
          accent: 'rgb(var(--brand-accent) / <alpha-value>)',
          'accent-hover': 'rgb(var(--brand-accent-hover) / <alpha-value>)',
          'accent-light': 'rgb(var(--brand-accent-light) / <alpha-value>)',
          success: 'rgb(var(--brand-success) / <alpha-value>)',
          warning: 'rgb(var(--brand-warning) / <alpha-value>)',
          available: 'rgb(var(--brand-available) / <alpha-value>)',
          studio: '#171410',
          'studio-elevated': '#211D18',
          'studio-border': '#393228',
          'studio-text': '#F0EAD9',
          'studio-muted': '#A99E88',
          'studio-accent': '#FF6B4A',
        },
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', '"SF Mono"', 'Menlo', 'monospace'],
      },
      borderRadius: {
        none: '0px',
        sm: '2px',
        DEFAULT: '2px',
        md: '2px',
        lg: '2px',
        xl: '2px',
        full: '9999px',
      },
      boxShadow: {
        'portrait-glow': 'none',
      },
    },
  },
  plugins: [],
};