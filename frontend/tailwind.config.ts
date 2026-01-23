import type { Config } from 'tailwindcss';

/**
 * Tailwind CSS v4 Configuration
 *
 * Note: Tailwind v4 uses CSS-first configuration.
 * Most theme customization is in styles/globals.css using @theme directive.
 *
 * This config is kept minimal for shadcn/ui compatibility:
 * - content array: Required for component detection
 * - theme.extend: Minimal, most config in CSS
 * - plugins: @tailwindcss/animate for v4
 */
const config: Config = {
  // Content paths for Tailwind to scan for classes
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],

  // Theme extension - most customization in CSS via @theme
  theme: {
    extend: {
      // Fonts will be defined here if using custom fonts
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
    },
  },

  // Plugins - official v4 animate plugin
  plugins: [require('@tailwindcss/animate')],

  // Important: Don't use darkMode: 'class' for v4
  // Dark mode is handled via CSS media queries in v4
};

export default config;
