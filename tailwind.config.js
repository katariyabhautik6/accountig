/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Role-aware brand scale (driven by CSS variables, see index.css)
        blue: {
          50: 'rgb(var(--b-50) / <alpha-value>)',
          100: 'rgb(var(--b-100) / <alpha-value>)',
          200: 'rgb(var(--b-200) / <alpha-value>)',
          300: 'rgb(var(--b-300) / <alpha-value>)',
          400: 'rgb(var(--b-400) / <alpha-value>)',
          500: 'rgb(var(--b-500) / <alpha-value>)',
          600: 'rgb(var(--b-600) / <alpha-value>)',
          700: 'rgb(var(--b-700) / <alpha-value>)',
          800: 'rgb(var(--b-800) / <alpha-value>)',
          900: 'rgb(var(--b-900) / <alpha-value>)',
          950: 'rgb(var(--b-950) / <alpha-value>)',
        },
        sidebar: '#0b1226',
        sidebarHover: '#141d38',
        sidebarCard: '#121b34',
        gold: {
          400: 'rgb(var(--a-400) / <alpha-value>)',
          500: 'rgb(var(--a-500) / <alpha-value>)',
          600: 'rgb(var(--a-600) / <alpha-value>)',
        },
      },
      boxShadow: {
        xs: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 1px rgba(15, 23, 42, 0.03)',
        card: '0 1px 3px rgba(15, 23, 42, 0.05), 0 8px 24px -12px rgba(15, 23, 42, 0.08)',
        pop: '0 12px 40px -8px rgba(15, 23, 42, 0.22)',
        glow: '0 1px 2px rgb(15 23 42 / 0.08), 0 6px 14px -6px rgb(var(--b-600) / 0.45)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
