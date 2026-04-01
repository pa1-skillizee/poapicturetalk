/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        quicksand: ['Quicksand', 'sans-serif'],
        nunito: ['Nunito', 'sans-serif'],
      },
      colors: {
        joy: '#FDE047',
        sadness: '#7DD3FC',
        anger: '#FCA5A5',
        fear: '#D8B4FE',
        disgust: '#86EFAC',
        amber: {
          50: '#fffbeb',
        }
      }
    },
  },
  plugins: [],
}
