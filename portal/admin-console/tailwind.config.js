/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'anu-primary': 'var(--color-anu-primary)',
        'anu-accent': 'var(--color-anu-accent)',
      },
    },
  },
  plugins: [],
}
