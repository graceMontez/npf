/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        army: {
          DEFAULT: '#4B5320',
          light: '#6B7A30',
          dark: '#3A4018',
        }
      }
    },
  },
  plugins: [],
}