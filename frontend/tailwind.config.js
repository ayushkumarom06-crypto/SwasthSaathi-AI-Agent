/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#7C5CFC",
        secondary: "#14B8A6",
        accent: "#FFC83D",
        coral: "#FF6B8B",
      },
      fontFamily: {
        heading: ["Baloo 2", "Nunito", "sans-serif"],
        body: ["Nunito", "sans-serif"],
      },
    },
  },
  plugins: [],
};
