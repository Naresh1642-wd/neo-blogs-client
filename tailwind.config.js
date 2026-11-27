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
      keyframes: {
        'fade-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          from: { opacity: '0', transform: 'scale(0.94)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'slide-down': {
          from: { opacity: '0', transform: 'translateY(-100%)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        'gradient-pan': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(24px, 16px) scale(1.08)' },
        },
      },
      animation: {
        // `backwards` fill so no transform lingers after the animation ends
        // (a lingering transform would trap position:fixed descendants).
        'fade-in': 'fade-in 0.5s ease-out backwards',
        'fade-up': 'fade-up 0.55s cubic-bezier(0.22, 1, 0.36, 1) backwards',
        'scale-in': 'scale-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards',
        'slide-down': 'slide-down 0.5s cubic-bezier(0.22, 1, 0.36, 1) backwards',
        float: 'float 4s ease-in-out infinite',
        'gradient-pan': 'gradient-pan 6s ease infinite',
        drift: 'drift 12s ease-in-out infinite',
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
