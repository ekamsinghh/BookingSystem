/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        pulse: {
          950: "#090713",
          900: "#100D1F",
          800: "#19142B",
          700: "#27203D",
          600: "#392D57",
          500: "#7652F6",
          400: "#967BFF",
          300: "#B9A8FF",
          accent: "#D8FF64",
        },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(118, 82, 246, 0.2)",
      },
    },
  },
  plugins: [],
};