/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        zinc: {
          850: '#1f2937',
          900: '#18181b',
          950: '#09090b',
        },
        cyan: {
          400: '#22d3ee',
          500: '#06b6d4',
        }
      },
    },
  },
  plugins: [],
}
