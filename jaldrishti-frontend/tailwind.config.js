/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gov: {
          dark: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          primary: '#0284c7', // Slate cyan
          accent: '#0d9488', // Teal
          navy: '#0b192c',
          badge: '#1e293b'
        }
      }
    },
  },
  plugins: [],
}
