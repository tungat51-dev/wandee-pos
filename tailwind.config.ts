import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        pastel: {
          pink: "#FFD6E0",
          pinkDeep: "#FFB3C6",
          blue: "#CDE7FF",
          blueDeep: "#A6D4FA",
          yellow: "#FFF4BC",
          yellowDeep: "#FFE680",
          mint: "#C8F0D7",
          mintDeep: "#9FE3B8",
          cream: "#FFF8EE",
          brown: "#8B5E3C",
        },
      },
      fontFamily: {
        sans: ['"Noto Sans Thai"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 24px rgba(255, 179, 198, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
