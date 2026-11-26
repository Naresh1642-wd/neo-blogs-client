/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 8px 24px -4px rgba(15, 23, 42, 0.06)',
        'card-hover':
          '0 4px 12px -2px rgba(79, 70, 229, 0.12), 0 20px 36px -8px rgba(15, 23, 42, 0.12)',
        glow: '0 0 30px -5px rgba(99, 102, 241, 0.35)',
      },
      backgroundImage: {
        cardGradient:
          'linear-gradient(to top, rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0.1) 55%, rgba(15, 23, 42, 0))',
        'neo-gradient':
          'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #06b6d4 100%)',
      },
    },
  },
  plugins: [],
}
