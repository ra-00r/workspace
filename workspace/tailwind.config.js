/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { sans: ['Tajawal', 'system-ui', 'sans-serif'] },
      colors: {
        bg: 'var(--bg)', surface: 'var(--surface)', rose: 'var(--rose)',
        brand: 'var(--brand)', gold: 'var(--gold)', ink: 'var(--ink)', muted: 'var(--muted)', line: 'var(--line)'
      }
    }
  },
  plugins: []
}
