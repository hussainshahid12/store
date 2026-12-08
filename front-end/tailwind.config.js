/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class", // site is light-only: never follows the OS dark setting
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        display: ["var(--font-inter)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["var(--font-inter)", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      keyframes: {
        popIn: {
          from: { opacity: "0", transform: "translateY(-6px) scale(0.97)" },
          to: { opacity: "1", transform: "none" },
        },
      },
      colors: {
        // BRAND COLOUR: change --brand in src/app/globals.css and the whole
        // site follows (bg-primary, text-primary, bg-primary/10, ring-primary...)
        primary: {
          DEFAULT: "rgb(var(--brand) / <alpha-value>)",
          dark: "color-mix(in srgb, rgb(var(--brand)) 85%, black)",
          soft: "color-mix(in srgb, rgb(var(--brand)) 10%, white)",
        },
        pHover: "#000000",
        secondary: "#2563eb",
      },
    },
  },
  plugins: [],
};
