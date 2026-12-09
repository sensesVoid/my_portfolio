/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#F3F1EB',
          elevated: '#FBF9F4',
          sheet: '#FBF9F4',
          border: '#D9D4C7',
          faint: '#A8A296',
          text: '#14130F',
          ink: '#14130F',
          muted: '#6B675D',
          accent: '#D9482B',
          'accent-hover': '#B93A20',
          'accent-light': '#F2B3A3',
          success: '#2F6B4F',
          warning: '#B45309',
          available: '#2F6B4F',
          studio: '#111110',
          'studio-elevated': '#1A1917',
          'studio-border': '#2E2C28',
          'studio-text': '#F4F1EA',
          'studio-muted': '#A8A296',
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