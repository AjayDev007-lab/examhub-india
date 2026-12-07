/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        base: '#EDF0EF',
        surface: '#FFFFFF',
        raised: '#F5F7F6',
        line: '#E4E9E7',
        ink: '#161D1A',
        accent2: '#F4C542',
        brand: {
          navy: '#161D1A',
          blue: '#3B82F6',
          sky: '#EFF6FF',
          bg: '#EDF0EF',
          surface: '#FFFFFF',
          text: '#161D1A',
          muted: '#7C8781',
          success: '#16A34A',
          warning: '#F4C542',
          danger: '#DC2626',
        },
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#161d1a',
          950: '#0b1535',
        },
        navy: {
          light: '#27352F',
          DEFAULT: '#161D1A',
          dark: '#0D1311',
        },
        accent: {
          DEFAULT: '#3B82F6',
          blue: '#3B82F6',
          cyan: '#06b6d4',
          emerald: '#16a34a',
          amber: '#F4C542',
        }
      },
      fontFamily: {
        sans: ['var(--font-body)', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['var(--font-display)', 'Inter Tight', 'Inter', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        card: '1.125rem',
      },
      boxShadow: {
        studio: '0 1px 2px rgba(22, 29, 26, 0.05), 0 1px 1px rgba(22, 29, 26, 0.03)',
        'studio-cta': '0 1px 2px rgba(22, 29, 26, 0.10), 0 4px 4px rgba(22, 29, 26, 0.09), 0 9px 6px rgba(22, 29, 26, 0.05), inset 0 2px 8px rgba(255, 255, 255, 0.35)',
        brand: '0 1px 2px rgba(22, 29, 26, 0.05), 0 1px 1px rgba(22, 29, 26, 0.03)',
        'brand-lg': '0 8px 24px -10px rgba(22, 29, 26, 0.10)',
        'brand-glow': '0 0 25px rgba(59, 130, 246, 0.22)',
      }
    },
  },
  plugins: [],
};
