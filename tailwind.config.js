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
        // Premium royal-blue brand scale (replaces default Tailwind blue everywhere)
        blue: {
          50: '#eef3ff',
          100: '#dce6ff',
          200: '#bccfff',
          300: '#8fadff',
          400: '#5f85fb',
          500: '#3d62f0',
          600: '#2a47d6',
          700: '#2339ad',
          800: '#233489',
          900: '#222f6e',
          950: '#151c43',
        },
        sidebar: '#0b1226',
        sidebarHover: '#141d38',
        sidebarCard: '#121b34',
        gold: {
          400: '#f5c451',
          500: '#e8a920',
          600: '#c98a0b',
        },
      },
      boxShadow: {
        xs: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 1px rgba(15, 23, 42, 0.03)',
        card: '0 1px 3px rgba(15, 23, 42, 0.05), 0 8px 24px -12px rgba(15, 23, 42, 0.08)',
        pop: '0 12px 40px -8px rgba(15, 23, 42, 0.22)',
        glow: '0 8px 24px -6px rgba(42, 71, 214, 0.45)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
}
