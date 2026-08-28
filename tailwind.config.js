/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#13233a",
        muted: "#627087",
        line: "#e5e9f0",
        paper: "#f5f7fb",
        navy: "#12345b",
        brandBlue: "#2978d3",
        brandCyan: "#42b5d7",
        brandRed: "#cf4d5d",
        brandAmber: "#ec9d2f",
        brandPurple: "#7b61b8",
        brandGreen: "#278265",
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
