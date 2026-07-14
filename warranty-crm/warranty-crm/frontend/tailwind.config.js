/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        sans: ["Inter", "sans-serif"],
      },
      colors: {
        // Deep indigo — the "coverage" base tone, used for nav/chrome.
        ink: {
          950: "#0E1330",
          900: "#151B3B",
          800: "#1E2A4A",
          700: "#2A3960",
          600: "#3B4C7A",
        },
        // Amber — the protection/coverage accent, used sparingly for
        // primary actions and the "coverage active" motif.
        amber: {
          400: "#E3B04B",
          500: "#D9A441",
          600: "#B98526",
        },
        // Status colors map 1:1 to warranty/claim states across the app.
        status: {
          active: "#2F9E68",
          warning: "#D9A441",
          expired: "#C24C4C",
          info: "#4C7ED9",
        },
        canvas: "#F6F7FB",
      },
      boxShadow: {
        card: "0 1px 2px rgba(14, 19, 48, 0.06), 0 1px 12px rgba(14, 19, 48, 0.04)",
      },
    },
  },
  plugins: [],
};
