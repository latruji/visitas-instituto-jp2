import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EEF3F8",
          100: "#D7E4EF",
          200: "#AEC9DF",
          300: "#7EA7C6",
          400: "#4C7FA3",
          500: "#2E6180",
          600: "#1F4A65",
          700: "#16324F",
          800: "#102640",
          900: "#0B1C30",
        },
        accent: {
          400: "#F0BB63",
          500: "#E3A23C",
          600: "#C4842A",
        },
        whats: {
          DEFAULT: "#25D366",
          dark: "#1DA851",
        },
        surface: "#F5F7FA",
        ink: "#1A2330",
        muted: "#63707E",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(11,28,48,0.06), 0 4px 16px rgba(11,28,48,0.06)",
      },
    },
  },
  plugins: [],
};
export default config;