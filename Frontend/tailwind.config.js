
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        pulse: {
          paper: "#F5F3ED",
          white: "#FFFEFA",
          ink: "#171717",
          muted: "#77756F",
          line: "#E5E2D9",
          lime: "#D8FF64",
          violet: "#7770ED",
          dark: "#111111",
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
        sans: ["DM Sans", "sans-serif"],
        display: ["Space Grotesk", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 12px 40px rgba(23, 23, 23, 0.06)",
      },
    },
  },
  plugins: [],
};
