/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vault: {
          bg: '#070d1a',
          surface: '#0d1525',
          card: '#111d35',
          border: '#1e3058',
          hover: '#162444',
          accent: '#4f7dff',
          'accent-glow': 'rgba(79,125,255,0.15)',
          'accent-dim': '#2d5ae0',
          gold: '#f5a623',
          success: '#22c55e',
          warning: '#f59e0b',
          danger: '#ef4444',
          muted: '#4a6080',
          text: '#e2eaf5',
          'text-dim': '#7a92b0',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.35s ease-out',
        'slide-down': 'slideDown 0.25s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
        'lock-shake': 'lockShake 0.4s ease-in-out',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { from: { opacity: '0', transform: 'translateY(-10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(79,125,255,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(79,125,255,0.6)' },
        },
        lockShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
      },
      boxShadow: {
        'glow': '0 0 30px rgba(79,125,255,0.2)',
        'glow-lg': '0 0 60px rgba(79,125,255,0.3)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
