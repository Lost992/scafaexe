/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#198754',
          hover: '#157347',
          dark: '#146c43',
        },
        dark: {
          bg: '#212529',
          card: '#2c3034',
          border: '#495057',
          header: '#343a40',
        },
      },
    },
  },
  plugins: [],
}

