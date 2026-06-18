/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // Enables our custom Light/Dark mode switch!
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Optional Premium Upgrade: Makes your typography look like Apple/Stripe
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}