/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // SARDI CLEAN tokens - mapped from CSS variables
        bg: 'var(--bg)',
        card: 'var(--card)',
        tx: 'var(--tx)',
        mut: 'var(--mut)',
        line: 'var(--line)',
        g: 'var(--g)',
        g2: 'var(--g2)',
        gl: 'var(--gl)',
        w: 'var(--w)',
        wl: 'var(--wl)',
        red: 'var(--red)',
        errorBg: 'var(--error-bg)',
        errorText: 'var(--error-text)',
        wheatTintText: 'var(--wheat-tint-text)',
        overlay: 'var(--overlay)',
      },
      fontFamily: {
        sans: ['var(--font)', 'sans-serif'],
      },
      borderRadius: {
        card: 'var(--radius-card)',
        button: 'var(--radius-button)',
        input: 'var(--radius-input)',
        modal: 'var(--radius-modal)',
        chip: 'var(--radius-chip)',
        badge: 'var(--radius-badge)',
      },
      boxShadow: {
        card: 'var(--sh)',
      },
    },
  },
  plugins: [],
}
