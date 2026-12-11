/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#08090B',
          900: '#0D0F12',
          850: '#12151A',
          800: '#171B22',
          700: '#202630',
        },
        limevolt: {
          400: '#B8FF3B',
          500: '#A3FF12',
          600: '#8CE000',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255, 255, 255, 0.04) inset, 0 12px 32px -12px rgba(0, 0, 0, 0.65)',
        glow: '0 0 24px -4px rgba(163, 255, 18, 0.28)',
      },
    },
  },
  plugins: [],
};
