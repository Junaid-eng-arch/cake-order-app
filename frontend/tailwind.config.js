/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FDF8F3",
        blush: "#F7ECE6",
        biscuit: "#EFE4D8",
        cocoa: {
          DEFAULT: "#2C1D18",
          light: "#5C4740",
          muted: "#877168",
        },
        berry: {
          DEFAULT: "#B84A62",
          dark: "#9B384F",
          soft: "#FCECEF",
        },
        caramel: "#A86C44",
        sage: {
          DEFAULT: "#3F7D58",
          soft: "#EBF5EE",
        },
      },
      fontFamily: {
        display: ['"Fraunces"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(44, 29, 24, 0.12)",
        card: "0 2px 14px -4px rgba(44, 29, 24, 0.08)",
        sheet: "0 -10px 40px -12px rgba(44, 29, 24, 0.22)",
      },
      keyframes: {
        slideUp: {
          "0%": { transform: "translateY(24px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "slide-up": "slideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1)",
        "fade-in": "fadeIn 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
